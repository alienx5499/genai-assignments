import { useCallback, useEffect, useState } from "react";
import { api } from "./services/api.js";
import { useAction } from "./hooks/useAction.js";
import RubricForm from "./components/RubricForm.jsx";
import SubmissionForm from "./components/SubmissionForm.jsx";
import ReviewPanel from "./components/ReviewPanel.jsx";

export default function App() {
  const [rubrics, setRubrics] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const { busy, error, run } = useAction();

  const load = useCallback(async () => {
    const data = await run(() => Promise.all([api("/rubrics"), api("/submissions")]));
    if (data) { setRubrics(data[0]); setSubmissions(data[1]); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const selected = submissions.find((s) => s._id === selectedId);

  return (
    <main className="reviewer">
      <h1>Project review dashboard</h1>
      {error && <div className="error">{error}</div>}
      <div className="columns">
        <div>
          <RubricForm onCreated={load} />
          <SubmissionForm rubrics={rubrics} onCreated={(s) => { load(); setSelectedId(s._id); }} />
        </div>
        <div>
          <section className="panel">
            <h2>Submissions</h2>
            {busy && submissions.length === 0 && <p>Loading...</p>}
            {!busy && submissions.length === 0 && <p>No submissions yet.</p>}
            {submissions.map((s) => (
              <div className="line" key={s._id}>
                <button className={s._id === selectedId ? "" : "secondary"} onClick={() => setSelectedId(s._id)}>{s.projectName}</button>
                <span className="tag" data-status={s.status}>{s.status}</span>
              </div>
            ))}
          </section>
          {selected && <ReviewPanel key={selected._id} submission={selected} onChanged={load} />}
        </div>
      </div>
    </main>
  );
}
