import express from 'express';
import crypto from 'crypto';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  ADMIN_SESSION_TTL_MS,
  extractBearerToken,
  getCredentialStatus,
  hashPasswordWithScrypt,
  sha256TimingSafeEqual,
  validateAdminSetupInput,
  verifyAdminLogin,
  type AdminSessionRecord,
  type ScryptCredential,
} from './serverAuth';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;

// In-memory admin auth state: env secrets always take priority over a one-time claimed credential.
let claimedAdminCredential: ScryptCredential | null = null;
const adminSessions = new Map<string, AdminSessionRecord>();
const authAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_AUTH_ATTEMPTS = 12;
const AUTH_WINDOW_MS = 15 * 60 * 1000;

interface CachedMediaEntry {
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  buffer: Buffer;
}

const ALLOWED_MEDIA_MIME_TYPES = new Set<CachedMediaEntry['mimeType']>([
  'image/jpeg',
  'image/png',
  'image/webp',
]);
const MEDIA_ID_RE = /^[a-zA-Z0-9_-]{8,64}$/;
const MAX_MEDIA_BYTES = 300 * 1024;
const MAX_MEDIA_CACHE_ENTRIES = 80;
const mediaCache = new Map<string, CachedMediaEntry>();

let firebaseProjectConfig: { projectId: string; firestoreDatabaseId: string } | null = null;
function getFirebaseProjectConfig(): { projectId: string; firestoreDatabaseId: string } | null {
  if (firebaseProjectConfig) return firebaseProjectConfig;
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: string;
      firestoreDatabaseId?: string;
    };
    if (raw.projectId && raw.firestoreDatabaseId) {
      firebaseProjectConfig = {
        projectId: raw.projectId,
        firestoreDatabaseId: raw.firestoreDatabaseId,
      };
      return firebaseProjectConfig;
    }
  } catch {
    return null;
  }
  return null;
}

