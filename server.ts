import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractClientIp,
  getHealthPayload,
  getNotifyStatusPayload,
  handleEnquiryNotify,
  handleEnquiryNotifyTest,
} from './server/enquiryApi.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req, res) => {
    const result = getHealthPayload();
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  // Read-only boolean diagnostics for Section 5.6 email alert readiness (never exposes secret values)
  app.get('/api/enquiries/notify/status', (_req, res) => {
    const result = getNotifyStatusPayload();
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  // Authenticated Admin-only Test Email Alert Dispatch (Section 5.6)
  app.post('/api/enquiries/notify/test', async (req, res) => {
    const result = await handleEnquiryNotifyTest({
      clientIp: extractClientIp(req.headers, req.ip),
      authHeader: req.headers.authorization,
      body: req.body,
    });
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
  });

  // Public Enquiry Email Notification Dispatch (Section 5.6)
  app.post('/api/enquiries/notify', async (req, res) => {
    const result = await handleEnquiryNotify({
      clientIp: extractClientIp(req.headers, req.ip),
      body: req.body,
    });
    res.setHeader('Cache-Control', 'no-store');
    res.status(result.status).json(result.body);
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
