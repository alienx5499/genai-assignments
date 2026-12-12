import express from "express";
import cors from "cors";
import { AppError } from "./errors.js";
import { createRoutes } from "./routes/index.js";

export function createApp(services, { clientOrigin = "http://localhost:5173" } = {}) {
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", createRoutes(services));
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use((err, req, res, next) => {
    if (err instanceof AppError) return res.status(err.status).json({ error: err.message });
    if (err.expose && err.status) return res.status(err.status).json({ error: "Invalid request body" });
    console.error("Unhandled error:", err.name);
    res.status(500).json({ error: "Server error" });
  });
  return app;
}
