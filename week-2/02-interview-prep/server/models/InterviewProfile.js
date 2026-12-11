import mongoose from "mongoose";
import { EXPERIENCE_LEVELS, LIMITS } from "../domain/validation.js";

const schema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: LIMITS.role },
    experienceLevel: { type: String, enum: EXPERIENCE_LEVELS, required: true },
    topics: {
      type: [{ type: String, trim: true, maxlength: LIMITS.topic }],
      validate: (v) => v.length > 0 && v.every((t) => t.length > 0),
    },
  },
  { timestamps: true },
);
export default mongoose.model("InterviewProfile", schema);
