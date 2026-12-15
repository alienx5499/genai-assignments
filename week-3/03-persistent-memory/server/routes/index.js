import { Router } from "express";

export function buildRoutes({ tutor }) {
  const r = Router();
  r.post("/tutor/chat", tutor.chat);
  r.delete("/tutor/conversations/:id", tutor.clear);
  r.get("/conversations", tutor.list);
  r.get("/conversations/:id/messages", tutor.messages);
  return r;
}
