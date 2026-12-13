import {
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../../server/httpUtils.ts';
import {
  extractBearerToken,
  revokeMasterToken,
} from '../../server/masterAuth.ts';

export default function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): void {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const token = extractBearerToken(req.headers.authorization);
  if (token) {
    revokeMasterToken(token);
  }
  sendJson(res, 200, { ok: true });
}
