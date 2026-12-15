import { InputError } from "../errors.js";

export const LIMITS = { prompt: 2000, title: 100 };
const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

export function parseConversationId(value) {
  if (typeof value !== "string" || !ID_PATTERN.test(value))
    throw new InputError("conversationId must be 1 to 100 letters, digits, hyphens or underscores");
  return value;
}

export function parsePrompt(value) {
  if (typeof value !== "string" || !value.trim()) throw new InputError("prompt is required");
  const prompt = value.trim();
  if (prompt.length > LIMITS.prompt)
    throw new InputError(`prompt must be at most ${LIMITS.prompt} characters`);
  return prompt;
}

export const makeTitle = (prompt) => prompt.slice(0, LIMITS.title);

export function parseChatInput(body) {
  const { conversationId, prompt } = body ?? {};
  return { conversationId: parseConversationId(conversationId), prompt: parsePrompt(prompt) };
}

// System prompt first and separate, prior turns in stored order, the current prompt once at the end.
export function buildMessages(systemPrompt, history, prompt) {
  return [
    { role: "system", content: systemPrompt },
    ...history.map(({ role, content }) => ({ role, content })),
    { role: "user", content: prompt },
  ];
}
