import mongoose from "mongoose";

// conversationId references Conversation._id by value; MongoDB does not enforce it.
const schema = new mongoose.Schema(
  {
    conversationId: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);
schema.index({ conversationId: 1, createdAt: 1, _id: 1 });

export const Message = mongoose.model("Message", schema);
