import { ChatGoogle } from "@langchain/google";
import { TavilySearch } from "@langchain/tavily";
import { createAgent } from "langchain";
import { CAREER_AGENT_SYSTEM_PROMPT } from "../../domain/career/CareerResearchPromptBuilder.js";

/**
 * Creates a single reusable LangChain search-enabled career research agent.
 *
 * @param {Readonly<{ geminiApiKey: string, tavilyApiKey: string, model: string, temperature: number, maxOutputTokens: number, tavilyMaxResults: number }>} config
 * @returns {ReturnType<typeof createAgent>}
 */
export function createCareerResearchAgent(config) {
  const model = new ChatGoogle({
    model: config.model,
    apiKey: config.geminiApiKey,
    temperature: config.temperature,
    maxOutputTokens: config.maxOutputTokens,
    maxRetries: 2,
  });

  const searchTool = new TavilySearch({
    tavilyApiKey: config.tavilyApiKey,
    maxResults: config.tavilyMaxResults,
    topic: "general",
  });

  return createAgent({
    model,
    tools: [searchTool],
    systemPrompt: CAREER_AGENT_SYSTEM_PROMPT,
  });
}
