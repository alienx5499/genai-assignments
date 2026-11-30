import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";
import { createShoppingQuery } from "../../domain/shopping/ShoppingQuery.js";

/**
 * Application use case for advising shoppers and coordinating store + market tools.
 */
export class AdviseShoppingQueryUseCase {
  /**
   * @param {{ answer: (prompt: string) => Promise<string> }} shoppingAgent
   */
  constructor(shoppingAgent) {
    if (!shoppingAgent || typeof shoppingAgent.answer !== "function") {
      throw new TypeError("shoppingAgent must implement answer()");
    }
    this.shoppingAgent = shoppingAgent;
  }

  /**
   * Validates the prompt and returns only the final natural-language recommendation.
   *
   * @param {unknown} rawInput
   * @returns {Promise<{ response: string }>}
   */
  async execute(rawInput) {
    const queryResult = createShoppingQuery(rawInput);
    if (!queryResult.ok) {
      throw queryResult.error;
    }

    const answer = await this.shoppingAgent.answer(queryResult.value.prompt);
    if (typeof answer !== "string" || !answer.trim()) {
      throw new UpstreamModelError("Shopping advisor agent returned an empty response");
    }

    return { response: answer.trim() };
  }
}
