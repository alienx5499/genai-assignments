import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createCareerProfile,
  DEFAULT_WEEKS_AVAILABLE,
  MAX_WEEKS_AVAILABLE,
} from "../../src/domain/career/CareerProfile.js";

describe("createCareerProfile (Pure Domain Validation)", () => {
  it("normalizes fields, deduplicates skills case-insensitively, and freezes profile", () => {
    const raw = {
      targetRole: "  Backend Developer ",
      currentSkills: [" JavaScript ", "Node.js", "javascript", "Express", "MongoDB"],
      experienceLevel: " Fresher ",
      location: " India ",
    };
    const snapshot = { ...raw, currentSkills: [...raw.currentSkills] };

    const result = createCareerProfile(raw);

    assert.equal(result.ok, true);
    assert.deepEqual(result.value, {
      targetRole: "Backend Developer",
      currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
      experienceLevel: "Fresher",
      location: "India",
      weeksAvailable: DEFAULT_WEEKS_AVAILABLE,
    });
    assert.equal(Object.isFrozen(result.value), true);
    assert.equal(Object.isFrozen(result.value.currentSkills), true);
    assert.deepEqual(raw, snapshot);
  });

  it("allows an empty currentSkills array for beginners", () => {
    const result = createCareerProfile({
      targetRole: "AI Engineer",
      currentSkills: [],
      experienceLevel: "Beginner",
      location: "India",
      weeksAvailable: 6,
    });

    assert.equal(result.ok, true);
    assert.deepEqual(result.value.currentSkills, []);
    assert.equal(result.value.weeksAvailable, 6);
  });

  it("rejects non-array currentSkills or arrays containing non-strings/blanks", () => {
    const base = {
      targetRole: "Frontend Developer",
      experienceLevel: "Fresher",
      location: "Bengaluru",
    };

    for (const badSkills of ["React", null, undefined, [123], ["React", "   "]]) {
      const res = createCareerProfile({ ...base, currentSkills: badSkills });
      assert.equal(res.ok, false);
      assert.equal(res.error.field, "currentSkills");
    }
  });

  it("rejects missing required fields and invalid weeksAvailable", () => {
    const missingRole = createCareerProfile({
      targetRole: "",
      currentSkills: ["React"],
      experienceLevel: "Fresher",
      location: "Remote",
    });
    assert.equal(missingRole.ok, false);
    assert.equal(missingRole.error.field, "targetRole");

    for (const badWeeks of [0, -2, 3.5, "4", MAX_WEEKS_AVAILABLE + 1]) {
      const res = createCareerProfile({
        targetRole: "Backend Developer",
        currentSkills: [],
        experienceLevel: "Fresher",
        location: "India",
        weeksAvailable: badWeeks,
      });
      assert.equal(res.ok, false);
      assert.equal(res.error.field, "weeksAvailable");
    }
  });
});
