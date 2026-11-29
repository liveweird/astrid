import { Box, Button, Checkbox, Group, Stack, Text, Title } from "@mantine/core";
import type { RefObject } from "react";
import type { PracticeSession, PracticeSummaryRow } from "../api/models";
import { isVocabularyPractice } from "../pages/practice/vocabularyPracticeRun";
import classes from "./PracticeSummary.module.css";
import { practiceResultTitle } from "./practiceResultTitle";

const OUTCOME_LABELS = [
  ["targetMet", "target met"],
  ["targetNotMet", "target not met"],
  ["unevaluable", "not evaluated"],
  ["languageUnknown", "language unknown"],
  ["languageKnownIssue", "known language issue"],
  ["responseConstraintNotMet", "response constraint not met"],
] as const;

const MEANING_LABELS = [
  ["meaningMet", "meaning met"],
  ["meaningNotMet", "different meaning"],
  ["meaningUnknown", "meaning unknown"],
] as const;

function OutcomeSummary({ row, kind }: { row: PracticeSummaryRow; kind: "firstOutcomes" | "latestOutcomes" }) {
  const values = row[kind];
  const details = [...OUTCOME_LABELS, ...MEANING_LABELS]
    .filter(([key]) => (values[key] ?? 0) > 0)
    .map(([key, label]) => `${values[key]} ${label}`);
  return (
    <Box className={classes.outcomeSummary}>
      <Text size="sm" fw={650}>{kind === "firstOutcomes" ? "First answers" : "Latest answers"}</Text>
      <Text size="sm">{values.fullyMet} met every recorded check</Text>
      {details.length > 0 && <Text size="sm" c="dimmed">{details.join(" · ")}</Text>}
    </Box>
  );
}

function answerCount(count: number) {
  return count === 1 ? "answer" : "answers";
}

function itemCount(count: number) {
  return count === 1 ? "item" : "items";
}

function practiceTargetKey(row: PracticeSummaryRow) {
  if (row.readingTarget) return `reading:${row.readingTarget.facet}:${row.readingRole ?? ""}`;
  if (row.targetSkillId) {
    const scope = row.targetScopeId ? `${row.targetScopeId}:` : "";
    return row.assessmentMode
      ? `grammar:${row.targetSkillId}:${scope}${row.assessmentMode}`
      : `grammar:${row.targetSkillId}`;
  }
  const target = row.lexicalTarget;
  if (!target) throw new Error("Practice summary target is missing");
  const mode = row.assessmentMode ? `:${row.assessmentMode}` : "";
  return `lexical:${target.entryId}:${target.senseId}:${target.facet}:${target.direction}${mode}`;
}

const SCOPED_TARGET_KINDS: Record<string, string> = {
  "human-singular:selection": "One-person subject word selection",
  "human-singular:recall": "One-person subject word recall",
  "human-group:selection": "Group subject word selection",
  "human-group:recall": "Group subject word recall",
  "vaere-present:selection": "Present er selection",
  "vaere-present:recall": "Present er recall",
  "inanimate-singular-subject:selection": "One-thing reference word selection",
  "inanimate-singular-subject:recall": "One-thing reference word recall",
  "modal-volition-meaning:selection": "Meaning selection",
  "modal-obligation-meaning:selection": "Meaning selection",
  "modal-permission-meaning:selection": "Meaning selection",
  "supplied-modal-order:word-order": "Word order",
  "one-final-circumstance:constituent-order": "Constituent order",
  "neutral-positive-yes-no:constituent-order": "Question order",
  "p1-subject-first-supplied:word-order": "Word order",
  "p2-subject-first-supplied:word-order": "Word order",
  "p2-polite-wish:word-order": "Word order",
  "p2-polite-request:word-order": "Word order",
  "p3-kore-present:recall": "Written present-form recall",
  "p3-subject-first-supplied:word-order": "Word order",
  "p3-home-direction:selection": "Homeward meaning selection",
  "p3-home-spatial-contrast:selection": "Whole home spatial contrast",
  "p3-station-spatial-contrast:selection": "Whole station spatial contrast",
};

const GRAMMAR_TARGET_KINDS: Record<string, string> = {
  "G004:selection": "Form selection",
  "G004:recall": "Written form recall",
  "G004:repair": "Form repair",
  "G006:selection": "Article selection",
  "G006:recall": "Written article recall",
};

