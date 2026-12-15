import { parseChatInput, parseConversationId } from "../domain/conversation.js";

export const tutorController = (service) => ({
  async chat(req, res) {
    const { conversationId, prompt } = parseChatInput(req.body);
    res.json({ conversationId, response: await service.chat(conversationId, prompt) });
  },
  async clear(req, res) {
    await service.clear(parseConversationId(req.params.id));
    res.status(204).end();
  },
  list: async (req, res) => res.json(await service.listConversations()),
  async messages(req, res) {
    const conversationId = parseConversationId(req.params.id);
    res.json({ conversationId, messages: await service.messages(conversationId) });
  },
});
