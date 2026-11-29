import { MantineProvider } from "@mantine/core";
import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import type { PracticeSession } from "../api/models";
import { completedState, outcomes } from "../test/practiceFixtures";
import PracticeSummary from "./PracticeSummary";

function readingRow(label: string, readingRole: "subject" | "object" | "action" | "destination" | "static-location" | "last-event", advancedItems: number) {
  return {
    label, readingTarget: { facet: "explicit-fact" as const }, readingRole,
    plannedItems: 1, attemptedItems: 1, advancedItems, attemptCount: 1, retryCount: 0,
    firstOutcomes: outcomes, latestOutcomes: outcomes, firstWithSupport: 0, firstWithPriorExposure: 1,
    lessonOpenedItems: 0, hintOpenedItems: 0,
  };
}

it("keeps P2 subject and chronology facts separate and reports their actual continued counts", () => {
  const baseline = completedState();
  const session = {
    ...baseline,
    focusId: "vocabulary-p2-s4", planRevision: "vocabulary-p2-s4-1", title: "Buying and paying",
    introductionRequired: true,
    summary: {
      ...baseline.summary,
      rows: [
        readingRow("Explicit subject fact", "subject", 1),
        readingRow("Explicit last-event fact", "last-event", 0),
      ],
    },
  } as unknown as PracticeSession;
  render(
    <MantineProvider env="test">
      <PracticeSummary session={session} headingRef={createRef()} selectedTargets={new Set()} busy={false}
        onToggleTarget={vi.fn()} onStartReview={vi.fn()} onRepeat={vi.fn()} />
    </MantineProvider>,
  );

  expect(screen.getAllByText("Reading comprehension")).toHaveLength(2);
  expect(screen.getByRole("article", { name: "Who does the action" })).toHaveTextContent("1/1 continued");
  expect(screen.getByRole("article", { name: "What happens last" })).toHaveTextContent("0/1 continued");
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});

it("keeps every P3 reading role visible as its own fact result", () => {
  const baseline = completedState();
  const roles = ["subject", "object", "action", "destination", "static-location"] as const;
  const session = {
    ...baseline,
    focusId: "vocabulary-p3-s6", planRevision: "vocabulary-p3-s6-1", title: "A change and the pharmacy",
    introductionRequired: true,
    summary: { ...baseline.summary, rows: roles.map((role) => readingRow(`Explicit ${role} fact`, role, 1)) },
  } as unknown as PracticeSession;
  render(
    <MantineProvider env="test">
      <PracticeSummary session={session} headingRef={createRef()} selectedTargets={new Set()} busy={false}
        onToggleTarget={vi.fn()} onStartReview={vi.fn()} onRepeat={vi.fn()} />
    </MantineProvider>,
  );

  for (const title of ["Who does the action", "The thing named in the text", "What happens in the text",
    "Where someone is going", "Where someone is"]) {
    expect(screen.getByRole("article", { name: title })).toBeVisible();
  }
  expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
});
