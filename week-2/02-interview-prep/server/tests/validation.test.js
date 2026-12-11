import test from "node:test";
import assert from "node:assert/strict";
import {
  parseProfileInput, parseGenerateInput, parseReviewInput, parseObjectId, LIMITS,
} from "../domain/validation.js";
import { InputError } from "../errors.js";

const id = "a".repeat(24);
const good = { role: " Frontend Developer ", experienceLevel: "Intermediate", topics: [" React ", "JS"] };

test("profile: trims and accepts valid input", () => {
  assert.deepEqual(parseProfileInput(good), {
    role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["React", "JS"],
  });
});

test("profile: rejects bad level, empty topics, blank topic, long role, missing body", () => {
  for (const bad of [
    { ...good, experienceLevel: "Expert" },
    { ...good, topics: [] },
    { ...good, topics: ["ok", "  "] },
    { ...good, topics: "React" },
    { ...good, role: "x".repeat(LIMITS.role + 1) },
    { ...good, role: "   " },
    undefined,
  ])
    assert.throws(() => parseProfileInput(bad), InputError);
});

test("generate: count must be an integer 1 to 10", () => {
  for (const n of [1, 5, 10]) assert.equal(parseGenerateInput({ profileId: id, questionCount: n }).questionCount, n);
  for (const n of [0, 11, -1, 2.5, "5", null, undefined])
    assert.throws(() => parseGenerateInput({ profileId: id, questionCount: n }), InputError);
});

test("object id: rejects malformed ids", () => {
  assert.equal(parseObjectId(id), id);
  for (const v of ["abc", "z".repeat(24), 123, undefined]) assert.throws(() => parseObjectId(v), InputError);
});

test("review: defaults rubric, enforces text limits and rubric names", () => {
  const ok = { profileId: id, question: "Explain closures", answer: "A function plus its scope" };
  assert.equal(parseReviewInput(ok).rubric, "conceptual");
  assert.equal(parseReviewInput({ ...ok, rubric: "coding" }).rubric, "coding");
  for (const bad of [
    { ...ok, rubric: "vibes" },
    { ...ok, question: "" },
    { ...ok, answer: "x".repeat(LIMITS.answer + 1) },
    { ...ok, profileId: "nope" },
  ])
    assert.throws(() => parseReviewInput(bad), InputError);
});
