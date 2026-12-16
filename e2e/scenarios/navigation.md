# Learner navigation: lessons, review, recovery and safe routes

- **Spec**: [tests/navigation.spec.ts](../tests/navigation.spec.ts)
- **Actors**: an anonymous learner using the lessons home, review anchor and practice workspace
- **Owns** (exclusive server-side state): the passive, unknown-route and reflow scenarios own no
  server state; each start/resume scenario owns its development session, practice session and attempt

## Scenario: home and review navigation stay passive and expose the bounded learning catalogue

1. The learner opens `/` while every `/api/` request is recorded.
   - *Expected*: **Learn Danish** is the page heading. **Module 1: First steps** retains fifteen lesson starts; **A day of work and study**
     adds five separately named P1 starts. The **Review** section
     retains exactly three fixed practice starts whose copy limits their scope to familiar words,
     sentence order, verb forms and articles.
2. They follow **Places and journeys** from the course outline, then **Review** from the primary navigation.
   - *Expected*: **Lessons** is initially active, **Engine playground** is secondary under
     **Developer tools** and links to `/playground`; Review changes the URL to `/#review`, becomes
     active and focuses the Review heading. The course link focuses its own heading before that.
3. The request record is inspected.
   - *Expected*: neither the initial home nor review-anchor navigation made any learning API request.

## Scenario: home starts a ${entry.kind} through the saved creation handoff

Runs for the first fixed lesson (**Talking about one person**) and one bounded existing review
(**Mixed practice**).

1. The learner opens the relevant home section and presses its named Start button.
   - *Expected*: before the creation request leaves the browser, local storage already contains a
     creation outbox entry whose serialized body is byte-for-byte identical to that request.
2. The creation succeeds.
   - *Expected*: `/practice?session=<id>` opens the appropriate existing runner state; the URL,
     request and server state carry the same session identity and the selected literal focus/plan.

## Scenario: home resume preserves an outstanding attempt identity and replays its exact body

1. The learner starts **Mixed practice**, answers the first part incorrectly, and the server commits
   the attempt before its browser response is aborted.
   - *Expected*: the runner reports an uncertain operation and retains its recovery record.
2. They follow **Lessons** and press **Resume saved practice**.
   - *Expected*: the home describes the saved run, then returns to the exact `?session=` identity.
3. Recovery completes.
   - *Expected*: the attempt is sent twice with byte-identical bodies and the same `attemptId`, while
     the server still records exactly one attempt for the item.

## Scenario: completed lesson offers its saved result and another lesson starts directly

1. The learner starts **Talking about one person**, opens its required introduction and completes
   all six activities through the real saved-attempt and advance APIs.
   - *Expected*: the runner reads the confirmed completed session and shows **Practice complete**.
2. They return to Lessons.
   - *Expected*: the passive directory identifies a saved result, explains that its follow-up
     actions remain available, passes axe/reflow, and offers **View saved result** instead of resume copy.
3. They view the saved result.
   - *Expected*: the exact completed session opens with its result and available follow-up controls.
4. They return to Lessons and start **Talking to and about groups**.
   - *Expected*: the next lesson starts directly as a separate run without a resume-or-start prompt,
     while the first completed session remains unchanged.

## Scenario: an unknown route is safe and returns to Lessons without starting learning

1. The learner opens an unknown URL while every `/api/` request is recorded.
   - *Expected*: **Page not found** renders inside the normal shell and developer tools stay available.
2. They press **Go to Lessons**.
   - *Expected*: `/`, the **Learn Danish** page heading and **Module 1: First steps** render, with no learning API request made.

## Scenario: learner navigation reflows at 320px and 200% text in ${theme} mode

Runs once with a light preference and once with a dark preference.

1. At 320×720 and 200% text, the learner opens the lessons home.
   - *Expected*: the selected scheme is applied, root text is 32px, axe reports no WCAG A/AA
     violations and the document has no horizontal overflow.
2. They open the mobile navigation drawer.
   - *Expected*: its expanded state is exposed; **Lessons**, **Review**, **Engine playground** and
     footer **Changelog** are visible, **Developer tools** labels the secondary
     destination, the unread marker remains visible, and the open drawer also passes axe/reflow.
3. They close the drawer with Escape and reopen it with Enter.
   - *Expected*: Escape returns focus to **Toggle navigation**.
4. They follow **Review** from the drawer.
   - *Expected*: `/#review` focuses a visible, unclipped Review heading below the fixed header; the
     focused review section still has zero axe violations and no horizontal overflow.
5. They reopen the drawer, focus **Vocabulary** and widen the window.
   - *Expected*: the drawer closes and focus moves to the visible desktop navigation control.

## Not covered here (and why)

- Exercise grading, full practice recovery variants and all thirty-five chooser profiles remain in the
  existing practice, recovery, topic-practice, module-one and P1 vocabulary journeys. This file covers only the new
  learner-navigation handoffs and does not duplicate their matrices.
