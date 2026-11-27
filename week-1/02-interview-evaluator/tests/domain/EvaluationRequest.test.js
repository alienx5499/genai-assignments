import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createEvaluationRequest,
  MAX_ANSWER_LENGTH,
  MAX_TOPIC_LENGTH,
} from "../../src/domain/interview/EvaluationRequest.js";

describe("createEvaluationRequest (Pure Domain Validation)", () => {
  it("normalizes and freezes valid evaluation input without mutating caller object", () => {
    const raw = {
      topic: "  JavaScript  ",
      difficulty: "  beginner ",
      question: "  What is a closure in JavaScript? ",
      candidateAnswer: "  A closure is when a function is inside another function. ",
    };
    const snapshot = { ...raw };

    const result = createEvaluationRequest(raw);

    assert.equal(result.ok, true);
    assert.deepEqual(result.value, {
      topic: "JavaScript",
      difficulty: "beginner",
      question: "What is a closure in JavaScript?",
      candidateAnswer: "A closure is when a function is inside another function.",
      referenceAnswer: undefined,
    });
    assert.equal(Object.isFrozen(result.value), true);
    assert.deepEqual(raw, snapshot);
  });

  it("supports optional referenceAnswer bonus field", () => {
    const result = createEvaluationRequest({
      topic: "JavaScript",
      difficulty: "intermediate",
      question: "Explain closures.",
      candidateAnswer: "A function with preserved lexical scope.",
      referenceAnswer: "  A closure bundles a function with its surrounding lexical environment. ",
    });

    assert.equal(result.ok, true);
    assert.equal(
      result.value.referenceAnswer,
      "A closure bundles a function with its surrounding lexical environment.",
    );
  });

  it("rejects non-object payloads and missing/blank required fields", () => {
    for (const badPayload of [null, undefined, [], "string", 10]) {
      const res = createEvaluationRequest(badPayload);
      assert.equal(res.ok, false);
      assert.equal(res.error.code, "VALIDATION_ERROR");
    }

    const base = {
      topic: "JavaScript",
      difficulty: "beginner",
      question: "What is a closure?",
      candidateAnswer: "Lexical scope.",
    };

    for (const field of ["topic", "difficulty", "question", "candidateAnswer"]) {
      const blankRes = createEvaluationRequest({ ...base, [field]: "   " });
      assert.equal(blankRes.ok, false);
      assert.equal(blankRes.error.field, field);

      const nonStringRes = createEvaluationRequest({ ...base, [field]: 123 });
      assert.equal(nonStringRes.ok, false);
      assert.equal(nonStringRes.error.field, field);
    }
  });

  it("rejects invalid optional referenceAnswer or oversized fields", () => {
    const blankRef = createEvaluationRequest({
      topic: "JavaScript",
      difficulty: "beginner",
      question: "What is a closure?",
      candidateAnswer: "Lexical scope.",
      referenceAnswer: "   ",
    });
    assert.equal(blankRef.ok, false);
    assert.equal(blankRef.error.field, "referenceAnswer");

    const tooLongTopic = createEvaluationRequest({
      topic: "x".repeat(MAX_TOPIC_LENGTH + 1),
      difficulty: "beginner",
      question: "Q",
      candidateAnswer: "A",
    });
    assert.equal(tooLongTopic.ok, false);

    const tooLongAnswer = createEvaluationRequest({
      topic: "JS",
      difficulty: "beginner",
      question: "Q",
      candidateAnswer: "x".repeat(MAX_ANSWER_LENGTH + 1),
    });
    assert.equal(tooLongAnswer.ok, false);
  });
});
