import { useCallback, useEffect, useState } from "react";
import { api } from "../services/api.js";
import { useAction } from "../hooks/useAction.js";
import ReviewCard from "./ReviewCard.jsx";

export default function ReviewPanel({ submission, onChanged }) {
  const [reviews, setReviews] = useState(null);
  const load = useAction();
  const generate = useAction();

  const refresh = useCallback(async () => {
    const list = await load.run(() => api(`/submissions/${submission._id}/reviews`));
    if (list) setReviews(list);
  }, [submission._id]);

  useEffect(() => { setReviews(null); refresh(); }, [refresh]);

  async function onGenerate() {
    if (await generate.run(() => api(`/submissions/${submission._id}/reviews`, "POST"))) refresh();
  }
  async function onApproved() {
    await refresh();
    onChanged();
  }

  return (
    <section className="panel">
      <h2>{submission.projectName}</h2>
      <p className="notes">{submission.summary}</p>
      <div className="actions">
        <button onClick={onGenerate} disabled={generate.busy}>{generate.busy ? "Generating draft..." : "Generate AI draft"}</button>
      </div>
      {generate.error && <div className="error">{generate.error}</div>}
      {load.error && <div className="error">{load.error}</div>}
      {load.busy && !reviews && <p>Loading reviews...</p>}
      {reviews?.length === 0 && <p>No reviews yet.</p>}
      {reviews?.map((r) => <ReviewCard key={r._id} review={r} onApproved={onApproved} />)}
    </section>
  );
}
