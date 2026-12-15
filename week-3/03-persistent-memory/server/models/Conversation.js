import mongoose from "mongoose";

// _id is the conversation ID string chosen by the client (not an ObjectId).
const schema = new mongoose.Schema(
  { _id: { type: String, required: true }, title: { type: String, required: true, maxlength: 100 } },
  { timestamps: true, versionKey: false },
);

export const Conversation = mongoose.model("Conversation", schema);
