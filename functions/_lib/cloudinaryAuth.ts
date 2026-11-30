export interface PagesEnv {
  CLOUDINARY_CLOUD_NAME?: string;
  CLOUDINARY_API_KEY?: string;
  CLOUDINARY_API_SECRET?: string;
  CLOUDINARY_UPLOAD_FOLDER?: string;
  FIREBASE_PROJECT_ID?: string;
  FIRESTORE_DATABASE_ID?: string;
  OWNER_ADMIN_EMAIL?: string;
}

export interface PagesFunctionContext {
  request: Request;
  env: PagesEnv;
  params: Record<string, string | string[]>;
  waitUntil: (promise: Promise<unknown>) => void;
  next: (input?: Request | string, init?: RequestInit) => Promise<Response>;
}

const DEFAULT_FIREBASE_PROJECT_ID = 'your-firebase-project-id';
const DEFAULT_FIRESTORE_DATABASE_ID = '(default)';
const DEFAULT_OWNER_ADMIN_EMAIL = 'admin@example.com';
const GOOGLE_JWK_URL =
  'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';

export const SAFE_FOLDER_REGEX = /^[a-zA-Z0-9_\-/]{1,120}$/;
export const SAFE_PUBLIC_ID_REGEX = /^[a-zA-Z0-9_\-/]{1,300}$/;

interface GoogleJwk extends JsonWebKey {
  kid: string;
  alg?: string;
  use?: string;
}

interface FirebaseJwtHeader {
  alg?: string;
  kid?: string;
  typ?: string;
}

export interface VerifiedFirebaseToken {
  aud?: string;
  iss?: string;
  sub?: string;
  exp?: number;
  iat?: number;
  auth_time?: number;
  email?: string;
  email_verified?: boolean;
}

let cachedJwks: {
  expiresAtMs: number;
  keys: Map<string, CryptoKey>;
} | null = null;

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function sanitizeEnvSecret(value: string | undefined): string {
  const trimmed = (value || '').trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function getCloudinaryCredentials(env: PagesEnv) {
  const cloudName = sanitizeEnvSecret(env.CLOUDINARY_CLOUD_NAME);
  const apiKey = sanitizeEnvSecret(env.CLOUDINARY_API_KEY);
  const apiSecret = sanitizeEnvSecret(env.CLOUDINARY_API_SECRET);
  const rawFolder =
    sanitizeEnvSecret(env.CLOUDINARY_UPLOAD_FOLDER) || 'your-firebase-project-id';
  const baseFolder = rawFolder.replace(/^\/+|\/+$/g, '');

  const missing: string[] = [];
  if (!cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET');

  return {
    configured: missing.length === 0,
    missing,
    cloudName,
    apiKey,
    apiSecret,
    baseFolder: SAFE_FOLDER_REGEX.test(baseFolder)
      ? baseFolder
      : 'your-firebase-project-id',
  };
}

export function sanitizeSubFolder(raw: unknown, baseFolder: string): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    return baseFolder;
  }
  const normalized = raw.trim().replace(/^\/+|\/+$/g, '');
  if (
    !SAFE_FOLDER_REGEX.test(normalized) ||
    normalized.includes('..') ||
    normalized.includes('//')
  ) {
    return baseFolder;
  }
  return normalized.startsWith(`${baseFolder}/`) || normalized === baseFolder
    ? normalized
    : `${baseFolder}/${normalized}`;
}

