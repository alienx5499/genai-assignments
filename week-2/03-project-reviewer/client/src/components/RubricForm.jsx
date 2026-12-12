import { useState } from "react";
import { api } from "../services/api.js";
import { useAction } from "../hooks/useAction.js";

const blank = () => ({ name: "", description: "" });

export default function RubricForm({ onCreated }) {
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [criteria, setCriteria] = useState([blank()]);
  const { busy, error, run } = useAction();

  const setCriterion = (i, patch) => setCriteria(criteria.map((c, j) => (j === i ? { ...c, ...patch } : c)));

  async function submit(e) {
    e.preventDefault();
    const rubric = await run(() => api("/rubrics", "POST", { title, assignmentInstructions: instructions, criteria }));
    if (rubric) {
      setTitle(""); setInstructions(""); setCriteria([blank()]);
      onCreated(rubric);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>New rubric</h2>
      {error && <div className="error">{error}</div>}
      <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required /></label>
      <label>Assignment instructions
        <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} maxLength={2000} required />
      </label>
      {criteria.map((c, i) => (
        <div className="formgrid" key={i}>
          <label>Criterion<input value={c.name} onChange={(e) => setCriterion(i, { name: e.target.value })} maxLength={80} required /></label>
          <label>Description<input value={c.description} onChange={(e) => setCriterion(i, { description: e.target.value })} maxLength={500} required /></label>
        </div>
      ))}
      <div className="actions">
        <button type="button" className="secondary" onClick={() => setCriteria([...criteria, blank()])}>Add criterion</button>
        {criteria.length > 1 && (
          <button type="button" className="secondary" onClick={() => setCriteria(criteria.slice(0, -1))}>Remove last</button>
        )}
        <button disabled={busy}>{busy ? "Saving..." : "Save rubric"}</button>
      </div>
    </form>
  );
}
