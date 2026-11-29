const THEMATIC_TITLES = new Map([
  ["p1-drikke-present — selection", "Choosing the present verb form for drinking"],
  ["p1-drikke-present — recall", "Writing the present verb form for drinking"],
  ["p1-studere-present — recall", "Writing the present verb form for studying"],
  ["p2-subject-first-supplied", "Subject-first order for food and shopping"],
  ["p2-polite-wish", "Word order for saying what you would like"],
  ["p2-polite-request", "Word order in polite requests"],
  ["p3-kore-present", "Present verb form for a car journey"],
  ["p3-subject-first-supplied", "Subject-first order for journeys"],
  ["p3-home-direction", "Going home"],
  ["p3-home-spatial-contrast", "Going home or being at home"],
  ["p3-station-spatial-contrast", "To the station or at the station"],
]);

const READING_TITLES = new Map([
  ["action", "What happens in the text"],
  ["destination", "Where someone is going"],
  ["last-event", "What happens last"],
  ["object", "The thing named in the text"],
  ["place", "Where it happens"],
  ["static-location", "Where someone is"],
  ["subject", "Who does the action"],
  ["time", "When it happens"],
]);

export function practiceResultTitle({ label, readingRole, targetScopeId }: {
  label: string;
  readingRole?: string | null;
  targetScopeId?: string | null;
}) {
  if (readingRole && label === `Explicit ${readingRole} fact`) return READING_TITLES.get(readingRole) ?? label;
  if (targetScopeId && (label === targetScopeId || label.startsWith(`${targetScopeId} — `))) {
    return THEMATIC_TITLES.get(label) ?? label;
  }
  return label;
}
