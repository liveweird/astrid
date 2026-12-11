# CI, the local gate and the stacks

Read before changing `scripts/check.sh`, a workflow, Dependabot, a pin, the Dockerfile, compose or `k8s/`. Command recipes for a session:
`.claude/skills/{verify,run-stack,api-review}`.

## The local gate: `scripts/check.sh`

Runs from any directory, needs Docker (Testcontainers) and `kubectl`. Steps, in order, all must pass:

1. `python3 scripts/check-toolchain.py` — runtime/action/image pins agree (below).
2. `python3 -m unittest discover -s scripts/tests -p 'test_*.py'` — tests of the knowledge, toolchain and browser-runner guards.
3. `python3 scripts/check-knowledge.py` — offline integrity of `docs/knowledge` (foundation IDs, prerequisites, source refs, crosswalk rows) and local
   Markdown links in `README.md`, `BACKLOG.md` and `docs/`. It does not read `.claude/`, so check links there by hand.
4. `python3 scripts/check-startup-budget.py` — bootstrap envelope vs Docker/Kubernetes grace (`persistence.md`).
5. `git diff --check`.
6. `./gradlew check :engine:koverVerify :server:koverVerify :server:installDist --dependency-verification strict --no-daemon` — engine and
   server tests (incl. Arabic-locale engine run), detekt, Kover floors, packaging, strict checksum verification.
