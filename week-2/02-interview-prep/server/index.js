import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";
import { createLlm } from "./services/llm.service.js";
import { mongoRepos } from "./repositories/mongo.js";

try {
  await connectDB();
  const port = process.env.PORT || 8007;
  createApp({ llm: createLlm(), repos: mongoRepos, clientOrigin: process.env.CLIENT_ORIGIN })
    .listen(port, () => console.log("API listening on", port));
} catch (err) {
  console.error("Startup failed:", err.message);
  process.exit(1);
}