function checkRateLimit(clientKey: string): boolean {
  const now = Date.now();
  const entry = authAttempts.get(clientKey);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(clientKey, { count: 1, resetAt: now + AUTH_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_AUTH_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

function pruneExpiredAuthState() {
  const now = Date.now();
  for (const [token, session] of adminSessions.entries()) {
    if (session.expiresAt <= now) adminSessions.delete(token);
  }
  for (const [key, entry] of authAttempts.entries()) {
    if (entry.resetAt <= now) authAttempts.delete(key);
  }
}

function findValidAdminSession(bearerToken: string): { tokenKey: string; session: AdminSessionRecord } | null {
  if (!bearerToken) return null;
  pruneExpiredAuthState();
  for (const [storedToken, session] of adminSessions.entries()) {
    if (sha256TimingSafeEqual(bearerToken, storedToken)) {
      return { tokenKey: storedToken, session };
    }
  }
  return null;
}

function isSafeWebhookUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Serves compact school images stored in Firestore school_media with strict ID/MIME validation and immutable caching.
  app.get('/api/media/:mediaId', async (req, res) => {
    const mediaId = String(req.params.mediaId || '').trim();
    if (!MEDIA_ID_RE.test(mediaId)) {
      res.status(400).send('Invalid media ID');
      return;
    }

    const cached = mediaCache.get(mediaId);
    if (cached) {
      res.setHeader('Content-Type', cached.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(cached.buffer);
      return;
    }

    const cfg = getFirebaseProjectConfig();
    if (!cfg) {
      res.status(503).send('Media service unavailable');
      return;
    }

    try {
      const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(cfg.firestoreDatabaseId)}/documents/school_media/${encodeURIComponent(mediaId)}`;
      const upstream = await fetch(firestoreUrl);
      if (upstream.status === 404) {
        res.status(404).send('Image not found');
        return;
      }
      if (!upstream.ok) {
        res.status(502).send('Could not load image');
        return;
      }

      const json = (await upstream.json()) as {
        fields?: {
          mimeType?: { stringValue?: string };
          dataBase64?: { stringValue?: string };
        };
      };
      const rawMime = json.fields?.mimeType?.stringValue || '';
      const rawBase64 = json.fields?.dataBase64?.stringValue || '';

      if (!ALLOWED_MEDIA_MIME_TYPES.has(rawMime as CachedMediaEntry['mimeType']) || !rawBase64) {
        res.status(404).send('Image not found');
        return;
      }

      const buffer = Buffer.from(rawBase64, 'base64');
      if (buffer.length === 0 || buffer.length > MAX_MEDIA_BYTES) {
        res.status(415).send('Unsupported media payload');
        return;
      }

      if (mediaCache.size >= MAX_MEDIA_CACHE_ENTRIES) {
        const oldestKey = mediaCache.keys().next().value;
        if (oldestKey) mediaCache.delete(oldestKey);
      }
      mediaCache.set(mediaId, { mimeType: rawMime as CachedMediaEntry['mimeType'], buffer });

      res.setHeader('Content-Type', rawMime);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.send(buffer);
    } catch {
      res.status(502).send('Could not load image');
    }
  });

  // Admin ID & Password Authentication (Bearer token held strictly in browser memory)
  app.get('/api/admin/status', (_req, res) => {
    const status = getCredentialStatus(
      process.env.ADMIN_ID,
      process.env.ADMIN_PASSWORD,
      claimedAdminCredential,
    );
    res.json(status);
  });

  app.post('/api/admin/setup', (req, res) => {
    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    if (!checkRateLimit(`setup:${clientIp}`)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
      return;
    }

    const status = getCredentialStatus(
      process.env.ADMIN_ID,
      process.env.ADMIN_PASSWORD,
      claimedAdminCredential,
    );
    if (!status.needsSetup) {
      res.status(409).json({ error: 'Admin credentials are already configured.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const validation = validateAdminSetupInput(body.adminId, body.password);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    claimedAdminCredential = hashPasswordWithScrypt(validation.adminId, validation.password);
    pruneExpiredAuthState();
    const token = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    adminSessions.set(token, {
      adminId: claimedAdminCredential.adminId,
      createdAt: now,
      expiresAt: now + ADMIN_SESSION_TTL_MS,
    });

    res.status(201).json({
      ok: true,
      token,
      adminId: claimedAdminCredential.adminId,
      expiresAt: now + ADMIN_SESSION_TTL_MS,
      mode: 'claimed',
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    if (!checkRateLimit(`login:${clientIp}`)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait a few minutes and try again.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const result = verifyAdminLogin({
      adminId: body.adminId,
      password: body.password,
      envAdminId: process.env.ADMIN_ID,
      envPassword: process.env.ADMIN_PASSWORD,
      claimed: claimedAdminCredential,
    });

    if (!result.ok) {
      res.status(401).json({ error: result.error });
      return;
    }

    pruneExpiredAuthState();
    const token = crypto.randomBytes(32).toString('hex');
    const now = Date.now();
    adminSessions.set(token, {
      adminId: result.adminId,
      createdAt: now,
      expiresAt: now + ADMIN_SESSION_TTL_MS,
    });

    res.json({
      ok: true,
      token,
      adminId: result.adminId,
      expiresAt: now + ADMIN_SESSION_TTL_MS,
      mode: result.mode,
    });
  });

  app.get('/api/admin/session', (req, res) => {
    const bearer = extractBearerToken(req.headers.authorization);
    const match = findValidAdminSession(bearer);
    if (!match) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({
      authenticated: true,
      adminId: match.session.adminId,
      expiresAt: match.session.expiresAt,
    });
  });

  app.post('/api/admin/logout', (req, res) => {
    const bearer = extractBearerToken(req.headers.authorization);
    const match = findValidAdminSession(bearer);
    if (match) {
      adminSessions.delete(match.tokenKey);
    }
    res.json({ ok: true });
  });

  // Server-side notification integration: forwards enquiry alerts to configured webhook/email service without exposing secrets to browser.
  app.post('/api/notify-enquiry', async (req, res) => {
    const body = req.body as Record<string, unknown>;
    const type = body.type === 'contact' ? 'contact' : 'admission';

    const notificationWebhook = process.env.ENQUIRY_WEBHOOK_URL?.trim();
    const webhookSecret = process.env.ENQUIRY_WEBHOOK_SECRET?.trim();
    const targetEmail = process.env.SCHOOL_NOTIFICATION_EMAIL?.trim() || 'vikasmogadpalli@gmail.com';

    const summary =
      type === 'admission'
        ? {
            event: 'new_admission_enquiry',
            school: 'London Kids Preschool, Lohegaon',
            targetEmail,
            enquiryId: String(body.enquiryId ?? '').slice(0, 40),
            parentName: String(body.parentName ?? '').slice(0, 120),
            childName: String(body.childName ?? '').slice(0, 120),
            classApplying: String(body.classApplying ?? '').slice(0, 80),
            phone: String(body.phone ?? '').slice(0, 25),
            email: String(body.email ?? '').slice(0, 140),
            residentialArea: String(body.residentialArea ?? '').slice(0, 160),
          }
        : {
            event: 'new_contact_message',
            school: 'London Kids Preschool, Lohegaon',
            targetEmail,
            name: String(body.name ?? '').slice(0, 120),
            phone: String(body.phone ?? '').slice(0, 25),
            email: String(body.email ?? '').slice(0, 140),
            subject: String(body.subject ?? '').slice(0, 160),
          };

    if (notificationWebhook && isSafeWebhookUrl(notificationWebhook)) {
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (webhookSecret) {
          headers['X-Webhook-Secret'] = webhookSecret;
        }
        await fetch(notificationWebhook, {
          method: 'POST',
          headers,
          body: JSON.stringify(summary),
        });
        res.json({ ok: true, notified: true });
        return;
      } catch (err) {
        console.error('Notification webhook failed:', err);
        res.json({ ok: true, notified: false });
        return;
      }
    }

    res.json({ ok: true, notified: false, reason: 'webhook_not_configured' });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get(/.*/, (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`London Kids Preschool server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
