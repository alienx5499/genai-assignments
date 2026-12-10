import {
  STUDY_PLANNER_SYSTEM_PROMPT,
  buildStudyPlannerPrompt,
} from "../prompts/PlanGenerationPrompt.js";
import { ModelError } from "../domain/errors.js";

export function createPlanner(llm) {
  return async function generateStudyPlan(goal, days, availableHours) {
    const messages = [
      { role: "system", content: STUDY_PLANNER_SYSTEM_PROMPT },
      { role: "user", content: buildStudyPlannerPrompt(goal, days, availableHours) },
    ];
    let result;
    try {
      result = await llm.invoke(messages);
    } catch (err) {
      throw new ModelError(`Model call failed: ${err.message}`);
    }
    const generatedPlan = result?.text?.trim();
    if (!generatedPlan) throw new ModelError("AI returned an empty study plan");
    return generatedPlan;
  };
}
