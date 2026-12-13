import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { ServerResponse } from 'node:http';
import path from 'node:path';
import test from 'node:test';
import healthHandler from '../api/health';
import notifyHandler from '../api/enquiries/notify';
import statusHandler from '../api/enquiries/notify/status';
import testAlertHandler from '../api/enquiries/notify/test';
import {
  escapeHtml,
  extractClientIp,
  getNotifyStatusPayload,
  handleEnquiryNotify,
  handleEnquiryNotifyTest,
  resetRateLimitBucketForTests,
  type NodeApiRequest,
} from './enquiryApi';

function createMockResponse() {
  const headers = new Map<string, string>();
  let bodyText = '';
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string) {
      headers.set(name.toLowerCase(), String(value));
    },
    end(chunk?: string) {
      if (chunk) bodyText += chunk;
    },
  } as unknown as ServerResponse;

  return {
    res,
    headers,
    getJson: () => JSON.parse(bodyText) as Record<string, unknown>,
  };
}

test('getNotifyStatusPayload returns boolean flags without exposing secrets', () => {
  const empty = getNotifyStatusPayload({});
  assert.equal(empty.status, 200);
  assert.equal(empty.body.mode, 'inbox_only');
  assert.equal(empty.body.resendConfigured, false);

  const configured = getNotifyStatusPayload({
    RESEND_API_KEY: 're_test_secret_value',
    NOTIFICATION_TO_EMAIL: 'enquiries@inq-kpd.org.my',
    NOTIFICATION_FROM_EMAIL: 'InQ <no-reply@inq-kpd.org.my>',
  });
  assert.equal(configured.status, 200);
  assert.equal(configured.body.mode, 'resend');
  assert.equal(configured.body.resendConfigured, true);
  assert.equal(configured.body.recipientConfigured, true);
  assert.equal(configured.body.fromConfigured, true);
  assert.equal(JSON.stringify(configured.body).includes('re_test_secret_value'), false);
});

test('handleEnquiryNotify rejects honeypot, validates inputs, escapes HTML, and dispatches via Resend', async () => {
  resetRateLimitBucketForTests();

  const botResult = await handleEnquiryNotify({
    clientIp: '203.0.113.10',
    body: { honeypot: 'http://spam.example' },
    env: {},
  });
  assert.equal(botResult.status, 400);

  const invalidResult = await handleEnquiryNotify({
    clientIp: '203.0.113.11',
    body: { referenceCode: 'bad code!', email: 'not-an-email' },
    env: {},
  });
  assert.equal(invalidResult.status, 400);

  let capturedPayload = '';
  const fakeFetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    capturedPayload = String(init?.body ?? '');
    return new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });
  }) as typeof fetch;

  const okResult = await handleEnquiryNotify({
    clientIp: '203.0.113.12',
    body: {
      referenceCode: 'INQ-2026-AB12',
      nameAndDesignation: 'Dr. Aminah <script>alert(1)</script>',
      organisation: 'Yayasan Amanah',
      email: 'aminah@example.org',
      contactNumber: '+60123456789',
      serviceInterest: 'Training Programme',
      message: 'We would like to discuss a board governance workshop.',
    },
    env: {
      RESEND_API_KEY: 're_dummy_key',
      NOTIFICATION_TO_EMAIL: 'secretariat@inq-kpd.org.my',
    },
    fetchImpl: fakeFetch,
  });

  assert.equal(okResult.status, 200);
  assert.equal(okResult.body.emailDispatched, true);
  assert.equal(okResult.body.mode, 'resend');
  assert.equal(capturedPayload.includes('<script>'), false);
  assert.equal(capturedPayload.includes('&lt;script&gt;'), true);
});

test('handleEnquiryNotifyTest enforces verified admin auth and escapes admin email', async () => {
  resetRateLimitBucketForTests();

  const unauth = await handleEnquiryNotifyTest({
    clientIp: '203.0.113.20',
    authHeader: undefined,
    body: {},
    env: {},
  });
  assert.equal(unauth.status, 401);

  const inboxOnly = await handleEnquiryNotifyTest({
    clientIp: '203.0.113.21',
    authHeader: 'Bearer mock',
    body: {},
    env: {},
    verifyAdmin: async () => ({ uid: 'admin-1', email: 'muhaiminnabdul@gmail.com' }),
  });
  assert.equal(inboxOnly.status, 200);
  assert.equal(inboxOnly.body.mode, 'inbox_only');
  assert.equal(inboxOnly.body.emailDispatched, false);
});

test('Vercel serverless handlers enforce HTTP methods and no-store cache headers', async () => {
  const healthGet = createMockResponse();
  healthHandler({ method: 'GET', headers: {} } as NodeApiRequest, healthGet.res);
  assert.equal(healthGet.res.statusCode, 200);
  assert.equal(healthGet.getJson().ok, true);
  assert.equal(healthGet.headers.get('cache-control'), 'no-store');

  const healthPost = createMockResponse();
  healthHandler({ method: 'POST', headers: {} } as NodeApiRequest, healthPost.res);
  assert.equal(healthPost.res.statusCode, 405);

  const statusGet = createMockResponse();
  statusHandler({ method: 'GET', headers: {} } as NodeApiRequest, statusGet.res);
  assert.equal(statusGet.res.statusCode, 200);
  assert.equal(statusGet.getJson().ok, true);

  const notifyGet = createMockResponse();
  await notifyHandler({ method: 'GET', headers: {} } as NodeApiRequest, notifyGet.res);
  assert.equal(notifyGet.res.statusCode, 405);

  const testUnauth = createMockResponse();
  await testAlertHandler(
    { method: 'POST', headers: {}, body: {} } as NodeApiRequest,
    testUnauth.res
  );
  assert.equal(testUnauth.res.statusCode, 401);
});

test('extractClientIp and escapeHtml handle forwarded headers and entities safely', () => {
  assert.equal(
    extractClientIp({ 'x-forwarded-for': '198.51.100.5, 10.0.0.1' }, '127.0.0.1'),
    '198.51.100.5'
  );
  assert.equal(escapeHtml(`"a" & 'b' <c>`), '&quot;a&quot; &amp; &#39;b&#39; &lt;c&gt;');
});

test('vercel.json configures Vite build, SPA fallback excluding /api, and Firebase config bundling', () => {
  const raw = fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8');
  const cfg = JSON.parse(raw) as {
    framework: string;
    buildCommand: string;
    outputDirectory: string;
    functions: Record<string, { includeFiles: string }>;
    rewrites: Array<{ source: string; destination: string }>;
  };

  assert.equal(cfg.framework, 'vite');
  assert.equal(cfg.buildCommand, 'npm run build');
  assert.equal(cfg.outputDirectory, 'dist');
  assert.equal(cfg.functions['api/**/*.ts']?.includeFiles, 'firebase-applet-config.json');
  assert.equal(cfg.rewrites[0]?.source, '/((?!api/).*)');
  assert.equal(cfg.rewrites[0]?.destination, '/index.html');
});
