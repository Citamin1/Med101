import './DisabledNotice.css';

const SUPPORT = 'support@med101.space';
const WHATSAPP = '996755001319';
const INSTAGRAM = 'med101.space';

export default function DisabledNotice({ email, reason, onClose }) {
  const subject = encodeURIComponent('My Med101 account was disabled');
  const message = `Account email: ${email || ''}\nReason shown: ${reason || 'none'}\n\nMy message:\n`;
  const body = encodeURIComponent(message);
  const waText = encodeURIComponent(`My Med101 account was disabled.\n${message}`);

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
          Email support
        </a>
        <p className="dn-addr">{SUPPORT}</p>
        <a className="btn-ghost dn-btn" href={`https://wa.me/${WHATSAPP}?text=${waText}`} target="_blank" rel="noopener noreferrer">
          WhatsApp +996 755 001 319
        </a>
        <a className="btn-ghost dn-btn" href={`https://www.instagram.com/${INSTAGRAM}/`} target="_blank" rel="noopener noreferrer">
          Instagram @{INSTAGRAM}
        </a>
        <button type="button" className="btn-ghost dn-btn" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
