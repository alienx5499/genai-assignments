// Pure chat-record helpers. A chat is { id, title, messages: [{ role, content }], loaded }.
// loaded is false for a chat listed by the server whose messages have not been fetched yet.
export const DEFAULT_TITLE = "New chat";
const TITLE_MAX = 100;

export const createChat = () => ({ id: crypto.randomUUID(), title: DEFAULT_TITLE, messages: [], loaded: true });

export const fromServer = ({ id, title }) => ({ id, title, messages: [], loaded: false });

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

export const setMessages = (chats, id, messages) => updateChat(chats, id, (chat) => ({ ...chat, messages, loaded: true }));
