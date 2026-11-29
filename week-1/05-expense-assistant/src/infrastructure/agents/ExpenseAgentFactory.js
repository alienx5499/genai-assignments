import { ChatGoogle } from "@langchain/google";
import { createAgent } from "langchain";
import { EXPENSE_ASSISTANT_SYSTEM_PROMPT } from "../../domain/expenses/ExpenseAssistantPrompt.js";
import { createExpenseLedger } from "../../domain/expenses/ExpenseLedger.js";
import { createExpenseTools } from "../tools/ExpenseToolsFactory.js";

/**
 * Creates a single reusable LangChain expense assistant agent with all four custom tools.
 *
 * @param {Readonly<{ geminiApiKey: string, model: string, temperature: number, maxOutputTokens: number }>} config
 * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
 * @returns {ReturnType<typeof createAgent>}
 */
export function createExpenseAgent(config, logger = console) {
  const model = new ChatGoogle({
    model: config.model,
    apiKey: config.geminiApiKey,
    temperature: config.temperature,
    maxOutputTokens: config.maxOutputTokens,
    maxRetries: 2,
  });

  const ledger = createExpenseLedger();
  const tools = createExpenseTools(ledger, logger);

  return createAgent({
    model,
    tools,
    systemPrompt: EXPENSE_ASSISTANT_SYSTEM_PROMPT,
  });
}
