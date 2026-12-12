import { Router } from "express";
import { createCatalogController } from "../controllers/catalog.controller.js";
import { createReviewController } from "../controllers/review.controller.js";

export function createRoutes({ catalog, reviews }) {
  const c = createCatalogController(catalog);
  const r = createReviewController(reviews);
  const router = Router();
  router.post("/rubrics", c.createRubric);
  router.get("/rubrics", c.listRubrics);
  router.post("/submissions", c.createSubmission);
  router.get("/submissions", c.listSubmissions);
  router.post("/submissions/:id/reviews", r.generate);
  router.get("/submissions/:id/reviews", r.list);
  router.patch("/reviews/:id/approve", r.approve);
  return router;
}
