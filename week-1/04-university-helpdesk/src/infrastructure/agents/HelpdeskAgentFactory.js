import { ChatGoogle } from "@langchain/google";
import { createAgent } from "langchain";
import { HELPDESK_SYSTEM_PROMPT } from "../../domain/helpdesk/HelpdeskPromptPolicy.js";
import { createUniversityInfoTool } from "../tools/UniversityInfoTool.js";

/**
 * Creates a single reusable LangChain helpdesk agent configured with Gemini and the custom tool.
 *
 * @param {Readonly<{ geminiApiKey: string, model: string, temperature: number, maxOutputTokens: number }>} config
 * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
 * @returns {ReturnType<typeof createAgent>}
 */
export function createHelpdeskAgent(config, logger = console) {
  const model = new ChatGoogle({
    model: config.model,
    apiKey: config.geminiApiKey,
    temperature: config.temperature,
    maxOutputTokens: config.maxOutputTokens,
    maxRetries: 2,
  });

  const universityInfoTool = createUniversityInfoTool(logger);

  return createAgent({
    model,
    tools: [universityInfoTool],
    systemPrompt: HELPDESK_SYSTEM_PROMPT,
  });
}
