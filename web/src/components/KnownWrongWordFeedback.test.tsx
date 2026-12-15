import { MantineProvider } from "@mantine/core";
import { render, screen } from "@testing-library/react";
import type { Attempt, Exercise } from "../api/models";
import { state } from "../test/practiceFixtures";
import FeedbackPanel from "./FeedbackPanel";

const knownWrongAttempt: Attempt = {
  attemptId: "attempt-1",
  exerciseId: "exercise-1",
  targetSatisfaction: "not-met",
  linguisticStatus: "acceptable",
  linguisticScope: "danish-word-form",
  responseConstraintStatus: "met",
  issues: [{
    code: "INTRODUCED_REFERENCE_REQUIRED",
    message: "The introduced word refers to a different stated role.",
  }],
  feedback: "That is an introduced subject word, but it does not match the stated reference.",
  completedSentence: "jeg",
  evaluationRevision: "evaluation-8",
  hintUsed: false,
  retryNumber: 1,
  createdAt: 0,
};

const subjectExercise = { ...state().currentExercise, formatId: "E017" } as unknown as Exercise;

describe("known wrong word feedback", () => {
  it("labels the submitted and expected words for a known subject-reference mismatch", () => {
    render(
      <MantineProvider env="test">
        <FeedbackPanel attempt={knownWrongAttempt} exercise={subjectExercise} submittedAnswer="du" />
      </MantineProvider>,
    );

    expect(screen.getByText("Your answer").nextElementSibling).toHaveTextContent("du");
    expect(screen.getByText("Expected answer").nextElementSibling).toHaveTextContent("jeg");
    expect(screen.getAllByText("jeg")).toHaveLength(1);
    expect(screen.getByText(/try again to answer this activity, or continue with this saved result/i)).toBeVisible();
  });

  it("does not expose expected evidence for an unclassified response", () => {
    render(
      <MantineProvider env="test">
        <FeedbackPanel
          attempt={{
            ...knownWrongAttempt,
            targetSatisfaction: "unevaluable",
            linguisticStatus: "unknown",
            completedSentence: "",
            issues: [],
          }}
          exercise={subjectExercise}
          submittedAnswer="måske"
        />
      </MantineProvider>,
    );

    expect(screen.queryByText("Expected answer")).not.toBeInTheDocument();
    expect(screen.queryByText(/continue with this saved result/i)).not.toBeInTheDocument();
  });
});
