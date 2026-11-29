import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";
import { createExpenseQuery } from "../../domain/expenses/ExpenseQuery.js";

/**
 * Application use case for answering expense and budgeting queries via the multi-tool agent.
 */
export class AnswerExpenseQueryUseCase {
  /**
   * @param {{ answer: (prompt: string) => Promise<string> }} expenseAgent
   */
  constructor(expenseAgent) {
    if (!expenseAgent || typeof expenseAgent.answer !== "function") {
      throw new TypeError("expenseAgent must implement answer()");
    }
    this.expenseAgent = expenseAgent;
  }

  /**
   * Validates the prompt and returns only the final natural-language answer.
   *
   * @param {unknown} rawInput
   * @returns {Promise<{ response: string }>}
   */
  async execute(rawInput) {
    const queryResult = createExpenseQuery(rawInput);
    if (!queryResult.ok) {
      throw queryResult.error;
    }

    const answer = await this.expenseAgent.answer(queryResult.value.prompt);
    if (typeof answer !== "string" || !answer.trim()) {
      throw new UpstreamModelError("Expense assistant returned an empty response");
    }

    return { response: answer.trim() };
  }
}
