import 'dotenv/config';
import { v2 as cloudinary } from 'cloudinary';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import type { DecodedIdToken } from 'firebase-admin/auth';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const OWNER_ADMIN_EMAIL = (process.env.OWNER_ADMIN_EMAIL || 'admin@example.com')
  .trim()
  .toLowerCase();
const SAFE_FOLDER_REGEX = /^[a-zA-Z0-9_\-/]{1,120}$/;
const SAFE_PUBLIC_ID_REGEX = /^[a-zA-Z0-9_\-/]{1,300}$/;

interface FirebaseAppletConfig {
  projectId?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): FirebaseAppletConfig {
  const candidates = [
    path.resolve(__dirname, 'firebase-applet-config.json'),
    path.resolve(process.cwd(), 'firebase-applet-config.json'),
  ];
  for (const configPath of candidates) {
    try {
      if (fs.existsSync(configPath)) {
        const raw = fs.readFileSync(configPath, 'utf-8');
        return JSON.parse(raw) as FirebaseAppletConfig;
      }
    } catch {
      // try next candidate
    }
  }
  return {};
}

function isPlaceholderValue(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  return !trimmed || /^YOUR_/i.test(trimmed) || /^your[-_]/i.test(trimmed) || trimmed === 'remixed-project-id';
}

const firebaseConfig = loadFirebaseConfig();
const configProjectId = !isPlaceholderValue(firebaseConfig.projectId)
  ? firebaseConfig.projectId!.trim()
  : '';
const configDatabaseId = !isPlaceholderValue(firebaseConfig.firestoreDatabaseId)
  ? firebaseConfig.firestoreDatabaseId!.trim()
  : '';
const firebaseProjectId =
  process.env.FIREBASE_PROJECT_ID ||
  configProjectId ||
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  '';
const firestoreDatabaseId =
  process.env.FIRESTORE_DATABASE_ID || configDatabaseId || '(default)';

const adminApp = getApps().length
  ? getApp()
  : initializeApp(firebaseProjectId ? { projectId: firebaseProjectId } : undefined);

const adminAuth = getAuth(adminApp);

interface AuthenticatedRequest extends Request {
  verifiedToken?: DecodedIdToken;
  callerEmail?: string;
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

function getCloudinaryCredentials() {
  const cloudName = sanitizeEnvSecret(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = sanitizeEnvSecret(process.env.CLOUDINARY_API_KEY);
  const apiSecret = sanitizeEnvSecret(process.env.CLOUDINARY_API_SECRET);
  const rawFolder = sanitizeEnvSecret(process.env.CLOUDINARY_UPLOAD_FOLDER) || 'your-firebase-project-id';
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
    baseFolder: SAFE_FOLDER_REGEX.test(baseFolder) ? baseFolder : 'your-firebase-project-id',
  };
}

async function isEmailAuthorizedTeacher(
  email: string,
  idToken: string
): Promise<boolean> {
  const lower = email.trim().toLowerCase();
  if (!lower) return false;
  if (lower === OWNER_ADMIN_EMAIL) return true;
  if (!firebaseProjectId) return false;

  const dbSegment = encodeURIComponent(firestoreDatabaseId || '(default)');
  const docIdSegment = encodeURIComponent(lower);
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    firebaseProjectId
  )}/databases/${dbSegment}/documents/authorizedTeachers/${docIdSegment}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });

  return response.ok;
}

async function requireAuthorizedTeacher(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required. Please sign in.' });
      return;
    }

    const idToken = authHeader.slice('Bearer '.length).trim();
    if (!idToken) {
      res.status(401).json({ error: 'Missing Firebase ID token.' });
      return;
    }

    let decoded: DecodedIdToken;
    try {
      decoded = await adminAuth.verifyIdToken(idToken);
    } catch (err) {
      console.error(
        '[Auth] verifyIdToken failed:',
        err instanceof Error ? err.message : 'unknown error'
      );
      res.status(401).json({ error: 'Invalid or expired authentication session. Please sign in again.' });
      return;
    }

    if (!decoded.email_verified || !decoded.email) {
      res.status(403).json({ error: 'A verified Google account is required.' });
      return;
    }

    const authorized = await isEmailAuthorizedTeacher(decoded.email, idToken);
    if (!authorized) {
      res.status(403).json({
        error: 'Your Google account is not authorized for CMS media uploads.',
      });
      return;
    }

    req.verifiedToken = decoded;
    req.callerEmail = decoded.email.toLowerCase();
    next();
  } catch (err) {
    console.error(
      '[Auth] Teacher authorization check failed:',
      err instanceof Error ? err.message : 'unknown error'
    );
    res.status(500).json({ error: 'Unable to verify staff authorization on the server.' });
  }
}

