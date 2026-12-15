import { Conversation } from "../models/Conversation.js";
import { Message } from "../models/Message.js";
import { makeTitle } from "../domain/conversation.js";

// Same store port as the Map version, plus list(). All methods return promises.
export function createMongoStore() {
  return {
    // Only this conversation's messages, oldest first (_id breaks timestamp ties), as plain { role, content }.
    history: (id) =>
      Message.find({ conversationId: id }).sort({ createdAt: 1, _id: 1 }).select("role content -_id").lean(),

    // Two writes, not a transaction: if the second fails the conversation row exists without its messages.
    async saveTurn(id, prompt, response) {
      await Conversation.updateOne({ _id: id }, { $setOnInsert: { title: makeTitle(prompt) } }, { upsert: true });
      await Message.insertMany([
        { conversationId: id, role: "user", content: prompt },
        { conversationId: id, role: "assistant", content: response },
      ]);
    },

    async clear(id) {
      await Message.deleteMany({ conversationId: id });
      await Conversation.deleteOne({ _id: id });
    },

    async list() {
      const rows = await Conversation.find().sort({ updatedAt: -1, _id: 1 }).select("title updatedAt").lean();
      return rows.map(({ _id, title, updatedAt }) => ({ id: _id, title, updatedAt }));
    },
  };
}
