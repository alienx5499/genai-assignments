import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";
import { buildSupportPrompt } from "../../domain/support/SupportPromptBuilder.js";
import { createSupportRequest } from "../../domain/support/SupportRequest.js";

/**
 * Application use case for drafting a policy-grounded customer support reply.
 * Depends only on domain modules and an abstract reply generator port.
 */
export class DraftSupportReplyUseCase {
  /**
   * @param {{ generateReply: (prompt: { systemInstruction: string, userPrompt: string }) => Promise<string> }} replyGenerator
   */
  constructor(replyGenerator) {
    if (!replyGenerator || typeof replyGenerator.generateReply !== "function") {
      throw new TypeError("replyGenerator must implement generateReply()");
    }
    this.replyGenerator = replyGenerator;
  }

  /**
   * Validates the incoming payload, builds the prompt, and returns the generated reply.
   *
   * @param {unknown} rawInput - Raw request payload from an interface adapter.
   * @returns {Promise<{ response: string }>}
   */
  async execute(rawInput) {
    const requestResult = createSupportRequest(rawInput);
    if (!requestResult.ok) {
      throw requestResult.error;
    }

    const prompt = buildSupportPrompt(requestResult.value);
    const rawReply = await this.replyGenerator.generateReply(prompt);

    if (typeof rawReply !== "string" || !rawReply.trim()) {
      throw new UpstreamModelError("AI service returned an empty reply");
    }

    return { response: rawReply.trim() };
  }
}
