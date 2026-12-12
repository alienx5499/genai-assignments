import { ValidationError } from "../errors.js";
import { LIMITS } from "./limits.js";

const OBJECT_ID = /^[0-9a-f]{24}$/i;

export function assertObjectId(id, label = "id") {
  if (typeof id !== "string" || !OBJECT_ID.test(id)) throw new ValidationError(`Invalid ${label}`);
  return id;
}

function text(value, field, max, { required = true } = {}) {
  const v = typeof value === "string" ? value.trim() : "";
  if (!v) {
    if (required) throw new ValidationError(`${field} is required`);
    return undefined;
  }
  if (v.length > max) throw new ValidationError(`${field} must be at most ${max} characters`);
  return v;
}

export function validateRubric(input = {}) {
  const { criteria } = input;
  if (!Array.isArray(criteria) || criteria.length === 0) throw new ValidationError("At least one criterion is required");
  if (criteria.length > LIMITS.criteriaMax) throw new ValidationError(`At most ${LIMITS.criteriaMax} criteria allowed`);
  return {
    title: text(input.title, "title", LIMITS.title),
    criteria: criteria.map((c, i) => ({
      name: text(c?.name, `criteria[${i}].name`, LIMITS.criterionName),
      description: text(c?.description, `criteria[${i}].description`, LIMITS.criterionDescription),
    })),
    assignmentInstructions: text(input.assignmentInstructions, "assignmentInstructions", LIMITS.instructions),
  };
}

export function validateSubmission(input = {}) {
  return {
    rubricId: assertObjectId(input.rubricId, "rubricId"),
    projectName: text(input.projectName, "projectName", LIMITS.projectName),
    summary: text(input.summary, "summary", LIMITS.summary),
    codeExcerpt: text(input.codeExcerpt, "codeExcerpt", LIMITS.codeExcerpt, { required: false }),
    status: "pending",
  };
}

export function validateFinalFeedback(value) {
  return text(value, "finalFeedback", LIMITS.feedback);
}
