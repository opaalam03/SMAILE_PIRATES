import { GoogleGenAI } from '@google/genai';
import { getCharacterVoiceProfile } from '../src/utils/characterVoices.ts';

const MAX_TTS_CACHE = 350;
const ttsCache = new Map<string, { audioBase64: string; mimeType: string }>();

// Prefer flagship Voice Design model for expressive per-character acting,
// with automatic failover to Flash Lite TTS if primary hits rate/quota limits.
const TTS_MODELS = [
  'gemini-3.8-flash-tts',
  'gemini-3.8-flash-lite-tts',
] as const;

let cachedTtsKey = '';
let cachedTtsClient: GoogleGenAI | null = null;

function getTtsClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedTtsClient || cachedTtsKey !== apiKey) {
    cachedTtsKey = apiKey;
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

function wrapPcm16AsWav(pcmBytes: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const dataSize = pcmBytes.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBytes]);
}

function normalizeAudioForBrowsers(
  base64Audio: string,
  rawMimeType: string
): { audioBase64: string; mimeType: string } {
  const lower = rawMimeType.toLowerCase();
  if (lower.includes('l16') || lower.includes('pcm')) {
    const rateMatch = /rate=(\d+)/i.exec(rawMimeType);
    const sampleRate = rateMatch ? Math.max(8000, Number(rateMatch[1])) : 24000;
    const rawBuf = Buffer.from(base64Audio, 'base64');
    if (rawBuf.length >= 4 && rawBuf.subarray(0, 4).toString('ascii') === 'RIFF') {
      return { audioBase64: base64Audio, mimeType: 'audio/wav' };
    }
    const wavBuf = wrapPcm16AsWav(rawBuf, sampleRate, 1);
    return { audioBase64: wavBuf.toString('base64'), mimeType: 'audio/wav' };
  }
  return {
    audioBase64: base64Audio,
    mimeType: rawMimeType || 'audio/wav',
  };
}

function isNonRetriableKeyError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('API_KEY_INVALID') ||
    msg.includes('PERMISSION_DENIED') ||
    msg.includes('"code":403') ||
    msg.includes('"code":400')
  );
}

function extractHttpStatusFromError(err: unknown): number {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('"code":429')) {
    return 429;
  }
  if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED')) {
    return 503;
  }
  return 502;
}

export async function synthesizeCharacterSpeech(
  rawTextInput: unknown,
  rawCharacterInput: unknown
): Promise<{
  status: number;
  body: { audioBase64?: string; mimeType?: string; error?: string };
}> {
  try {
    const rawText = typeof rawTextInput === 'string' ? rawTextInput : '';
    const text = rawText.replace(/\s+/g, ' ').trim();
    const profile = getCharacterVoiceProfile(rawCharacterInput);

    if (!text) {
      return {
        status: 400,
        body: { error: 'Teks narasi tidak boleh kosong.' },
      };
    }

    if (text.length > 700) {
      return {
        status: 400,
        body: { error: 'Teks narasi terlalu panjang (maksimal 700 karakter).' },
      };
    }

    const cacheKey = `${profile.id}::${text}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      ttsCache.delete(cacheKey);
      ttsCache.set(cacheKey, cached);
      return { status: 200, body: cached };
    }

    const ttsAi = getTtsClient();
    if (!ttsAi) {
      return {
        status: 503,
        body: {
          error:
            'GEMINI_API_KEY belum dikonfigurasi pada pengaturan environment server.',
        },
      };
    }

    let response;
    let lastError: unknown = null;

    for (let mIdx = 0; mIdx < TTS_MODELS.length; mIdx += 1) {
      const model = TTS_MODELS[mIdx];
      try {
        response = await ttsAi.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text,
                  speechMetadata: {
                    style: profile.geminiStyle,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: profile.geminiVoiceName },
              },
            },
          },
        });
        if (response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data) {
          break;
        }
      } catch (err) {
        lastError = err;
        if (isNonRetriableKeyError(err)) {
          break;
        }
        if (mIdx < TTS_MODELS.length - 1) {
          await new Promise((r) => setTimeout(r, 200));
        }
      }
    }

    const inlineData = response?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const rawBase64Audio = inlineData?.data;
    const rawMimeType = inlineData?.mimeType || 'audio/wav';

    if (!rawBase64Audio) {
      if (lastError) {
        const message =
          lastError instanceof Error
            ? lastError.message
            : 'Gagal menghasilkan suara karakter.';
        return {
          status: extractHttpStatusFromError(lastError),
          body: { error: message },
        };
      }
      return {
        status: 502,
        body: { error: 'Layanan suara tidak menghasilkan data audio.' },
      };
    }

    const payload = normalizeAudioForBrowsers(rawBase64Audio, rawMimeType);
    if (ttsCache.size >= MAX_TTS_CACHE) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, payload);

    return { status: 200, body: payload };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal menghasilkan suara karakter.';
    return {
      status: extractHttpStatusFromError(err),
      body: { error: message },
    };
  }
}
