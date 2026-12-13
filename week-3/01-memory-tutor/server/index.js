import "dotenv/config";
import { createApp } from "./app.js";
import { createLlm } from "./services/llm.service.js";
import { createMemoryStore } from "./repositories/memoryStore.js";

const port = process.env.PORT || 7301;
createApp({ llm: createLlm(), store: createMemoryStore(), clientOrigin: process.env.CLIENT_ORIGIN })
  .listen(port, () => console.log("API listening on", port));
