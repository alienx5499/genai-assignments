import { createApp } from "../app.js";

export const NOW = new Date("2026-12-13T15:30:00Z");
export const ID = "64b7f0c2a1b2c3d4e5f60718";
export const dayOffset = (n) => new Date(Date.UTC(2026, 11, 13 + n, 23, 59));

export function makeGoal(over = {}) {
  return {
    _id: ID, subject: "React", topics: ["Hooks", "Routing", "Redux"],
    deadline: dayOffset(4), hoursPerDay: 1.5, proficiency: "Beginner",
    updatedAt: new Date("2026-12-13T10:00:00.000Z"), ...over,
  };
}

export function fakeLlm(answer = { text: "Day 1: Hooks" }) {
  const llm = { calls: [], async invoke(m) { llm.calls.push(m); if (answer instanceof Error) throw answer; return answer; } };
  return llm;
}

export function fakeRepos(goal = makeGoal()) {
  const goals = { current: goal, findById: async (id) => (goals.current && id === goals.current._id ? goals.current : null) };
  const saved = [];
  const plans = {
    saved, fail: false,
    async create(doc) {
      if (plans.fail) throw new Error("db down");
      const dup = doc.idempotencyKey && saved.find((p) => p.idempotencyKey === doc.idempotencyKey);
      if (dup) return { plan: dup, created: false };
      const plan = { _id: String(saved.length + 1), ...doc };
      saved.push(plan);
      return { plan, created: true };
    },
  };
  return { goals, plans };
}

export async function startApp({ goal, llm = fakeLlm() } = {}) {
  const { goals, plans } = fakeRepos(goal);
  const server = createApp({ llm, goalRepo: goals, planRepo: plans, now: () => NOW }).listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/plans`;
  const post = async (path, body) => {
    const res = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
    return { status: res.status, body: await res.json() };
  };
  return { post, goals, plans, llm, close: () => server.close() };
}
