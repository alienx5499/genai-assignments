import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { createMongoRepos } from "./repositories/mongo.js";

const repos = createMongoRepos();
await connectDB();
const rubric = await repos.rubrics.create({
  title: "Mock rubric: REST API mini project",
  assignmentInstructions: "Build a small REST API that stores and returns notes. Submit a short summary and selected code excerpts.",
  criteria: [
    { name: "Functionality", description: "Core endpoints work as described in the summary." },
    { name: "Validation", description: "Inputs are checked before any write." },
    { name: "Error handling", description: "Failures return clear, correct status codes." },
    { name: "Code organization", description: "Routes, logic and data access are separated." },
  ],
});
const submission = await repos.submissions.create({
  rubricId: rubric._id,
  projectName: "Notes API (synthetic example)",
  summary: "Express API with POST /notes and GET /notes backed by MongoDB. Titles are required. I did not add delete.",
  codeExcerpt: "router.post('/notes', async (req, res) => {\n  if (!req.body.title) return res.status(400).json({ error: 'title required' });\n  res.status(201).json(await Note.create(req.body));\n});",
});
console.log("Seeded rubric", String(rubric._id), "and submission", String(submission._id));
await mongoose.disconnect();
