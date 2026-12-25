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

export const ADMIN_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
export const ADMIN_MIN_ID_LEN = 4;
export const ADMIN_MAX_ID_LEN = 64;
export const ADMIN_MIN_PASSWORD_LEN = 8;
export const ADMIN_MAX_PASSWORD_LEN = 128;

export function normalizeAdminId(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim();
}

export function validateAdminSetupInput(
  adminIdRaw: unknown,
  passwordRaw: unknown,
): { ok: true; adminId: string; password: string } | { ok: false; error: string } {
  const adminId = normalizeAdminId(adminIdRaw);
  const password = typeof passwordRaw === 'string' ? passwordRaw : '';

  if (adminId.length < ADMIN_MIN_ID_LEN || adminId.length > ADMIN_MAX_ID_LEN) {
    return {
      ok: false,
      error: `Admin ID must be between ${ADMIN_MIN_ID_LEN} and ${ADMIN_MAX_ID_LEN} characters.`,
    };
  }
  if (!/^[A-Za-z0-9._@-]+$/.test(adminId)) {
    return {
      ok: false,
      error: 'Admin ID can only contain letters, numbers, dots, underscores, @, or hyphens.',
    };
  }
  if (password.length < ADMIN_MIN_PASSWORD_LEN || password.length > ADMIN_MAX_PASSWORD_LEN) {
    return {
      ok: false,
      error: `Password must be between ${ADMIN_MIN_PASSWORD_LEN} and ${ADMIN_MAX_PASSWORD_LEN} characters.`,
    };
  }
  return { ok: true, adminId, password };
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
    adminId,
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
    return { ok: false, error: 'Please enter both Admin ID and password.' };
  }

  // Configured environment secrets always override any claimed first-run credential.
  const envId = input.envAdminId?.trim();
  const envPass = input.envPassword;
  if (envId && envPass) {
    const idOk = sha256TimingSafeEqual(adminId.toUpperCase(), envId.toUpperCase());
    const passOk = sha256TimingSafeEqual(password, envPass);
    if (idOk && passOk) {
      return { ok: true, adminId: envId, mode: 'env' };
    }
    return { ok: false, error: 'Invalid Admin ID or password.' };
  }

  if (input.claimed) {
    const idOk = sha256TimingSafeEqual(adminId.toUpperCase(), input.claimed.adminId.toUpperCase());
    const passOk = verifyScryptPassword(input.claimed, password);
    if (idOk && passOk) {
      return { ok: true, adminId: input.claimed.adminId, mode: 'claimed' };
    }
    return { ok: false, error: 'Invalid Admin ID or password.' };
  }

  return { ok: false, error: 'Admin credentials are not set up yet.' };
}

export function extractBearerToken(headerValue: string | undefined): string {
  if (!headerValue) return '';
  const parts = headerValue.trim().split(/\s+/);
  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') return '';
  return parts[1].trim();
}
