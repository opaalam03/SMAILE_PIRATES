import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  isBootstrapAdminUser,
  OperationType,
} from '../firebase';
import {
  AccessLockReason,
  TopupConfig,
  TopupReportRecord,
  UnlockCodeRecord,
  UserEntitlement,
} from '../types';

export const DEMO_LIMIT_SECONDS = 600; // 10 menit gabungan Peta Pulau + Game Smile
const LOCAL_ACCESS_STORAGE_KEY = 'smile_demo_access_v1';
export const DEFAULT_ADMIN_WHATSAPP = '+6285117662883';

export const MAX_QR_IMAGE_DATA_LENGTH = 350_000;

export const DEFAULT_TOPUP_CONFIG: TopupConfig = {
  danaQrContent: '',
  danaQrImageUrl: '',
  danaAccountName: 'Admin SMILE Edukasi',
  danaNumber: 'Belum diatur Master Admin',
  packagePriceLabel: 'Rp 30.000 (Akses Permanen Seluruh Game & Level 5)',
  adminWhatsapp: DEFAULT_ADMIN_WHATSAPP,
  updatedByUid: '',
};

const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isSafeQrImageSrc(src: string | undefined | null): boolean {
  if (!src) return false;
  const trimmed = src.trim();
  if (!trimmed || trimmed.length > MAX_QR_IMAGE_DATA_LENGTH) return false;
  if (/^https?:\/\//i.test(trimmed)) return true;
  return SAFE_DATA_IMAGE_REGEX.test(trimmed);
}

export interface LocalAccessSnapshot {
  demoSecondsUsed: number;
  unlockedPermanent: boolean;
  redeemedCode: string;
  ownerUid?: string;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CODE_REGEX = /^[A-Z0-9\-]{8,32}$/;

export function normalizeUnlockCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '')
    .slice(0, 32);
}

export function isValidUnlockCodeFormat(code: string): boolean {
  return CODE_REGEX.test(code);
}

export function maskUnlockCode(code: string, isUsed: boolean): string {
  const clean = normalizeUnlockCode(code);
  if (isUsed || clean.length < 8) {
    return 'SML-••••-••••-••••';
  }
  return `SML-••••-••••-${clean.slice(-4)}`;
}

/**
 * Generates an unpredictable random single-use unlock code: SML-XXXX-XXXX-XXXX
 * Uses Web Crypto API (32^12 > 1.15 * 10^18 unique combinations).
 */
