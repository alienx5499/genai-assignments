import mongoose from "mongoose";

// Fail fast: no query buffering while disconnected, and a short server selection timeout.
export async function connectDB(uri = process.env.MONGO_URI) {
  if (!uri) throw new Error("Set MONGO_URI in .env");
  await mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: 5000 });
}
