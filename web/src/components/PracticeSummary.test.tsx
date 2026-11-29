import { MantineProvider } from "@mantine/core";
import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { PracticeSession } from "../api/models";
import { completedState, outcomes } from "../test/practiceFixtures";
import PracticeSummary from "./PracticeSummary";

it("presents a truthful latest result and keeps overlapping answer checks in a disclosure", async () => {
  const baseline = completedState();
  const row = {
    label: "p3-home-direction",
    targetSkillId: "G005",
    targetScopeId: "p3-home-direction",
    assessmentMode: "selection",
    plannedItems: 2,
    attemptedItems: 2,
    advancedItems: 2,
    attemptCount: 3,
    retryCount: 1,
    firstOutcomes: { ...outcomes, fullyMet: 1, targetMet: 2, targetNotMet: 0 },
    latestOutcomes: { ...outcomes, fullyMet: 2, targetMet: 2, targetNotMet: 0 },
    firstWithSupport: 1,
    firstWithPriorExposure: 1,
    lessonOpenedItems: 1,
    hintOpenedItems: 0,
  };
  const session = {
    ...baseline,
    summary: { ...baseline.summary, attemptedItems: 2, completedItems: 2, attemptCount: 3, retryCount: 1, rows: [row] },
  } as unknown as PracticeSession;
  const onToggleTarget = vi.fn();
  const user = userEvent.setup();

  render(
    <MantineProvider env="test">
      <PracticeSummary
        session={session}
        headingRef={createRef()}
        selectedTargets={new Set()}
        busy={false}
        onToggleTarget={onToggleTarget}
        onStartReview={vi.fn()}
      />
    </MantineProvider>,
  );

  const article = screen.getByRole("article", { name: "Going home" });
  expect(within(article).getByRole("heading", { name: "Going home" })).toBeVisible();
  expect(article).toHaveTextContent("2 of 2 answers met all checks");
  expect(article).toHaveTextContent("First answers: 1 of 2 met all checks");

  const disclosure = within(article).getByText("Answer details").closest("details");
  expect(disclosure).not.toHaveAttribute("open");
  await user.click(within(article).getByText("Answer details"));
  expect(disclosure).toHaveAttribute("open");
  expect(article).toHaveTextContent("The same answer can appear in more than one check below.");
  expect(article).toHaveTextContent("2 target met");
  expect(article).toHaveTextContent("1 first answer used support");
  expect(article).toHaveTextContent("1 first answer with possible earlier exposure");
  expect(article).toHaveTextContent("Lesson support opened for 1 item; hints opened for 0 items.");

  await user.click(within(article).getByRole("checkbox", { name: "Review Going home" }));
  expect(onToggleTarget).toHaveBeenCalledWith("grammar:G005:p3-home-direction:selection", true);
});

it("uses recorded answers as the denominator when planned items were not attempted", () => {
  const baseline = completedState() as unknown as PracticeSession;
  const row = {
    ...baseline.summary.rows[0]!,
    plannedItems: 3,
    attemptedItems: 1,
    advancedItems: 1,
    latestOutcomes: { ...outcomes, fullyMet: 1, targetNotMet: 0 },
  };
  const session = {
    ...baseline,
    summary: { ...baseline.summary, rows: [row] },
  } as unknown as PracticeSession;

  render(
    <MantineProvider env="test">
      <PracticeSummary
        session={session}
        headingRef={createRef()}
        selectedTargets={new Set()}
        busy={false}
        onToggleTarget={vi.fn()}
        onStartReview={vi.fn()}
      />
    </MantineProvider>,
  );

  expect(screen.getByRole("article", { name: "book · meaning" })).toHaveTextContent(
    "1 of 1 answer met all checks",
  );
});
