import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  completedState, context, json, outcomes, owner, practiceId, profiles, resetPracticeBrowser, state,
} from "../../test/practiceFixtures";
import { renderWithProviders } from "../../test/render";
import Practice from "./Practice";
import { listOutbox, saveOutboxEntry, saveRunRecovery } from "./practiceRecovery";

beforeEach(resetPracticeBrowser);

async function expectNextConfirmation(title: string) {
  const heading = screen.getByRole("heading", { name: title });
  expect(screen.getByRole("button", { name: "Start practice" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeVisible();
  expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  await waitFor(() => expect(heading).toHaveFocus());
}

const subjectExercise = {
  ...state().currentExercise,
  id: "77777777-7777-4777-8777-777777777777",
  formatId: "E017",
  targetSkillId: "G003",
  targetScopeId: "human-singular",
  contentRevision: "pilot-8",
  generatorRevision: "generator-8",
  instruction: "Type the introduced subject word.",
  context: "Anna is speaking about herself.",
  prompt: {
    before: "", after: "", choices: [], blocks: [], punctuation: "", cue: "Anna is speaking about herself.",
    cueLanguage: "en", answerLanguage: "da", inputLabel: "Danish subject word",
  },
  introduction: [{ title: "Standalone form", body: "Use lowercase jeg here.", bodyLanguage: "en" }],
  hint: "Review the speaker mapping.",
};

function moduleOneState(overrides: Record<string, unknown> = {}) {
  const item = {
    ...state().items[0]!, exerciseId: subjectExercise.id, formatId: "E017", targetSkillId: "G003",
    targetScopeId: "human-singular", assessmentMode: "recall", canAdvance: false,
  };
  return state({
    focusId: "module-one-singular", title: "Talking about one person", planRevision: "module-one-singular-1",
    contentRevision: "pilot-8", generatorRevision: "generator-8", evaluationRevision: "evaluation-8",
    itemCount: 6, prerequisiteSkillIds: ["G001", "G002"], introductionRequired: true,
    introduction: [
      { title: "Subject words", body: "A subject word identifies who the statement is about.", bodyLanguage: "en" },
      { title: "Worked example", body: "Jeg er Anna.", bodyLanguage: "da" },
    ],
    items: [item], currentExercise: subjectExercise,
    ...overrides,
  });
}

function saveModuleOneRun() {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-singular", planRevision: "module-one-singular-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
}

it("focuses the required introduction control after replaying a saved creation", async () => {
  saveModuleOneRun();
  const run = {
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-singular", planRevision: "module-one-singular-1", seed: 47,
  };
  saveOutboxEntry({
    ...run, kind: "creation", identity: practiceId,
    body: JSON.stringify({ practiceSessionId: practiceId, focusId: run.focusId, planRevision: run.planRevision, seed: 47 }),
    queuedAt: 1,
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.endsWith("practice-sessions")) return json(moduleOneState(), 201);
    throw new Error(`Unexpected ${path}`);
  }));

  renderWithProviders(<Practice />);
  const introduction = await screen.findByRole("button", { name: "Session introduction" });
  await waitFor(() => expect(introduction).toHaveFocus());
  expect(listOutbox(practiceId)).toEqual([]);
});

it.each([
  ["human-singular", "G003", "One-person subject words"],
  ["human-group", "G003", "Group subject words"],
  ["vaere-present", "G004", "Present verb form"],
  ["inanimate-singular-subject", "G038", "One-thing reference words"],
  ["named-three-verbs-present", "G004", "Present forms of three verbs"],
  ["subject-first-supplied", "G005", "Subject-first statement order"],
  ["have-possession-present", "G004", "Present possession with har"],
  ["personal-introduction-present", "G004", "Present forms for personal details"],
  ["kan-bare-infinitive", "G030", "Verb form after kan"],
  ["modal-volition-meaning", "G030", "Intention in context"],
  ["modal-obligation-meaning", "G030", "Requirement in context"],
  ["modal-permission-meaning", "G030", "Permission in context"],
  ["supplied-modal-order", "G005", "Supplied-modal statement order"],
  ["one-final-circumstance", "G016", "Time or place at the end"],
  ["neutral-positive-yes-no", "G018", "Neutral yes/no question order"],
  ["p2-subject-first-supplied", "G005", "Subject-first statement order"],
  ["p2-polite-wish", "G005", "Polite wish statement order"],
  ["p2-polite-request", "G005", "Polite request statement order"],
] as const)("shows a learning label instead of the %s implementation scope", async (targetScopeId, targetSkillId, label) => {
  saveModuleOneRun();
  const scopedExercise = { ...subjectExercise, targetScopeId, targetSkillId };
  const scopedItem = {
    ...moduleOneState().items[0]!, targetScopeId, targetSkillId, exerciseId: scopedExercise.id,
  };
  const session = moduleOneState({
    introductionOpened: true, currentExercise: scopedExercise, items: [scopedItem],
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(session);
    throw new Error(`Unexpected ${path}`);
  }));

  renderWithProviders(<Practice />);
  expect(await screen.findByText(label)).toBeVisible();
  expect(screen.queryByText(targetSkillId)).not.toBeInTheDocument();
  expect(screen.queryByText(targetScopeId)).not.toBeInTheDocument();
});

