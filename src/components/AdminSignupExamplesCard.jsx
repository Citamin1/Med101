import { useEffect, useState } from 'react';
import { loadSignupExamples, saveSignupExamples } from '../lib/signupExamples';
import { playTapSound } from '../lib/sounds';

const FIELDS = [['name', 'Name box'], ['username', 'Username box'], ['email', 'Email box']];

export default function AdminSignupExamplesCard() {
  const [values, setValues] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => { loadSignupExamples().then(setValues); }, []);

  async function save() {
    playTapSound();
    setBusy(true);
    setMsg(null);
    try {
      await saveSignupExamples(Object.fromEntries(FIELDS.map(([k]) => [k, values[k].trim()])));
      setMsg({ type: 'success', text: 'Saved. New visitors will see this on the signup screen.' });
    } catch (e) {
      setMsg({ type: 'error', text: `Could not save: ${e.message}` });
    }
    setBusy(false);
  }

  return (
    <>
      <div className="std-header" style={{ marginTop: 28 }}>
        <h2 className="std-title">✏️ Signup Examples</h2>
        <p className="std-sub">The grey example text students see in the signup boxes. Leave a box empty to use the default.</p>
      </div>
      <div className="glass std-card">
        {!values ? <div className="std-loading">Loading…</div> : (
          <>
            {FIELDS.map(([key, label]) => (
              <div key={key}>
                <label className="auth-label" htmlFor={`ex-${key}`}>{label}</label>
                <input id={`ex-${key}`} className="auth-input" value={values[key]} maxLength={60}
                  onChange={(e) => setValues((v) => ({ ...v, [key]: e.target.value }))} />
              </div>
            ))}
            <button className="btn-glow std-save-btn" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save Examples'}</button>
            {msg && <div className={`auth-msg ${msg.type}`} style={{ display: 'block' }}>{msg.text}</div>}
          </>
        )}
      </div>
    </>
  );
}
