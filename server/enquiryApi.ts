import crypto from 'node:crypto';
import fs from 'node:fs';
import type { IncomingHttpHeaders, IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BOOTSTRAPPED_ADMIN_EMAIL = 'muhaiminnabdul@gmail.com';
export const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

const MAX_BODY_BYTES = 16 * 1024;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const MAX_RATE_BUCKET_ENTRIES = 2000;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const REF_CODE_REGEX = /^[A-Z0-9-]{4,40}$/;

const rateBucket = new Map<string, { count: number; resetAt: number }>();

export function resolveFirebaseProjectId(): string {
  const envProjectId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (envProjectId) return envProjectId;

  const candidatePaths = [
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
    path.resolve(__dirname, '..', 'firebase-applet-config.json'),
  ];

  for (const cfgPath of candidatePaths) {
    try {
      if (fs.existsSync(cfgPath)) {
        const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as { projectId?: string };
        if (parsed.projectId && typeof parsed.projectId === 'string') {
          return parsed.projectId;
        }
      }
    } catch {
      // Try next candidate path
    }
  }

  return 'augmented-avenue-zsjh2';
}

export function checkRateLimit(key: string, now = Date.now()): boolean {
  if (rateBucket.size > MAX_RATE_BUCKET_ENTRIES) {
    for (const [bucketKey, val] of rateBucket.entries()) {
      if (now > val.resetAt) {
        rateBucket.delete(bucketKey);
      }
    }
  }

  const entry = rateBucket.get(key);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_REQUESTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

export function resetRateLimitBucketForTests(): void {
  rateBucket.clear();
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function clampField(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function extractClientIp(
  headers: IncomingHttpHeaders,
  fallbackIp?: string | null
): string {
  const forwarded = headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].split(',')[0].trim();
  }
  const realIp = headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim().length > 0) {
    return realIp.trim();
  }
  return fallbackIp?.trim() || 'unknown';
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

export interface VerifiedAdminClaims {
  uid: string;
  email: string;
}

export async function verifyFirebaseAdminToken(
  authHeader: string | undefined
): Promise<VerifiedAdminClaims | null> {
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

  const projectId = resolveFirebaseProjectId();
  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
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

export interface ApiResult {
  status: number;
  body: Record<string, unknown>;
}

export function getHealthPayload(): ApiResult {
  return { status: 200, body: { ok: true } };
}

export function getNotifyStatusPayload(env: NodeJS.ProcessEnv = process.env): ApiResult {
  const resendConfigured = Boolean(env.RESEND_API_KEY?.trim());
  const recipientConfigured = Boolean(env.NOTIFICATION_TO_EMAIL?.trim());
  const fromConfigured = Boolean(env.NOTIFICATION_FROM_EMAIL?.trim());
  return {
    status: 200,
    body: {
      ok: true,
      resendConfigured,
      recipientConfigured,
      fromConfigured,
      mode: resendConfigured ? 'resend' : 'inbox_only',
    },
  };
}

export async function handleEnquiryNotifyTest(options: {
  clientIp: string;
  authHeader: string | undefined;
  body: unknown;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
  verifyAdmin?: typeof verifyFirebaseAdminToken;
}): Promise<ApiResult> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;
  const verifyAdmin = options.verifyAdmin ?? verifyFirebaseAdminToken;

  if (!checkRateLimit(`test:${options.clientIp}`)) {
    return {
      status: 429,
      body: {
        ok: false,
        emailDispatched: false,
        error: 'Too many test alert requests. Please wait a few minutes.',
      },
    };
  }

  const admin = await verifyAdmin(options.authHeader);
  if (!admin) {
    return {
      status: 401,
      body: {
        ok: false,
        emailDispatched: false,
        error: 'Verified administrator authentication is required to send a test alert.',
      },
    };
  }

  const body =
    options.body && typeof options.body === 'object'
      ? (options.body as Record<string, unknown>)
      : {};
  const recipientOverride = clampField(body.recipientEmail, 160);
  const resendApiKey = env.RESEND_API_KEY?.trim();
  const toEmail =
    env.NOTIFICATION_TO_EMAIL?.trim() ||
    (EMAIL_REGEX.test(recipientOverride) ? recipientOverride : admin.email);
  const fromEmail =
    env.NOTIFICATION_FROM_EMAIL?.trim() || 'InQ Enquiries <onboarding@resend.dev>';

  if (!resendApiKey || !EMAIL_REGEX.test(toEmail)) {
    return {
      status: 200,
      body: {
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        message:
          'Cloud Enquiry Inbox is active, but RESEND_API_KEY is not yet set in environment variables. Add RESEND_API_KEY and NOTIFICATION_TO_EMAIL to enable automated email alerts.',
      },
    };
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
    const response = await fetchImpl('https://api.resend.com/emails', {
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
      return {
        status: 200,
        body: {
          ok: true,
          emailDispatched: false,
          mode: 'inbox_only',
          message:
            'Resend rejected the test email (check that RESEND_API_KEY is valid and your sender domain/address is authorised in Resend).',
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        emailDispatched: true,
        mode: 'resend',
        message: `Test notification dispatched successfully to ${toEmail}.`,
      },
    };
  } catch {
    return {
      status: 200,
      body: {
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        message: 'Could not reach the email delivery service right now. Please try again shortly.',
      },
    };
  }
}

export async function handleEnquiryNotify(options: {
  clientIp: string;
  body: unknown;
  env?: NodeJS.ProcessEnv;
  fetchImpl?: typeof fetch;
}): Promise<ApiResult> {
  const env = options.env ?? process.env;
  const fetchImpl = options.fetchImpl ?? fetch;

  if (!checkRateLimit(options.clientIp)) {
    return {
      status: 429,
      body: {
        ok: false,
        emailDispatched: false,
        error: 'Too many requests. Please wait a few minutes before submitting again.',
      },
    };
  }

  const body =
    options.body && typeof options.body === 'object'
      ? (options.body as Record<string, unknown>)
      : {};
  const honeypot = clampField(body.honeypot, 100);
  if (honeypot.length > 0) {
    return {
      status: 400,
      body: { ok: false, emailDispatched: false, error: 'Verification failed.' },
    };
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
    return {
      status: 400,
      body: {
        ok: false,
        emailDispatched: false,
        error: 'Please complete all required enquiry fields with valid details.',
      },
    };
  }

  const resendApiKey = env.RESEND_API_KEY?.trim();
  const toEmail =
    env.NOTIFICATION_TO_EMAIL?.trim() ||
    (EMAIL_REGEX.test(recipientOverride) ? recipientOverride : '');
  const fromEmail =
    env.NOTIFICATION_FROM_EMAIL?.trim() || 'InQ Enquiries <onboarding@resend.dev>';

  if (!resendApiKey || !toEmail) {
    return {
      status: 200,
      body: {
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        referenceCode,
      },
    };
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
    const response = await fetchImpl('https://api.resend.com/emails', {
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
      return {
        status: 200,
        body: {
          ok: true,
          emailDispatched: false,
          mode: 'inbox_only',
          referenceCode,
        },
      };
    }

    return {
      status: 200,
      body: {
        ok: true,
        emailDispatched: true,
        mode: 'resend',
        referenceCode,
      },
    };
  } catch {
    return {
      status: 200,
      body: {
        ok: true,
        emailDispatched: false,
        mode: 'inbox_only',
        referenceCode,
      },
    };
  }
}

export interface NodeApiRequest extends IncomingMessage {
  body?: unknown;
}

export async function readJsonBody(
  req: NodeApiRequest
): Promise<{ ok: true; body: unknown } | { ok: false; status: number; error: string }> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        return { ok: false, status: 413, error: 'Request payload too large.' };
      }
      try {
        return { ok: true, body: req.body.trim() ? JSON.parse(req.body) : {} };
      } catch {
        return { ok: false, status: 400, error: 'Invalid JSON payload.' };
      }
    }
    return { ok: true, body: req.body };
  }

  return new Promise((resolve) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer) => {
      if (settled) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        settled = true;
        resolve({ ok: false, status: 413, error: 'Request payload too large.' });
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        resolve({ ok: true, body: {} });
        return;
      }
      try {
        resolve({ ok: true, body: JSON.parse(raw) });
      } catch {
        resolve({ ok: false, status: 400, error: 'Invalid JSON payload.' });
      }
    });

    req.on('error', () => {
      if (settled) return;
      settled = true;
      resolve({ ok: false, status: 400, error: 'Could not read request body.' });
    });
  });
}

export function sendNodeJson(res: ServerResponse, result: ApiResult): void {
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(result.body));
}