it.each([
  ["Talking about one person", "module-one-singular", "module-one-singular-1"],
  ["Talking to and about groups", "module-one-groups", "module-one-groups-1"],
  ["Using the verb to be", "module-one-er", "module-one-er-1"],
  ["Referring to one thing", "module-one-things", "module-one-things-1"],
  ["Using present verb forms", "module-one-present", "module-one-present-1"],
  ["Building subject-first statements", "module-one-order", "module-one-order-1"],
  ["Saying what someone has", "module-one-possession", "module-one-possession-1"],
  ["Words for things you read", "module-one-reading-words", "module-one-reading-words-1"],
  ["Names, homes and languages", "module-one-personal", "module-one-personal-1"],
  ["Using a verb after kan", "module-one-ability", "module-one-ability-1"],
  ["Expressing an intention", "module-one-volition", "module-one-volition-1"],
  ["Understanding a requirement", "module-one-obligation", "module-one-obligation-1"],
  ["Understanding permission", "module-one-permission", "module-one-permission-1"],
  ["Adding when and where", "module-one-circumstances", "module-one-circumstances-1"],
  ["Asking yes or no questions", "module-one-questions", "module-one-questions-1"],
] as const)("creates %s only after its exact catalog choice", async (title, focusId, planRevision) => {
  let body = "";
  vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => {
    if (path.endsWith("development-session")) return json({ mode: "development" });
    if (path.endsWith("practice-profiles")) return json(profiles());
    if (path.endsWith("practice-sessions")) {
      body = String(init?.body);
      const request = JSON.parse(body) as { practiceSessionId: string; seed: number };
      return json(moduleOneState({ id: request.practiceSessionId, focusId, planRevision, title }), 201);
    }
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("heading", { name: "Module 1: First steps" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Start practice" })).toBeDisabled();
  await user.click(screen.getByRole("radio", { name: title }));
  await user.click(screen.getByRole("button", { name: "Start practice" }));
  await screen.findByRole("heading", { name: title });
  await waitFor(() => expect(screen.getByRole("button", { name: "Session introduction" })).toHaveFocus());
  const request = JSON.parse(body) as Record<string, unknown>;
  expect(request).toEqual({
    practiceSessionId: expect.any(String), focusId, planRevision, seed: expect.any(Number),
  });
});

it.each([false, true])(
  "keeps all teaching and assessment hidden while a required introduction result is lost (committed: %s)",
  async (committed) => {
  saveModuleOneRun();
  let serverState = moduleOneState();
  const bodies: string[] = [];
  vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.endsWith("/support")) {
      bodies.push(String(init?.body));
      if (bodies.length === 1) {
        if (committed) serverState = moduleOneState({ introductionOpened: true });
        throw new TypeError("request outcome unknown");
      }
      serverState = moduleOneState({ introductionOpened: true });
      return json(serverState);
    }
    if (path.includes("/practice-sessions/")) return json(serverState);
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  renderWithProviders(<Practice />);

  await screen.findByRole("button", { name: "Session introduction" });
  await waitFor(() => expect(screen.getByRole("button", { name: "Session introduction" })).toHaveFocus());
  expect(screen.queryByRole("heading", { name: "Type the introduced subject word." })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Learn this first" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Check answer" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Session introduction" }));
  expect(await screen.findByRole("button", { name: "Retry saved operation" })).toBeVisible();
  expect(screen.queryByText("Jeg er Anna.")).not.toBeInTheDocument();
  expect(listOutbox(practiceId)[0]?.body).toBe('{"kind":"introduction"}');

  await user.click(screen.getByRole("button", { name: "Retry saved operation" }));
  expect(await screen.findByText("Jeg er Anna.")).toHaveAttribute("lang", "da");
  expect(await screen.findByRole("heading", { name: "Type the introduced subject word." })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Go to activity" }));
  expect(screen.getByRole("heading", { name: "Type the introduced subject word." })).toHaveFocus();
  expect(bodies).toEqual(['{"kind":"introduction"}', '{"kind":"introduction"}']);
  expect(listOutbox(practiceId)).toEqual([]);
  },
);

it("uses only the server canAdvance projection and preserves the typed retry", async () => {
  saveModuleOneRun();
  const unknownAttempt = {
    attemptId: "88888888-8888-4888-8888-888888888888", exerciseId: subjectExercise.id,
    targetSatisfaction: "unevaluable", linguisticStatus: "unknown", linguisticScope: "danish-word-form",
    responseConstraintStatus: "met", issues: [], feedback: "This word is outside the introduced alternatives.",
    completedSentence: "", evaluationRevision: "evaluation-8", hintUsed: false, retryNumber: 1, createdAt: 1,
  };
  let serverState = moduleOneState({ introductionOpened: true });
  let attempts = 0;
  vi.stubGlobal("fetch", vi.fn(async (path: string, init?: RequestInit) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.endsWith("/attempts")) {
      attempts += 1;
      const answer = JSON.parse(String(init?.body)).answer;
      const canAdvance = attempts === 2;
      const attempt = canAdvance ? {
        ...unknownAttempt, attemptId: "99999999-9999-4999-8999-999999999999", targetSatisfaction: "met",
        linguisticStatus: "acceptable", feedback: "That is the introduced subject word.", retryNumber: 2,
      } : unknownAttempt;
      serverState = moduleOneState({ introductionOpened: true, items: [{
        ...moduleOneState().items[0]!, canAdvance, attemptIds: [attempt.attemptId], attemptCount: attempts,
        firstAttempt: unknownAttempt, lastAttempt: attempt, firstAnswer: answer, lastAnswer: answer,
      }] });
      return json(attempt);
    }
    if (path.includes("/practice-sessions/")) return json(serverState);
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  renderWithProviders(<Practice />);

  const input = await screen.findByRole("textbox", { name: "Danish subject word" });
  expect(input).toHaveAttribute("autocapitalize", "none");
  await user.type(input, "ukendt");
  await user.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByRole("button", { name: "Continue" })).toBeDisabled();
  expect(screen.getByText(/does not have a known outcome yet/i)).toBeVisible();
  expect(screen.getByRole("button", { name: "Show hint" })).toBeEnabled();
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await user.type(screen.getByRole("textbox", { name: "Danish subject word" }), "jeg");
  await user.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByRole("button", { name: "Continue" })).toBeEnabled();
});

it("confirms repeat and starts the named next lesson without discarding the completed run", async () => {
  saveModuleOneRun();
  const rows = [
    ["Singular subject selection", "selection"], ["Singular subject recall", "recall"],
  ].map(([label, assessmentMode]) => ({
    label, targetSkillId: "G003", targetScopeId: "human-singular", assessmentMode,
    plannedItems: 3, attemptedItems: 3, advancedItems: 3, attemptCount: 3, retryCount: 0,
    firstOutcomes: outcomes, latestOutcomes: outcomes, firstWithSupport: 3, firstWithPriorExposure: 3,
    lessonOpenedItems: 0, hintOpenedItems: 0,
  }));
  const completed = moduleOneState({
    state: "completed", cursor: 6, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 6, completedItems: 6, attemptedItems: 6, rows },
  });
  let creations = 0;
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.endsWith("practice-profiles")) return json(profiles());
    if (path.endsWith("practice-sessions")) { creations += 1; return json(completed); }
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  renderWithProviders(<Practice />);

  expect(await screen.findByText("Experience from other practice runs is unknown.", { exact: false })).toBeVisible();
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Start selected review" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Repeat this session" }));
  const repeatHeading = screen.getByRole("heading", { name: "Talking about one person" });
  expect(screen.getByText("Repeat lesson")).toBeVisible();
  expect(screen.getByRole("button", { name: "Start practice" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Cancel" })).toBeVisible();
  expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  await waitFor(() => expect(repeatHeading).toHaveFocus());
  expect(creations).toBe(0);
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  const summary = await screen.findByRole("heading", { name: "Practice complete" });
  await waitFor(() => expect(summary).toHaveFocus());
  await user.click(screen.getByRole("button", { name: "Next: Talking to and about groups" }));
  await expectNextConfirmation("Talking to and about groups");
  expect(creations).toBe(0);
  expect(localStorage.getItem(`astrid.practice.v1.run.${practiceId}`)).not.toBeNull();
  await user.click(screen.getByRole("button", { name: "Start practice" }));
  await waitFor(() => expect(creations).toBe(1));
  expect(localStorage.getItem(`astrid.practice.v1.run.${practiceId}`)).not.toBeNull();
});

it("offers S04 after S03 and preserves the completed S03 run when cancelled", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-er", planRevision: "module-one-er-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-er", planRevision: "module-one-er-1", title: "Using the verb to be",
    state: "completed", cursor: 6, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 6, completedItems: 6 },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  renderWithProviders(<Practice />);
  expect(await screen.findByRole("button", { name: "Repeat this session" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Next: Referring to one thing" }));
  await expectNextConfirmation("Referring to one thing");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(await screen.findByRole("heading", { name: "Practice complete" })).toBeVisible();
  expect(localStorage.getItem(`astrid.practice.v1.run.${practiceId}`)).not.toBeNull();
});

it("offers S05 after S04 without claiming a targeted review", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-things", planRevision: "module-one-things-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-things", planRevision: "module-one-things-1", title: "Referring to one thing",
    state: "completed", cursor: 4, itemCount: 4, currentExercise: null, introductionOpened: true,
    summary: {
      ...completedState().summary, plannedItems: 4, completedItems: 4,
      rows: ["selection", "recall"].map((assessmentMode) => ({
        label: assessmentMode === "selection" ? "One-thing reference selection" : "One-thing reference recall",
        targetSkillId: "G038", targetScopeId: "inanimate-singular-subject", assessmentMode,
        plannedItems: 2, attemptedItems: 2, advancedItems: 2, attemptCount: 2, retryCount: 0,
        firstOutcomes: outcomes, latestOutcomes: outcomes, firstWithSupport: 2, firstWithPriorExposure: 2,
        lessonOpenedItems: 0, hintOpenedItems: 0,
      })),
    },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);
  expect(await screen.findByRole("button", { name: "Repeat this session" })).toBeVisible();
  expect(screen.getByText("One-thing reference word selection")).toBeVisible();
  expect(screen.getByText("One-thing reference word recall")).toBeVisible();
  for (const name of ["One-thing reference selection", "One-thing reference recall"]) {
    const result = screen.getByRole("article", { name });
    expect(result).toHaveTextContent("2/2 continued");
    expect(result).toHaveTextContent("2 answers");
    expect(result).toHaveTextContent("0 retries");
  }
  expect(screen.getByRole("button", { name: "Next: Using present verb forms" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Start selected review" })).not.toBeInTheDocument();
});

it("offers S07 after S06 and S08 after S07", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-order", planRevision: "module-one-order-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  let completed = moduleOneState({
    focusId: "module-one-order", planRevision: "module-one-order-1", title: "Building subject-first statements",
    state: "completed", cursor: 6, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 6, completedItems: 6 },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  const view = renderWithProviders(<Practice />);

  await user.click(await screen.findByRole("button", { name: "Next: Saying what someone has" }));
  await expectNextConfirmation("Saying what someone has");
  await user.click(screen.getByRole("button", { name: "Cancel" }));
  expect(await screen.findByRole("heading", { name: "Practice complete" })).toBeVisible();

  view.unmount();
  completed = moduleOneState({
    focusId: "module-one-possession", planRevision: "module-one-possession-1", title: "Saying what someone has",
    state: "completed", cursor: 4, itemCount: 4, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 4, completedItems: 4 },
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  renderWithProviders(<Practice />);
  const next = await screen.findByRole("button", { name: "Next: Words for things you read" });
  await user.click(next);
  await expectNextConfirmation("Words for things you read");
});

it("labels S08 meaning selection and offers S09 next", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-reading-words", planRevision: "module-one-reading-words-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const targets = [
    ["Magazine (printed publication)", "L024", "L024-S01"],
    ["Book", "L014", "L014-S01"],
    ["Newspaper", "L015", "L015-S01"],
    ["Letter (written message)", "L018", "L018-S01"],
  ];
  const completed = moduleOneState({
    focusId: "module-one-reading-words", planRevision: "module-one-reading-words-1", title: "Words for things you read",
    state: "completed", cursor: 4, itemCount: 4, currentExercise: null, introductionOpened: true,
    summary: {
      ...completedState().summary, plannedItems: 4, completedItems: 4, attemptedItems: 4,
      rows: targets.map(([label, entryId, senseId]) => ({
        label, lexicalTarget: { entryId, senseId, facet: "meaning", direction: "en-da" },
        plannedItems: 1, attemptedItems: 1, advancedItems: 1, attemptCount: 1, retryCount: 0,
        firstOutcomes: outcomes, latestOutcomes: outcomes, firstWithSupport: 1, firstWithPriorExposure: 1,
        lessonOpenedItems: 0, hintOpenedItems: 0,
      })),
    },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  const user = userEvent.setup();
  renderWithProviders(<Practice />);

  expect(await screen.findAllByText("Meaning selection")).toHaveLength(4);
  for (const [label] of targets) expect(screen.getByRole("article", { name: label })).toBeVisible();
  expect(screen.queryByText("Written headword recall")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Next: Names, homes and languages" }));
  await expectNextConfirmation("Names, homes and languages");
});

it("offers S10 after the personal-statement session", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-personal", planRevision: "module-one-personal-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-personal", planRevision: "module-one-personal-1", title: "Names, homes and languages",
    state: "completed", cursor: 6, itemCount: 6, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 6, completedItems: 6, attemptedItems: 6 },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("button", { name: "Next: Using a verb after kan" })).toBeVisible();
  await userEvent.setup().click(screen.getByRole("button", { name: "Next: Using a verb after kan" }));
  await expectNextConfirmation("Using a verb after kan");
});

it("offers the first modal-meaning round after S10", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-ability", planRevision: "module-one-ability-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-ability", planRevision: "module-one-ability-1", title: "Using a verb after kan",
    state: "completed", cursor: 4, itemCount: 4, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 4, completedItems: 4, attemptedItems: 4 },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("button", { name: "Next: Expressing an intention" })).toBeVisible();
  await userEvent.setup().click(screen.getByRole("button", { name: "Next: Expressing an intention" }));
  await expectNextConfirmation("Expressing an intention");
});

