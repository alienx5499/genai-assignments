import "dotenv/config";
import { AnalyzeCareerUseCase } from "./application/career/AnalyzeCareerUseCase.js";
import { createCareerResearchAgent } from "./infrastructure/agents/CareerAgentFactory.js";
import { LangChainCareerResearchAgent } from "./infrastructure/agents/LangChainCareerResearchAgent.js";
import { loadCareerAgentConfig } from "./infrastructure/config/CareerAgentConfig.js";
import { CareerController } from "./interfaces/http/CareerController.js";
import { createApp } from "./interfaces/http/createApp.js";

function bootstrap() {
  const config = loadCareerAgentConfig(process.env);
  const rawAgent = createCareerResearchAgent(config);

  const careerResearchAgent = new LangChainCareerResearchAgent(rawAgent);
  const analyzeCareerUseCase = new AnalyzeCareerUseCase(careerResearchAgent);
  const careerController = new CareerController(analyzeCareerUseCase);
  const app = createApp(careerController);

  app.listen(config.port, () => {
    console.log(
      `Career Research Assistant listening on port ${config.port} (model: ${config.model})`,
    );
  });
}

bootstrap();
