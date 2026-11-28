import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";

/**
 * Reads the final AI message text and the executed tool names from an agent result.
 * Only the last message counts: earlier AI turns are intermediate reasoning, not the answer.
 *
 * @param {{ messages?: import("@langchain/core/messages").BaseMessage[] }} agentResult
 * @returns {{ text: string, executedTools: string[] }}
 */
export function extractFinalAgentResponse(agentResult) {
  const messages = agentResult?.messages ?? [];
  const executedTools = messages.filter((m) => m.type === "tool").map((m) => m.name);
  const finalMessage = messages.at(-1);
  const text = finalMessage?.type === "ai" ? finalMessage.text : "";
  return { text, executedTools };
}

/**
 * Infrastructure adapter invoking the LangChain createAgent runtime.
 */
export class LangChainCareerResearchAgent {
  /**
   * @param {{ invoke: (input: { messages: Array<{ role: string, content: string }> }) => Promise<unknown> }} agent
   * @param {{ info?: (...args: unknown[]) => void }} [logger=console]
   */
  constructor(agent, logger = console) {
    if (!agent || typeof agent.invoke !== "function") {
      throw new TypeError("agent must implement invoke()");
    }
    this.agent = agent;
    this.logger = logger;
  }

  /**
   * Runs the search-enabled agent and returns only the final AI text.
   *
   * @param {string} userMessage
   * @returns {Promise<string>}
   */
  async analyze(userMessage) {
    try {
      const result = await this.agent.invoke({
        messages: [{ role: "user", content: userMessage }],
      });

      const { text, executedTools } = extractFinalAgentResponse(result);
      this.logger.info?.(
        `Career agent completed; tools executed: ${executedTools.length > 0 ? executedTools.join(", ") : "none"}`,
      );

      return text;
    } catch (error) {
      throw new UpstreamModelError(
        "Failed to complete career research using AI/search services",
        error,
      );
    }
  }
}
