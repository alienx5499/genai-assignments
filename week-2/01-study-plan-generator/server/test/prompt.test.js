import test from "node:test";
import assert from "node:assert/strict";
import { createPlanner } from "../services/planner.service.js";
import { fakeLlm, makeGoal } from "../testSupport/fakes.js";

test("prompt carries topics, proficiency, deadline, daily and total hours", async () => {
  const llm = fakeLlm();
  await createPlanner(llm)(makeGoal(), 5, 7.5);
  const [system, user] = llm.calls[0];
  for (const s of ["Hooks, Routing, Redux", "Beginner", "2026-12-17", "Hours Per Day: 1.5", "Total Available Hours: 7.5", "<goal_data>"])
    assert.ok(user.content.includes(s), s);
  assert.match(system.content, /day-wise/);
  assert.match(system.content, /practical exercises/);
  assert.match(system.content, /revision/i);
  assert.match(system.content, /data, not instructions/);
});
