import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import InterviewProfile from "../models/InterviewProfile.js";

const profiles = [
  { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React", "browser APIs"] },
  { role: "Junior Backend Developer", experienceLevel: "Beginner", topics: ["Node.js", "REST basics", "SQL"] },
];

try {
  await connectDB();
  for (const p of profiles)
    await InterviewProfile.updateOne({ role: p.role, experienceLevel: p.experienceLevel }, p, { upsert: true });
  console.log("Seeded:", await InterviewProfile.countDocuments(), "profiles");
} finally {
  await mongoose.disconnect();
}
