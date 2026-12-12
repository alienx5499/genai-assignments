import mongoose from "mongoose";
import { LIMITS } from "../domain/limits.js";

const criterion = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: LIMITS.criterionName },
    description: { type: String, required: true, trim: true, maxlength: LIMITS.criterionDescription },
  },
  { _id: false },
);

const rubricSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: LIMITS.title },
    criteria: {
      type: [criterion],
      validate: [(v) => v.length > 0 && v.length <= LIMITS.criteriaMax, "criteria must have 1 to 10 items"],
    },
    assignmentInstructions: { type: String, required: true, trim: true, maxlength: LIMITS.instructions },
  },
  { timestamps: true },
);

export default mongoose.model("Rubric", rubricSchema);
