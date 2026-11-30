import { FirebaseOptions, initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

type AppletFirebaseConfig = FirebaseOptions & { firestoreDatabaseId?: string };

const rawConfig = firebaseConfig as AppletFirebaseConfig;
const config: AppletFirebaseConfig = {
  ...rawConfig,
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || rawConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || rawConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || rawConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || rawConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || rawConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || rawConfig.appId,
  firestoreDatabaseId:
    import.meta.env.VITE_FIRESTORE_DATABASE_ID || rawConfig.firestoreDatabaseId,
};

function isPlaceholderConfigValue(value: unknown): boolean {
  if (typeof value !== 'string') return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  return (
    /^YOUR_/i.test(trimmed) ||
    /^your[-_]/i.test(trimmed) ||
    trimmed === 'remixed-project-id'
  );
}

export const isFirebaseConfigured = Boolean(
  !isPlaceholderConfigValue(config.apiKey) &&
    !isPlaceholderConfigValue(config.projectId) &&
    !isPlaceholderConfigValue(config.appId)
);

const app = initializeApp(config);

const databaseId =
  typeof config.firestoreDatabaseId === 'string' &&
  !isPlaceholderConfigValue(config.firestoreDatabaseId)
    ? config.firestoreDatabaseId.trim()
    : undefined;

export const db = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  errorCode?: string | null;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

function sanitizePayloadForLog(value: unknown, depth = 0): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    if (value.startsWith('data:') && value.length > 120) {
      return `${value.slice(0, 80)}... [data-url len=${value.length}]`;
    }
    return value.length > 300 ? `${value.slice(0, 300)}... [len=${value.length}]` : value;
  }
  if (typeof value !== 'object') return value;
  if (depth >= 4) return '[Nested]';
  if (Array.isArray(value)) {
    return value.slice(0, 12).map((item) => sanitizePayloadForLog(item, depth + 1));
  }
  if (Object.getPrototypeOf(value) !== Object.prototype) {
    return '[ServerTimestamp/FieldValue]';
  }
  const sanitized: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(value)) {
    sanitized[k] = sanitizePayloadForLog(v, depth + 1);
  }
  return sanitized;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
  payload?: unknown
): never {
  const errorCode =
    error && typeof error === 'object' && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : null;

  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    ...(errorCode ? { errorCode } : {}),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };

  if (payload !== undefined) {
    console.error('Firestore Error:', JSON.stringify(errInfo), 'Payload:', sanitizePayloadForLog(payload));
  } else {
    console.error('Firestore Error:', JSON.stringify(errInfo));
  }
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  if (!isFirebaseConfigured) return;
  try {
    await getDocFromServer(doc(db, 'siteSettings', 'main'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
