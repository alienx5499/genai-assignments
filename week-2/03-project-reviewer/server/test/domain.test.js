import test from "node:test";
import assert from "node:assert/strict";
import { newDraft, approvalChanges } from "../domain/review.js";
import { validateRubric, validateSubmission, validateFinalFeedback, assertObjectId } from "../domain/validation.js";
import { LIMITS } from "../domain/limits.js";
import { ValidationError, ConflictError } from "../errors.js";
import { rubricBody } from "./helpers.js";

const ID = "a".repeat(24);

test("new review starts as an unapproved draft with no final feedback", () => {
  const d = newDraft(ID, "text");
  assert.equal(d.status, "draft");
  assert.equal(d.finalFeedback, undefined);
});

test("approving a draft returns trimmed finalFeedback and approved status", () => {
  assert.deepEqual(approvalChanges({ status: "draft" }, "  Good work  "), { finalFeedback: "Good work", status: "approved" });
});

test("approving an approved review is a conflict", () => {
  assert.throws(() => approvalChanges({ status: "approved" }, "x"), ConflictError);
});

test("blank finalFeedback is rejected", () => {
  assert.throws(() => approvalChanges({ status: "draft" }, "   "), ValidationError);
  assert.throws(() => validateFinalFeedback(undefined), ValidationError);
});

test("rubric needs criteria", () => {
  assert.throws(() => validateRubric({ ...rubricBody, criteria: [] }), /criterion/);
  assert.throws(() => validateRubric({ ...rubricBody, criteria: undefined }), ValidationError);
  assert.throws(() => validateRubric({ ...rubricBody, criteria: [{ name: "a" }] }), ValidationError);
  assert.equal(validateRubric(rubricBody).criteria.length, 1);
});

test("text length limits are enforced", () => {
  assert.throws(() => validateRubric({ ...rubricBody, title: "x".repeat(LIMITS.title + 1) }), /at most/);
  assert.throws(() => validateSubmission({ rubricId: ID, projectName: "p", summary: "x".repeat(LIMITS.summary + 1) }), /summary/);
  assert.throws(() => validateFinalFeedback("x".repeat(LIMITS.feedback + 1)), /at most/);
});

test("codeExcerpt is optional, summary is not", () => {
  assert.equal(validateSubmission({ rubricId: ID, projectName: "p", summary: "s" }).codeExcerpt, undefined);
  assert.throws(() => validateSubmission({ rubricId: ID, projectName: "p" }), /summary/);
});

test("object ids are checked", () => {
  assert.throws(() => assertObjectId("nope"), ValidationError);
  assert.throws(() => assertObjectId(undefined), ValidationError);
  assert.equal(assertObjectId(ID), ID);
});
