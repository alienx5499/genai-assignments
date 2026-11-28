import { createCareerProfile } from "../../domain/career/CareerProfile.js";
import { buildCareerResearchMessage } from "../../domain/career/CareerResearchPromptBuilder.js";
import { UpstreamModelError } from "../../domain/errors/DomainErrors.js";

/**
 * Application use case for researching career requirements and building a roadmap.
 */
export class AnalyzeCareerUseCase {
  /**
   * @param {{ analyze: (userMessage: string) => Promise<string> }} careerResearchAgent
   */
  constructor(careerResearchAgent) {
    if (!careerResearchAgent || typeof careerResearchAgent.analyze !== "function") {
      throw new TypeError("careerResearchAgent must implement analyze()");
    }
    this.careerResearchAgent = careerResearchAgent;
  }

  /**
   * Validates the candidate profile, builds the agent message, and returns the final report.
   *
   * @param {unknown} rawInput
   * @returns {Promise<{ response: string }>}
   */
  async execute(rawInput) {
    const profileResult = createCareerProfile(rawInput);
    if (!profileResult.ok) {
      throw profileResult.error;
    }

    const userMessage = buildCareerResearchMessage(profileResult.value);
    const report = await this.careerResearchAgent.analyze(userMessage);

    if (typeof report !== "string" || !report.trim()) {
      throw new UpstreamModelError("Career research agent returned an empty response");
    }

    return { response: report.trim() };
  }
}
