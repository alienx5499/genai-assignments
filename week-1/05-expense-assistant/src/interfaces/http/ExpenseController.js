import { UpstreamModelError, ValidationError } from "../../domain/errors/DomainErrors.js";

/**
 * Thin HTTP controller mapping Express requests/responses to AnswerExpenseQueryUseCase.
 */
export class ExpenseController {
  /**
   * @param {{ execute: (rawInput: unknown) => Promise<{ response: string }> }} answerExpenseQueryUseCase
   * @param {{ error?: (...args: unknown[]) => void }} [logger=console]
   */
  constructor(answerExpenseQueryUseCase, logger = console) {
    this.answerExpenseQueryUseCase = answerExpenseQueryUseCase;
    this.logger = logger;
  }

  /**
   * Handles POST /expenses/chat requests.
   *
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  handleChat = async (req, res) => {
    try {
      const result = await this.answerExpenseQueryUseCase.execute(req.body);
      return res.status(200).json(result);
    } catch (error) {
      if (error instanceof ValidationError) {
        return res.status(400).json({
          error: error.message,
          ...(error.field ? { field: error.field } : {}),
        });
      }

      if (error instanceof UpstreamModelError) {
        const detail = error.cause instanceof Error ? error.cause.message : error.message;
        this.logger.error?.("Upstream expense agent error:", detail);
        return res.status(502).json({ error: "AI service failed to process expense query" });
      }

      const detail = error instanceof Error ? error.message : "Unknown error";
      this.logger.error?.("Unexpected controller error:", detail);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