export async function signCloudinaryParams(
  params: Record<string, string | number | boolean | undefined>,
  apiSecret: string
): Promise<string> {
  const query = Object.keys(params)
    .filter((k) => {
      const v = params[k];
      return v !== undefined && v !== null && v !== '';
    })
    .sort()
    .map((k) => `${k}=${String(params[k])}`)
    .join('&');

  const data = new TextEncoder().encode(`${query}${apiSecret}`);
  const digest = await crypto.subtle.digest('SHA-1', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function base64UrlToUint8Array(input: string): Uint8Array<ArrayBuffer> {
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) {
    b64 += '=';
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeBase64UrlJson<T>(segment: string): T {
  const bytes = base64UrlToUint8Array(segment);
  const jsonText = new TextDecoder().decode(bytes);
  return JSON.parse(jsonText) as T;
}

async function getGooglePublicKey(
  kid: string,
  forceRefresh = false
): Promise<CryptoKey | null> {
  const now = Date.now();
  if (!forceRefresh && cachedJwks && cachedJwks.expiresAtMs > now) {
    const hit = cachedJwks.keys.get(kid);
    if (hit) return hit;
  }

  const res = await fetch(GOOGLE_JWK_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Google public keys (HTTP ${res.status}).`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSeconds = maxAgeMatch ? Number(maxAgeMatch[1]) : 3600;

  const payload = (await res.json()) as { keys?: GoogleJwk[] };
  const keyMap = new Map<string, CryptoKey>();
  for (const jwk of payload.keys || []) {
    if (!jwk.kid) continue;
    const imported = await crypto.subtle.importKey(
      'jwk',
      jwk,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    keyMap.set(jwk.kid, imported);
  }

  cachedJwks = {
    expiresAtMs: now + Math.max(60, maxAgeSeconds) * 1000,
    keys: keyMap,
  };

  return keyMap.get(kid) || null;
}

async function verifyFirebaseIdToken(
  idToken: string,
  projectId: string
): Promise<VerifiedFirebaseToken> {
  const parts = idToken.split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    throw new Error('Malformed Firebase ID token.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = decodeBase64UrlJson<FirebaseJwtHeader>(headerB64);
  const payload = decodeBase64UrlJson<VerifiedFirebaseToken>(payloadB64);

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Invalid Firebase token algorithm or key identifier.');
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const expectedIssuer = `https://securetoken.google.com/${projectId}`;

  if (payload.aud !== projectId) {
    throw new Error('Firebase token audience mismatch.');
  }
  if (payload.iss !== expectedIssuer) {
    throw new Error('Firebase token issuer mismatch.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub || payload.sub.length > 128) {
    throw new Error('Firebase token subject is invalid.');
  }
  if (typeof payload.exp !== 'number' || payload.exp <= nowSeconds - 30) {
    throw new Error('Firebase token has expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSeconds + 60) {
    throw new Error('Firebase token issued-at time is invalid.');
  }
  if (typeof payload.auth_time !== 'number' || payload.auth_time > nowSeconds + 60) {
    throw new Error('Firebase token auth_time is invalid.');
  }

  let publicKey = await getGooglePublicKey(header.kid, false);
  if (!publicKey) {
    publicKey = await getGooglePublicKey(header.kid, true);
  }
  if (!publicKey) {
    throw new Error('Unable to locate matching Google signing key.');
  }

  const signedBytes = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const signatureBytes = base64UrlToUint8Array(signatureB64);

  const isValid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    publicKey,
    signatureBytes,
    signedBytes
  );
  if (!isValid) {
    throw new Error('Invalid Firebase ID token signature.');
  }

  return payload;
}

async function isEmailAuthorizedTeacher(
  email: string,
  idToken: string,
  projectId: string,
  databaseId: string,
  ownerAdminEmail: string
): Promise<boolean> {
  const lower = email.trim().toLowerCase();
  if (!lower) return false;
  if (lower === ownerAdminEmail) return true;
  if (!projectId) return false;

  const dbSegment = encodeURIComponent(databaseId || '(default)');
  const docIdSegment = encodeURIComponent(lower);
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbSegment}/documents/authorizedTeachers/${docIdSegment}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  return response.ok;
}

export async function authenticateAuthorizedTeacher(
  request: Request,
  env: PagesEnv
): Promise<
  | { ok: true; email: string; token: VerifiedFirebaseToken }
  | { ok: false; response: Response }
> {
  const authHeader = request.headers.get('authorization') || '';
  if (!authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'Authentication required. Please sign in.' },
        401
      ),
    };
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return {
      ok: false,
      response: jsonResponse({ error: 'Missing Firebase ID token.' }, 401),
    };
  }

  const projectId =
    sanitizeEnvSecret(env.FIREBASE_PROJECT_ID) || DEFAULT_FIREBASE_PROJECT_ID;
  const databaseId =
    sanitizeEnvSecret(env.FIRESTORE_DATABASE_ID) || DEFAULT_FIRESTORE_DATABASE_ID;

  let decoded: VerifiedFirebaseToken;
  try {
    decoded = await verifyFirebaseIdToken(idToken, projectId);
  } catch {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'Invalid or expired authentication session. Please sign in again.' },
        401
      ),
    };
  }

  if (!decoded.email_verified || !decoded.email) {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'A verified Google account is required.' },
        403
      ),
    };
  }

  const ownerAdminEmail =
    sanitizeEnvSecret(env.OWNER_ADMIN_EMAIL).toLowerCase() || DEFAULT_OWNER_ADMIN_EMAIL;

  try {
    const authorized = await isEmailAuthorizedTeacher(
      decoded.email,
      idToken,
      projectId,
      databaseId,
      ownerAdminEmail
    );
    if (!authorized) {
      return {
        ok: false,
        response: jsonResponse(
          { error: 'Your Google account is not authorized for CMS media uploads.' },
          403
        ),
      };
    }
  } catch {
    return {
      ok: false,
      response: jsonResponse(
        { error: 'Unable to verify staff authorization on the server.' },
        500
      ),
    };
  }

  return {
    ok: true,
    email: decoded.email.trim().toLowerCase(),
    token: decoded,
  };
}
