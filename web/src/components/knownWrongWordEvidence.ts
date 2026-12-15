import type { Attempt } from "../api/models";

export function knownWrongWordEvidence(
  attempt: Attempt,
  exercise: { formatId: string } | undefined,
  submittedAnswer: string | undefined,
) {
  if (!exercise || !["E016", "E017"].includes(exercise.formatId)
      || attempt.linguisticScope !== "danish-word-form" || attempt.targetSatisfaction !== "not-met"
      || attempt.linguisticStatus !== "acceptable" || attempt.responseConstraintStatus !== "met"
      || !attempt.issues.some((issue) => issue.code === "INTRODUCED_REFERENCE_REQUIRED")) return null;
  const submitted = submittedAnswer?.trim();
  const expected = attempt.completedSentence?.trim();
  if (!submitted || !expected || submitted === expected) return null;
  return { submitted, expected };
}
