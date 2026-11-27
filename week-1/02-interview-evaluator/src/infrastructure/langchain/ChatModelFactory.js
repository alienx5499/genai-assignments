import { ChatGoogle } from "@langchain/google";

/**
 * Creates a single reusable LangChain ChatGoogle model client outside request handlers.
 *
 * @param {Readonly<{ apiKey: string, model: string, temperature: number, maxOutputTokens: number }>} config
 * @returns {ChatGoogle}
 */
export function createChatModel(config) {
  return new ChatGoogle({
    model: config.model,
    apiKey: config.apiKey,
    temperature: config.temperature,
    maxOutputTokens: config.maxOutputTokens,
    maxRetries: 2,
  });
}
