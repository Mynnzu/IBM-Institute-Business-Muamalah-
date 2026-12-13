import type { ServerResponse } from 'node:http';
import {
  getNotifyStatusPayload,
  sendNodeJson,
  type NodeApiRequest,
} from '../../../server/enquiryApi';

export default function handler(req: NodeApiRequest, res: ServerResponse): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendNodeJson(res, { status: 405, body: { ok: false, error: 'Method not allowed.' } });
    return;
  }

  sendNodeJson(res, getNotifyStatusPayload());
}
