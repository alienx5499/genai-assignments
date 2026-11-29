import "dotenv/config";
import { AnswerHelpdeskQueryUseCase } from "./application/helpdesk/AnswerHelpdeskQueryUseCase.js";
import { createHelpdeskAgent } from "./infrastructure/agents/HelpdeskAgentFactory.js";
import { LangChainHelpdeskAgent } from "./infrastructure/agents/LangChainHelpdeskAgent.js";
import { loadHelpdeskConfig } from "./infrastructure/config/HelpdeskConfig.js";
import { createApp } from "./interfaces/http/createApp.js";
import { HelpdeskController } from "./interfaces/http/HelpdeskController.js";

function bootstrap() {
  const config = loadHelpdeskConfig(process.env);
  const rawAgent = createHelpdeskAgent(config);

  const helpdeskAgent = new LangChainHelpdeskAgent(rawAgent);
  const answerHelpdeskQueryUseCase = new AnswerHelpdeskQueryUseCase(helpdeskAgent);
  const helpdeskController = new HelpdeskController(answerHelpdeskQueryUseCase);
  const app = createApp(helpdeskController);

  app.listen(config.port, () => {
    console.log(
      `University Helpdesk Agent listening on port ${config.port} (model: ${config.model})`,
    );
  });
}

bootstrap();