function sanitizeSubFolder(raw: unknown, baseFolder: string): string {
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

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Check whether Cloudinary environment secrets are configured on the server
  app.get(
    '/api/cloudinary/status',
    requireAuthorizedTeacher,
    (_req: AuthenticatedRequest, res: Response) => {
      const creds = getCloudinaryCredentials();
      res.json({
        configured: creds.configured,
        missing: creds.configured ? undefined : creds.missing,
        cloudName: creds.configured ? creds.cloudName : undefined,
        baseFolder: creds.baseFolder,
      });
    }
  );

  // Generate a short-lived cryptographic signature for direct browser -> Cloudinary upload
  app.post(
    '/api/cloudinary/signature',
    requireAuthorizedTeacher,
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const creds = getCloudinaryCredentials();
        if (!creds.configured) {
          res.status(503).json({
            code: 'CLOUDINARY_NOT_CONFIGURED',
            missing: creds.missing,
            error: `Cloudinary server secrets missing (${creds.missing.join(', ')}). Please verify environment Secrets configuration.`,
          });
          return;
        }

        const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
          subFolder?: unknown;
          publicId?: unknown;
        };

        const folder = sanitizeSubFolder(body.subFolder, creds.baseFolder);
        const timestamp = Math.floor(Date.now() / 1000);

        const paramsToSign: Record<string, string | number> = {
          folder,
          timestamp,
        };

        let cleanPublicId: string | undefined;
        if (typeof body.publicId === 'string' && body.publicId.trim()) {
          const candidate = body.publicId.trim().replace(/^\/+|\/+$/g, '');
          if (
            SAFE_PUBLIC_ID_REGEX.test(candidate) &&
            !candidate.includes('..') &&
            !candidate.includes('//')
          ) {
            cleanPublicId = candidate;
            paramsToSign.public_id = candidate;
          }
        }

        const signature = cloudinary.utils.api_sign_request(
          paramsToSign,
          creds.apiSecret
        );

        res.json({
          signature,
          timestamp,
          apiKey: creds.apiKey,
          cloudName: creds.cloudName,
          folder,
          publicId: cleanPublicId,
        });
      } catch (err) {
        console.error(
          '[Cloudinary] Signature generation failed:',
          err instanceof Error ? err.message : 'unknown error'
        );
        res.status(500).json({
          error:
            err instanceof Error
              ? `Failed to generate Cloudinary signature: ${err.message}`
              : 'Failed to generate Cloudinary signature on server.',
        });
      }
    }
  );

  // Securely destroy an unused Cloudinary asset using server-side API credentials
  app.post(
    '/api/cloudinary/delete',
    requireAuthorizedTeacher,
    async (req: AuthenticatedRequest, res: Response) => {
      const creds = getCloudinaryCredentials();
      if (!creds.configured) {
        res.status(503).json({
          code: 'CLOUDINARY_NOT_CONFIGURED',
          missing: creds.missing,
          error: `Cloudinary is not configured on the server (missing: ${creds.missing.join(', ')}).`,
        });
        return;
      }

      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as {
        publicId?: unknown;
      };

      if (typeof body.publicId !== 'string' || !body.publicId.trim()) {
        res.status(400).json({ error: 'A valid Cloudinary publicId is required.' });
        return;
      }

      const publicId = body.publicId.trim().replace(/^\/+|\/+$/g, '');
      if (
        !SAFE_PUBLIC_ID_REGEX.test(publicId) ||
        publicId.includes('..') ||
        publicId.includes('//')
      ) {
        res.status(400).json({ error: 'Invalid Cloudinary publicId format.' });
        return;
      }

      try {
        cloudinary.config({
          cloud_name: creds.cloudName,
          api_key: creds.apiKey,
          api_secret: creds.apiSecret,
          secure: true,
        });

        const result = await cloudinary.uploader.destroy(publicId, {
          resource_type: 'image',
          invalidate: true,
        });

        res.json({
          deleted: result?.result === 'ok' || result?.result === 'not found',
          result: result?.result || 'unknown',
        });
      } catch (err) {
        res.status(502).json({
          error:
            err instanceof Error
              ? err.message
              : 'Failed to delete asset from Cloudinary.',
        });
      }
    }
  );

  // Ensure unmatched /api requests and express body/route errors always return JSON
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api')) {
      const message =
        err instanceof Error ? err.message : 'Unexpected server error.';
      res.status(500).json({ error: message });
      return;
    }
    next(err);
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
