import test from "node:test";
import assert from "node:assert/strict";
import { startApp, makeGoal, fakeLlm, dayOffset, ID } from "../testSupport/fakes.js";

async function withApp(opts, fn) {
  const app = await startApp(opts);
  try { await fn(app); } finally { app.close(); }
}
const approved = (preview, extra = {}) => ({ goalId: ID, goalVersion: preview.goalVersion, generatedPlan: preview.generatedPlan, ...extra });

test("preview: 4 days out gives 5 days, 7.5 h, version, plan text, and saves nothing", () =>
  withApp({}, async ({ post, plans, llm }) => {
    const { status, body } = await post("/preview", { goalId: ID });
    assert.equal(status, 200);
    assert.deepEqual(body, { goalId: ID, days: 5, availableHours: 7.5, goalVersion: "2026-12-13T10:00:00.000Z", generatedPlan: "Day 1: Hooks" });
    assert.equal(llm.calls.length, 1);
    assert.equal(plans.saved.length, 0);
  }));

test("preview: deadline today gives a one-day plan", () =>
  withApp({ goal: makeGoal({ deadline: dayOffset(0) }) }, async ({ post }) => {
    const { body } = await post("/preview", { goalId: ID });
    assert.equal(body.days, 1);
    assert.equal(body.availableHours, 1.5);
  }));

test("preview ignores client-supplied hours and deadline", () =>
  withApp({}, async ({ post }) => {
    const { body } = await post("/preview", { goalId: ID, hoursPerDay: 10, deadline: "2030-01-01" });
    assert.equal(body.availableHours, 7.5);
  }));

for (const [name, offset] of [["past deadline", -1], ["31 days out", 30]])
  test(`preview: ${name} is 400 and the model is not called`, () =>
    withApp({ goal: makeGoal({ deadline: dayOffset(offset) }) }, async ({ post, llm }) => {
      assert.equal((await post("/preview", { goalId: ID })).status, 400);
      assert.equal(llm.calls.length, 0);
    }));

test("preview and regenerate create no plans", () =>
  withApp({}, async ({ post, plans }) => {
    await post("/preview", { goalId: ID });
    await post("/preview", { goalId: ID });
    assert.equal(plans.saved.length, 0);
  }));

test("invalid id is 400, unknown id is 404, malformed JSON is 400", () =>
  withApp({}, async ({ post, llm }) => {
    assert.equal((await post("/preview", { goalId: "nope" })).status, 400);
    assert.equal((await post("/preview", {})).status, 400);
    assert.equal((await post("/preview", "{bad json")).status, 400);
    assert.equal((await post("/preview", { goalId: "a".repeat(24) })).status, 404);
    assert.equal(llm.calls.length, 0);
  }));

test("empty model answer is 502 on preview and nothing is saved", () =>
  withApp({ llm: fakeLlm({ text: "  " }) }, async ({ post, plans }) => {
    assert.equal((await post("/preview", { goalId: ID })).status, 502);
    assert.equal(plans.saved.length, 0);
  }));

test("model failure is 502", () =>
  withApp({ llm: fakeLlm(new Error("quota")) }, async ({ post }) => {
    assert.equal((await post("/preview", { goalId: ID })).status, 502);
  }));

test("confirm saves exactly one ai plan with the right goalId and never calls the model", () =>
  withApp({}, async ({ post, plans, llm }) => {
    const { body: preview } = await post("/preview", { goalId: ID });
    const calls = llm.calls.length;
    const { status, body } = await post("/confirm", approved(preview));
    assert.equal(status, 201);
    assert.equal(body.source, "ai");
    assert.equal(body.goalId, ID);
    assert.equal(body.generatedPlan, "Day 1: Hooks");
    assert.equal(plans.saved.length, 1);
    assert.equal(llm.calls.length, calls);
  }));

test("confirm saves the student's edited draft text", () =>
  withApp({}, async ({ post, plans }) => {
    const { body: preview } = await post("/preview", { goalId: ID });
    await post("/confirm", approved(preview, { generatedPlan: "Day 1: my edit" }));
    assert.equal(plans.saved[0].generatedPlan, "Day 1: my edit");
  }));

test("goal edited after preview: confirm is 409 and saves nothing", () =>
  withApp({}, async ({ post, goals, plans }) => {
    const { body: preview } = await post("/preview", { goalId: ID });
    goals.current = makeGoal({ updatedAt: new Date("2026-12-13T11:00:00.000Z") });
    const { status, body } = await post("/confirm", approved(preview));
    assert.equal(status, 409);
    assert.match(body.error, /preview again/);
    assert.equal(plans.saved.length, 0);
  }));

test("confirm revalidates the date: deadline now past is 400", () =>
  withApp({}, async ({ post, goals, plans }) => {
    const { body: preview } = await post("/preview", { goalId: ID });
    goals.current = makeGoal({ deadline: dayOffset(-2) });
    assert.equal((await post("/confirm", approved(preview))).status, 400);
    assert.equal(plans.saved.length, 0);
  }));

test("confirm: blank, oversize or missing draft is 400; bad id 400; unknown goal 404", () =>
  withApp({}, async ({ post, plans }) => {
    const v = "2026-12-13T10:00:00.000Z";
    for (const generatedPlan of ["", "  ", "x".repeat(50001), undefined])
      assert.equal((await post("/confirm", { goalId: ID, goalVersion: v, generatedPlan })).status, 400);
    assert.equal((await post("/confirm", { goalId: "bad", goalVersion: v, generatedPlan: "Day 1" })).status, 400);
    assert.equal((await post("/confirm", { goalId: ID, generatedPlan: "Day 1" })).status, 400);
    assert.equal((await post("/confirm", { goalId: "a".repeat(24), goalVersion: v, generatedPlan: "Day 1" })).status, 404);
    assert.equal(plans.saved.length, 0);
  }));

test("confirm with the same idempotency key twice saves one plan", () =>
  withApp({}, async ({ post, plans }) => {
    const { body: preview } = await post("/preview", { goalId: ID });
    const first = await post("/confirm", approved(preview, { idempotencyKey: "k1" }));
    const second = await post("/confirm", approved(preview, { idempotencyKey: "k1" }));
    assert.equal(first.status, 201);
    assert.equal(second.status, 200);
    assert.equal(second.body._id, first.body._id);
    assert.equal(plans.saved.length, 1);
  }));

test("database error on confirm is 500", () =>
  withApp({}, async ({ post, plans }) => {
    const { body: preview } = await post("/preview", { goalId: ID });
    plans.fail = true;
    assert.equal((await post("/confirm", approved(preview))).status, 500);
  }));
