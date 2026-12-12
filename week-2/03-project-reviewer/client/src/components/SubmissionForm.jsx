import { useState } from "react";
import { api } from "../services/api.js";
import { useAction } from "../hooks/useAction.js";

export default function SubmissionForm({ rubrics, onCreated }) {
  const [rubricId, setRubricId] = useState("");
  const [projectName, setProjectName] = useState("");
  const [summary, setSummary] = useState("");
  const [codeExcerpt, setCodeExcerpt] = useState("");
  const { busy, error, run } = useAction();

  async function submit(e) {
    e.preventDefault();
    const created = await run(() =>
      api("/submissions", "POST", { rubricId: rubricId || rubrics[0]?._id, projectName, summary, codeExcerpt }),
    );
    if (created) {
      setProjectName(""); setSummary(""); setCodeExcerpt("");
      onCreated(created);
    }
  }

  return (
    <form className="panel" onSubmit={submit}>
      <h2>New submission</h2>
      {error && <div className="error">{error}</div>}
      <label>Rubric
        <select value={rubricId || rubrics[0]?._id || ""} onChange={(e) => setRubricId(e.target.value)} required>
          {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
        </select>
      </label>
      <label>Project name<input value={projectName} onChange={(e) => setProjectName(e.target.value)} maxLength={120} required /></label>
      <label>Summary<textarea value={summary} onChange={(e) => setSummary(e.target.value)} maxLength={4000} required /></label>
      <label>Code excerpt (optional)<textarea value={codeExcerpt} onChange={(e) => setCodeExcerpt(e.target.value)} maxLength={8000} /></label>
      <button disabled={busy || rubrics.length === 0}>{busy ? "Saving..." : "Save submission"}</button>
      {rubrics.length === 0 && <p>Create a rubric first.</p>}
    </form>
  );
}
