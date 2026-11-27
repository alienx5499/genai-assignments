import { UpstreamModelError, ValidationError } from "../../domain/errors/DomainErrors.js";

/**
 * Thin HTTP controller mapping Express requests/responses to EvaluateAnswerUseCase.
 */
export class InterviewController {
  /**
   * @param {{ execute: (rawInput: unknown) => Promise<{ response: string }> }} evaluateAnswerUseCase
   * @param {{ error?: (...args: unknown[]) => void }} [logger=console]
   */
  constructor(evaluateAnswerUseCase, logger = console) {
    this.evaluateAnswerUseCase = evaluateAnswerUseCase;
    this.logger = logger;
  }

  /**
   * Handles POST /interview/evaluate requests.
   *
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  handleEvaluate = async (req, res) => {
    try {
      const result = await this.evaluateAnswerUseCase.execute(req.body);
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
        this.logger.error?.("Upstream LangChain error:", detail);
        return res.status(502).json({ error: "AI service failed to evaluate the answer" });
      }

      this.logger.error?.("Unexpected controller error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
