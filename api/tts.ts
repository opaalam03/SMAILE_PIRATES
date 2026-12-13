import {
  readJsonBody,
  sendJson,
  type ServerlessRequest,
  type ServerlessResponse,
} from '../server/httpUtils.ts';
import { synthesizeCharacterSpeech } from '../server/ttsService.ts';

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
  const result = await synthesizeCharacterSpeech(body.text, body.character);
  sendJson(res, result.status, result.body);
}
