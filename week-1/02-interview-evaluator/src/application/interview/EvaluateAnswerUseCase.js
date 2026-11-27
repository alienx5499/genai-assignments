import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";
import { buildEvaluationPrompt } from "../../domain/interview/EvaluationPromptBuilder.js";
import { createEvaluationRequest } from "../../domain/interview/EvaluationRequest.js";

/**
 * Application use case for evaluating a technical interview answer.
 */
export class EvaluateAnswerUseCase {
  /**
   * @param {{ evaluate: (prompt: { systemInstruction: string, userPrompt: string }) => Promise<string> }} evaluatorModel
   */
  constructor(evaluatorModel) {
    if (!evaluatorModel || typeof evaluatorModel.evaluate !== "function") {
      throw new TypeError("evaluatorModel must implement evaluate()");
    }
    this.evaluatorModel = evaluatorModel;
  }

  /**
   * Validates request input, constructs the evaluation prompt, and returns the feedback text.
   *
   * @param {unknown} rawInput
   * @returns {Promise<{ response: string }>}
   */
  async execute(rawInput) {
    const requestResult = createEvaluationRequest(rawInput);
    if (!requestResult.ok) {
      throw requestResult.error;
    }

    const prompt = buildEvaluationPrompt(requestResult.value);
    const rawFeedback = await this.evaluatorModel.evaluate(prompt);

    if (typeof rawFeedback !== "string" || !rawFeedback.trim()) {
      throw new UpstreamModelError("AI service returned an empty evaluation");
    }

    return { response: rawFeedback.trim() };
  }
}
