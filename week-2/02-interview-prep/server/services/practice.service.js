import { parseGenerateInput, parseReviewInput } from "../domain/validation.js";
import { INTERVIEWER_SYSTEM_PROMPT, buildInterviewerPrompt } from "../prompts/InterviewerPrompt.js";
import { evaluatorSystemPrompt, buildEvaluatorPrompt } from "../prompts/EvaluatorPrompt.js";

// Order matters: validate (400), load profile (404), call model (502), save (500).
export function createPracticeService({ llm, repos, profiles }) {
  return {
    async generate(body) {
      const { profileId, questionCount } = parseGenerateInput(body);
      const profile = await profiles.get(profileId);
      const questionsText = await llm(
        INTERVIEWER_SYSTEM_PROMPT,
        buildInterviewerPrompt(profile, questionCount),
      );
      return repos.practiceSets.create({ profileId, questionsText });
    },
    async review(body) {
      const { profileId, question, answer, rubric } = parseReviewInput(body);
      const profile = await profiles.get(profileId);
      const feedback = await llm(
        evaluatorSystemPrompt(rubric),
        buildEvaluatorPrompt(profile, question, answer),
      );
      return repos.reviews.create({ profileId, question, answer, feedback });
    },
  };
}
