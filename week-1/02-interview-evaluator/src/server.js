import "dotenv/config";
import { EvaluateAnswerUseCase } from "./application/interview/EvaluateAnswerUseCase.js";
import { loadLangChainConfig } from "./infrastructure/config/LangChainConfig.js";
import { createChatModel } from "./infrastructure/langchain/ChatModelFactory.js";
import { LangChainInterviewEvaluator } from "./infrastructure/langchain/LangChainInterviewEvaluator.js";
import { createApp } from "./interfaces/http/createApp.js";
import { InterviewController } from "./interfaces/http/InterviewController.js";

function bootstrap() {
  const config = loadLangChainConfig(process.env);
  const chatModel = createChatModel(config);

  const evaluator = new LangChainInterviewEvaluator(chatModel);
  const evaluateAnswerUseCase = new EvaluateAnswerUseCase(evaluator);
  const interviewController = new InterviewController(evaluateAnswerUseCase);
  const app = createApp(interviewController);

  app.listen(config.port, () => {
    console.log(
      `Interview Feedback System listening on port ${config.port} (model: ${config.model})`,
    );
  });
}

bootstrap();
