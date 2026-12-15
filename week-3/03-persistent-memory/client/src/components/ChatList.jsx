export default function ChatList({ chats, activeId, disabled, onSelect, onNew }) {
  return (
    <aside className="sidebar">
      <button onClick={onNew} disabled={disabled}>New chat</button>
      <ul>
        {chats.map((chat) => (
          <li key={chat.id}>
            <button
              className={chat.id === activeId ? "chat active" : "chat"}
              aria-current={chat.id === activeId}
              disabled={disabled}
              onClick={() => onSelect(chat.id)}
            >
              {chat.title}
            </button>
          </li>
        ))}
      </ul>
      <small>Chats are stored in MongoDB by the server. A refresh reloads the list.</small>
    </aside>
  );
}
