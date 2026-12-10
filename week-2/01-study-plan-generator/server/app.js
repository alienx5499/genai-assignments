import express from "express";
import cors from "cors";
import goals from "./routes/goals.js";
import plans from "./routes/plans.js";
import ai from "./routes/ai.js";
import { planGenerationRouter } from "./routes/planGeneration.js";
import { createPlanGenerationService } from "./services/planGeneration.service.js";
import { createPlanner } from "./services/planner.service.js";
import { defaultLlm } from "./services/defaultLlm.js";
import { mongoGoals, mongoPlans } from "./repositories/mongo.js";
import { errorHandler } from "./middleware/errorHandler.js";

export function createApp({
  llm = defaultLlm, goalRepo = mongoGoals, planRepo = mongoPlans, now = () => new Date(),
} = {}) {
  const service = createPlanGenerationService({
    goals: goalRepo, plans: planRepo, generate: createPlanner(llm), now,
  });
  const app = express();
  app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
  app.use(express.json({ limit: "100kb" }));
  app.get("/", (req, res) => res.json({ message: "StudyPilot API is running" }));
  app.use("/api/goals", goals);
  app.use("/api/plans", planGenerationRouter(service));
  app.use("/api/plans", plans);
  app.use("/api/ai", ai);
  app.use((req, res) => res.status(404).json({ error: "Route not found" }));
  app.use(errorHandler);
  return app;
}
