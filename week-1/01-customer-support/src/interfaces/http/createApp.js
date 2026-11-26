import express from "express";

/**
 * Builds the Express application with JSON parsing, routes, and error handlers.
 *
 * @param {import("./SupportController.js").SupportController} supportController
 * @returns {import("express").Express}
 */
export function createApp(supportController) {
  const app = express();

  app.use(express.json({ limit: "32kb" }));

  // Handle malformed JSON request bodies with a structured HTTP 400 response.
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON request body" });
    }
    return next(err);
  });

  app.get("/health", (_req, res) => {
    return res.status(200).json({ status: "ok" });
  });

  app.post("/support/reply", supportController.handleReply);

  app.use((_req, res) => {
    return res.status(404).json({ error: "Route not found" });
  });

  return app;
}