it.each([
  ["module-one-volition", "Expressing an intention", "Understanding a requirement"],
  ["module-one-obligation", "Understanding a requirement", "Understanding permission"],
] as const)("offers the next separate modal round after %s", async (focusId, title, nextTitle) => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId, planRevision: `${focusId}-1`, seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId, planRevision: `${focusId}-1`, title,
    state: "completed", cursor: 2, itemCount: 2, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 2, completedItems: 2, attemptedItems: 2 },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("button", { name: `Next: ${nextTitle}` })).toBeVisible();
  await userEvent.setup().click(screen.getByRole("button", { name: `Next: ${nextTitle}` }));
  await expectNextConfirmation(nextTitle);
});

it("offers circumstances after the permission round", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-permission", planRevision: "module-one-permission-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-permission", planRevision: "module-one-permission-1", title: "Understanding permission",
    state: "completed", cursor: 2, itemCount: 2, currentExercise: null, introductionOpened: true,
    summary: { ...completedState().summary, plannedItems: 2, completedItems: 2, attemptedItems: 2 },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("button", { name: "Next: Adding when and where" })).toBeVisible();
  await userEvent.setup().click(screen.getByRole("button", { name: "Next: Adding when and where" }));
  await expectNextConfirmation("Adding when and where");
});

