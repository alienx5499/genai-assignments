import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createApp } from "./app.js";
import { createLlm } from "./services/llm.service.js";
import { createMongoStore } from "./repositories/mongoStore.js";

try {
  await connectDB();
  const port = process.env.PORT || 7303;
  createApp({ llm: createLlm(), store: createMongoStore(), clientOrigin: process.env.CLIENT_ORIGIN })
    .listen(port, () => console.log("API listening on", port));
} catch (err) {
  console.error("Startup failed:", err.message);
  process.exit(1);
}
