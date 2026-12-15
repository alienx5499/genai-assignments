import { useEffect, useState } from "react";
import { createChat, fromServer, appendMessage, dropLastMessage, setMessages } from "./chats.js";
import { sendChat, listConversations, getMessages } from "./services/api.js";
import ChatList from "./components/ChatList.jsx";
import Transcript from "./components/Transcript.jsx";
import Composer from "./components/Composer.jsx";

export default function App() {
  // Lazy initializers: the first UUID is made once, not on every render or request.
  const [chats, setChats] = useState(() => [createChat()]);
  const [activeId, setActiveId] = useState(() => chats[0].id);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const active = chats.find((chat) => chat.id === activeId);

  // Reopen after a refresh: the server lists stored conversations, messages load when one is opened.
  useEffect(() => {
    listConversations()
      .then((rows) => setChats((all) => [...all, ...rows.map(fromServer)]))
      .catch((err) => setError(err.message));
  }, []);

  function show(id) {
    setActiveId(id);
    setError(null);
    setDraft("");
  }

  function newChat() {
    const chat = createChat();
    setChats((all) => [chat, ...all]);
    show(chat.id);
  }

  async function select(id) {
    show(id);
    if (chats.find((chat) => chat.id === id).loaded) return;
    setPending(true);
    try {
      const { messages } = await getMessages(id);
      setChats((all) => setMessages(all, id, messages));
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  async function send(e) {
    e.preventDefault();
    const prompt = draft.trim();
    if (!prompt || pending) return;
    const id = activeId; // captured before the await so the reply goes to the chat that asked
    setError(null);
    setPending(true);
    setDraft("");
    setChats((all) => appendMessage(all, id, { role: "user", content: prompt }));
    try {
      const { response } = await sendChat(id, prompt);
      setChats((all) => appendMessage(all, id, { role: "assistant", content: response }));
    } catch (err) {
      setChats((all) => dropLastMessage(all, id)); // the server did not save this turn either
      setDraft(prompt);
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="layout">
      <ChatList chats={chats} activeId={activeId} disabled={pending} onSelect={select} onNew={newChat} />
      <main>
        <header>
          <h1>Coding Tutor</h1>
          <code title="conversationId sent with every request">{active.id}</code>
        </header>
        <Transcript messages={active.messages} pending={pending} />
        {error && <p role="alert" className="error">Request failed: {error}. Your message was not saved, try again.</p>}
        <Composer draft={draft} onChange={setDraft} onSubmit={send} pending={pending} />
      </main>
    </div>
  );
}
