import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";

/**
 * LangChain adapter invoking llm.invoke() with isolated SystemMessage and HumanMessage.
 */
export class LangChainInterviewEvaluator {
  /**
   * @param {{ invoke: (messages: unknown[]) => Promise<import("@langchain/core/messages").AIMessage> }} chatModel
   */
  constructor(chatModel) {
    if (!chatModel || typeof chatModel.invoke !== "function") {
      throw new TypeError("chatModel must implement invoke()");
    }
    this.chatModel = chatModel;
  }

  /**
   * Invokes the reusable LangChain chat model and returns the AIMessage text.
   *
   * @param {Readonly<{ systemInstruction: string, userPrompt: string }>} prompt
   * @returns {Promise<string>}
   */
  async evaluate({ systemInstruction, userPrompt }) {
    try {
      const aiMessage = await this.chatModel.invoke([
        new SystemMessage(systemInstruction),
        new HumanMessage(userPrompt),
      ]);

      return aiMessage.text;
    } catch (error) {
      throw new UpstreamModelError(
        "Failed to generate interview evaluation from LangChain model",
        error,
      );
    }
  }
}
