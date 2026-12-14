import { createApp } from "../app.js";
import { createMemoryStore } from "../repositories/memoryStore.js";
import { ProviderError } from "../errors.js";

// replies: a string (always), an Error (always fails), or a function (calls) => string | Error.
export function fakeLlm(replies = "ok") {
  const llm = async (messages) => {
    llm.calls.push(messages);
    const reply = typeof replies === "function" ? replies(llm.calls.length) : replies;
    if (reply instanceof Error) throw new ProviderError("AI provider failed");
    return reply;
  };
  llm.calls = [];
  return llm;
}

export async function startApp({ llm = fakeLlm(), store = createMemoryStore() } = {}) {
  const server = createApp({ llm, store }).listen(0);
  await new Promise((r) => server.once("listening", r));
  const url = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (method, path, body) => {
    const res = await fetch(url + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, body: text ? JSON.parse(text) : null };
  };
  const chat = (conversationId, prompt) => call("POST", "/tutor/chat", { conversationId, prompt });
  return { url, call, chat, llm, store, close: () => server.close() };
}
