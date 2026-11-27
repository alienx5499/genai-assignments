import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { EvaluateAnswerUseCase } from "../../src/application/interview/EvaluateAnswerUseCase.js";
import { UpstreamModelError, ValidationError } from "../../src/domain/errors/DomainErrors.js";

describe("EvaluateAnswerUseCase", () => {
  it("fails fast with ValidationError and never calls model on invalid input", async () => {
    let calls = 0;
    const useCase = new EvaluateAnswerUseCase({
      async evaluate() {
        calls += 1;
        return "Score: 5/10";
      },
    });

    await assert.rejects(
      () =>
        useCase.execute({
          topic: "JavaScript",
          difficulty: "beginner",
          question: "What is a closure?",
          candidateAnswer: "",
        }),
      ValidationError,
    );
    assert.equal(calls, 0);
  });

  it("returns trimmed evaluation text when model succeeds", async () => {
    const useCase = new EvaluateAnswerUseCase({
      async evaluate() {
        return "  Score: 8/10\nVerdict: Mostly correct  ";
      },
    });

    const result = await useCase.execute({
      topic: "JavaScript",
      difficulty: "beginner",
      question: "What is a closure?",
      candidateAnswer: "A function retaining access to outer lexical scope.",
    });

    assert.deepEqual(result, {
      response: "Score: 8/10\nVerdict: Mostly correct",
    });
  });

  it("throws UpstreamModelError when model returns empty output", async () => {
    const useCase = new EvaluateAnswerUseCase({
      async evaluate() {
        return "   ";
      },
    });

    await assert.rejects(
      () =>
        useCase.execute({
          topic: "JavaScript",
          difficulty: "beginner",
          question: "What is a closure?",
          candidateAnswer: "A nested function.",
        }),
      UpstreamModelError,
    );
  });
});
