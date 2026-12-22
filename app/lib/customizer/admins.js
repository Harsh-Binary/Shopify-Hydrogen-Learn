/**
 * Parse hashed admin accounts from CUSTOMIZER_ADMINS.
 * Format: email:pbkdf2:iterations:salt:hash|email2:pbkdf2:...
 *
 * @param {Pick<Env, 'CUSTOMIZER_ADMINS'>} env
 * @returns {Array<{email: string, passwordHash: string}>}
 */
export function getCustomizerAdmins(env) {
  return String(env?.CUSTOMIZER_ADMINS || '')
    .split('|')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const separator = entry.indexOf(':');
      if (separator <= 0) return null;
      const email = entry.slice(0, separator).trim().toLowerCase();
      const passwordHash = entry.slice(separator + 1).trim();
      if (!email || !/^pbkdf2[:$]/.test(passwordHash)) return null;
      return {email, passwordHash};
    })
    .filter(Boolean);
}

/**
 * @param {string | null | undefined} email
 * @param {Pick<Env, 'CUSTOMIZER_ADMINS'>} env
 */
export function findCustomizerAdmin(email, env) {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  return (
    getCustomizerAdmins(env).find((admin) => admin.email === normalized) || null
  );
}

/**
 * @param {string | null | undefined} email
 * @param {Pick<Env, 'CUSTOMIZER_ADMINS'>} env
 */
export function isCustomizerAdminEmail(email, env) {
  return Boolean(findCustomizerAdmin(email, env));
}
