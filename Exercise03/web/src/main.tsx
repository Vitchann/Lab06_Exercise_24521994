import { useEffect, useState, useId, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { z } from 'zod';
import './style.css';

const Summary = z.object({ checks: z.array(z.object({ name: z.string(), status: z.string() })), database: z.string() });
const History = z.object({ demo: z.boolean(), records: z.array(z.object({ _id: z.string(), exercise: z.string(), check: z.string(), result: z.string() })) });
function App() {
  const [summary, setSummary] = useState<z.infer<typeof Summary> | null>(null);
  const [history, setHistory] = useState<z.infer<typeof History>>({ demo: true, records: [] });
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const id = useId();
  async function refresh() {
    const [summaryResponse, historyResponse] = await Promise.all([fetch('/api/summary'), fetch('/api/verification')]);
    if (!summaryResponse.ok || !historyResponse.ok) throw new Error('Verification API unavailable.');
    setSummary(Summary.parse(await summaryResponse.json())); setHistory(History.parse(await historyResponse.json()));
  }
  useEffect(() => { void refresh().catch(() => setMessage('Start the Exercise 03 API to load verification records.')); }, []);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const fields = new FormData(form); setBusy(true);
    try {
      const response = await fetch('/api/verification', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${String(fields.get('token'))}` }, body: JSON.stringify({ exercise: fields.get('exercise'), check: fields.get('check'), result: fields.get('result') }) });
      if (!response.ok) { const error = z.object({ error: z.string() }).parse(await response.json()); throw new Error(error.error); }
      form.reset(); setMessage('Verification saved.'); await refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Save failed.'); } finally { setBusy(false); }
  }
  return <main><header><span>LAB 06 / EXERCISE 03</span><span>REPOSITORY VERIFICATION</span></header>
    <section className="hero"><p>QUALITY GATES · DELIVERY READINESS</p><h1>Ship with<br /><em>evidence.</em></h1><p>Review configured checks and record verification evidence for your project.</p></section>
    <section className="panel"><div className="section-title"><div><small>VERIFICATION WORKFLOW</small><h2>Quality gates</h2></div><span className="db">DATABASE · {summary?.database ?? 'offline'}</span></div>{summary?.checks.map((check) => <div className="row" key={check.name}><span>{check.name}</span><b>{check.status}</b></div>)}<p>Configured gates are not live CI results.</p></section>
    <section className="panel verification-form"><h2>Record a verification</h2><form onSubmit={(event) => void save(event)}>
      <label htmlFor={`${id}-exercise`}>Exercise</label><select id={`${id}-exercise`} name="exercise">{['00', '01', '02', '03'].map((item) => <option key={item}>{item}</option>)}</select>
      <label htmlFor={`${id}-check`}>Check performed</label><input id={`${id}-check`} name="check" minLength={3} maxLength={120} required placeholder="Describe the command or review performed" />
      <label htmlFor={`${id}-result`}>Result</label><select id={`${id}-result`} name="result"><option value="passed">Passed</option><option value="blocked">Blocked</option><option value="needs-review">Needs review</option></select>
      <label htmlFor={`${id}-token`}>Operator token</label><input id={`${id}-token`} name="token" type="password" required autoComplete="off" />
      <button disabled={busy}>{busy ? 'Saving…' : 'Save verification'}</button></form><p role="status">{message}</p>
    </section><section className="panel verification-history"><h2>Verification history</h2>{history.demo && <p>Demo mode: MongoDB persistence is not configured.</p>}{!history.records.length && <p>No saved verification records.</p>}{history.records.map((record) => <div className="row" key={record._id}><span>Exercise {record.exercise} · {record.check}</span><b>{record.result}</b></div>)}</section>
    <footer>See the repository reports for executed checks and external service requirements.</footer></main>;
}
createRoot(document.getElementById('root')!).render(<App />);
