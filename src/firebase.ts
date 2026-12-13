import { FirebaseApp, initializeApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  User,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const customProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim();
const isCustomProject = Boolean(
  customProjectId && customProjectId !== firebaseConfig.projectId
);

const resolvedFirebaseConfig = {
  ...firebaseConfig,
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || firebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || firebaseConfig.authDomain,
  projectId: customProjectId || firebaseConfig.projectId,
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || firebaseConfig.storageBucket,
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || firebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || firebaseConfig.appId,
  firestoreDatabaseId:
    import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID ||
    (isCustomProject ? '(default)' : firebaseConfig.firestoreDatabaseId),
};

function createFirestoreInstance(
  firebaseApp: FirebaseApp,
  databaseId: string
): Firestore {
  try {
    return initializeFirestore(
      firebaseApp,
      {
        experimentalAutoDetectLongPolling: true,
      },
      databaseId
    );
  } catch {
    return getFirestore(firebaseApp, databaseId);
  }
}

const app = initializeApp(resolvedFirebaseConfig);
export const db = createFirestoreInstance(
  app,
  resolvedFirebaseConfig.firestoreDatabaseId
);
export const auth = getAuth(app);

export const FIREBASE_PROJECT_ID = resolvedFirebaseConfig.projectId;
export const FIREBASE_DATABASE_ID = resolvedFirebaseConfig.firestoreDatabaseId;
export const FIREBASE_AUTH_SETTINGS_URL = `https://console.firebase.google.com/project/${resolvedFirebaseConfig.projectId}/authentication/settings`;

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export const ADMIN_EMAIL = 'arhamamiruddin88@guru.smk.belajar.id';

export function isBootstrapAdminUser(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.email &&
      user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      user.emailVerified
  );
}

export function isEmbeddedInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|Line\/|MicroMessenger|WhatsApp|WebView|; wv\)/i.test(
    ua
  );
}

export async function signInWithGooglePopup(): Promise<User> {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signInWithGoogleRedirect(): Promise<void> {
  await signInWithRedirect(auth, googleProvider);
}

export async function consumeGoogleRedirectResult(): Promise<User | null> {
  try {
    const result = await getRedirectResult(auth);
    return result?.user ?? null;
  } catch {
    return null;
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export function formatFirebaseAuthError(err: unknown): string {
  const rawCode =
    err && typeof err === 'object' && 'code' in err && typeof err.code === 'string'
      ? err.code
      : '';
  const msg = err instanceof Error ? err.message : String(err);
  const combined = `${rawCode} ${msg}`.toLowerCase();
  if (
    combined.includes('popup-closed-by-user') ||
    combined.includes('cancelled-popup-request') ||
    combined.includes('redirect-cancelled-by-user')
  ) {
    return '';
  }
  if (combined.includes('disallowed_useragent') || isEmbeddedInAppBrowser()) {
    return 'Browser di dalam aplikasi (WhatsApp/IG) membatasi login Google. Buka link SMILE lewat Chrome/Safari, atau langsung kirim laporan & bukti transfer ke WhatsApp Admin.';
  }
  if (combined.includes('popup-blocked')) {
    return 'Pop-up login Google diblokir di HP/browser Anda. Gunakan tombol "Masuk Google (Mode HP)" atau langsung kirim laporan ke WhatsApp Admin.';
  }
  if (combined.includes('web-storage-unsupported')) {
    return 'Penyimpanan browser HP dibatasi (mode privat/cookie diblokir). Gunakan browser Chrome/Safari normal atau langsung kirim laporan ke WhatsApp Admin.';
  }
  if (combined.includes('unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'domain ini';
    return `Domain "${host}" belum didaftarkan di Firebase Authentication -> Settings -> Authorized domains (Project: ${FIREBASE_PROJECT_ID}).`;
  }
  if (combined.includes('network-request-failed')) {
    return 'Gagal menghubungi server Google/Firebase. Periksa koneksi internet Anda.';
  }
  if (combined.includes('operation-not-allowed')) {
    return `Login Google belum diaktifkan pada Sign-in method Firebase Project: ${FIREBASE_PROJECT_ID}.`;
  }
  return rawCode
    ? `Gagal masuk Google di perangkat ini (${rawCode}). Anda tetap dapat mengirim bukti langsung via WhatsApp Admin atau memakai Mode Pengalihan HP.`
    : 'Gagal masuk Google di perangkat ini. Anda tetap dapat mengirim bukti langsung via WhatsApp Admin atau memakai Mode Pengalihan HP.';
}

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
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export async function verifyFirebaseConnection(): Promise<{
  ok: boolean;
  latencyMs: number;
  message: string;
}> {
  const started = Date.now();
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    await getDocFromServer(doc(db, 'appConfig', 'topup'));
    const latencyMs = Math.max(1, Date.now() - started);
    return {
      ok: true,
      latencyMs,
      message: `Terhubung langsung ke Firestore (${latencyMs} ms). Siap digunakan saat dipublikasikan.`,
    };
  } catch (error) {
    const latencyMs = Math.max(1, Date.now() - started);
    const raw = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      latencyMs,
      message: raw.includes('offline')
        ? 'Tidak dapat menjangkau server Firestore (offline / konfigurasi tidak aktif).'
        : `Kendala koneksi Firestore: ${raw}`,
    };
  }
}

void testConnection();