function targetKind(row: PracticeSummaryRow) {
  if (row.readingTarget) return "Reading comprehension";
  if (row.assessmentMode === "matching") return "Bilingual matching";
  const scoped = SCOPED_TARGET_KINDS[`${row.targetScopeId ?? ""}:${row.assessmentMode ?? ""}`];
  if (scoped) return scoped;
  if (row.targetSkillId) return GRAMMAR_TARGET_KINDS[`${row.targetSkillId}:${row.assessmentMode ?? ""}`] ?? "Grammar";
  if (row.lexicalTarget?.facet === "meaning") {
    return row.lexicalTarget.direction === "da-en" ? "Meaning recognition" : "Meaning selection";
  }
  if (row.lexicalTarget?.facet === "fixed-chunk") return "Written expression recall";
  if (row.lexicalTarget?.facet === "mass-headword") return "Written mass-word recall";
  return "Written headword recall";
}

export default function PracticeSummary({
  session, headingRef, selectedTargets, busy, onToggleTarget, onStartReview, onRepeat, nextProfile,
}: {
  session: PracticeSession;
  headingRef: RefObject<HTMLHeadingElement | null>;
  selectedTargets: Set<string>;
  busy: boolean;
  onToggleTarget: (targetKey: string, selected: boolean) => void;
  onStartReview: () => void;
  onRepeat?: () => void;
  nextProfile?: { title: string; onChoose: () => void };
}) {
  const moduleOne = session.introductionRequired === true;
  const sessionFocusId: string = session.focusId;
  const sessionPlanRevision: string = session.planRevision;
  const cumulativeReview = sessionFocusId === "cumulative-review"
    && ["cumulative-review-1", "cumulative-review-2", "cumulative-review-3"].includes(sessionPlanRevision);
  const vocabularyPractice = isVocabularyPractice(session);
  const canSelectReview = !moduleOne && !cumulativeReview && !vocabularyPractice;
  return (
    <Stack className={classes.summary} gap="lg">
      <header className={classes.completionHeader}>
        <Box className={classes.headerCopy}>
          <Title className={classes.pageTitle} ref={headingRef} tabIndex={-1} order={2}>Practice complete</Title>
          <Text className={classes.intro} c="dimmed">
            <span>Results reflect the answers you saved in this session.</span>{" "}
            <span>An activity can contribute to more than one result.</span>
          </Text>
        </Box>
        <dl className={classes.totalList}>
          <div><dt>activities completed</dt><dd>{session.summary.completedItems} of {session.summary.plannedItems}</dd></div>
          {session.summary.attemptedItems !== session.summary.completedItems && (
            <div><dt>activities attempted</dt><dd>{session.summary.attemptedItems}</dd></div>
          )}
          <div>
            <dt>answers saved</dt>
            <dd>{session.summary.attemptCount}</dd>
            {session.summary.retryCount > 0 && (
              <dd className={classes.retryTotal}>Including {session.summary.retryCount} {session.summary.retryCount === 1 ? "retry" : "retries"}</dd>
            )}
          </div>
        </dl>
      </header>
      <section className={classes.results} aria-label="Practice results">
        {session.summary.rows.map((row) => {
          const title = practiceResultTitle(row);
          const targetKey = practiceTargetKey(row);
          return (
            <article
              aria-label={title}
              className={classes.resultRow}
              key={`${targetKey}-${row.assessmentRole ?? ""}`}
            >
              <div className={classes.resultTop}>
                <Box className={classes.resultIdentity}>
                  <Title className={classes.summaryTitle} order={3} size="h4">{title}</Title>
                  <Group gap="xs" mt={4}>
                    <Text size="sm" fw={650}>{targetKind(row)}</Text>
                    {row.assessmentRole && (
                      <Text size="sm" c="dimmed">
                        {row.assessmentRole === "primary" ? "Primary assessment" : "Supporting assessment"}
                      </Text>
                    )}
                  </Group>
                </Box>
                <Box className={classes.latestResult}>
                  <Text className={classes.latestLabel} size="sm" fw={650}>Latest result</Text>
                  <Text className={classes.latestValue} fw={700}>
                    {row.attemptedItems === 0 ? "No answers recorded" :
                      `${row.latestOutcomes.fullyMet} of ${row.attemptedItems} ${answerCount(row.attemptedItems)} met all checks`}
                  </Text>
                  {row.retryCount > 0 && (
                    <Text className={classes.firstResult} size="sm" c="dimmed">
                      First answers: {row.firstOutcomes.fullyMet} of {row.attemptedItems} met all checks
                    </Text>
                  )}
                </Box>
              </div>
              {canSelectReview && (
                <Checkbox
                  className={classes.reviewChoice}
                  label={`Review ${title}`}
                  checked={selectedTargets.has(targetKey)}
                  disabled={busy}
                  onChange={(event) => onToggleTarget(targetKey, event.currentTarget.checked)}
                />
              )}
              <details className={classes.answerDetails}>
                <summary className={classes.detailsSummary} aria-label={`Answer details for ${title}`}>Answer details</summary>
                <div className={classes.detailsBody}>
                  <div className={classes.rowFacts}>
                    <Text component="span" size="sm" c="dimmed">{row.advancedItems}/{row.plannedItems} continued</Text>
                    <Text component="span" size="sm" c="dimmed">{row.attemptCount} {answerCount(row.attemptCount)}</Text>
                    <Text component="span" size="sm" c="dimmed">{row.retryCount} {row.retryCount === 1 ? "retry" : "retries"}</Text>
                  </div>
                  <Text size="sm" c="dimmed">
                    The same answer can appear in more than one check below.
                  </Text>
                  <div className={classes.outcomeGrid}>
                    <OutcomeSummary row={row} kind="firstOutcomes" />
                    <OutcomeSummary row={row} kind="latestOutcomes" />
                  </div>
                  <div className={classes.supportDetails}>
                    <Text size="sm">
                      {row.firstWithSupport} first {answerCount(row.firstWithSupport)} used support
                    </Text>
                    <Text size="sm">
                      {row.firstWithPriorExposure} first {answerCount(row.firstWithPriorExposure)} {moduleOne
                        ? cumulativeReview
                          ? "with possible prior exposure in the saved cross-session snapshot"
                          : "after teaching or earlier exposure in this run"
                        : "with possible earlier exposure"}
                    </Text>
                    <Text size="sm" c="dimmed">
                      Lesson support opened for {row.lessonOpenedItems} {itemCount(row.lessonOpenedItems)}; hints opened for {row.hintOpenedItems} {itemCount(row.hintOpenedItems)}.
                    </Text>
                  </div>
                </div>
              </details>
            </article>
          );
        })}
      </section>
      {moduleOne && !cumulativeReview && (
        <Stack gap="xs">
          <Text size="sm" c="dimmed">These activities followed this session’s teaching. Experience from other practice runs is unknown.</Text>
          <Group align="flex-start">
            <Button variant="default" disabled={busy} onClick={onRepeat}>Repeat this session</Button>
            {nextProfile && <Button disabled={busy} onClick={nextProfile.onChoose}>Next: {nextProfile.title}</Button>}
          </Group>
        </Stack>
      )}
      {cumulativeReview && (
        <Stack gap="xs">
          <Text size="sm" c="dimmed">This run keeps the cross-session exposure snapshot used when it was created. Prepare again to use material currently introduced in this browser session.</Text>
          <Box><Button variant="default" disabled={busy} onClick={onRepeat}>Prepare another mixed review</Button></Box>
        </Stack>
      )}
      {vocabularyPractice && (
        <Box><Button variant="default" disabled={busy} onClick={onRepeat}>Back to vocabulary</Button></Box>
      )}
      {canSelectReview && <Box>
        <Button disabled={selectedTargets.size === 0 || busy} loading={busy} onClick={onStartReview}>
          Start selected review
        </Button>
        <Text size="sm" c="dimmed" mt="xs">
          Choose one or more targets. Vocabulary targets currently add one meaningful item each; grammar can vary across sentences.
        </Text>
        {selectedTargets.has("grammar:G006:selection") && (
          <Text size="sm" fw={650} mt="xs">Articles will be supplied in writing</Text>
        )}
      </Box>}
    </Stack>
  );
}
