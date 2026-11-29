import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";
import { createHelpdeskQuery } from "../../domain/helpdesk/HelpdeskQuery.js";

/**
 * Application use case for answering student helpdesk queries via the tool-enabled agent.
 */
export class AnswerHelpdeskQueryUseCase {
  /**
   * @param {{ answer: (prompt: string) => Promise<string> }} helpdeskAgent
   */
  constructor(helpdeskAgent) {
    if (!helpdeskAgent || typeof helpdeskAgent.answer !== "function") {
      throw new TypeError("helpdeskAgent must implement answer()");
    }
    this.helpdeskAgent = helpdeskAgent;
  }

  /**
   * Validates the prompt and returns only the final natural-language answer.
   *
   * @param {unknown} rawInput
   * @returns {Promise<{ response: string }>}
   */
  async execute(rawInput) {
    const queryResult = createHelpdeskQuery(rawInput);
    if (!queryResult.ok) {
      throw queryResult.error;
    }

    const answer = await this.helpdeskAgent.answer(queryResult.value.prompt);
    if (typeof answer !== "string" || !answer.trim()) {
      throw new UpstreamModelError("Helpdesk agent returned an empty response");
    }

    return { response: answer.trim() };
  }
}
