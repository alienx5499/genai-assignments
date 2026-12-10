import { NotFoundError } from "../domain/errors.js";
import {
  assertObjectId, assertFresh, assertDraft, planWindow, goalVersionOf,
} from "../domain/studyPlanRules.js";

// Ports: goals.findById(id), plans.create(doc) -> { plan, created }, now(), generate(goal, days, hours).
export function createPlanGenerationService({ goals, plans, generate, now }) {
  async function loadValidGoal(goalId) {
    assertObjectId(goalId);
    const goal = await goals.findById(goalId);
    if (!goal) throw new NotFoundError("Study goal not found");
    return { goal, ...planWindow(goal, now()) };
  }

  return {
    async preview({ goalId }) {
      const { goal, days, availableHours } = await loadValidGoal(goalId);
      const generatedPlan = await generate(goal, days, availableHours);
      return { goalId, days, availableHours, goalVersion: goalVersionOf(goal), generatedPlan };
    },

    async confirm({ goalId, goalVersion, generatedPlan, idempotencyKey }) {
      assertDraft(generatedPlan);
      const { goal } = await loadValidGoal(goalId);
      assertFresh(goalVersion, goal);
      return plans.create({
        goalId: goal._id,
        title: `AI Study Plan: ${goal.subject}`.slice(0, 120),
        generatedPlan,
        source: "ai",
        tasks: [],
        ...(typeof idempotencyKey === "string" && idempotencyKey && { idempotencyKey }),
      });
    },
  };
}
