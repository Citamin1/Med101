import { useState } from 'react';
import { saveQuestionEdit } from '../lib/editQuestion';
import { useAuth } from '../lib/AuthContext';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Picks the correct letter. Text boxes stay hidden until "Fix text" is tapped.
export default function QuestionEditor({ mainSubject, question, saveLabel, onSaved, onCancel }) {
  const { user } = useAuth();
  const [c, setC] = useState(question.c);
  const [fixingText, setFixingText] = useState(false);
  const [q, setQ] = useState(question.q);
  const [o, setO] = useState(question.o || []);
  const changed = c !== question.c || q !== question.q || o.some((x, i) => x !== question.o[i]);
  const blank = !q.trim() || o.some((x) => !String(x).trim());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setSaving(true);
    setError('');
    try {
      await saveQuestionEdit(user, { mainSubject, original: question, q, o, c });
      await onSaved({ ...question, q: q.trim(), o: o.map((x) => String(x).trim()), c });
    } catch (e) {
      setError(e.message || String(e));
      setSaving(false);
    }
  }

  return (
    <div className="rpt-edit">
      <div className="rpt-sub">Correct answer</div>
      <div className="rpt-letters" role="group" aria-label="Correct answer">
        {(question.o || []).map((opt, i) => (
          <button type="button" key={i} aria-pressed={c === i} title={String(opt)} disabled={saving} onClick={() => setC(i)}>
            {LABELS[i]}
          </button>
        ))}
      </div>
      <button type="button" className="std-btn ghost" disabled={saving} aria-expanded={fixingText} onClick={() => setFixingText((v) => !v)}>
        {fixingText ? 'Hide text' : 'Fix text'}
      </button>
      {fixingText && (
        <div className="rpt-text">
          <label>Question<textarea rows={4} value={q} disabled={saving} onChange={(e) => setQ(e.target.value)} /></label>
          {o.map((opt, i) => (
            <label key={i}>Option {LABELS[i]}<textarea rows={2} value={opt} disabled={saving} onChange={(e) => setO(o.map((x, j) => (j === i ? e.target.value : x)))} /></label>
          ))}
        </div>
      )}
      {error && <div className="auth-msg error" style={{ display: 'block' }}>{error}</div>}
      <div className="rpt-actions">
        <button type="button" className="std-btn" disabled={saving || !changed || blank} onClick={save}>{saving ? 'Saving…' : saveLabel}</button>
        <button type="button" className="std-btn ghost" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
