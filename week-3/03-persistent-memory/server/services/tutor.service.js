import { NotFoundError } from "../errors.js";
import { buildMessages } from "../domain/conversation.js";
import { TUTOR_SYSTEM_PROMPT } from "../prompts/tutorPrompt.js";

// llm: (messages) => Promise<string>. store: see repositories/mongoStore.js.
export function createTutorService({ llm, store }) {
  return {
    async chat(conversationId, prompt) {
      const history = await store.history(conversationId);
      const response = await llm(buildMessages(TUTOR_SYSTEM_PROMPT, history, prompt));
      await store.saveTurn(conversationId, prompt, response); // only after a non-empty reply
      return response;
    },
    clear: (conversationId) => store.clear(conversationId),
    listConversations: () => store.list(),
    async messages(conversationId) {
      const messages = await store.history(conversationId);
      if (!messages.length) throw new NotFoundError("Conversation not found"); // a conversation exists once it has a stored turn
      return messages;
    },
  };
}
