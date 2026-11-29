import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HELPDESK_SYSTEM_PROMPT } from "../../src/domain/helpdesk/HelpdeskPromptPolicy.js";
import { createHelpdeskQuery } from "../../src/domain/helpdesk/HelpdeskQuery.js";
import {
  AVAILABLE_TOPICS,
  lookupUniversityInformation,
} from "../../src/domain/helpdesk/UniversityPolicyCatalog.js";

describe("UniversityPolicyCatalog (Pure Functional Core)", () => {
  it("resolves all canonical university topics and common aliases in O(1)", () => {
    assert.equal(AVAILABLE_TOPICS.length, 6);

    const attendance = lookupUniversityInformation("attendance");
    assert.equal(attendance.found, true);
    assert.ok(attendance.information.includes("75%"));

    const examAlias = lookupUniversityInformation("  EXAMS  ");
    assert.equal(examAlias.found, true);
    assert.equal(examAlias.topic, "examination");
    assert.ok(examAlias.information.includes("December 15"));

    const feeAlias = lookupUniversityInformation("Fee");
    assert.equal(feeAlias.found, true);
    assert.equal(feeAlias.topic, "fees");
    assert.ok(feeAlias.information.includes("December 5"));
  });

  it("returns not-found metadata without inventing policies for unknown topics", () => {
    const wifi = lookupUniversityInformation("hostel wifi password");
    assert.equal(wifi.found, false);
    assert.deepEqual(wifi.availableTopics, AVAILABLE_TOPICS);
  });

  it("matches topics inside longer phrases but not word fragments", () => {
    assert.equal(lookupUniversityInformation("library hours").topic, "library");
    for (const fragment of ["dance", "ship", "at", "e"]) {
      assert.equal(lookupUniversityInformation(fragment).found, false, fragment);
    }
  });

  it("system prompt lists topic names without leaking policy facts directly", () => {
    assert.ok(HELPDESK_SYSTEM_PROMPT.includes("get_university_information"));
    assert.equal(HELPDESK_SYSTEM_PROMPT.includes("December 15"), false);
    assert.equal(HELPDESK_SYSTEM_PROMPT.includes("75%"), false);
  });
});

describe("createHelpdeskQuery", () => {
  it("accepts non-empty prompt and rejects blank/non-string prompts", () => {
    const valid = createHelpdeskQuery({ prompt: "  Can I enter the library at 9 PM? " });
    assert.equal(valid.ok, true);
    assert.equal(valid.value.prompt, "Can I enter the library at 9 PM?");

    for (const bad of [{ prompt: "" }, { prompt: "   " }, { prompt: 42 }, null]) {
      const invalid = createHelpdeskQuery(bad);
      assert.equal(invalid.ok, false);
    }
  });
});
