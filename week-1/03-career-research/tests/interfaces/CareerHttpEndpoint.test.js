import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { AnalyzeCareerUseCase } from "../../src/application/career/AnalyzeCareerUseCase.js";
import { UpstreamModelError } from "../../src/domain/errors/DomainErrors.js";
import { CareerController } from "../../src/interfaces/http/CareerController.js";
import { createApp } from "../../src/interfaces/http/createApp.js";

describe("POST /career/analyze HTTP integration", () => {
  let server;
  let baseUrl;
  let nextBehaviour;
  let agentCallCount = 0;

  before(async () => {
    const stubAgent = {
      async analyze(message) {
        agentCallCount += 1;
        return nextBehaviour(message);
      },
    };
    const useCase = new AnalyzeCareerUseCase(stubAgent);
    const controller = new CareerController(useCase, { error() {} });
    const app = createApp(controller);

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("returns HTTP 200 and response string for valid career research requests", async () => {
    const scenarios = [
      {
        targetRole: "Backend Developer",
        currentSkills: ["JavaScript", "Node.js", "Express", "MongoDB"],
        experienceLevel: "Fresher",
        location: "India",
      },
      {
        targetRole: "Frontend Developer",
        currentSkills: ["React", "CSS"],
        experienceLevel: "Fresher",
        location: "Bengaluru",
      },
      {
        targetRole: "AI Engineer",
        currentSkills: [],
        experienceLevel: "Beginner",
        location: "Remote",
      },
    ];

    for (const payload of scenarios) {
      let capturedMessage = "";
      nextBehaviour = (msg) => {
        capturedMessage = msg;
        return `Roadmap for ${payload.targetRole} in ${payload.location}`;
      };

      const res = await fetch(`${baseUrl}/career/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.response, `Roadmap for ${payload.targetRole} in ${payload.location}`);
      assert.ok(capturedMessage.includes(payload.targetRole));
      assert.ok(capturedMessage.includes(payload.location));
    }
  });

  it("returns HTTP 400 without invoking agent when targetRole is missing or skills invalid", async () => {
    const beforeCount = agentCallCount;

    const missingRoleRes = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        currentSkills: ["Node.js"],
        experienceLevel: "Fresher",
        location: "India",
      }),
    });
    assert.equal(missingRoleRes.status, 400);

    const invalidSkillsRes = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        currentSkills: "Node.js",
        experienceLevel: "Fresher",
        location: "India",
      }),
    });
    assert.equal(invalidSkillsRes.status, 400);

    const badJsonRes = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{ not json",
    });
    assert.equal(badJsonRes.status, 400);

    assert.equal(agentCallCount, beforeCount);
  });

  it("returns HTTP 502 on upstream search/agent failure", async () => {
    nextBehaviour = () => {
      throw new UpstreamModelError("Tavily search failure");
    };

    const res = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        currentSkills: ["JavaScript"],
        experienceLevel: "Fresher",
        location: "India",
      }),
    });

    assert.equal(res.status, 502);
    const data = await res.json();
    assert.equal(data.error, "AI or search service failed to generate career research");
  });

  it("returns HTTP 500, not 502, for unexpected non-upstream errors", async () => {
    nextBehaviour = () => {
      throw new TypeError("bug in our code");
    };

    const res = await fetch(`${baseUrl}/career/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetRole: "Backend Developer",
        currentSkills: ["JavaScript"],
        experienceLevel: "Fresher",
        location: "India",
      }),
    });

    assert.equal(res.status, 500);
    assert.deepEqual(await res.json(), { error: "Internal server error" });
  });
});
