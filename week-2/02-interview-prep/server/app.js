import express from "express";
import cors from "cors";
import { createProfileService } from "./services/profile.service.js";
import { createPracticeService } from "./services/practice.service.js";
import { profilesController } from "./controllers/profiles.js";
import { practiceController } from "./controllers/practice.js";
import { errorHandler } from "./controllers/errorHandler.js";
import { buildRoutes } from "./routes/index.js";

// llm: (system, user) => Promise<string>. repos: see repositories/mongo.js.
export function createApp({ llm, repos, clientOrigin = "http://localhost:5173" }) {
  const profileService = createProfileService({ repos });
  const practiceService = createPracticeService({ llm, repos, profiles: profileService });
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", buildRoutes({
    profiles: profilesController(profileService),
    practice: practiceController(practiceService),
  }));
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use(errorHandler);
  return app;
}
