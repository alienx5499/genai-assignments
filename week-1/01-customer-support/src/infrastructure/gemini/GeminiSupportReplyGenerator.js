import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";

/**
 * Infrastructure adapter for generating support replies via the native Gemini SDK.
 */
export class GeminiSupportReplyGenerator {
  /**
   * @param {import("@google/genai").GoogleGenAI} aiClient - Reusable Gemini SDK client.
   * @param {string} model - Configured Gemini model identifier.
   */
  constructor(aiClient, model) {
    if (!aiClient?.models || typeof aiClient.models.generateContent !== "function") {
      throw new TypeError("aiClient must be a valid GoogleGenAI instance");
    }
    if (typeof model !== "string" || !model.trim()) {
      throw new TypeError("model must be a non-empty string");
    }
    this.aiClient = aiClient;
    this.model = model.trim();
  }

  /**
   * Sends the structured system instruction and user prompt to Gemini.
   *
   * @param {Readonly<{ systemInstruction: string, userPrompt: string }>} prompt
   * @returns {Promise<string>}
   */
  async generateReply({ systemInstruction, userPrompt }) {
    try {
      const result = await this.aiClient.models.generateContent({
        model: this.model,
        contents: userPrompt,
        config: {
          systemInstruction,
        },
      });

      return result?.text ?? "";
    } catch (error) {
      throw new UpstreamModelError("Failed to generate reply from Gemini upstream service", error);
    }
  }
}
