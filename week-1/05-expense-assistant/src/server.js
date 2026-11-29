import "dotenv/config";
import { AnswerExpenseQueryUseCase } from "./application/expenses/AnswerExpenseQueryUseCase.js";
import { createExpenseAgent } from "./infrastructure/agents/ExpenseAgentFactory.js";
import { LangChainExpenseAgent } from "./infrastructure/agents/LangChainExpenseAgent.js";
import { loadExpenseConfig } from "./infrastructure/config/ExpenseConfig.js";
import { createApp } from "./interfaces/http/createApp.js";
import { ExpenseController } from "./interfaces/http/ExpenseController.js";

function bootstrap() {
  const config = loadExpenseConfig(process.env);
  const rawAgent = createExpenseAgent(config);

  const expenseAgent = new LangChainExpenseAgent(rawAgent);
  const answerExpenseQueryUseCase = new AnswerExpenseQueryUseCase(expenseAgent);
  const expenseController = new ExpenseController(answerExpenseQueryUseCase);
  const app = createApp(expenseController);

  app.listen(config.port, () => {
    console.log(
      `Smart Expense Assistant listening on port ${config.port} (model: ${config.model})`,
    );
  });
}

bootstrap();
