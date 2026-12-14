export default function Composer({ draft, onChange, onSubmit, pending }) {
  return (
    <form onSubmit={onSubmit} className="composer">
      <label htmlFor="prompt" className="sr-only">Message</label>
      <textarea
        id="prompt"
        value={draft}
        onChange={(e) => onChange(e.target.value)}
        disabled={pending}
        placeholder="Ask about closures, React, interview prep..."
      />
      <button type="submit" disabled={pending || !draft.trim()}>Send</button>
    </form>
  );
}
