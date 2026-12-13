import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const BOOTSTRAPPED_ADMIN_EMAIL = 'muhaiminnabdul@gmail.com';
const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

// Read public Firebase projectId from firebase-applet-config.json
let FIREBASE_PROJECT_ID = 'augmented-avenue-zsjh2';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
    if (parsed.projectId && typeof parsed.projectId === 'string') {
      FIREBASE_PROJECT_ID = parsed.projectId;
    }
  }
} catch {
  // Fallback to default projectId
}

// Simple in-memory per-IP rate limiter for email endpoints
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

// Cached Google public X.509 certificates for cryptographic Firebase ID token verification
let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const resp = await fetch(GOOGLE_CERTS_URL);
  if (!resp.ok) {
    throw new Error('Could not fetch Google token signing certificates.');
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpiresAt = now + Math.max(60, maxAgeSec) * 1000;
  return cachedCerts;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  return JSON.parse(Buffer.from(padded, 'base64').toString('utf8')) as T;
}

interface VerifiedAdminClaims {
  uid: string;
  email: string;
}

async function verifyFirebaseAdminToken(authHeader: string | undefined): Promise<VerifiedAdminClaims | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerSeg, payloadSeg, sigSeg] = parts;
  let header: { alg?: string; kid?: string };
  let payload: {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  try {
    header = decodeBase64UrlJson(headerSeg);
    payload = decodeBase64UrlJson(payloadSeg);
  } catch {
    return null;
  }

  if (header.alg !== 'RS256' || !header.kid) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.aud !== FIREBASE_PROJECT_ID ||
    payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}` ||
    !payload.sub ||
    typeof payload.exp !== 'number' ||
    payload.exp <= nowSec ||
    typeof payload.iat !== 'number' ||
    payload.iat > nowSec + 300
  ) {
    return null;
  }

  if (payload.email_verified !== true || typeof payload.email !== 'string') {
    return null;
  }

  // Only allow verified bootstrapped admin (matches Firestore rules)
  if (payload.email.toLowerCase() !== BOOTSTRAPPED_ADMIN_EMAIL) {
    return null;
  }

  try {
    const certs = await getGooglePublicCerts();
    const certPem = certs[header.kid];
    if (!certPem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${headerSeg}.${payloadSeg}`);
    verifier.end();

    const sigNormalized = sigSeg.replace(/-/g, '+').replace(/_/g, '/');
    const sigPadded = sigNormalized + '='.repeat((4 - (sigNormalized.length % 4)) % 4);
    const sigBuf = Buffer.from(sigPadded, 'base64');

    const valid = verifier.verify(certPem, sigBuf);
    if (!valid) return null;

    return { uid: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function clampField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REF_CODE_REGEX = /^[A-Z0-9-]{4,40}$/;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Read-only boolean diagnostics for Section 5.6 email alert readiness (never exposes secret values)
  app.get('/api/enquiries/notify/status', (_req, res) => {
    const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
    const recipientConfigured = Boolean(process.env.NOTIFICATION_TO_EMAIL?.trim());
    const fromConfigured = Boolean(process.env.NOTIFICATION_FROM_EMAIL?.trim());
    res.json({
      ok: true,
      resendConfigured,
      recipientConfigured,
      fromConfigured,
      mode: resendConfigured ? 'resend' : 'inbox_only',
    });
  });

  // Authenticated Admin-only Test Email Alert Dispatch (Section 5.6)
  app.post('/api/enquiries/notify/test', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`test:${clientIp}`)) {
      res.status(429).json({
        ok: false,
        emailDispatched: false,
        error: 'Too many test alert requests. Please wait a few minutes.',
      });
      return;
    }

    const admin = await verifyFirebaseAdminToken(req.headers.authorization);
    if (!admin) {
      res.status(401).json({
        ok: false,
        emailDispatched: false,
        error: 'Verified administrator authentication is required to send a test alert.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const recipientOverride = clampField(body.recipientEmail, 160);
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const toEmail =
      process.env.NOTIFICATION_TO_EMAIL?.trim() ||
      (EMAIL_REGEX.test(recipientOverride) ? recipientOverride : admin.email);
    const fromEmail =
      process.env.NOTIFICATION_FROM_EMAIL?.trim() || 'InQ Enquiries <onboarding@resend.dev>';

    if (!resendApiKey || !EMAIL_REGEX.test(toEmail)) {
      res.status(200).json({
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        message:
          'Cloud Enquiry Inbox is active, but RESEND_API_KEY is not yet set in Settings → Secrets. Add RESEND_API_KEY and NOTIFICATION_TO_EMAIL to enable automated email alerts.',
      });
      return;
    }

    const testTimestamp = new Date().toISOString();
    const html = `
      <div style="font-family: Georgia, serif; color: #0B2545; max-width: 600px;">
        <h2 style="margin-bottom: 6px;">InQ Email Alert Connection Verified</h2>
        <p style="font-family: sans-serif; font-size: 14px; color: #242F41; line-height: 1.6;">
          This test alert was dispatched from the InQ Admin Portal by <strong>${escapeHtml(admin.email)}</strong>
          at ${escapeHtml(testTimestamp)}.
        </p>
        <p style="font-family: sans-serif; font-size: 13px; color: #8A6D1D;">
          Automated email notifications for institutional enquiries (RFP Section 5.6) are active and connected.
        </p>
      </div>
    `;

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          subject: '[InQ Admin Portal] Test Enquiry Email Notification',
          html,
        }),
      });

      if (!response.ok) {
        res.status(200).json({
          ok: true,
          emailDispatched: false,
          mode: 'inbox_only',
          message:
            'Resend rejected the test email (check that RESEND_API_KEY is valid and your sender domain/address is authorised in Resend).',
        });
        return;
      }

      res.status(200).json({
        ok: true,
        emailDispatched: true,
        mode: 'resend',
        message: `Test notification dispatched successfully to ${toEmail}.`,
      });
    } catch {
      res.status(200).json({
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        message: 'Could not reach the email delivery service right now. Please try again shortly.',
      });
    }
  });

  app.post('/api/enquiries/notify', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        ok: false,
        emailDispatched: false,
        error: 'Too many requests. Please wait a few minutes before submitting again.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const honeypot = clampField(body.honeypot, 100);
    if (honeypot.length > 0) {
      res.status(400).json({ ok: false, emailDispatched: false, error: 'Verification failed.' });
      return;
    }

    const referenceCode = clampField(body.referenceCode, 40);
    const nameAndDesignation = clampField(body.nameAndDesignation, 160);
    const organisation = clampField(body.organisation, 180);
    const audienceType = clampField(body.audienceType, 100);
    const email = clampField(body.email, 160);
    const contactNumber = clampField(body.contactNumber, 60);
    const serviceInterest = clampField(body.serviceInterest, 80);
    const expectedParticipants = clampField(body.expectedParticipants, 40);
    const message = clampField(body.message, 2500);
    const recipientOverride = clampField(body.recipientEmail, 160);

    if (
      !REF_CODE_REGEX.test(referenceCode) ||
      nameAndDesignation.length < 2 ||
      organisation.length < 2 ||
      !EMAIL_REGEX.test(email) ||
      contactNumber.length < 5 ||
      serviceInterest.length < 2 ||
      message.length < 5
    ) {
      res.status(400).json({
        ok: false,
        emailDispatched: false,
        error: 'Please complete all required enquiry fields with valid details.',
      });
      return;
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const toEmail =
      process.env.NOTIFICATION_TO_EMAIL?.trim() ||
      (EMAIL_REGEX.test(recipientOverride) ? recipientOverride : '');
    const fromEmail =
      process.env.NOTIFICATION_FROM_EMAIL?.trim() || 'InQ Enquiries <onboarding@resend.dev>';

    if (!resendApiKey || !toEmail) {
      res.status(200).json({
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        referenceCode,
      });
      return;
    }

    const subject = `[InQ Enquiry ${referenceCode}] ${serviceInterest} — ${organisation}`;
    const html = `
      <div style="font-family: Georgia, serif; color: #0B2545; max-width: 640px;">
        <h2 style="margin-bottom: 4px;">New Institutional Enquiry</h2>
        <p style="color: #8A6D1D; font-family: sans-serif; font-size: 13px; margin-top: 0;">
          Reference: ${escapeHtml(referenceCode)}
        </p>
        <table style="width: 100%; border-collapse: collapse; font-family: sans-serif; font-size: 14px;">
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Name &amp; Designation</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(nameAndDesignation)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Organisation</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(organisation)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Audience Type</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(audienceType || 'Not specified')}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Email</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(email)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Contact Number</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(contactNumber)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Service of Interest</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(serviceInterest)}</td></tr>
          <tr><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1; font-weight: 600;">Expected Participants</td><td style="padding: 8px 0; border-bottom: 1px solid #CBD5E1;">${escapeHtml(expectedParticipants || 'Not specified')}</td></tr>
        </table>
        <div style="margin-top: 16px; font-family: sans-serif; font-size: 14px; line-height: 1.6;">
          <strong>Message / Special Requirements:</strong>
          <p style="white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      </div>
    `;

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject,
          html,
        }),
      });

      if (!response.ok) {
        res.status(200).json({
          ok: true,
          emailDispatched: false,
          mode: 'inbox_only',
          referenceCode,
        });
        return;
      }

      res.status(200).json({
        ok: true,
        emailDispatched: true,
        mode: 'resend',
        referenceCode,
      });
    } catch {
      res.status(200).json({
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        referenceCode,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`InQ server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
