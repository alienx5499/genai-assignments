import mongoose from "mongoose";
import { LIMITS } from "../domain/limits.js";

const submissionSchema = new mongoose.Schema(
  {
    rubricId: { type: mongoose.Schema.Types.ObjectId, ref: "Rubric", required: true },
    projectName: { type: String, required: true, trim: true, maxlength: LIMITS.projectName },
    summary: { type: String, required: true, trim: true, maxlength: LIMITS.summary },
    codeExcerpt: { type: String, trim: true, maxlength: LIMITS.codeExcerpt },
    status: { type: String, enum: ["pending", "reviewed"], default: "pending" },
  },
  { timestamps: true },
);

export default mongoose.model("Submission", submissionSchema);
