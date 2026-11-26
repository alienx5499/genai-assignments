import { GoogleGenAI } from "@google/genai";

/**
 * Creates a single reusable GoogleGenAI SDK client configured with request timeouts.
 *
 * @param {Readonly<{ apiKey: string, timeoutMs: number }>} config
 * @returns {GoogleGenAI}
 */
export function createGeminiClient(config) {
  return new GoogleGenAI({
    apiKey: config.apiKey,
    httpOptions: { timeout: config.timeoutMs },
  });
}
