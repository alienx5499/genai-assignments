const base = import.meta.env.VITE_API_URL || "/api";

async function request(path, options) {
  const res = await fetch(base + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const sendChat = (conversationId, prompt) =>
  request("/tutor/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ conversationId, prompt }),
  });

export const listConversations = () => request("/conversations");
export const getMessages = (id) => request(`/conversations/${encodeURIComponent(id)}/messages`);
