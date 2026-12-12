import { randomBytes } from "node:crypto";
import { createApp } from "../app.js";
import { createServices } from "../services/index.js";
import { createLlm } from "../services/llm.service.js";

const oid = () => randomBytes(12).toString("hex");

function memoryCollection(extra = () => ({})) {
  const rows = new Map();
  return {
    rows,
    create: async (data) => {
      const row = { _id: oid(), createdAt: new Date(), ...data };
      rows.set(row._id, row);
      return { ...row };
    },
    findById: async (id) => (rows.has(String(id)) ? { ...rows.get(String(id)) } : null),
    ...extra(rows),
  };
}

export function fakeRepos() {
  const reviews = memoryCollection((rows) => ({
    listBySubmission: async (sid) => [...rows.values()].filter((r) => String(r.submissionId) === String(sid)),
    approve: async (id, changes) => {
      const row = rows.get(String(id));
      if (!row || row.status !== "draft") return null;
      return { ...Object.assign(row, changes) };
    },
  }));
  const submissions = memoryCollection((rows) => ({
    list: async () => [...rows.values()],
    markReviewed: async (id) => { rows.get(String(id)).status = "reviewed"; },
  }));
  const rubrics = memoryCollection((rows) => ({ list: async () => [...rows.values()] }));
  return { rubrics, submissions, reviews };
}

// Fake model: records the messages it receives and answers with `reply` (or throws).
export function fakeModel(reply = "Functionality: ok.") {
  const model = {
    calls: [],
    reply,
    invoke: async (messages) => {
      model.calls.push(messages);
      if (model.reply instanceof Error) throw model.reply;
      return { content: model.reply };
    },
  };
  return model;
}

export async function startApp({ reply } = {}) {
  const repos = fakeRepos();
  const model = fakeModel(reply);
  const app = createApp(createServices({ repos, llm: createLlm(model) }));
  const server = await new Promise((res) => { const s = app.listen(0, () => res(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  return { repos, model, call, close: () => server.close() };
}

export const rubricBody = {
  title: "REST API rubric",
  assignmentInstructions: "Build a notes API.",
  criteria: [{ name: "Validation", description: "Inputs are checked." }],
};

export async function seed(ctx, submission = {}) {
  const rubric = (await ctx.call("POST", "/rubrics", rubricBody)).body;
  const sub = (await ctx.call("POST", "/submissions", {
    rubricId: rubric._id, projectName: "Notes", summary: "Express API with validation.",
    codeExcerpt: "if (!title) return 400;", ...submission,
  })).body;
  return { rubric, sub };
}
