import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { AnalyzeCareerUseCase } from "../../src/application/career/AnalyzeCareerUseCase.js";
import { UpstreamModelError, ValidationError } from "../../src/domain/errors/DomainErrors.js";

describe("AnalyzeCareerUseCase", () => {
  it("validates before invoking agent and skips agent on bad input", async () => {
    let calls = 0;
    const useCase = new AnalyzeCareerUseCase({
      async analyze() {
        calls += 1;
        return "Report";
      },
    });

    await assert.rejects(
      () =>
        useCase.execute({
          targetRole: "",
          currentSkills: ["React"],
          experienceLevel: "Fresher",
          location: "India",
        }),
      ValidationError,
    );
    assert.equal(calls, 0);
  });

  it("returns trimmed final agent report on success", async () => {
    const useCase = new AnalyzeCareerUseCase({
      async analyze(message) {
        assert.ok(message.includes("Backend Developer"));
        return "  1. Current Market Requirements\n...  ";
      },
    });

    const result = await useCase.execute({
      targetRole: "Backend Developer",
      currentSkills: ["JavaScript", "Node.js"],
      experienceLevel: "Fresher",
      location: "India",
    });

    assert.deepEqual(result, { response: "1. Current Market Requirements\n..." });
  });

  it("throws UpstreamModelError if agent returns blank output", async () => {
    const useCase = new AnalyzeCareerUseCase({
      async analyze() {
        return "   ";
      },
    });

    await assert.rejects(
      () =>
        useCase.execute({
          targetRole: "Backend Developer",
          currentSkills: [],
          experienceLevel: "Fresher",
          location: "India",
        }),
      UpstreamModelError,
    );
  });
});
