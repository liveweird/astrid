import { practiceResultTitle } from "./practiceResultTitle";

it.each([
  ["p1-drikke-present", "p1-drikke-present — selection", "Choosing the present verb form for drinking"],
  ["p1-drikke-present", "p1-drikke-present — recall", "Writing the present verb form for drinking"],
  ["p1-studere-present", "p1-studere-present — recall", "Writing the present verb form for studying"],
  ["p2-subject-first-supplied", "p2-subject-first-supplied", "Subject-first order for food and shopping"],
  ["p2-polite-wish", "p2-polite-wish", "Word order for saying what you would like"],
  ["p2-polite-request", "p2-polite-request", "Word order in polite requests"],
  ["p3-kore-present", "p3-kore-present", "Present verb form for a car journey"],
  ["p3-subject-first-supplied", "p3-subject-first-supplied", "Subject-first order for journeys"],
  ["p3-home-direction", "p3-home-direction", "Going home"],
  ["p3-home-spatial-contrast", "p3-home-spatial-contrast", "Going home or being at home"],
  ["p3-station-spatial-contrast", "p3-station-spatial-contrast", "To the station or at the station"],
])("gives scope %s a learner-facing title", (targetScopeId, label, title) => {
  expect(practiceResultTitle({ targetScopeId, label })).toBe(title);
});

it("keeps authored labels and falls back for an unfamiliar scope", () => {
  expect(practiceResultTitle({ label: "Explicit subject fact" })).toBe("Explicit subject fact");
  expect(practiceResultTitle({ targetScopeId: "p2-polite-request", label: "Requesting a quantity" }))
    .toBe("Requesting a quantity");
  expect(practiceResultTitle({ targetScopeId: "unknown-scope", label: "unknown-scope" })).toBe("unknown-scope");
});

it.each([
  ["action", "What happens in the text"],
  ["destination", "Where someone is going"],
  ["last-event", "What happens last"],
  ["object", "The thing named in the text"],
  ["place", "Where it happens"],
  ["static-location", "Where someone is"],
  ["subject", "Who does the action"],
  ["time", "When it happens"],
])("names a reading result for %s in plain language", (readingRole, title) => {
  expect(practiceResultTitle({ readingRole, label: `Explicit ${readingRole} fact` })).toBe(title);
});
