import express from "express";
import cors from "cors";
import { createTutorService } from "./services/tutor.service.js";
import { tutorController } from "./controllers/tutor.js";
import { errorHandler } from "./controllers/errorHandler.js";
import { buildRoutes } from "./routes/index.js";

export function createApp({ llm, store, clientOrigin = "http://localhost:5173" }) {
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", buildRoutes({ tutor: tutorController(createTutorService({ llm, store })) }));
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use(errorHandler);
  return app;
}
