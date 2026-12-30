import { useState } from 'react';
import { claimUsername, hasEmoji, updateDisplayName, usernameFormatError } from '../lib/profile';
import './DisabledNotice.css';

const strip = (text) => text.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u20E3\uFE0F\u200D]/gu, '').trim();

// Blocks the app until a student with emoji in their name or username picks new ones.
export default function EmojiNameGate({ user, name, username, onLogOut }) {
  const [askName] = useState(() => hasEmoji(name));
  const [askUsername] = useState(() => hasEmoji(username));
  const [newName, setNewName] = useState(() => strip(name));
  const [newUsername, setNewUsername] = useState(() => strip(username));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setError('');
    if (askName && (!newName.trim() || hasEmoji(newName))) return setError('Enter a name without emoji.');
    const usernameError = askUsername ? usernameFormatError(newUsername) : null;
    if (usernameError) return setError(usernameError);
    setBusy(true);
    try {
      // Username first: it is the one that can be refused (already taken).
      if (askUsername) await claimUsername(user, newUsername);
      if (askName) await updateDisplayName(user, newName);
    } catch (e) {
      setError(e.message || String(e));
    }
    setBusy(false);
  }

  return (
    <div className="dn-wrap" role="alertdialog" aria-modal="true" aria-labelledby="eg-title">
      <div className="dn-card">
        <h2 id="eg-title">Please update your name</h2>
        <p className="dn-help">Emoji are no longer allowed in names and usernames on Med101.</p>
        {askName && (
          <label className="auth-label">Name
            <input className="auth-input" value={newName} maxLength={40} onChange={(e) => setNewName(e.target.value)} />
          </label>
        )}
        {askUsername && (
          <label className="auth-label">Username
            <input className="auth-input" value={newUsername} autoCapitalize="none" onChange={(e) => setNewUsername(e.target.value)} />
          </label>
        )}
        {error && <div className="auth-msg error" style={{ display: 'block' }}>{error}</div>}
        <button type="button" className="btn-glow dn-btn" onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save and continue'}</button>
        <button type="button" className="btn-ghost dn-btn" onClick={onLogOut}>Log out</button>
      </div>
    </div>
  );
}
