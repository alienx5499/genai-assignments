import { ValidationError } from "../errors/DomainErrors.js";

export const MAX_TOPIC_LENGTH = 120;
const MAX_DIFFICULTY_LENGTH = 60;
const MAX_QUESTION_LENGTH = 1500;
export const MAX_ANSWER_LENGTH = 4000;

/**
 * Validates a required bounded non-empty string field without mutating input.
 *
 * @param {unknown} value
 * @param {string} fieldName
 * @param {number} maxLength
 * @returns {{ ok: true, value: string } | { ok: false, error: ValidationError }}
 */
function parseRequiredText(value, fieldName, maxLength) {
  if (typeof value !== "string") {
    return {
      ok: false,
      error: new ValidationError(`${fieldName} must be a non-empty string`, fieldName),
    };
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: new ValidationError(`${fieldName} cannot be blank`, fieldName),
    };
  }

  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: new ValidationError(`${fieldName} must not exceed ${maxLength} characters`, fieldName),
    };
  }

  return { ok: true, value: trimmed };
}

/**
 * Validates an optional reference answer if provided.
 *
 * @param {unknown} value
 * @returns {{ ok: true, value: string | undefined } | { ok: false, error: ValidationError }}
 */
function parseOptionalReferenceAnswer(value) {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  return parseRequiredText(value, "referenceAnswer", MAX_ANSWER_LENGTH);
}

/**
 * Creates an immutable EvaluationRequest value object or returns a ValidationError.
 *
 * @param {unknown} rawInput
 * @returns {{ ok: true, value: Readonly<{ topic: string, difficulty: string, question: string, candidateAnswer: string, referenceAnswer: string | undefined }> } | { ok: false, error: ValidationError }}
 */
export function createEvaluationRequest(rawInput) {
  if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
    return {
      ok: false,
      error: new ValidationError("Request body must be a JSON object"),
    };
  }

  const topicResult = parseRequiredText(rawInput.topic, "topic", MAX_TOPIC_LENGTH);
  if (!topicResult.ok) {
    return topicResult;
  }

  const difficultyResult = parseRequiredText(
    rawInput.difficulty,
    "difficulty",
    MAX_DIFFICULTY_LENGTH,
  );
  if (!difficultyResult.ok) {
    return difficultyResult;
  }

  const questionResult = parseRequiredText(rawInput.question, "question", MAX_QUESTION_LENGTH);
  if (!questionResult.ok) {
    return questionResult;
  }

  const answerResult = parseRequiredText(
    rawInput.candidateAnswer,
    "candidateAnswer",
    MAX_ANSWER_LENGTH,
  );
  if (!answerResult.ok) {
    return answerResult;
  }

  const referenceResult = parseOptionalReferenceAnswer(rawInput.referenceAnswer);
  if (!referenceResult.ok) {
    return referenceResult;
  }

  return {
    ok: true,
    value: Object.freeze({
      topic: topicResult.value,
      difficulty: difficultyResult.value,
      question: questionResult.value,
      candidateAnswer: answerResult.value,
      referenceAnswer: referenceResult.value,
    }),
  };
}
