import crypto from 'crypto';

// Salted scrypt digest fallback when MASTER_ADMIN_PASSCODE env override is unset
const DEFAULT_MASTER_ADMIN_SALT = '9f993ad6719fa0a966c30555e53bea05';
const DEFAULT_MASTER_ADMIN_HASH =
  '3502aa428ac38bf5edd7d2fb1623dff9568cedaec0c5d64cdb06f418f04967d26c8cd5ee6dea697c2a2840aa90ac4210c85c6d2e43400d6bda54d9a87a370599';

const MASTER_SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const EPHEMERAL_FALLBACK_KEY = crypto.randomBytes(32);

const revokedTokens = new Map<string, number>();
const verifyAttempts = new Map<string, { count: number; resetAt: number }>();

function getSessionSigningKey(): Buffer {
  const configured = process.env.MASTER_SESSION_SECRET?.trim();
  if (configured) {
    return crypto.createHash('sha256').update(configured, 'utf8').digest();
  }

  // On Vercel serverless deployments, different endpoint bundles run in separate
  // processes. Derive a consistent per-deployment HMAC key from server runtime
  // environment variables when an explicit session secret is not configured.
  const deploymentSeed = [
    process.env.VERCEL_PROJECT_ID,
    process.env.VERCEL_DEPLOYMENT_ID,
    process.env.VERCEL_URL,
    process.env.MASTER_ADMIN_PASSCODE,
    process.env.GEMINI_API_KEY,
  ]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .join('|');

  if (process.env.VERCEL && deploymentSeed) {
    return crypto
      .createHmac('sha256', EPHEMERAL_FALLBACK_KEY.length ? 'smile-vercel-runtime' : '')
      .update(deploymentSeed, 'utf8')
      .digest();
  }

  return EPHEMERAL_FALLBACK_KEY;
}

export function verifyMasterAdminPassword(candidate: string): boolean {
  if (!candidate || candidate.length > 200) return false;
  const envPass = process.env.MASTER_ADMIN_PASSCODE?.trim();
  if (envPass) {
    const a = Buffer.from(candidate, 'utf8');
    const b = Buffer.from(envPass, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const derived = crypto.scryptSync(candidate, DEFAULT_MASTER_ADMIN_SALT, 64);
  const expected = Buffer.from(DEFAULT_MASTER_ADMIN_HASH, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function issueMasterToken(): string {
  const now = Date.now();
  const payload = {
    iat: now,
    exp: now + MASTER_SESSION_TTL_MS,
    jti: crypto.randomBytes(12).toString('hex'),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payloadB64, 'utf8')
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

export function isValidMasterToken(token: string): boolean {
  if (!token || token.length > 512) return false;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx !== token.lastIndexOf('.')) return false;

  const payloadB64 = token.slice(0, dotIdx);
  const sigB64 = token.slice(dotIdx + 1);
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSigningKey())
    .update(payloadB64, 'utf8')
    .digest('base64url');

  const a = Buffer.from(sigB64, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { exp?: unknown; jti?: unknown };
    if (typeof parsed.exp !== 'number' || typeof parsed.jti !== 'string') {
      return false;
    }
    const now = Date.now();
    if (now > parsed.exp) {
      return false;
    }
    const revokedExp = revokedTokens.get(parsed.jti);
    if (revokedExp && now <= revokedExp) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function revokeMasterToken(token: string): void {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return;
  try {
    const payloadB64 = token.slice(0, dotIdx);
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as { exp?: unknown; jti?: unknown };
    if (typeof parsed.jti === 'string' && typeof parsed.exp === 'number') {
      const now = Date.now();
      for (const [key, exp] of revokedTokens.entries()) {
        if (now > exp) revokedTokens.delete(key);
      }
      revokedTokens.set(parsed.jti, parsed.exp);
    }
  } catch {
    // Ignore malformed token during logout
  }
}

export function extractBearerToken(
  authHeader: string | string[] | undefined
): string {
  const raw = Array.isArray(authHeader) ? authHeader[0] : authHeader || '';
  return raw.startsWith('Bearer ') ? raw.slice(7).trim() : '';
}

export function verifyMasterAdminAttempt(
  clientIp: string,
  rawPassword: unknown
): {
  status: number;
  body: { ok?: boolean; token?: string; error?: string };
} {
  const now = Date.now();
  const record = verifyAttempts.get(clientIp);
  if (record && now < record.resetAt && record.count >= 10) {
    return {
      status: 429,
      body: {
        error: 'Terlalu banyak percobaan salah. Silakan tunggu beberapa menit.',
      },
    };
  }

  const password = typeof rawPassword === 'string' ? rawPassword.trim() : '';
  if (!verifyMasterAdminPassword(password)) {
    const nextCount = record && now < record.resetAt ? record.count + 1 : 1;
    verifyAttempts.set(clientIp, {
      count: nextCount,
      resetAt: record && now < record.resetAt ? record.resetAt : now + 5 * 60 * 1000,
    });
    return {
      status: 401,
      body: {
        error: 'Kata sandi Master Admin tidak sesuai.',
      },
    };
  }

  verifyAttempts.delete(clientIp);
  return {
    status: 200,
    body: { ok: true, token: issueMasterToken() },
  };
}
