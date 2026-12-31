// Signup-only email check: only well-known providers are accepted. Sign-in is
// never checked, so existing students are not affected.
const ALLOWED = new Set([
  // Google and Apple
  'gmail.com', 'googlemail.com', 'icloud.com', 'me.com', 'mac.com', 'privaterelay.appleid.com',
  // Microsoft
  'outlook.com', 'outlook.in', 'hotmail.com', 'hotmail.co.uk', 'live.com', 'live.in', 'msn.com',
  // Yahoo and AOL
  'yahoo.com', 'yahoo.in', 'yahoo.co.in', 'yahoo.co.uk', 'ymail.com', 'rocketmail.com', 'aol.com',
  // Privacy-focused
  'proton.me', 'protonmail.com', 'pm.me', 'tutanota.com', 'tuta.com', 'zoho.com', 'zohomail.in',
  // Popular in India, Russia and Central Asia
  'rediffmail.com', 'mail.ru', 'inbox.ru', 'list.ru', 'bk.ru', 'yandex.ru', 'yandex.com', 'ya.ru',
]);

const TYPOS = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com',
  'gmil.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com',
  'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'outlok.com': 'outlook.com',
  'outlook.con': 'outlook.com', 'iclod.com': 'icloud.com', 'icloud.con': 'icloud.com',
};

// Returns a message to show, or null if the address looks fine.
export function signupEmailError(email) {
  const [name, domain = ''] = String(email).trim().toLowerCase().split('@');
  if (!name || !domain.includes('.')) return 'Enter a valid email address.';
  if (TYPOS[domain]) return `Did you mean ${name}@${TYPOS[domain]}? Please check your email.`;
  if (!ALLOWED.has(domain)) return 'Please use Gmail, iCloud, Outlook, Yahoo, Proton or another well-known email, or Continue with Google.';
  return null;
}
