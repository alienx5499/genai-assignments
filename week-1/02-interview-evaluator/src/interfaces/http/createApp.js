import express from "express";

/**
 * Builds the Express application for the interview evaluator service.
 *
 * @param {import("./InterviewController.js").InterviewController} interviewController
 * @returns {import("express").Express}
 */
export function createApp(interviewController) {
  const app = express();

  app.use(express.json({ limit: "32kb" }));

  // Handle malformed JSON request bodies with HTTP 400 JSON instead of HTML.
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON request body" });
    }
    return next(err);
  });

  app.get("/health", (_req, res) => {
    return res.status(200).json({ status: "ok" });
  });

  app.post("/interview/evaluate", interviewController.handleEvaluate);

  app.use((_req, res) => {
    return res.status(404).json({ error: "Route not found" });
  });

  return app;
}