it("offers yes/no questions after circumstances", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-circumstances", planRevision: "module-one-circumstances-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-circumstances", planRevision: "module-one-circumstances-1", title: "Adding when and where",
    state: "completed", cursor: 4, itemCount: 4, currentExercise: null, introductionOpened: true,
    summary: {
      ...completedState().summary, plannedItems: 4, completedItems: 4, attemptedItems: 4,
      rows: [{
        label: "One final circumstance — constituent order", targetSkillId: "G016",
        targetScopeId: "one-final-circumstance", assessmentMode: "constituent-order", assessmentRole: "primary",
        plannedItems: 4, attemptedItems: 4, advancedItems: 4, attemptCount: 4, retryCount: 0,
        firstOutcomes: { ...outcomes, fullyMet: 4, targetMet: 4, targetNotMet: 0 },
        latestOutcomes: { ...outcomes, fullyMet: 4, targetMet: 4, targetNotMet: 0 },
        firstWithSupport: 4, firstWithPriorExposure: 4,
        lessonOpenedItems: 0, hintOpenedItems: 0,
      }],
    },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("button", { name: "Next: Asking yes or no questions" })).toBeVisible();
  expect(screen.getByText("Constituent order", { exact: true })).toBeVisible();
  await userEvent.setup().click(screen.getByRole("button", { name: "Next: Asking yes or no questions" }));
  await expectNextConfirmation("Asking yes or no questions");
});

