import { createCatalogService } from "./catalog.service.js";
import { createReviewService } from "./review.service.js";

export function createServices({ repos, llm }) {
  return { catalog: createCatalogService(repos), reviews: createReviewService({ repos, llm }) };
}
