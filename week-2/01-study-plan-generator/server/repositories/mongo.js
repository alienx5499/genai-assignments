import StudyGoal from "../models/StudyGoal.js";
import StudyPlan from "../models/StudyPlan.js";

export const mongoGoals = { findById: (id) => StudyGoal.findById(id) };

export const mongoPlans = {
  // A repeated idempotencyKey returns the plan saved the first time.
  async create(doc) {
    try {
      return { plan: await StudyPlan.create(doc), created: true };
    } catch (err) {
      if (err.code !== 11000 || !doc.idempotencyKey) throw err;
      return { plan: await StudyPlan.findOne({ idempotencyKey: doc.idempotencyKey }), created: false };
    }
  },
};
