import "dotenv/config";
import { AdviseShoppingQueryUseCase } from "./application/shopping/AdviseShoppingQueryUseCase.js";
import { LangChainShoppingAgent } from "./infrastructure/agents/LangChainShoppingAgent.js";
import { createShoppingAgent } from "./infrastructure/agents/ShoppingAgentFactory.js";
import { loadShoppingConfig } from "./infrastructure/config/ShoppingConfig.js";
import { createApp } from "./interfaces/http/createApp.js";
import { ShoppingController } from "./interfaces/http/ShoppingController.js";

function bootstrap() {
  const config = loadShoppingConfig(process.env);
  const rawAgent = createShoppingAgent(config);

  const shoppingAgent = new LangChainShoppingAgent(rawAgent);
  const adviseShoppingQueryUseCase = new AdviseShoppingQueryUseCase(shoppingAgent);
  const shoppingController = new ShoppingController(adviseShoppingQueryUseCase);
  const app = createApp(shoppingController);

  app.listen(config.port, () => {
    console.log(`Shopping Advisor Agent listening on port ${config.port} (model: ${config.model})`);
  });
}

bootstrap();
