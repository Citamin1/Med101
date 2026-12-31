// Signup-only check for throwaway and mistyped email addresses. Sign-in is
// never checked, so existing students are not affected.
const THROWAWAY = new Set([
  'mailinator.com', 'guerrillamail.com', 'guerrillamail.info', 'sharklasers.com', '10minutemail.com',
  '10minutemail.net', 'temp-mail.org', 'temp-mail.io', 'tempmail.com', 'tempmail.net', 'tempmailo.com',
  'tmpmail.org', 'tmpmail.net', 'yopmail.com', 'trashmail.com', 'throwawaymail.com', 'getnada.com',
  'maildrop.cc', 'dispostable.com', 'fakeinbox.com', 'fakemail.net', 'mintemail.com', 'mohmal.com',
  'emailondeck.com', 'moakt.com', 'mailnesia.com', 'spamgourmet.com', 'mytemp.email', 'burnermail.io',
  'example.com', 'test.com', 'fake.com', 'abc.com',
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
  if (THROWAWAY.has(domain)) return 'Temporary or fake emails are not allowed. Use your real email, or Continue with Google.';
  return null;
}
