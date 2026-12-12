import "dotenv/config";
import { connectDB } from "./config/db.js";
import { createGeminiModel } from "./config/model.js";
import { createMongoRepos } from "./repositories/mongo.js";
import { createLlm } from "./services/llm.service.js";
import { createServices } from "./services/index.js";
import { createApp } from "./app.js";

const port = process.env.PORT || 8003;
try {
  await connectDB();
  const services = createServices({ repos: createMongoRepos(), llm: createLlm(createGeminiModel()) });
  createApp(services, { clientOrigin: process.env.CLIENT_ORIGIN }).listen(port, () =>
    console.log("API listening on", port),
  );
} catch (err) {
  console.error("Startup failed:", err.message);
  process.exit(1);
}
