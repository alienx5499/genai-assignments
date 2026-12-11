import { Router } from "express";

export function buildRoutes({ profiles, practice }) {
  const r = Router();
  r.post("/profiles", profiles.create);
  r.get("/profiles", profiles.list);
  r.get("/profiles/:id/reviews", profiles.reviews);
  r.post("/practice/generate", practice.generate);
  r.post("/practice/review", practice.review);
  return r;
}
