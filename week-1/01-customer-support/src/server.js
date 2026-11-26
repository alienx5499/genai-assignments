import "dotenv/config";
import { DraftSupportReplyUseCase } from "./application/support/DraftSupportReplyUseCase.js";
import { loadGeminiConfig } from "./infrastructure/config/GeminiConfig.js";
import { createGeminiClient } from "./infrastructure/gemini/GeminiClientFactory.js";
import { GeminiSupportReplyGenerator } from "./infrastructure/gemini/GeminiSupportReplyGenerator.js";
import { createApp } from "./interfaces/http/createApp.js";
import { SupportController } from "./interfaces/http/SupportController.js";

function bootstrap() {
  const config = loadGeminiConfig(process.env);
  const aiClient = createGeminiClient(config);

  const replyGenerator = new GeminiSupportReplyGenerator(aiClient, config.model);
  const draftSupportReplyUseCase = new DraftSupportReplyUseCase(replyGenerator);
  const supportController = new SupportController(draftSupportReplyUseCase);
  const app = createApp(supportController);

  app.listen(config.port, () => {
    console.log(
      `Customer Support Assistant listening on port ${config.port} (model: ${config.model})`,
    );
  });
}

bootstrap();