export function generateRandomUnlockCode(): string {
  const bytes = new Uint8Array(12);
  window.crypto.getRandomValues(bytes);
  let chars = '';
  for (let i = 0; i < bytes.length; i += 1) {
    chars += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return `SML-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

export function formatRemainingDemoTime(secondsRemaining: number): string {
  const safe = Math.max(0, Math.floor(secondsRemaining));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function loadLocalAccessSnapshot(): LocalAccessSnapshot {
  try {
    const raw = window.localStorage.getItem(LOCAL_ACCESS_STORAGE_KEY);
    if (!raw) {
      return {
        demoSecondsUsed: 0,
        unlockedPermanent: false,
        redeemedCode: '',
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalAccessSnapshot>;
    const used = Number(parsed.demoSecondsUsed || 0);
    return {
      demoSecondsUsed: Number.isFinite(used)
        ? Math.min(DEMO_LIMIT_SECONDS, Math.max(0, Math.floor(used)))
        : 0,
      unlockedPermanent: Boolean(parsed.unlockedPermanent),
      redeemedCode:
        typeof parsed.redeemedCode === 'string'
          ? normalizeUnlockCode(parsed.redeemedCode)
          : '',
      ownerUid: typeof parsed.ownerUid === 'string' ? parsed.ownerUid : '',
    };
  } catch {
    return {
      demoSecondsUsed: 0,
      unlockedPermanent: false,
      redeemedCode: '',
      ownerUid: '',
    };
  }
}

export function saveLocalAccessSnapshot(
  next: LocalAccessSnapshot,
  allowDecrease = false
): LocalAccessSnapshot {
  const current = loadLocalAccessSnapshot();
  const merged: LocalAccessSnapshot = {
    demoSecondsUsed: allowDecrease
      ? Math.min(DEMO_LIMIT_SECONDS, Math.max(0, Math.floor(next.demoSecondsUsed)))
      : Math.min(
          DEMO_LIMIT_SECONDS,
          Math.max(current.demoSecondsUsed, Math.floor(next.demoSecondsUsed))
        ),
    unlockedPermanent: allowDecrease
      ? next.unlockedPermanent
      : current.unlockedPermanent || next.unlockedPermanent,
    redeemedCode: allowDecrease
      ? next.redeemedCode
      : next.redeemedCode || current.redeemedCode || '',
    ownerUid:
      next.ownerUid !== undefined ? next.ownerUid : current.ownerUid || '',
  };
  try {
    window.localStorage.setItem(LOCAL_ACCESS_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore storage quota errors
  }
  return merged;
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function mapTopupConfigData(
  d: Record<string, unknown> | undefined
): TopupConfig {
  if (!d) return DEFAULT_TOPUP_CONFIG;
  return {
    danaQrContent:
      typeof d.danaQrContent === 'string' && d.danaQrContent.trim()
        ? d.danaQrContent
        : DEFAULT_TOPUP_CONFIG.danaQrContent,
    danaQrImageUrl: typeof d.danaQrImageUrl === 'string' ? d.danaQrImageUrl : '',
    danaAccountName:
      typeof d.danaAccountName === 'string' && d.danaAccountName.trim()
        ? d.danaAccountName
        : DEFAULT_TOPUP_CONFIG.danaAccountName,
    danaNumber:
      typeof d.danaNumber === 'string' && d.danaNumber.trim()
        ? d.danaNumber
        : DEFAULT_TOPUP_CONFIG.danaNumber,
    packagePriceLabel:
      typeof d.packagePriceLabel === 'string' &&
      d.packagePriceLabel.trim() &&
      d.packagePriceLabel.trim() !==
        'Rp 25.000 (Akses Permanen Seluruh Game & Level 5)'
        ? d.packagePriceLabel
        : DEFAULT_TOPUP_CONFIG.packagePriceLabel,
    adminWhatsapp:
      typeof d.adminWhatsapp === 'string' && d.adminWhatsapp.trim()
        ? d.adminWhatsapp.trim()
        : DEFAULT_ADMIN_WHATSAPP,
    updatedByUid: typeof d.updatedByUid === 'string' ? d.updatedByUid : '',
    updatedAt: timestampToIso(d.updatedAt),
  };
}

export async function fetchTopupConfigOnce(
  onData: (config: TopupConfig) => void
): Promise<void> {
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'topup'));
    onData(snap.exists() ? mapTopupConfigData(snap.data()) : DEFAULT_TOPUP_CONFIG);
  } catch (error) {
    console.error('Failed to fetch appConfig/topup:', error);
    onData(DEFAULT_TOPUP_CONFIG);
  }
}

export function subscribeTopupConfig(
  onData: (config: TopupConfig) => void
): Unsubscribe {
  const ref = doc(db, 'appConfig', 'topup');
  return onSnapshot(
    ref,
    (snap) => {
      onData(snap.exists() ? mapTopupConfigData(snap.data()) : DEFAULT_TOPUP_CONFIG);
    },
    (error) => {
      console.error('Failed to subscribe appConfig/topup:', error);
      onData(DEFAULT_TOPUP_CONFIG);
    }
  );
}

const bootstrappedEntitlementUids = new Set<string>();

export function subscribeUserEntitlement(
  user: User,
  localDemoSeconds: number,
  onData: (entitlement: UserEntitlement) => void
): Unsubscribe {
  const path = `userEntitlements/${user.uid}`;
  const ref = doc(db, 'userEntitlements', user.uid);

  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        const clampedLocal = Math.min(
          DEMO_LIMIT_SECONDS,
          Math.max(0, Math.floor(localDemoSeconds))
        );
        const initial: UserEntitlement = {
          uid: user.uid,
          email: (user.email || '').slice(0, 160),
          displayName: (user.displayName || 'Pengguna SMILE').slice(0, 120),
          demoSecondsUsed: clampedLocal,
          unlockedPermanent: false,
          redeemedCode: '',
          unlockedAt: null,
        };
        onData(initial);
        if (
          user.emailVerified &&
          user.email &&
          !bootstrappedEntitlementUids.has(user.uid)
        ) {
          bootstrappedEntitlementUids.add(user.uid);
          void setDoc(ref, {
            uid: user.uid,
            email: user.email.slice(0, 160),
            displayName: (user.displayName || 'Pengguna SMILE').slice(0, 120),
            demoSecondsUsed: clampedLocal,
            unlockedPermanent: false,
            redeemedCode: '',
            unlockedAt: null,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((err) => {
            bootstrappedEntitlementUids.delete(user.uid);
            try {
              handleFirestoreError(err, OperationType.CREATE, path);
            } catch {
              // Structured error already logged by handleFirestoreError; avoid unhandled rejection
            }
          });
        }
        return;
      }

      const d = snap.data();
      onData({
        uid: String(d.uid || user.uid),
        email: String(d.email || user.email || ''),
        displayName: String(d.displayName || user.displayName || 'Pengguna SMILE'),
        demoSecondsUsed: Math.min(
          DEMO_LIMIT_SECONDS,
          Math.max(0, Number(d.demoSecondsUsed || 0))
        ),
        unlockedPermanent: Boolean(d.unlockedPermanent),
        redeemedCode: String(d.redeemedCode || ''),
        unlockedAt: d.unlockedAt ? timestampToIso(d.unlockedAt) : null,
        createdAt: d.createdAt ? timestampToIso(d.createdAt) : undefined,
        updatedAt: d.updatedAt ? timestampToIso(d.updatedAt) : undefined,
      });
    },
    (error) => {
      console.error('Failed to subscribe userEntitlements:', error);
    }
  );
}

export async function syncDemoSecondsToFirestore(
  user: User,
  secondsUsed: number
): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const path = `userEntitlements/${user.uid}`;
  const ref = doc(db, 'userEntitlements', user.uid);
  const clamped = Math.min(DEMO_LIMIT_SECONDS, Math.max(0, Math.floor(secondsUsed)));

  try {
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      if (!snap.exists()) {
        tx.set(ref, {
          uid: user.uid,
          email: user.email!.slice(0, 160),
          displayName: (user.displayName || 'Pengguna SMILE').slice(0, 120),
          demoSecondsUsed: clamped,
          unlockedPermanent: false,
          redeemedCode: '',
          unlockedAt: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return;
      }
      const existingUsed = Number(snap.data().demoSecondsUsed || 0);
      if (clamped > existingUsed) {
        tx.update(ref, {
          demoSecondsUsed: clamped,
          displayName: (user.displayName || snap.data().displayName || 'Pengguna SMILE').slice(
            0,
            120
          ),
          email: user.email!.slice(0, 160),
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function redeemUnlockCodeTransaction(params: {
  user: User;
  rawCode: string;
  studentNickname: string;
  localDemoSeconds: number;
  existingApprovedReportId?: string;
}): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const {
    user,
    rawCode,
    studentNickname,
    localDemoSeconds,
    existingApprovedReportId,
  } = params;
  const code = normalizeUnlockCode(rawCode);
  if (!isValidUnlockCodeFormat(code)) {
    return {
      ok: false,
      error: 'Format kode tidak valid. Contoh kode: SML-XXXX-XXXX-XXXX',
    };
  }
  if (!user.emailVerified || !user.email) {
    return {
      ok: false,
      error: 'Email Google belum terverifikasi. Gunakan akun Google yang aktif.',
    };
  }

  const codeRef = doc(db, 'unlockCodes', code);
  const entRef = doc(db, 'userEntitlements', user.uid);
  let resolvedExistingReportId = existingApprovedReportId;
  if (!resolvedExistingReportId) {
    try {
      const matchSnap = await getDocs(
        query(
          collection(db, 'topupReports'),
          where('uid', '==', user.uid),
          limit(20)
        )
      );
      const matchedDoc = matchSnap.docs.find((docSnap) => {
        const d = docSnap.data();
        return (
          d.paymentMethod === 'DANA_QR' &&
          d.status === 'approved' &&
          d.issuedCode === code
        );
      });
      if (matchedDoc) {
        resolvedExistingReportId = matchedDoc.id;
      }
    } catch {
      // Proceed gracefully even if pre-lookup cannot run
    }
  }
  const existingRepRef =
    resolvedExistingReportId && /^[a-zA-Z0-9_-]{1,128}$/.test(resolvedExistingReportId)
      ? doc(db, 'topupReports', resolvedExistingReportId)
      : null;
  const reportId = `rdm_${user.uid.slice(0, 12)}_${Date.now()}`;
  const reportRef = doc(db, 'topupReports', reportId);

  try {
    const result = await runTransaction(db, async (tx) => {
      const codeSnap = await tx.get(codeRef);
      if (!codeSnap.exists()) {
        return {
          ok: false as const,
          error: 'Kode sandi tidak ditemukan. Pastikan huruf dan angka sudah benar.',
        };
      }
      const codeData = codeSnap.data();
      if (codeData.status !== 'unused') {
        return {
          ok: false as const,
          error: 'Kode sandi ini sudah pernah digunakan. Minta kode baru ke Admin.',
        };
      }

      const entSnap = await tx.get(entRef);
      const existingRepSnap = existingRepRef ? await tx.get(existingRepRef) : null;

      if (entSnap.exists() && entSnap.data().unlockedPermanent === true) {
        return {
          ok: true as const,
          code: String(entSnap.data().redeemedCode || code),
        };
      }

      const safeName = (user.displayName || studentNickname || 'Pengguna SMILE')
        .trim()
        .slice(0, 120);
      const safeSender = (user.displayName || studentNickname || 'Pengguna SMILE')
        .trim()
        .slice(0, 100);
      const safeStudent = (studentNickname || 'Murid').trim().slice(0, 60);
      const amountRp = Math.max(0, Number(codeData.amountRp || 0));

      // 1. Consume single-use unlock code
      tx.update(codeRef, {
        status: 'used',
        usedByUid: user.uid,
        usedAt: serverTimestamp(),
      });

      // 2. Grant permanent entitlement atomically
      if (entSnap.exists()) {
        tx.update(entRef, {
          unlockedPermanent: true,
          redeemedCode: code,
          unlockedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          displayName: safeName,
          email: user.email!.slice(0, 160),
        });
      } else {
        tx.set(entRef, {
          uid: user.uid,
          email: user.email!.slice(0, 160),
          displayName: safeName,
          demoSecondsUsed: Math.min(
            DEMO_LIMIT_SECONDS,
            Math.max(0, Math.floor(localDemoSeconds))
          ),
          unlockedPermanent: true,
          redeemedCode: code,
          unlockedAt: serverTimestamp(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // 3. Transition matching approved DANA_QR report or log a direct redemption report
      const canUpdateExistingReport =
        existingRepRef &&
        existingRepSnap &&
        existingRepSnap.exists() &&
        existingRepSnap.data().uid === user.uid &&
        existingRepSnap.data().paymentMethod === 'DANA_QR' &&
        existingRepSnap.data().status === 'approved' &&
        existingRepSnap.data().issuedCode === code;

      if (canUpdateExistingReport) {
        tx.update(existingRepRef, {
          status: 'redeemed',
          updatedAt: serverTimestamp(),
        });
      } else {
        tx.set(reportRef, {
          uid: user.uid,
          userEmail: user.email!.slice(0, 160),
          senderName: safeSender.length >= 2 ? safeSender : 'Pengguna SMILE',
          studentNickname: safeStudent,
          amountRp,
          paymentMethod: 'KODE_LANGSUNG',
          referenceNote: 'Aktivasi permanen via kode acak',
          status: 'redeemed',
          issuedCode: code,
          adminNote: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      return { ok: true as const, code };
    });

    if (result.ok) {
      saveLocalAccessSnapshot({
        demoSecondsUsed: localDemoSeconds,
        unlockedPermanent: true,
        redeemedCode: result.code,
        ownerUid: user.uid,
      });
    }
    return result;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `unlockCodes/${code}`);
  }
}

export async function submitDanaTopupConfirmation(params: {
  user: User;
  senderName: string;
  studentNickname: string;
  amountRp: number;
  referenceNote: string;
  reportId?: string;
}): Promise<string> {
  const {
    user,
    senderName,
    studentNickname,
    amountRp,
    referenceNote,
    reportId: explicitId,
  } = params;
  if (!user.emailVerified || !user.email) {
    throw new Error('Akun Google belum terverifikasi.');
  }
  const cleanSender = senderName.trim().slice(0, 100);
  if (cleanSender.length < 2) {
    throw new Error('Nama pengirim DANA minimal 2 huruf.');
  }

  const reportId =
    explicitId && /^[a-zA-Z0-9_-]{1,128}$/.test(explicitId)
      ? explicitId
      : `dana_${user.uid.slice(0, 12)}_${Date.now()}`;
  const path = `topupReports/${reportId}`;

  try {
    await setDoc(doc(db, 'topupReports', reportId), {
      uid: user.uid,
      userEmail: user.email.slice(0, 160),
      senderName: cleanSender,
      studentNickname: (studentNickname || 'Murid').trim().slice(0, 60),
      amountRp: Math.min(100_000_000, Math.max(0, Math.floor(amountRp))),
      paymentMethod: 'DANA_QR',
      referenceNote: referenceNote.trim().slice(0, 200),
      status: 'pending',
      issuedCode: '',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function mapReportDoc(id: string, d: Record<string, unknown>): TopupReportRecord {
  return {
    id,
    uid: String(d.uid || ''),
    userEmail: String(d.userEmail || ''),
    senderName: String(d.senderName || ''),
    studentNickname: String(d.studentNickname || ''),
    amountRp: Number(d.amountRp || 0),
    paymentMethod: d.paymentMethod === 'KODE_LANGSUNG' ? 'KODE_LANGSUNG' : 'DANA_QR',
    referenceNote: String(d.referenceNote || ''),
    status:
      d.status === 'approved'
        ? 'approved'
        : d.status === 'redeemed'
        ? 'redeemed'
        : 'pending',
    issuedCode: String(d.issuedCode || ''),
    adminNote: String(d.adminNote || ''),
    createdAtIso: timestampToIso(d.createdAt),
    updatedAtIso: timestampToIso(d.updatedAt),
    waSentAtIso: d.waSentAt ? timestampToIso(d.waSentAt) : null,
  };
}

export function subscribeUserTopupReports(
  user: User,
  onData: (reports: TopupReportRecord[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'topupReports'),
    where('uid', '==', user.uid),
    limit(20)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((docSnap) => mapReportDoc(docSnap.id, docSnap.data()))
        .sort((a, b) => (b.createdAtIso || '').localeCompare(a.createdAtIso || ''));
      onData(items);
    },
    (error) => {
      console.error('Failed to subscribe user topupReports:', error);
    }
  );
}

export function subscribeAdminTopupReports(
  user: User,
  onData: (reports: TopupReportRecord[]) => void
): Unsubscribe {
  if (!isBootstrapAdminUser(user)) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, 'topupReports'),
    orderBy('createdAt', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((docSnap) =>
        mapReportDoc(docSnap.id, docSnap.data())
      );
      onData(items);
    },
    (error) => {
      console.error('Failed to subscribe admin topupReports:', error);
    }
  );
}

export function subscribeAdminUnlockCodes(
  user: User,
  onData: (codes: UnlockCodeRecord[]) => void
): Unsubscribe {
  if (!isBootstrapAdminUser(user)) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, 'unlockCodes'),
    orderBy('createdAt', 'desc'),
    limit(150)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: UnlockCodeRecord[] = snap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          code: String(d.code || docSnap.id),
          status: d.status === 'used' ? 'used' : 'unused',
          batchLabel: String(d.batchLabel || ''),
          amountRp: Number(d.amountRp || 0),
          createdByUid: String(d.createdByUid || ''),
          createdAtIso: timestampToIso(d.createdAt),
          usedByUid: String(d.usedByUid || ''),
          usedAtIso: d.usedAt ? timestampToIso(d.usedAt) : null,
          dispatchedToWa: Boolean(d.dispatchedToWa),
          dispatchedAtIso: d.dispatchedAt ? timestampToIso(d.dispatchedAt) : null,
          dispatchedNote: typeof d.dispatchedNote === 'string' ? d.dispatchedNote : '',
        };
      });
      onData(items);
    },
    (error) => {
      console.error('Failed to subscribe admin unlockCodes:', error);
    }
  );
}

export function subscribeAdminActivatedUsers(
  user: User,
  onData: (users: UserEntitlement[]) => void
): Unsubscribe {
  if (!isBootstrapAdminUser(user)) {
    onData([]);
    return () => {};
  }
  const q = query(
    collection(db, 'userEntitlements'),
    where('unlockedPermanent', '==', true),
    limit(100)
  );
  return onSnapshot(
    q,
    (snap) => {
      const items: UserEntitlement[] = snap.docs
        .map((docSnap) => {
          const d = docSnap.data();
          return {
            uid: String(d.uid || docSnap.id),
            email: String(d.email || ''),
            displayName: String(d.displayName || 'Pengguna SMILE'),
            demoSecondsUsed: Math.min(
              DEMO_LIMIT_SECONDS,
              Math.max(0, Number(d.demoSecondsUsed || 0))
            ),
            unlockedPermanent: Boolean(d.unlockedPermanent),
            redeemedCode: String(d.redeemedCode || ''),
            unlockedAt: d.unlockedAt ? timestampToIso(d.unlockedAt) : null,
            createdAt: d.createdAt ? timestampToIso(d.createdAt) : undefined,
            updatedAt: d.updatedAt ? timestampToIso(d.updatedAt) : undefined,
          };
        })
        .sort((a, b) =>
          (b.unlockedAt || b.updatedAt || b.createdAt || '').localeCompare(
            a.unlockedAt || a.updatedAt || a.createdAt || ''
          )
        );
      onData(items);
    },
    (error) => {
      console.error('Failed to subscribe admin activated users:', error);
    }
  );
}

export async function adminRevokeUserActivation(params: {
  user: User;
  targetUid: string;
}): Promise<void> {
  const { user, targetUid } = params;
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat membatalkan aktivasi pengguna.');
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(targetUid)) {
    throw new Error('UID akun pengguna tidak valid.');
  }

  const path = `userEntitlements/${targetUid}`;
  try {
    await updateDoc(doc(db, 'userEntitlements', targetUid), {
      unlockedPermanent: false,
      redeemedCode: '',
      unlockedAt: null,
      demoSecondsUsed: 0,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSaveTopupConfig(
  user: User,
  config: Omit<TopupConfig, 'updatedByUid' | 'updatedAt'>
): Promise<void> {
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat menyimpan konfigurasi DANA.');
  }
  const cleanImage = config.danaQrImageUrl.trim();
  if (cleanImage.length > MAX_QR_IMAGE_DATA_LENGTH) {
    throw new Error(
      'Ukuran gambar QRIS terlalu besar setelah dikompresi. Pilih gambar dengan resolusi lebih kecil.'
    );
  }
  if (cleanImage && !isSafeQrImageSrc(cleanImage)) {
    throw new Error('Format gambar QRIS tidak valid. Gunakan berkas PNG, JPG, atau WEBP.');
  }

  const path = 'appConfig/topup';
  try {
    await setDoc(doc(db, 'appConfig', 'topup'), {
      danaQrContent: config.danaQrContent.trim().slice(0, 500),
      danaQrImageUrl: cleanImage,
      danaAccountName: config.danaAccountName.trim().slice(0, 100),
      danaNumber: config.danaNumber.trim().slice(0, 30),
      packagePriceLabel: config.packagePriceLabel.trim().slice(0, 80),
      adminWhatsapp: config.adminWhatsapp.trim().slice(0, 40),
      updatedByUid: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminGenerateRandomCodes(params: {
  user: User;
  count: number;
  amountRp: number;
  batchLabel: string;
}): Promise<string[]> {
  const { user, count, amountRp, batchLabel } = params;
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat membuat kode acak.');
  }
  const safeCount = Math.min(25, Math.max(1, Math.floor(count)));
  const safeAmount = Math.min(100_000_000, Math.max(0, Math.floor(amountRp)));
  const safeBatch = batchLabel.trim().slice(0, 80);

  const generated = new Set<string>();
  while (generated.size < safeCount) {
    generated.add(generateRandomUnlockCode());
  }
  const codes = Array.from(generated);

  const batch = writeBatch(db);
  for (const code of codes) {
    batch.set(doc(db, 'unlockCodes', code), {
      code,
      status: 'unused',
      batchLabel: safeBatch || 'Batch Admin',
      amountRp: safeAmount,
      createdByUid: user.uid,
      createdAt: serverTimestamp(),
      usedByUid: '',
      usedAt: null,
      dispatchedToWa: false,
      dispatchedAt: null,
      dispatchedNote: '',
    });
  }

  try {
    await batch.commit();
    return codes;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'unlockCodes');
  }
}

export async function adminApproveTopupWithNewCode(params: {
  user: User;
  report: TopupReportRecord;
  amountRp?: number;
  adminNote?: string;
  markWaSent?: boolean;
  presetCode?: string;
}): Promise<string> {
  const { user, report, amountRp, adminNote, markWaSent, presetCode } = params;
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat menyetujui laporan top-up.');
  }

  const normalizedPreset = presetCode ? normalizeUnlockCode(presetCode) : '';
  const code =
    normalizedPreset && isValidUnlockCodeFormat(normalizedPreset)
      ? normalizedPreset
      : generateRandomUnlockCode();
  const finalAmount = Math.min(
    100_000_000,
    Math.max(0, Math.floor(amountRp ?? report.amountRp))
  );
  const safeNote = (adminNote || 'DANA terverifikasi oleh Admin').trim().slice(0, 200);

  const batch = writeBatch(db);
  batch.set(doc(db, 'unlockCodes', code), {
    code,
    status: 'unused',
    batchLabel: `TopUp ${report.senderName}`.slice(0, 80),
    amountRp: finalAmount,
    createdByUid: user.uid,
    createdAt: serverTimestamp(),
    usedByUid: '',
    usedAt: null,
    dispatchedToWa: true,
    dispatchedAt: serverTimestamp(),
    dispatchedNote: `Disetujui untuk ${report.senderName}`.slice(0, 120),
  });

  const reportPatch: Record<string, unknown> = {
    status: 'approved',
    issuedCode: code,
    amountRp: finalAmount,
    adminNote: safeNote,
    updatedAt: serverTimestamp(),
  };
  if (markWaSent) {
    reportPatch.waSentAt = serverTimestamp();
  }
  batch.update(doc(db, 'topupReports', report.id), reportPatch);

  try {
    await batch.commit();
    return code;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `topupReports/${report.id}`);
  }
}

export async function adminDispatchManualCodeAndReplenish(params: {
  user: User;
  code: string;
  dispatchedNote?: string;
  autoGenerateReplacement?: boolean;
  replacementAmountRp?: number;
  replacementLabel?: string;
}): Promise<string | null> {
  const {
    user,
    code,
    dispatchedNote,
    autoGenerateReplacement,
    replacementAmountRp = 30000,
    replacementLabel = 'Akses Penuh SMILE',
  } = params;
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat mengirim dan menandai kode.');
  }
  const normalized = normalizeUnlockCode(code);
  if (!isValidUnlockCodeFormat(normalized)) {
    throw new Error('Format kode tidak valid.');
  }

  const safeNote = (dispatchedNote || 'Sudah dikirim ke pembeli via WA')
    .trim()
    .slice(0, 120);

  const batch = writeBatch(db);
  batch.update(doc(db, 'unlockCodes', normalized), {
    dispatchedToWa: true,
    dispatchedAt: serverTimestamp(),
    dispatchedNote: safeNote,
  });

  let nextCode: string | null = null;
  if (autoGenerateReplacement) {
    let candidate = generateRandomUnlockCode();
    if (candidate === normalized) {
      candidate = generateRandomUnlockCode();
    }
    nextCode = candidate;
    batch.set(doc(db, 'unlockCodes', candidate), {
      code: candidate,
      status: 'unused',
      batchLabel: replacementLabel.trim().slice(0, 80) || 'Akses Penuh SMILE',
      amountRp: Math.min(100_000_000, Math.max(0, Math.floor(replacementAmountRp))),
      createdByUid: user.uid,
      createdAt: serverTimestamp(),
      usedByUid: '',
      usedAt: null,
      dispatchedToWa: false,
      dispatchedAt: null,
      dispatchedNote: '',
    });
  }

  try {
    await batch.commit();
    return nextCode;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `unlockCodes/${normalized}`);
  }
}

export async function adminMarkReportWaSent(params: {
  user: User;
  reportId: string;
  issuedCode?: string;
  senderName?: string;
}): Promise<void> {
  const { user, reportId, issuedCode, senderName } = params;
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat memperbarui status pengiriman WA.');
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(reportId)) {
    throw new Error('ID laporan tidak valid.');
  }

  const batch = writeBatch(db);
  batch.update(doc(db, 'topupReports', reportId), {
    waSentAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  const normalized = normalizeUnlockCode(issuedCode || '');
  if (normalized && isValidUnlockCodeFormat(normalized)) {
    batch.update(doc(db, 'unlockCodes', normalized), {
      dispatchedToWa: true,
      dispatchedAt: serverTimestamp(),
      dispatchedNote: `Terkirim WA: ${senderName || 'Pembeli'}`.slice(0, 120),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `topupReports/${reportId}`);
  }
}

export async function adminDeleteTopupReport(params: {
  user: User;
  reportId: string;
}): Promise<void> {
  const { user, reportId } = params;
  if (!isBootstrapAdminUser(user)) {
    throw new Error('Hanya akun Admin resmi yang dapat menghapus laporan.');
  }
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(reportId)) {
    throw new Error('ID laporan tidak valid.');
  }
  try {
    await deleteDoc(doc(db, 'topupReports', reportId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `topupReports/${reportId}`);
  }
}

export const TOPUP_REDIRECT_DRAFT_KEY = 'smile_topup_redirect_draft_v1';
export const PENDING_TOPUP_REPORT_KEY = 'smile_pending_topup_report_v1';

export interface TopupRedirectDraft {
  reason: AccessLockReason;
  senderName: string;
  amountRp: string;
  referenceNote: string;
  codeInput: string;
  autoSubmitReportAfterAuth?: boolean;
  savedAt: number;
}

export interface PendingTopupReportDraft {
  reportId: string;
  senderName: string;
  studentNickname: string;
  amountRp: number;
  referenceNote: string;
  createdAtMs: number;
}

export function saveTopupRedirectDraft(draft: Omit<TopupRedirectDraft, 'savedAt'>): void {
  try {
    const payload: TopupRedirectDraft = {
      ...draft,
      savedAt: Date.now(),
    };
    window.localStorage.setItem(TOPUP_REDIRECT_DRAFT_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export function loadTopupRedirectDraft(): TopupRedirectDraft | null {
  try {
    const raw = window.localStorage.getItem(TOPUP_REDIRECT_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<TopupRedirectDraft>;
    const maxAgeMs = 30 * 60 * 1000;
    if (!parsed.savedAt || Date.now() - parsed.savedAt > maxAgeMs) {
      window.localStorage.removeItem(TOPUP_REDIRECT_DRAFT_KEY);
      return null;
    }
    return {
      reason: parsed.reason || 'manual_topup',
      senderName: typeof parsed.senderName === 'string' ? parsed.senderName : '',
      amountRp: typeof parsed.amountRp === 'string' ? parsed.amountRp : '30000',
      referenceNote:
        typeof parsed.referenceNote === 'string' ? parsed.referenceNote : '',
      codeInput: typeof parsed.codeInput === 'string' ? parsed.codeInput : '',
      autoSubmitReportAfterAuth: Boolean(parsed.autoSubmitReportAfterAuth),
      savedAt: parsed.savedAt,
    };
  } catch {
    return null;
  }
}

export function clearTopupRedirectDraft(): void {
  try {
    window.localStorage.removeItem(TOPUP_REDIRECT_DRAFT_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function savePendingTopupReportDraft(draft: PendingTopupReportDraft): void {
  try {
    window.localStorage.setItem(PENDING_TOPUP_REPORT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota / private browsing errors
  }
}

export function loadPendingTopupReportDraft(): PendingTopupReportDraft | null {
  try {
    const raw = window.localStorage.getItem(PENDING_TOPUP_REPORT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingTopupReportDraft>;
    const maxAgeMs = 24 * 60 * 60 * 1000;
    if (!parsed.createdAtMs || Date.now() - parsed.createdAtMs > maxAgeMs) {
      window.localStorage.removeItem(PENDING_TOPUP_REPORT_KEY);
      return null;
    }
    const cleanSender =
      typeof parsed.senderName === 'string' ? parsed.senderName.trim() : '';
    if (cleanSender.length < 2) return null;
    return {
      reportId: typeof parsed.reportId === 'string' ? parsed.reportId : '',
      senderName: cleanSender.slice(0, 100),
      studentNickname:
        typeof parsed.studentNickname === 'string' && parsed.studentNickname.trim()
          ? parsed.studentNickname.trim().slice(0, 60)
          : 'Murid',
      amountRp: Math.min(100_000_000, Math.max(0, Math.floor(Number(parsed.amountRp || 0)))),
      referenceNote:
        typeof parsed.referenceNote === 'string'
          ? parsed.referenceNote.trim().slice(0, 200)
          : '',
      createdAtMs: parsed.createdAtMs,
    };
  } catch {
    return null;
  }
}

export function clearPendingTopupReportDraft(): void {
  try {
    window.localStorage.removeItem(PENDING_TOPUP_REPORT_KEY);
  } catch {
    // Ignore storage errors
  }
}

let inFlightFlushPromise: Promise<{
  status: 'none' | 'already_saved' | 'submitted' | 'failed';
  reportId?: string;
  error?: string;
}> | null = null;

export async function flushPendingTopupReport(
  user: User,
  existingReports?: TopupReportRecord[]
): Promise<{
  status: 'none' | 'already_saved' | 'submitted' | 'failed';
  reportId?: string;
  error?: string;
}> {
  if (inFlightFlushPromise) {
    return inFlightFlushPromise;
  }

  inFlightFlushPromise = (async () => {
    if (!user.emailVerified || !user.email) {
      return {
        status: 'failed' as const,
        error: 'Email Google belum terverifikasi.',
      };
    }

    const draft = loadPendingTopupReportDraft();
    if (!draft) {
      return { status: 'none' as const };
    }

    const uidPrefix = `dana_${user.uid.slice(0, 12)}_`;
    const targetReportId =
      draft.reportId &&
      draft.reportId.startsWith(uidPrefix) &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(draft.reportId)
        ? draft.reportId
        : `${uidPrefix}${draft.createdAtMs}`;

    if (existingReports?.some((rep) => rep.id === targetReportId)) {
      clearPendingTopupReportDraft();
      return { status: 'already_saved' as const, reportId: targetReportId };
    }

    try {
      const existingSnap = await getDocs(
        query(
          collection(db, 'topupReports'),
          where('uid', '==', user.uid),
          limit(20)
        )
      );
      if (existingSnap.docs.some((d) => d.id === targetReportId)) {
        clearPendingTopupReportDraft();
        return { status: 'already_saved' as const, reportId: targetReportId };
      }

      const savedId = await submitDanaTopupConfirmation({
        user,
        senderName: draft.senderName,
        studentNickname: draft.studentNickname,
        amountRp: draft.amountRp,
        referenceNote: draft.referenceNote,
        reportId: targetReportId,
      });
      clearPendingTopupReportDraft();
      return { status: 'submitted' as const, reportId: savedId };
    } catch (err) {
      return {
        status: 'failed' as const,
        error:
          err instanceof Error
            ? err.message
            : 'Gagal mengirim laporan tertunda ke sistem Admin.',
      };
    }
  })();

  try {
    return await inFlightFlushPromise;
  } finally {
    inFlightFlushPromise = null;
  }
}

