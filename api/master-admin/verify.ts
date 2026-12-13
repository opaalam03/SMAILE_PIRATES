import {
  getClientIp,
  readJsonBody,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../../server/httpUtils.ts';
import { verifyMasterAdminAttempt } from '../../server/masterAuth.ts';

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const body = await readJsonBody(req);
  const result = verifyMasterAdminAttempt(getClientIp(req), body.password);
  sendJson(res, result.status, result.body);
}
