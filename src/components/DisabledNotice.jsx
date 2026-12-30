import './DisabledNotice.css';

const SUPPORT = 'support@med101.space';

export default function DisabledNotice({ email, reason, onClose }) {
  const subject = encodeURIComponent('My Med101 account was disabled');
  const body = encodeURIComponent(
    `Account email: ${email || ''}\nReason shown: ${reason || 'none'}\n\nMy message:\n`
  );

  return (
    <div className="dn-wrap" role="alertdialog" aria-modal="true" aria-labelledby="dn-title">
      <div className="dn-card">
        <div className="dn-icon" aria-hidden="true">🚫</div>
        <h2 id="dn-title">Account disabled</h2>
        {email && <p className="dn-email">{email}</p>}
        <div className="dn-reason">
          <span>Reason</span>
          {reason || 'No reason was given. Please contact support.'}
        </div>
        <p className="dn-help">Think this is a mistake? Write to us and we will check your account.</p>
        <a className="btn-glow dn-btn" href={`mailto:${SUPPORT}?subject=${subject}&body=${body}`}>
          Contact support
        </a>
        <p className="dn-addr">{SUPPORT}</p>
        <button type="button" className="btn-ghost dn-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
