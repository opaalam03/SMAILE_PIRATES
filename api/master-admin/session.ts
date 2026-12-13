import {
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../../server/httpUtils.ts';
import {
  extractBearerToken,
  isValidMasterToken,
} from '../../server/masterAuth.ts';

export default function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): void {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const token = extractBearerToken(req.headers.authorization);
  if (!token || !isValidMasterToken(token)) {
    sendJson(res, 401, { authenticated: false });
    return;
  }
  sendJson(res, 200, { authenticated: true });
}
