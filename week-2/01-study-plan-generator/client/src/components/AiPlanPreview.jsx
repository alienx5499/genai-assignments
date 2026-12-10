import React, { useRef, useState } from "react";
import { api } from "../services/api.js";

export default function AiPlanPreview({ goals, reload }) {
  const [goalId, setGoalId] = useState("");
  const [preview, setPreview] = useState(null);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | saving
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const request = useRef(0); // drops answers that arrive after the goal changed

  function show(text, error) {
    setMessage(text);
    setIsError(error);
  }

  function changeGoal(id) {
    request.current += 1;
    setGoalId(id);
    setPreview(null);
    setDraft("");
    setStatus("idle");
    show("", false);
  }

  async function generate() {
    const mine = ++request.current;
    setStatus("loading");
    show("", false);
    try {
      const data = await api("/plans/preview", "POST", { goalId });
      if (mine !== request.current) return;
      setPreview({ ...data, idempotencyKey: crypto.randomUUID() });
      setDraft(data.generatedPlan);
    } catch (e) {
      if (mine === request.current) show(e.message, true);
    } finally {
      if (mine === request.current) setStatus("idle");
    }
  }

  async function confirm() {
    const mine = ++request.current;
    setStatus("saving");
    try {
      await api("/plans/confirm", "POST", {
        goalId: preview.goalId,
        goalVersion: preview.goalVersion,
        generatedPlan: draft,
        idempotencyKey: preview.idempotencyKey,
      });
      if (mine !== request.current) return;
      setPreview(null);
      setDraft("");
      show("Plan saved.", false);
      await reload();
    } catch (e) {
      if (mine !== request.current) return;
      if (e.status === 409) setPreview(null);
      show(e.status === 409 ? "Goal changed, preview again." : e.message, true);
    } finally {
      if (mine === request.current) setStatus("idle");
    }
  }

  const busy = status !== "idle";
  return (
    <section className="panel">
      <h2>Generate with AI</h2>
      <label>
        Study goal
        <select value={goalId} disabled={busy} onChange={(e) => changeGoal(e.target.value)}>
          <option value="">Select a goal</option>
          {goals.map((g) => (
            <option key={g._id} value={g._id}>{g.subject}</option>
          ))}
        </select>
      </label>
      {message && <p role={isError ? "alert" : "status"} className={isError ? "error" : ""}>{message}</p>}
      {status === "loading" && <p role="status">Generating preview…</p>}
      {preview && (
        <>
          <p className="meta">
            {preview.days} days, {preview.availableHours} hours available. Nothing is saved until you confirm.
          </p>
          <label>
            Draft (editable)
            <textarea className="draft" rows={14} value={draft} onChange={(e) => setDraft(e.target.value)} />
          </label>
        </>
      )}
      <div className="actions">
        {!preview && (
          <button type="button" disabled={!goalId || busy} onClick={generate}>Preview plan</button>
        )}
        {preview && (
          <>
            <button type="button" className="secondary" disabled={busy} onClick={generate}>Regenerate</button>
            <button type="button" disabled={busy || !draft.trim()} onClick={confirm}>
              {status === "saving" ? "Saving…" : "Confirm and save"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
