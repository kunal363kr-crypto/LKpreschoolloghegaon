import crypto from 'crypto';

export interface ScryptCredential {
  adminId: string;
  saltHex: string;
  hashHex: string;
  createdAt: string;
}

export interface AdminSessionRecord {
  adminId: string;
  expiresAt: number;
  createdAt: number;
}

export interface CredentialConfigStatus {
  mode: 'env' | 'claimed' | 'unconfigured';
  configured: boolean;
  needsSetup: boolean;
}

export const ALLOWED_ADMIN_EMAILS = [
  'kunal363kr@gmail.com',
  'vikasmogadpalli@gmail.com',
] as const;

export const ALLOWED_ADMIN_ID = 'LONDONKIDSADMIN';

export const ALLOWED_ADMIN_LOGINS = [
  ...ALLOWED_ADMIN_EMAILS,
  ALLOWED_ADMIN_ID,
] as const;

export const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const ADMIN_MIN_ID_LEN = 4;
export const ADMIN_MAX_ID_LEN = 64;
export const ADMIN_MIN_PASSWORD_LEN = 8;
export const ADMIN_MAX_PASSWORD_LEN = 128;

export function normalizeAdminId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().toLowerCase();
}

export function formatCanonicalAdminLogin(raw: unknown): string {
  const normalized = normalizeAdminId(raw);
  if (normalized === ALLOWED_ADMIN_ID.toLowerCase()) return ALLOWED_ADMIN_ID;
  return normalized;
}

export function isAllowedAdminEmail(raw: unknown): boolean {
  const normalized = normalizeAdminId(raw);
  return (
    (ALLOWED_ADMIN_EMAILS as readonly string[]).includes(normalized) ||
    normalized === ALLOWED_ADMIN_ID.toLowerCase()
  );
}

export function validateAdminSetupInput(
  adminIdRaw: unknown,
  passwordRaw: unknown,
): { ok: true; adminId: string; password: string } | { ok: false; error: string } {
  const adminId = normalizeAdminId(adminIdRaw);
  const password = typeof passwordRaw === 'string' ? passwordRaw : '';

  if (!isAllowedAdminEmail(adminId)) {
    return {
      ok: false,
      error: `Only ${ALLOWED_ADMIN_EMAILS.join(', ')}, and ${ALLOWED_ADMIN_ID} are allowed to sign in.`,
    };
  }
  if (password.length < ADMIN_MIN_PASSWORD_LEN || password.length > ADMIN_MAX_PASSWORD_LEN) {
    return {
      ok: false,
      error: `Password must be between ${ADMIN_MIN_PASSWORD_LEN} and ${ADMIN_MAX_PASSWORD_LEN} characters.`,
    };
  }
  return { ok: true, adminId: formatCanonicalAdminLogin(adminId), password };
}

export function sha256TimingSafeEqual(a: string, b: string): boolean {
  const ha = crypto.createHash('sha256').update(a, 'utf8').digest();
  const hb = crypto.createHash('sha256').update(b, 'utf8').digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function hashPasswordWithScrypt(adminId: string, password: string): ScryptCredential {
  const saltHex = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, saltHex, 64).toString('hex');
  return {
    adminId: formatCanonicalAdminLogin(adminId),
    saltHex,
    hashHex: derived,
    createdAt: new Date().toISOString(),
  };
}

export function verifyScryptPassword(credential: ScryptCredential, password: string): boolean {
  if (!password || password.length > ADMIN_MAX_PASSWORD_LEN) return false;
  const derived = crypto.scryptSync(password, credential.saltHex, 64);
  const stored = Buffer.from(credential.hashHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

export function getCredentialStatus(
  envAdminId: string | undefined,
  envPassword: string | undefined,
  claimed: ScryptCredential | null,
): CredentialConfigStatus {
  const hasEnv = Boolean(envAdminId?.trim() && envPassword);
  if (hasEnv) {
    return { mode: 'env', configured: true, needsSetup: false };
  }
  if (claimed) {
    return { mode: 'claimed', configured: true, needsSetup: false };
  }
  return { mode: 'unconfigured', configured: false, needsSetup: true };
}

export function verifyAdminLogin(input: {
  adminId: unknown;
  password: unknown;
  envAdminId?: string;
  envPassword?: string;
  claimed: ScryptCredential | null;
}): { ok: true; adminId: string; mode: 'env' | 'claimed' } | { ok: false; error: string } {
  const adminId = normalizeAdminId(input.adminId);
  const password = typeof input.password === 'string' ? input.password : '';

  if (!adminId || !password || adminId.length > ADMIN_MAX_ID_LEN || password.length > ADMIN_MAX_PASSWORD_LEN) {
    return { ok: false, error: 'Please select an authorized account and enter the password.' };
  }

  // Strictly block any account outside the three authorized admin logins.
  if (!isAllowedAdminEmail(adminId)) {
    return {
      ok: false,
      error: `Only ${ALLOWED_ADMIN_EMAILS.join(', ')}, and ${ALLOWED_ADMIN_ID} are allowed to sign in.`,
    };
  }

  // Configured environment secrets always override any claimed first-run credential.
  const envId = normalizeAdminId(input.envAdminId);
  const envPass = input.envPassword;
  if (envId && envPass) {
    const idOk = sha256TimingSafeEqual(adminId, envId);
    const passOk = sha256TimingSafeEqual(password, envPass);
    if (idOk && passOk) {
      return { ok: true, adminId: formatCanonicalAdminLogin(envId), mode: 'env' };
    }
    return { ok: false, error: 'Invalid ID/email or password.' };
  }

  if (input.claimed) {
    const idOk = sha256TimingSafeEqual(adminId, normalizeAdminId(input.claimed.adminId));
    const passOk = verifyScryptPassword(input.claimed, password);
    if (idOk && passOk) {
      return { ok: true, adminId: formatCanonicalAdminLogin(input.claimed.adminId), mode: 'claimed' };
    }
    return { ok: false, error: 'Invalid ID/email or password.' };
  }

  return { ok: false, error: 'Admin password is not set up yet.' };
}

export function extractBearerToken(headerValue: string | undefined): string {
  if (!headerValue) return '';
  const parts = headerValue.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return '';
  return parts[1].trim();
}
