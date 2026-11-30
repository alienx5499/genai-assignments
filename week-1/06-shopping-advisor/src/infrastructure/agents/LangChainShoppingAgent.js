import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";

/**
 * Extracts normalized plain text from a LangChain message content string or block array.
 *
 * @param {unknown} message
 * @returns {string}
 */
function extractContentText(message) {
  if (!message || typeof message !== "object") {
    return "";
  }

  if (typeof message.content === "string") {
    return message.content.trim();
  }

  if (Array.isArray(message.content)) {
    const parts = [];
    for (const block of message.content) {
      if (typeof block === "string" && block.trim()) {
        parts.push(block.trim());
      } else if (block && typeof block === "object" && typeof block.text === "string") {
        const trimmed = block.text.trim();
        if (trimmed) {
          parts.push(trimmed);
        }
      }
    }
    return parts.join("\n").trim();
  }

  if (typeof message.text === "string") {
    return message.text.trim();
  }

  return "";
}

/**
 * Checks whether a LangChain trace entry is an AI/assistant message.
 *
 * @param {unknown} message
 * @returns {boolean}
 */
function isAiMessage(message) {
  if (!message || typeof message !== "object") {
    return false;
  }
  const type = typeof message._getType === "function" ? message._getType() : message.type;
  return type === "ai" || message.role === "assistant";
}

/**
 * Extracts only the final AI textual message from a shopping agent trace.
 *
 * @param {unknown} agentResult
 * @returns {{ text: string, toolExecutions: string[] }}
 */
function extractFinalShoppingAnswer(agentResult) {
  const messages = Array.isArray(agentResult?.messages) ? agentResult.messages : [];
  const toolExecutions = [];

  for (const msg of messages) {
    if (!msg || typeof msg !== "object") {
      continue;
    }
    const type = typeof msg._getType === "function" ? msg._getType() : msg.type;
    if (type === "tool" && typeof msg.name === "string" && msg.name.trim()) {
      toolExecutions.push(msg.name.trim());
    }
  }

  // Only the last message is the answer; earlier AI text is intermediate tool-calling chatter.
  const finalMessage = messages.at(-1);
  const text = isAiMessage(finalMessage) ? extractContentText(finalMessage) : "";
  return { text, toolExecutions };
}

/**
 * Infrastructure adapter invoking the LangChain multi-tool shopping advisor agent.
 */
export class LangChainShoppingAgent {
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
   * Invokes the agent with the validated shopping prompt and returns final text only.
   *
   * @param {string} prompt
   * @returns {Promise<string>}
   */
  async answer(prompt) {
    try {
      const result = await this.agent.invoke({
        messages: [{ role: "user", content: prompt }],
      });

      const { text, toolExecutions } = extractFinalShoppingAnswer(result);
      this.logger.info?.(
        `Shopping agent completed; tools executed: ${toolExecutions.length > 0 ? toolExecutions.join(", ") : "none"}`,
      );

      if (!text) {
        throw new UpstreamModelError("Shopping agent returned an empty final message");
      }

      return text;
    } catch (error) {
      if (error instanceof UpstreamModelError) {
        throw error;
      }
      throw new UpstreamModelError(
        "Failed to generate shopping advice from AI/search services",
        error,
      );
    }
  }
}
