import type { ServerResponse } from 'node:http';
import {
  extractClientIp,
  handleEnquiryNotifyTest,
  readJsonBody,
  sendNodeJson,
  type NodeApiRequest,
} from '../../../server/enquiryApi';

export default async function handler(
  req: NodeApiRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendNodeJson(res, { status: 405, body: { ok: false, error: 'Method not allowed.' } });
    return;
  }

  const parsed = await readJsonBody(req);
  if (!parsed.ok) {
    sendNodeJson(res, {
      status: parsed.status,
      body: { ok: false, emailDispatched: false, error: parsed.error },
    });
    return;
  }

  const result = await handleEnquiryNotifyTest({
    clientIp: extractClientIp(req.headers, req.socket?.remoteAddress),
    authHeader: req.headers.authorization,
    body: parsed.body,
  });
  sendNodeJson(res, result);
}
