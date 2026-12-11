import mongoose from "mongoose";
import { LIMITS } from "../domain/validation.js";

const schema = new mongoose.Schema({
  profileId: { type: mongoose.Schema.Types.ObjectId, ref: "InterviewProfile", required: true, index: true },
  question: { type: String, required: true, trim: true, maxlength: LIMITS.question },
  answer: { type: String, required: true, trim: true, maxlength: LIMITS.answer },
  feedback: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});
export default mongoose.model("AnswerReview", schema);
