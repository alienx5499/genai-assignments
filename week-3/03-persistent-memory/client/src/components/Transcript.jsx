import { useEffect, useRef } from "react";

export default function Transcript({ messages, pending }) {
  const box = useRef(null);
  useEffect(() => { box.current.scrollTop = box.current.scrollHeight; }, [messages, pending]);
  return (
    <div className="transcript" aria-live="polite" ref={box}>
      {!messages.length && <p className="empty">Blank chat. Ask the tutor something.</p>}
      {messages.map((m, i) => (
        <div key={i} className={`bubble ${m.role}`}>
          <strong>{m.role === "user" ? "You" : "Tutor"}</strong>
          <p>{m.content}</p>
        </div>
      ))}
      {pending && <p className="empty">Tutor is thinking...</p>}
    </div>
  );
}
