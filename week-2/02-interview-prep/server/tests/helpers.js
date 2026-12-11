import { createApp } from "../app.js";
import { ProviderError } from "../errors.js";

let n = 0;
const newId = () => (++n).toString(16).padStart(24, "0");

export function fakeRepos() {
  const db = { profiles: [], sets: [], reviews: [] };
  const add = (list) => async (d) => { const doc = { _id: newId(), createdAt: new Date(), ...d }; list.push(doc); return doc; };
  return {
    db,
    profiles: {
      create: add(db.profiles),
      list: async () => db.profiles,
      findById: async (id) => db.profiles.find((p) => p._id === id) ?? null,
    },
    practiceSets: { create: add(db.sets) },
    reviews: {
      create: add(db.reviews),
      listByProfile: async (id) => db.reviews.filter((r) => r.profileId === id),
    },
  };
}

// reply: string, or Error to simulate a provider failure.
export function fakeLlm(reply = "1. Question one") {
  const llm = async (system, user) => {
    llm.calls.push({ system, user });
    if (reply instanceof Error) throw new ProviderError("AI provider failed");
    return reply;
  };
  llm.calls = [];
  return llm;
}

export async function startApp({ llm = fakeLlm(), repos = fakeRepos() } = {}) {
  const server = createApp({ llm, repos }).listen(0);
  await new Promise((r) => server.once("listening", r));
  const url = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, body) => {
    const res = await fetch(url + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json() };
  };
  return { url, call, llm, repos, close: () => server.close() };
}

export const frontend = { role: "Frontend Developer", experienceLevel: "Intermediate", topics: ["JavaScript", "React", "browser APIs"] };
