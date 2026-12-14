// Pure chat-record helpers. A chat is { id, title, messages: [{ role, content }] }.
export const DEFAULT_TITLE = "New chat";
const TITLE_MAX = 100;

export const createChat = () => ({ id: crypto.randomUUID(), title: DEFAULT_TITLE, messages: [] });

const updateChat = (chats, id, change) => chats.map((chat) => (chat.id === id ? change(chat) : chat));

// The first user message becomes the title; no model call is involved.
export const appendMessage = (chats, id, message) =>
  updateChat(chats, id, (chat) => ({
    ...chat,
    title: chat.title === DEFAULT_TITLE && message.role === "user" ? message.content.slice(0, TITLE_MAX) : chat.title,
    messages: [...chat.messages, message],
  }));

export const dropLastMessage = (chats, id) =>
  updateChat(chats, id, (chat) => ({ ...chat, messages: chat.messages.slice(0, -1) }));
