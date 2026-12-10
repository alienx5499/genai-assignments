import { Router } from "express";
import { createPlanGenerationController } from "../controllers/planGeneration.js";

export function planGenerationRouter(service) {
  const c = createPlanGenerationController(service);
  const router = Router();
  router.post("/preview", c.preview);
  router.post("/confirm", c.confirm);
  return router;
}
