import { ConflictError } from "../errors.js";
import { validateFinalFeedback } from "./validation.js";

export const REVIEW_STATUS = { draft: "draft", approved: "approved" };

export function newDraft(submissionId, draftFeedback) {
  return { submissionId, draftFeedback, status: REVIEW_STATUS.draft };
}

// Returns the fields to persist; throws if the review cannot be approved.
export function approvalChanges(review, finalFeedback) {
  if (review.status === REVIEW_STATUS.approved) throw new ConflictError("Review is already approved");
  return { finalFeedback: validateFinalFeedback(finalFeedback), status: REVIEW_STATUS.approved };
}
