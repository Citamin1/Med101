// The one rule for any new password (sign up, reset, change). Signing in is not
// affected, so existing passwords keep working.
export const PASSWORD_HINT = 'min. 8 characters, with a letter and a number';
export const PASSWORD_ERROR = 'Password must be at least 8 characters and include a letter and a number.';

export function isStrongPassword(password) {
  return password.length >= 8 && /\p{L}/u.test(password) && /\d/.test(password);
}
