import express from "express";

/**
 * Builds the Express application for the university helpdesk agent.
 *
 * @param {import("./HelpdeskController.js").HelpdeskController} helpdeskController
 * @returns {import("express").Express}
 */
export function createApp(helpdeskController) {
  const app = express();

  app.use(express.json({ limit: "32kb" }));

  // Handle malformed JSON request bodies with HTTP 400 JSON.
  app.use((err, _req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
      return res.status(400).json({ error: "Invalid JSON request body" });
    }
    return next(err);
  });

  app.get("/health", (_req, res) => {
    return res.status(200).json({ status: "ok" });
  });

  app.post("/helpdesk/chat", helpdeskController.handleChat);

  app.use((_req, res) => {
    return res.status(404).json({ error: "Route not found" });
  });

  return app;
}
