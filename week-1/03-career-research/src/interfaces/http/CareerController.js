import { UpstreamModelError, ValidationError } from "../../domain/errors/DomainErrors.js";

/**
 * Thin HTTP controller mapping Express requests/responses to AnalyzeCareerUseCase.
 */
export class CareerController {
  /**
   * @param {{ execute: (rawInput: unknown) => Promise<{ response: string }> }} analyzeCareerUseCase
   * @param {{ error?: (...args: unknown[]) => void }} [logger=console]
   */
  constructor(analyzeCareerUseCase, logger = console) {
    this.analyzeCareerUseCase = analyzeCareerUseCase;
    this.logger = logger;
  }

  /**
   * Handles POST /career/analyze requests.
   *
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  handleAnalyze = async (req, res) => {
    try {
      const result = await this.analyzeCareerUseCase.execute(req.body);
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
        this.logger.error?.("Upstream career agent error:", detail);
        return res.status(502).json({
          error: "AI or search service failed to generate career research",
        });
      }

      this.logger.error?.("Unexpected controller error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