it("stops the explicit sequence after yes/no questions", async () => {
  saveRunRecovery({
    ownerSessionId: owner, practiceSessionId: practiceId,
    focusId: "module-one-questions", planRevision: "module-one-questions-1", seed: 47,
  });
  window.history.replaceState(null, "", `/practice?session=${practiceId}`);
  const completed = moduleOneState({
    focusId: "module-one-questions", planRevision: "module-one-questions-1", title: "Asking yes or no questions",
    state: "completed", cursor: 4, itemCount: 4, currentExercise: null, introductionOpened: true,
    summary: {
      ...completedState().summary, plannedItems: 4, completedItems: 4, attemptedItems: 4,
      rows: [{
        label: "Neutral positive yes/no question — constituent order", targetSkillId: "G018",
        targetScopeId: "neutral-positive-yes-no", assessmentMode: "constituent-order", assessmentRole: "primary",
        plannedItems: 4, attemptedItems: 4, advancedItems: 4, attemptCount: 4, retryCount: 0,
        firstOutcomes: { ...outcomes, fullyMet: 4, targetMet: 4, targetNotMet: 0 },
        latestOutcomes: { ...outcomes, fullyMet: 4, targetMet: 4, targetNotMet: 0 },
        firstWithSupport: 4, firstWithPriorExposure: 4,
        lessonOpenedItems: 0, hintOpenedItems: 0,
      }],
    },
  });
  vi.stubGlobal("fetch", vi.fn(async (path: string) => {
    if (path.endsWith("practice-context")) return json(context());
    if (path.includes("/practice-sessions/")) return json(completed);
    throw new Error(`Unexpected ${path}`);
  }));
  renderWithProviders(<Practice />);

  expect(await screen.findByRole("button", { name: "Repeat this session" })).toBeVisible();
  expect(screen.getByText("Question order", { exact: true })).toBeVisible();
  expect(screen.queryByRole("button", { name: /^Next:/ })).not.toBeInTheDocument();
});
