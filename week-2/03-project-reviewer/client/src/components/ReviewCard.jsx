import { useState } from "react";
import { api } from "../services/api.js";
import { useAction } from "../hooks/useAction.js";

export default function ReviewCard({ review, onApproved }) {
  const [text, setText] = useState(review.draftFeedback);
  const { busy, error, run } = useAction();
  const approved = review.status === "approved";

  async function approve() {
    const done = await run(() => api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback: text }));
    if (done) onApproved();
  }

  return (
    <article className={`review ${approved ? "is-approved" : "is-draft"}`}>
      <span className="tag">{approved ? "Approved" : "Draft (not released)"}</span>
      {error && <div className="error">{error}</div>}
      {approved ? (
        <>
          <p className="notes">{review.finalFeedback}</p>
          <details><summary>AI draft this was based on</summary><p className="notes">{review.draftFeedback}</p></details>
        </>
      ) : (
        <>
          <textarea className="feedback" value={text} onChange={(e) => setText(e.target.value)} maxLength={6000} />
          <div className="actions"><button onClick={approve} disabled={busy || !text.trim()}>{busy ? "Approving..." : "Approve"}</button></div>
        </>
      )}
    </article>
  );
}
