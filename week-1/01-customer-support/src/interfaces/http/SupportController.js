import { UpstreamModelError, ValidationError } from "../../domain/errors/DomainErrors.js";

/**
 * Thin HTTP controller mapping Express requests/responses to DraftSupportReplyUseCase.
 */
export class SupportController {
  /**
   * @param {{ execute: (rawInput: unknown) => Promise<{ response: string }> }} draftSupportReplyUseCase
   * @param {{ error?: (...args: unknown[]) => void }} [logger=console]
   */
  constructor(draftSupportReplyUseCase, logger = console) {
    this.draftSupportReplyUseCase = draftSupportReplyUseCase;
    this.logger = logger;
  }

  /**
   * Handles POST /support/reply requests.
   *
   * @param {import("express").Request} req
   * @param {import("express").Response} res
   */
  handleReply = async (req, res) => {
    try {
      const result = await this.draftSupportReplyUseCase.execute(req.body);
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
        this.logger.error?.("Upstream AI error:", detail);
        return res.status(502).json({ error: "AI service failed to generate a reply" });
      }

      this.logger.error?.("Unexpected controller error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  };
}
