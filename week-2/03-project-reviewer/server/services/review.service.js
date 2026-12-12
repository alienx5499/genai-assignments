import { NotFoundError, ConflictError } from "../errors.js";
import { assertObjectId } from "../domain/validation.js";
import { newDraft, approvalChanges } from "../domain/review.js";
import { buildSystemPrompt, buildUserPrompt } from "../prompts/reviewPrompt.js";

export function createReviewService({ repos, llm }) {
  const { rubrics, submissions, reviews } = repos;

  async function requireSubmission(id) {
    const submission = await submissions.findById(assertObjectId(id, "submission id"));
    if (!submission) throw new NotFoundError("Submission not found");
    return submission;
  }

  return {
    async generateDraft(submissionId) {
      const submission = await requireSubmission(submissionId);
      const rubric = await rubrics.findById(String(submission.rubricId));
      if (!rubric) throw new NotFoundError("Rubric not found");
      const text = await llm.generateText({
        system: buildSystemPrompt(rubric),
        user: buildUserPrompt(submission),
      });
      // Always a new review: an approved one is never touched.
      return reviews.create(newDraft(submission._id, text));
    },

    async listForSubmission(submissionId) {
      const submission = await requireSubmission(submissionId);
      return reviews.listBySubmission(submission._id);
    },

    async approve(reviewId, finalFeedback) {
      const review = await reviews.findById(assertObjectId(reviewId, "review id"));
      if (!review) throw new NotFoundError("Review not found");
      const changes = approvalChanges(review, finalFeedback);
      const approved = await reviews.approve(review._id, changes);
      if (!approved) throw new ConflictError("Review is already approved");
      await submissions.markReviewed(review.submissionId);
      return approved;
    },
  };
}
