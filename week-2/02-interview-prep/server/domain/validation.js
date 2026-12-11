import { InputError } from "../errors.js";

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];
export const RUBRICS = ["conceptual", "coding"];
export const LIMITS = {
  role: 100,
  topic: 60,
  maxTopics: 20,
  question: 500,
  answer: 4000,
  minCount: 1,
  maxCount: 10,
};

function text(value, field, max) {
  if (typeof value !== "string" || !value.trim())
    throw new InputError(`${field} is required`);
  const trimmed = value.trim();
  if (trimmed.length > max)
    throw new InputError(`${field} must be at most ${max} characters`);
  return trimmed;
}

export function parseObjectId(value, field = "id") {
  if (typeof value !== "string" || !/^[0-9a-f]{24}$/i.test(value))
    throw new InputError(`${field} is not a valid id`);
  return value;
}

export function parseProfileInput(body) {
  const { role, experienceLevel, topics } = body ?? {};
  if (!EXPERIENCE_LEVELS.includes(experienceLevel))
    throw new InputError(
      `experienceLevel must be one of ${EXPERIENCE_LEVELS.join(", ")}`,
    );
  if (!Array.isArray(topics) || !topics.length || topics.length > LIMITS.maxTopics)
    throw new InputError(`topics must have 1 to ${LIMITS.maxTopics} items`);
  return {
    role: text(role, "role", LIMITS.role),
    experienceLevel,
    topics: topics.map((t) => text(t, "topic", LIMITS.topic)),
  };
}

export function parseGenerateInput(body) {
  const { profileId, questionCount } = body ?? {};
  if (
    !Number.isInteger(questionCount) ||
    questionCount < LIMITS.minCount ||
    questionCount > LIMITS.maxCount
  )
    throw new InputError(
      `questionCount must be an integer from ${LIMITS.minCount} to ${LIMITS.maxCount}`,
    );
  return { profileId: parseObjectId(profileId, "profileId"), questionCount };
}

export function parseReviewInput(body) {
  const { profileId, question, answer, rubric = "conceptual" } = body ?? {};
  if (!RUBRICS.includes(rubric))
    throw new InputError(`rubric must be one of ${RUBRICS.join(", ")}`);
  return {
    profileId: parseObjectId(profileId, "profileId"),
    question: text(question, "question", LIMITS.question),
    answer: text(answer, "answer", LIMITS.answer),
    rubric,
  };
}
