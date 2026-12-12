import mongoose from "mongoose";
import { LIMITS } from "../domain/limits.js";

const reviewSchema = new mongoose.Schema(
  {
    submissionId: { type: mongoose.Schema.Types.ObjectId, ref: "Submission", required: true, index: true },
    draftFeedback: { type: String, required: true, maxlength: LIMITS.feedback },
    finalFeedback: { type: String, maxlength: LIMITS.feedback },
    status: { type: String, enum: ["draft", "approved"], default: "draft" },
  },
  { timestamps: true },
);

export default mongoose.model("Review", reviewSchema);