7. `npm --prefix web run lint:api` (Spectral), `check:api` (generated types in sync), `lint`, `knip`, `test:coverage`, `build`.
8. `npm --prefix e2e run lint`, `knip`, `typecheck`, `check:scenarios` (spec ↔ scenario parity, `testing.md`), `test:scripts` (the checker's own tests).
9. `docker compose --env-file .env.example config --quiet` and `kubectl kustomize k8s > /dev/null` — manifests render.

It does **not** run the Playwright suite (needs a stack), `npm audit`, Trivy or kubeconform (live databases / downloaded tools: CI only).
Whenever you touch UI or API behaviour also run the e2e suite (`testing.md`). Never skip Docker tests and call the suite green.

The browser-runner unit tests postpone annotations to remain importable with macOS's
bundled Python 3.9. The original `str | None` annotation raised `TypeError` there; the
test-only completion fix passed all 19 script tests under both Python 3.9 and 3.15.

## CI (`.github/workflows/ci.yml`)

Triggers: push to `master`, pull requests, manual dispatch; `permissions: contents: read`; a superseded run is cancelled only for pull requests
(a `master` push runs in its own group, so every master commit is fully verified). Every action is pinned to a 40-hex SHA with a version comment.

| Job | What |
| --- | --- |
| `server` | JDK from `java-version` pin; steps 1–4 above, then `./gradlew check :engine:exportPilotReview :engine:koverVerify :server:koverVerify :server:installDist --dependency-verification strict`; **`git diff --exit-code -- gradle/verification-metadata.xml '*gradle.lockfile'`** (drift = someone forgot to commit regenerated locks); uploads `server-reports` (reports + `engine/build/review/`). |
| `web` | `npm ci --legacy-peer-deps`; `lint:api && check:api && lint && knip && test:coverage && build` with `GIT_SHA`; `npm audit --audit-level=high`. |
| `dependency-scan` | Trivy filesystem scan (HIGH/CRITICAL, dev deps included) over all Gradle lockfiles. |
| `kubernetes` | kubeconform (checksum-verified binary, k8s 1.33.0 schemas pinned by commit) over the manifests and over `kubectl kustomize k8s`. |
| `image` | `docker compose config`; `docker build` with the closed Ubuntu mirror build argument below; e2e `npm ci && lint && knip && typecheck && check:scenarios && test:scripts && audit`; `docker compose --env-file .env.example up -d --wait` then `./scripts/run-browser-tests.sh` in the digest-pinned Playwright container with mounted setup-node executable; logs on failure; uploads `browser-reports`; Trivy scan of the packaged image (HIGH/CRITICAL, `--ignore-unfixed`); `compose down` (never `-v`). |

The image job and nightly have a **50-minute** outer budget. P1 release source `3c22cb6`
passed all five [CI jobs](https://github.com/liveweird/astrid/actions/runs/43129404302),
including 482 Linux journeys without retries/flakies. Its image job used **2,328 seconds**
(38m48s), including **2,077 seconds** in packaged browser execution (34m37s), leaving
only **72 seconds** under the former 40-minute ceiling. The larger outer envelope restores
headroom for observed runner variation; both projects, one worker, per-test timeouts,
retry policy, the complete suite, scans and all quality floors remain unchanged.

Earlier budget increases are historical evidence. The unchanged 0.8.0 baseline on run
`42709008358` took 1,476 seconds, including 1,205 seconds in the browser/startup step
(312 journeys, no retries/flakies), leaving only 24 seconds under the former 25-minute budget.
The selected first-step sessions add browser cases. The larger outer budget accommodates that
work; browser timeouts, workers, retry settings, complete suite, scans and all quality floors
were unchanged. The nightly then had a separate 40-minute budget.
Post-release run `42737593818` passed all 372 Linux journeys without retries; its image job
used **2,004 seconds**, leaving **96 seconds** under the former 35-minute ceiling. The selected S04 session adds both-browser teaching,
reference grading, recovery and reflow cases; its then-40-minute outer budget matched the nightly
and preserved the full suite, scans, per-test timeouts, workers and retry policy. The later
unchanged-baseline run `42773472174` used 1,726 seconds; this variation does not provide a
reliable 96-second margin for an expanded batch. Recheck
outer-budget headroom before adding another browser batch; retain the full suite and existing
timeouts, retry policy and scans when sizing that envelope.

Unlike Flow there is no path filter (`changes` job): browser journeys run on every push and PR inside `image`, and the nightly below repeats them.
A new gate lands in `scripts/check.sh` **and** the matching job in the same commit; the two lists above must stay equal.

## Nightly e2e (`.github/workflows/e2e.yml`)

Ported from Flow. Runs at 03:41 UTC against `master` and on demand (Actions → "e2e" → "Run workflow"). It builds the image with
`docker compose build`, starts the stack (`up -d --wait --wait-timeout 300`), runs `./scripts/run-browser-tests.sh` (Chromium and WebKit in the same pinned browser container as CI), uploads
`browser-reports`, and Trivy-scans `astrid:local` with the same pin and flags as `image` (`check-toolchain.py` fails if the workflows' Trivy pins
differ). The scan runs after the suite even when it fails, so neither result hides the other. Because Astrid's PR gate already runs the suite, the
nightly is there for quiet days: a fixable HIGH/CRITICAL advisory published after the last merge, or drift in base images or runners, shows up within
a day instead of at the next push. Keep its steps in step with `image` when either changes.

## Shared Linux browser runner

`scripts/run-browser-tests.sh` ports the existing packaged-Linux QA runner. Both workflows
install and audit npm packages with setup-node, then run the installed Playwright CLI in the
digest-pinned `v1.65.2-noble` image. The image supplies browsers and OS libraries; no runner-host
APT installation occurs in this path. The package and image versions must match.
[Playwright Docker documentation](https://playwright.dev/docs/docker)

The image's bundled Node is not used. Bind-mount setup-node's Linux executable, check the
repository's exact Node version inside the container, and execute the CLI and its workers
through that binary. A read-only preload guard rejects a different version or executable.
Keep the existing Playwright configuration, both projects, reporters, one worker, timeouts
and retry policy; the shared runner adds no test-policy overrides.

The checkout mounts read-only. Playwright writes removable child directories beneath an owned
writable artifact parent; cleanup exports reports/traces to the original host upload paths.
Host networking
reaches the existing loopback Compose app; real checkout commit/time are passed explicitly.
`E2E_BASE_URL` can target an owned QA stack; `ASTRID_BROWSER_NODE` can select a verified Linux
executable for a local container probe. Ownership-labelled CID cleanup runs on exit and signals
and preserves a failing browser status. Application-image scanning and Compose cleanup remain
separate. This avoids host browser-dependency fetches, not Dockerfile APT or general DNS faults.

## Failure alerting (`.github/workflows/ci-alert.yml`)

A reusable workflow, ported from Flow. When a **scheduled** nightly fails, `e2e.yml`'s `alert` job calls it with `issues: write`. It opens an issue
titled "Nightly e2e is failing" labelled `ci-failure`, or comments on the open one with that title, giving the run URL, attempt, date, SHA and trigger.
Manual runs never alert. Nothing closes the issue automatically: close it by hand once the cause is understood. `ci.yml` does not alert, because a red
push or PR is already in front of its author.

## Dependabot and pins

`.github/dependabot.yml` (ported from Flow) checks weekly: `gradle /`, `npm /web`, `npm /e2e`, `docker /` and `/k8s`, `docker-compose /`,
`github-actions /`. Minor and patch bumps are grouped into one PR per workspace (`gradle-minor-patch`, `web-minor-patch`, `e2e-minor-patch`; vitest,
and the Netty, reactor-netty and Exposed families, arrive separately); a major arrives alone. Ignored majors: `typescript` (openapi-typescript does
not support TypeScript 7), `@types/node`, `node` and `eclipse-temurin` (they track the Node 24 and JDK 21 LTS pins in `mise.toml`), and `postgres`
in both image ecosystems (an existing data directory requires a planned major upgrade). Lifting an ignore is a deliberate decision.
Bumps are reviewed by their gates; every Gradle bump needs `verification-metadata.xml` regenerated by hand, and a Ktor catalog bump
its `settings-gradle.lockfile` too (`dependency-reproducibility.md`).

Pins are exact and intentional; update related pins together. `scripts/check-toolchain.py` enforces: `.nvmrc` = `mise.toml` node; the Dockerfile `node`,
JDK and JRE images match the `mise.toml`/CI versions and every `FROM` carries `@sha256:`; CI reads Node from `.nvmrc` and the JDK from `java-version`;
every `uses:` is SHA-pinned; **one** PostgreSQL image (tag + digest) is identical in `docker-compose.yaml`, `k8s/postgres.yaml` and `PostgresTestDatabase.kt`.
npm dependencies are exact versions (no `^`/`~`); Gradle versions live in `gradle/libs.versions.toml`.
The checker also pins the shared browser image digest, correlates its Playwright version with
`e2e/package.json` and its lockfile, checks the mounted Node version, and requires both workflows
to use the shared runner without host browser installation.

## The full stack (Docker Compose)

```sh
cp .env.example .env          # POSTGRES_PASSWORD is required; never commit .env
docker compose up --build -d  # app on http://localhost:8088, PostgreSQL on 127.0.0.1:5438
```

Ports deliberately avoid the siblings so every stack can run side by side: Astrid **8088** (app) / **5180** (Vite) / **5438** (PostgreSQL) vs Lettuce
8080/5173/5432, Toadie 8081/5174/5433, Covenant 8082/5175/5434, Flow 8084/5176/5435. Host ports bind to `127.0.0.1` only. Local development: `docker compose up -d postgres`,
`POSTGRES_PASSWORD=… ASTRID_DEVELOPMENT_MODE=true ./gradlew :server:run` (binds `127.0.0.1:8088`; `ASTRID_BIND_HOST`/`ASTRID_PORT` override), and
`cd web && npm run dev` (Vite proxies `/api` to 8088 and rewrites Origin). The compose file is `docker-compose.yaml` (project name `astrid`).

Dockerfile (3 stages, every image pinned by digest): (1) Node builds `web/dist` with `npm ci --legacy-peer-deps` and reads `.git` for the version stamp
(`GIT_SHA`/`GIT_COMMIT_TIME` build args override; build from a regular checkout); (2) Temurin JDK runs `:server:installDist --dependency-verification strict`
(**never `:server:buildFatJar`** — Flyway's ServiceLoader descriptors collapse in a fat jar); (3) Temurin JRE with the install and the SPA only (no Git, no
Gradle), uid 10001, `ASTRID_DEVELOPMENT_MODE=false`, `ASTRID_BIND_HOST=0.0.0.0`, `HEALTHCHECK` on `/api/v1/ready` with a 240 s start period. `.dockerignore` keeps
`.env`, `docs/`, build output and `node_modules` out of the context. Compose runs the image read-only with `cap_drop: [ALL]`; no JVM tuning flags are baked in
(measure first: BL-044).

The runtime bootstrap keeps the full signed Ubuntu upgrade and curl install. It disables APT
acquisition retries and makes any index error fatal while retaining repository signature
and TLS verification. Post-upgrade guards require `apt` and `libapt-pkg6.0t64` at least
`2.8.4ubuntu0.1`. Exact Ubuntu revisions remain live-repository inputs rather than Dockerfile
pins (`dependency-reproducibility.md`).

Normal local image builds leave `ASTRID_UBUNTU_MIRROR` empty and retain the pinned image's
default sources. CI's direct build and the nightly Compose build pass the one allowed value:
`https://mirrors.edge.kernel.org/ubuntu/`. The selector accepts only that exact HTTPS URL and
amd64, verifies the expected two-stanza Noble `ubuntu.sources` shape, and rewrites only its two
`URIs:` lines. Suites, components, `Signed-By`, keyring and APT validity checks remain unchanged;
an unexpected base shape fails before network access. No Compose YAML or environment-file
setting is added: this is only a scoped build argument on the two workflow build commands, not
a general mirror configuration surface. `check-toolchain.py` keeps both workflows and the
Dockerfile allowlist correlated.

**Historical failure and correction.** At `ecc3463`, CI run
[`43047887486`](https://github.com/liveweird/astrid/actions/runs/43047887486) completed all
430 Linux browser journeys in about 30.5 minutes, then the runtime scan found two fixable HIGH
findings: `apt` and `libapt-pkg6.0t64` remained at `2.8.3` while Ubuntu offered
`2.8.4ubuntu0.1`. The image build had logged an Ubuntu index DNS warning, but unguarded
`apt-get update` returned success and the following upgrade changed no packages. The stricter
bootstrap addressed that false-success path; a fresh exact-source GitHub image build and scan
remained required after the local probes. A disposable exact-image local amd64 run completed the full guarded bootstrap
at both floors; forcing its index through an unreachable proxy failed immediately with status
100 and no retries. These checks validated the mechanism but did not establish GitHub runner
network behavior; the paired probe and architecture decision below resolve that earlier
decision boundary.

The later hosted diagnostic
[`43055420763`](https://github.com/liveweird/astrid/actions/runs/43055420763) reproduced DNS
failure on the runner host and in Docker builds using both default and host networking while Canonical's saved status
feed ([live RSS](https://status.canonical.com/rss)) reported a DNS major outage at
14:26 UTC. A second hosted probe
[`43056349808`](https://github.com/liveweird/astrid/actions/runs/43056349808) at diagnostic
source `59be95a` completed the current fail-closed bootstrap through the HTTPS kernel.org mirror.
Its release-policy Trivy scan also passed with zero findings. This validates the hosted mirror
path; those diagnostics remained separate from the final exact-source acceptance below. The endpoint is operated by the [Linux Kernel Archives](https://www.kernel.org/)
and appears in Ubuntu's [registered archive mirrors](https://launchpad.net/ubuntu/+archivemirrors).

**Final S13 acceptance.** Source `9bb10ae` passed all five
[release CI jobs](https://github.com/liveweird/astrid/actions/runs/43058818834), including
430 Linux browser journeys without retries/flakies and the unchanged packaged-image scan.
The image job took 1,711 seconds, including 1,289 seconds in browser execution and 35 seconds
in the runtime scan: 689 seconds below the existing 40-minute budget. Recheck headroom before
another browser batch because observed hosted-runner durations vary.

After a separately reviewed healthy upstream probe, remove both workflow build arguments and
their correlation assertion in `check-toolchain.py` to return CI/nightly to the empty default.
Keep the fail-on-index-error behavior, zero retries and APT minimum-version guards; they protect
the bootstrap independently of which archive URI is selected. Preserve the historical failed
run and outage evidence rather than rewriting it as a selector failure.

## Kubernetes (`k8s/`, kustomize)

`kubectl apply -k k8s` installs namespace `astrid`, ConfigMap, a PostgreSQL Deployment (one replica, `Recreate`, 1 Gi PVC) and the app Deployment+Service
(**one replica**, port 8088, startup/readiness probes on `/api/v1/ready`, liveness on `/health`, `768Mi` limit). It is a **private** deployment: no Ingress, reached
with `kubectl -n astrid port-forward service/astrid 8088:8088`. The Secret is created by hand from `.env` and is not part of the kustomization (`security.md`). The image
`astrid:local` must exist in the cluster's image store; for a remote cluster publish a uniquely tagged image and change `k8s/app.yaml` — never rely on a mutable shared tag.
Check the kube context before applying; all commands touch only the `astrid` namespace. Changing probes or timeouts means re-running `check-startup-budget.py`.


## Agent-owned Compose verification stacks

Pin every temporary-stack command with `docker compose -p <owned-project> -f <absolute-file>`.
Use that same argument vector to resolve and check the project before any mutation or cleanup;
never rely only on a compose file's top-level `name`, because an ambient `COMPOSE_PROJECT_NAME`
can override it. Keep existing ownership-label, container-ID, volume and network checks.
For main Astrid app-only promotion, pin `-p astrid`, the repository project directory and
the absolute `docker-compose.yaml`; keep the database process and mounts intact. Parse resolved
configuration internally: it contains secrets and must not be printed. S04 delivery verified
these scopes against conflicting ambient names using read-only resolution.
