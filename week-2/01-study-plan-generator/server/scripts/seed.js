import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import StudyGoal from "../models/StudyGoal.js";

const now = new Date();
const deadline = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 4));

await connectDB();
const goal = await StudyGoal.findOneAndUpdate(
  { subject: "React" },
  { subject: "React", topics: ["Hooks", "Routing", "Redux"], deadline, hoursPerDay: 1.5, proficiency: "Beginner" },
  { upsert: true, new: true, runValidators: true },
);
console.log("Seeded goal", goal._id.toString(), "deadline", deadline.toISOString().slice(0, 10));
await mongoose.disconnect();
