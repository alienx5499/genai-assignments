import test from "node:test";
import assert from "node:assert/strict";
import {
  inclusiveDays, totalHours, planWindow, assertFresh, assertDraft, assertObjectId, MAX_DRAFT_CHARS,
} from "../domain/studyPlanRules.js";
import { InvalidInputError, StaleGoalError } from "../domain/errors.js";
import { NOW, dayOffset, makeGoal, ID } from "../testSupport/fakes.js";

test("deadline four days out is 5 inclusive days and 7.5 hours", () => {
  assert.equal(inclusiveDays(NOW, dayOffset(4)), 5);
  assert.deepEqual(planWindow(makeGoal(), NOW), { days: 5, availableHours: 7.5 });
});

test("deadline today is a one-day plan, whatever the time of day", () => {
  assert.equal(planWindow(makeGoal({ deadline: new Date("2026-12-13T00:00:00Z") }), NOW).days, 1);
  assert.equal(planWindow(makeGoal({ deadline: dayOffset(0) }), NOW).days, 1);
});

test("past deadline is rejected", () => {
  assert.throws(() => planWindow(makeGoal({ deadline: dayOffset(-1) }), NOW), InvalidInputError);
});

test("30 days is allowed, 31 is rejected", () => {
  assert.equal(planWindow(makeGoal({ deadline: dayOffset(29) }), NOW).days, 30);
  assert.throws(() => planWindow(makeGoal({ deadline: dayOffset(30) }), NOW), InvalidInputError);
});

test("total hours avoids float noise", () => assert.equal(totalHours(3, 0.1), 0.3));

test("goal version must match updatedAt exactly", () => {
  const goal = makeGoal();
  assertFresh(goal.updatedAt.toISOString(), goal);
  assert.throws(() => assertFresh("2020-01-01T00:00:00.000Z", goal), StaleGoalError);
  assert.throws(() => assertFresh(undefined, goal), InvalidInputError);
});

test("draft must be non-blank and at most 50,000 characters", () => {
  assertDraft("x".repeat(MAX_DRAFT_CHARS));
  for (const bad of ["", "   \n", undefined, 42, "x".repeat(MAX_DRAFT_CHARS + 1)])
    assert.throws(() => assertDraft(bad), InvalidInputError);
});

test("object id check", () => {
  assertObjectId(ID);
  for (const bad of ["abc", 7, undefined, "z".repeat(24)]) assert.throws(() => assertObjectId(bad), InvalidInputError);
});
