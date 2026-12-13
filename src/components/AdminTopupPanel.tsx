import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  ImagePlus,
  KeyRound,
  LogIn,
  LogOut,
  MessageCircle,
  PlusCircle,
  QrCode,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Unlock,
  Wallet,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  FIREBASE_AUTH_SETTINGS_URL,
  FIREBASE_DATABASE_ID,
  FIREBASE_PROJECT_ID,
  formatFirebaseAuthError,
  isBootstrapAdminUser,
  signInWithGooglePopup,
  signOutFirebase,
  verifyFirebaseConnection,
} from '../firebase';
import {
  TopupConfig,
  TopupReportRecord,
  UnlockCodeRecord,
  UserEntitlement,
} from '../types';
import {
  adminApproveTopupWithNewCode,
  adminDeleteTopupReport,
  adminDispatchManualCodeAndReplenish,
  adminGenerateRandomCodes,
  adminMarkReportWaSent,
  adminRevokeUserActivation,
  adminSaveTopupConfig,
  generateRandomUnlockCode,
  isSafeQrImageSrc,
  maskUnlockCode,
  subscribeAdminActivatedUsers,
  subscribeAdminTopupReports,
  subscribeAdminUnlockCodes,
} from '../utils/accessControl';

async function compressQrImageFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih berkas gambar (PNG, JPG, JPEG, WEBP, atau JFIF).');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal membaca berkas gambar QR.'));
      el.src = objectUrl;
    });

    const attempts: { maxDim: number; quality: number }[] = [
      { maxDim: 960, quality: 0.9 },
      { maxDim: 860, quality: 0.82 },
      { maxDim: 760, quality: 0.74 },
      { maxDim: 640, quality: 0.68 },
    ];

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxDim / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Browser tidak mendukung pemrosesan gambar.');
      }
      // Solid white backing preserves QR contrast even for transparent PNGs
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL('image/jpeg', attempt.quality);
      if (dataUrl.length <= 280_000) {
        return dataUrl;
      }
    }

    throw new Error('Ukuran gambar QR masih terlalu besar. Pilih gambar yang lebih ringan.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function extractBuyerWhatsapp(note: string): string | null {
  const digits = note.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) return null;
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return null;
}

function computeVerifiedRevenue(reports: TopupReportRecord[]): number {
  const seenCodes = new Set<string>();
  let total = 0;
  for (const r of reports) {
    if (r.status !== 'approved' && r.status !== 'redeemed') continue;
    const codeKey = (r.issuedCode || '').trim();
    if (codeKey) {
      if (seenCodes.has(codeKey)) continue;
      seenCodes.add(codeKey);
    }
    total += r.amountRp || 0;
  }
  return total;
}

function formatActivatedAt(iso?: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return iso.slice(0, 16).replace('T', ' ');
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

interface AdminTopupPanelProps {
  firebaseUser: User | null;
  topupConfig: TopupConfig;
  sharedReports?: TopupReportRecord[];
}

export const AdminTopupPanel: React.FC<AdminTopupPanelProps> = ({
  firebaseUser,
  topupConfig,
  sharedReports,
}) => {
  const isAdmin = isBootstrapAdminUser(firebaseUser);

  const [localReports, setLocalReports] = useState<TopupReportRecord[]>([]);
  const reports = sharedReports ?? localReports;
  const [codes, setCodes] = useState<UnlockCodeRecord[]>([]);
  const [activatedUsers, setActivatedUsers] = useState<UserEntitlement[]>([]);
  const [confirmRevokeUid, setConfirmRevokeUid] = useState<string | null>(null);
  const [revokingUid, setRevokingUid] = useState<string | null>(null);
  const [revokeNotice, setRevokeNotice] = useState('');
  const [revokeError, setRevokeError] = useState('');

  const [danaAccountName, setDanaAccountName] = useState(topupConfig.danaAccountName);
  const [danaNumber, setDanaNumber] = useState(topupConfig.danaNumber);
  const [packagePriceLabel, setPackagePriceLabel] = useState(
    topupConfig.packagePriceLabel
  );
  const [danaQrImageUrl, setDanaQrImageUrl] = useState(topupConfig.danaQrImageUrl);
  const [adminWhatsapp, setAdminWhatsapp] = useState(topupConfig.adminWhatsapp);
  const [qrUploading, setQrUploading] = useState(false);
  const [qrUploadError, setQrUploadError] = useState('');
  const [savingConfig, setSavingConfig] = useState(false);
  const [configNotice, setConfigNotice] = useState('');
  const [configError, setConfigError] = useState('');

  const [genCount, setGenCount] = useState(5);
  const [genAmountRp, setGenAmountRp] = useState('30000');
  const [genLabel, setGenLabel] = useState('Akses Penuh SMILE');
  const [genBusy, setGenBusy] = useState(false);
  const [lastBatchCodes, setLastBatchCodes] = useState<string[]>([]);

  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);
  const [dispatchBusyCode, setDispatchBusyCode] = useState<string | null>(null);
  const [manualBuyerName, setManualBuyerName] = useState('');
  const [manualBuyerWa, setManualBuyerWa] = useState('');
  const [codeTab, setCodeTab] = useState<'ready' | 'archived'>('ready');
  const [reportTab, setReportTab] = useState<'actionable' | 'completed'>('actionable');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');
  const [showVercelGuide, setShowVercelGuide] = useState(false);
  const [fbCheck, setFbCheck] = useState<{
    checking: boolean;
    ok: boolean | null;
    message: string;
  }>({
    checking: false,
    ok: null,
    message: '',
  });

  const currentHostname =
    typeof window !== 'undefined' ? window.location.hostname : '';
  const isVercelHost = currentHostname.endsWith('.vercel.app');

  useEffect(() => {
    setDanaAccountName(topupConfig.danaAccountName);
    setDanaNumber(topupConfig.danaNumber);
    setPackagePriceLabel(topupConfig.packagePriceLabel);
    setDanaQrImageUrl(topupConfig.danaQrImageUrl);
    setAdminWhatsapp(topupConfig.adminWhatsapp);
  }, [topupConfig]);

  useEffect(() => {
    if (!firebaseUser || !isAdmin) {
      setLocalReports([]);
      setCodes([]);
      setActivatedUsers([]);
      return;
    }
    const unsubReports =
      sharedReports === undefined
        ? subscribeAdminTopupReports(firebaseUser, setLocalReports)
        : () => {};
    const unsubCodes = subscribeAdminUnlockCodes(firebaseUser, setCodes);
    const unsubActivated = subscribeAdminActivatedUsers(
      firebaseUser,
      setActivatedUsers
    );
    return () => {
      unsubReports();
      unsubCodes();
      unsubActivated();
    };
  }, [firebaseUser, isAdmin, sharedReports]);

  const handleRunFbCheck = async () => {
    setFbCheck({
      checking: true,
      ok: null,
      message: 'Menguji koneksi langsung ke server Firestore...',
    });
    const res = await verifyFirebaseConnection();
    setFbCheck({
      checking: false,
      ok: res.ok,
      message: res.message,
    });
  };

  useEffect(() => {
    if (!firebaseUser || !isAdmin) return;
    void handleRunFbCheck();
  }, [firebaseUser, isAdmin]);

  const handleCopy = (txt: string) => {
    void navigator.clipboard?.writeText(txt);
    setCopiedCode(txt);
    window.setTimeout(() => setCopiedCode(null), 1800);
  };

  const handleAdminSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGooglePopup();
    } catch (err) {
      const msg = formatFirebaseAuthError(err);
      if (msg) {
        setAuthError(msg);
      }
    }
  };

  const handleQrImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setQrUploading(true);
    setQrUploadError('');
    setConfigNotice('');
    setConfigError('');
    try {
      const compressed = await compressQrImageFile(file);
      setDanaQrImageUrl(compressed);
    } catch (err) {
      setQrUploadError(
        err instanceof Error ? err.message : 'Gagal memproses gambar QRIS.'
      );
    } finally {
      setQrUploading(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setSavingConfig(true);
    setConfigNotice('');
    setConfigError('');
    try {
      await adminSaveTopupConfig(firebaseUser, {
        danaQrContent: '',
        danaQrImageUrl,
        danaAccountName,
        danaNumber,
        packagePriceLabel,
        adminWhatsapp,
      });
      setConfigNotice('Gambar QRIS DANA & pengaturan berhasil disimpan ke Firebase!');
      window.setTimeout(() => setConfigNotice(''), 3500);
    } catch (err) {
      setConfigError(
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan pengaturan QRIS DANA ke Firebase.'
      );
    } finally {
      setSavingConfig(false);
    }
  };

  const handleGenerateCodes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    setGenBusy(true);
    setActionError('');
    try {
      const created = await adminGenerateRandomCodes({
        user: firebaseUser,
        count: genCount,
        amountRp: Number(genAmountRp.replace(/\D/g, '')) || 0,
        batchLabel: genLabel,
      });
      setLastBatchCodes(created);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Gagal membuat kode acak baru.'
      );
    } finally {
      setGenBusy(false);
    }
  };

  const triggerSyncWaTab = (href: string) => {
    if (!href || typeof document === 'undefined') return;
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const buildBuyerCodeMessage = (buyerName: string, code: string) =>
    `Halo ${buyerName || 'Ayah/Bunda'}, pembayaran top-up DANA SMILE Anda sudah diverifikasi Admin. Kode Akses Permanen Anda: ${code} . Silakan masukkan kode tersebut pada menu Buka Akses Permanen di aplikasi SMILE. Terima kasih!`;

  const handleDispatchCodeAndAutoRotate = async (params: {
    code: string;
    openWa: boolean;
    readyPoolLength: number;
  }) => {
    if (!firebaseUser || !isAdmin) return;
    const { code, openWa, readyPoolLength } = params;
    setDispatchBusyCode(code);
    setActionError('');

    const cleanBuyerName = manualBuyerName.trim();
    const formattedBuyerWa = extractBuyerWhatsapp(manualBuyerWa);
    const waText = buildBuyerCodeMessage(cleanBuyerName, code);

    void navigator.clipboard?.writeText(openWa ? waText : code);
    setCopiedCode(code);
    window.setTimeout(() => setCopiedCode(null), 2000);

    if (openWa) {
      const waUrl = formattedBuyerWa
        ? `https://wa.me/${formattedBuyerWa}?text=${encodeURIComponent(waText)}`
        : `https://wa.me/?text=${encodeURIComponent(waText)}`;
      triggerSyncWaTab(waUrl);
    }

    try {
      const noteParts = [
        openWa ? 'Dikirim via WA' : 'Disalin manual',
        cleanBuyerName,
        formattedBuyerWa ? `+${formattedBuyerWa}` : '',
      ].filter(Boolean);

      await adminDispatchManualCodeAndReplenish({
        user: firebaseUser,
        code,
        dispatchedNote: noteParts.join(' · '),
        autoGenerateReplacement: readyPoolLength <= 1,
        replacementAmountRp: Number(genAmountRp.replace(/\D/g, '')) || 30000,
        replacementLabel: genLabel || 'Akses Penuh SMILE',
      });
      setManualBuyerName('');
      setManualBuyerWa('');
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Gagal memindahkan kode ke riwayat terkirim.'
      );
    } finally {
      setDispatchBusyCode(null);
    }
  };

  const handleApproveReport = async (
    rep: TopupReportRecord,
    sendWaImmediately = false
  ) => {
    if (!firebaseUser || !isAdmin) return;
    setApprovingId(rep.id);
    setActionError('');

    const presetCode = generateRandomUnlockCode();
    const buyerWa = extractBuyerWhatsapp(rep.referenceNote);
    if (sendWaImmediately && buyerWa) {
      const msg = buildBuyerCodeMessage(rep.senderName, presetCode);
      void navigator.clipboard?.writeText(msg);
      triggerSyncWaTab(
        `https://wa.me/${buyerWa}?text=${encodeURIComponent(msg)}`
      );
    }

    try {
      await adminApproveTopupWithNewCode({
        user: firebaseUser,
        report: rep,
        presetCode,
        markWaSent: Boolean(sendWaImmediately && buyerWa),
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Gagal menyetujui laporan transfer dan menerbitkan kode.'
      );
    } finally {
      setApprovingId(null);
    }
  };

  const handleSendReportWaAndArchive = async (rep: TopupReportRecord) => {
    if (!firebaseUser || !isAdmin) return;
    const buyerWa = extractBuyerWhatsapp(rep.referenceNote);
    if (!buyerWa || !rep.issuedCode) return;

    const msg = buildBuyerCodeMessage(rep.senderName, rep.issuedCode);
    void navigator.clipboard?.writeText(msg);
    triggerSyncWaTab(
      `https://wa.me/${buyerWa}?text=${encodeURIComponent(msg)}`
    );

    try {
      await adminMarkReportWaSent({
        user: firebaseUser,
        reportId: rep.id,
        issuedCode: rep.issuedCode,
        senderName: rep.senderName,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'WA dibuka, namun gagal menandai laporan sudah terkirim.'
      );
    }
  };

  const handleMarkReportManualSent = async (rep: TopupReportRecord) => {
    if (!firebaseUser || !isAdmin || !rep.issuedCode) return;
    setActionError('');
    try {
      await adminMarkReportWaSent({
        user: firebaseUser,
        reportId: rep.id,
        issuedCode: rep.issuedCode,
        senderName: rep.senderName,
      });
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Gagal menandai laporan sudah terkirim.'
      );
    }
  };

  const handleDeletePendingReport = async (reportId: string) => {
    if (!firebaseUser || !isAdmin) return;
    setDeletingReportId(reportId);
    setActionError('');
    try {
      await adminDeleteTopupReport({ user: firebaseUser, reportId });
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Gagal menghapus laporan yang tertunda.'
      );
    } finally {
      setDeletingReportId(null);
    }
  };

  const handleRevokeActivation = async (target: UserEntitlement) => {
    if (!firebaseUser || !isAdmin) return;
    setRevokingUid(target.uid);
    setRevokeError('');
    setRevokeNotice('');
    try {
      await adminRevokeUserActivation({
        user: firebaseUser,
        targetUid: target.uid,
      });
      setConfirmRevokeUid(null);
      setRevokeNotice(
        `Aktivasi akun ${target.displayName || target.email} berhasil dibatalkan.`
      );
      window.setTimeout(() => setRevokeNotice(''), 3500);
    } catch (err) {
      setRevokeError(
        err instanceof Error
          ? err.message
          : 'Gagal membatalkan aktivasi akun pengguna.'
      );
    } finally {
      setRevokingUid(null);
    }
  };

  const handleExportReportsPdf = () => {
    const docPdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });
    const dateStamp = new Date().toISOString().slice(0, 10);
    const totalVerified = computeVerifiedRevenue(reports);

    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(15);
    docPdf.setTextColor(12, 74, 110);
    docPdf.text('Laporan Masuk Top-Up & Aktivasi Kode SMILE', 14, 16);

    docPdf.setFont('helvetica', 'normal');
    docPdf.setFontSize(9.5);
    docPdf.setTextColor(71, 85, 105);
    docPdf.text(
      `SMILE - Smart Media Interaktif Layar Edukasi | Tanggal Cetak: ${dateStamp} | Total Laporan: ${reports.length} | Terverifikasi: Rp ${totalVerified.toLocaleString('id-ID')}`,
      14,
      23
    );

    autoTable(docPdf, {
      startY: 28,
      head: [
        [
          'No',
          'Waktu',
          'Nama Pengirim DANA',
          'Email Akun Google',
          'Nama Murid',
          'Nominal (Rp)',
          'Metode',
          'Status',
          'Kode Sandi',
          'Catatan',
        ],
      ],
      body:
        reports.length === 0
          ? [['1', '-', 'Belum ada laporan top-up masuk', '-', '-', 'Rp 0', '-', '-', '-', '-']]
          : reports.map((r, idx) => [
              String(idx + 1),
              (r.createdAtIso || '').slice(0, 16).replace('T', ' '),
              r.senderName,
              r.userEmail,
              r.studentNickname,
              `Rp ${r.amountRp.toLocaleString('id-ID')}`,
              r.paymentMethod === 'KODE_LANGSUNG' ? 'Kode Langsung' : 'DANA QR',
              r.status === 'redeemed'
                ? 'Kode Diterima (Game Aktif)'
                : r.status === 'approved' && r.waSentAtIso
                ? 'Sudah Dikirim WA'
                : r.status === 'approved'
                ? 'Siap Kirim (Belum Terkirim)'
                : 'Menunggu Verifikasi',
              r.status === 'redeemed'
                ? 'Sudah Masuk (Disembunyikan)'
                : r.status === 'approved' && r.waSentAtIso
                ? maskUnlockCode(r.issuedCode, false)
                : r.issuedCode || '-',
              r.referenceNote || '-',
            ]),
      styles: {
        fontSize: 8.5,
        cellPadding: 2.5,
      },
      headStyles: {
        fillColor: [3, 105, 161],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [240, 249, 255],
      },
    });

    docPdf.save(`laporan-topup-smile-${dateStamp}.pdf`);
  };

  if (!firebaseUser || !isAdmin) {
    return (
      <section className="bg-gradient-to-br from-sky-50 to-amber-50/70 rounded-3xl border-2 border-amber-300 p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-800">
              <Wallet className="w-4 h-4" />
              <span>Manajemen Top-Up DANA QR &amp; Kode Akses Permanen (Firebase)</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Hubungkan Akun Google Admin untuk Melihat Laporan Top-Up
            </h2>
            <p className="text-sm text-slate-600 max-w-2xl">
              Data laporan transfer DANA dan generator kode sandi acak dilindungi Firebase Security Rules khusus email Admin ({ADMIN_EMAIL}).
            </p>
          </div>

          <div className="flex items-center gap-2">
            {firebaseUser && (
              <button
                type="button"
                onClick={() => void signOutFirebase()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 font-bold text-xs cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Keluar ({firebaseUser.email})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleAdminSignIn()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk dengan Google Admin</span>
            </button>
          </div>
        </div>
        {authError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-bold text-rose-700 space-y-1.5">
            <p>{authError}</p>
            {authError.includes('Authorized domains') && (
              <a
                href={FIREBASE_AUTH_SETTINGS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-800 underline"
              >
                <span>Buka Pengaturan Authorized Domains di Firebase Console</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        <div className="rounded-2xl bg-white/85 border border-sky-200 p-4 space-y-2 text-xs text-slate-700">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 font-extrabold text-sky-900">
              <Globe className="w-4 h-4 text-sky-600" />
              <span>Sinkronisasi Vercel &amp; Firebase Admin</span>
            </div>
            {currentHostname && (
              <button
                type="button"
                onClick={() => handleCopy(currentHostname)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 font-mono text-[11px] font-bold text-sky-900 cursor-pointer"
              >
                <span>{copiedCode === currentHostname ? 'Domain Disalin!' : `Domain: ${currentHostname}`}</span>
                <Copy className="w-3 h-3" />
              </button>
            )}
          </div>
          <p className="leading-relaxed">
            Aplikasi ini sudah terhubung ke project Firebase{' '}
            <span className="font-mono font-bold text-slate-900">{FIREBASE_PROJECT_ID}</span>{' '}
            (DB: <span className="font-mono font-bold text-slate-900">{FIREBASE_DATABASE_ID}</span>) sehingga versi Vercel otomatis sinkron dengan Admin. Setelah deploy ke Vercel, tambahkan domain <span className="font-mono font-semibold">*.vercel.app</span> milik Anda ke daftar <span className="font-bold">Authorized domains</span> Firebase Authentication agar login Google &amp; laporan transfer berjalan lancar.
          </p>
          <a
            href={FIREBASE_AUTH_SETTINGS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sky-700 hover:text-sky-800 font-bold underline"
          >
            <span>Tambahkan Domain Vercel di Firebase Console</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>
    );
  }

  const verifiedRevenue = computeVerifiedRevenue(reports);
  const pendingCount = reports.filter((r) => r.status === 'pending').length;
  const assignedReportCodes = new Set(
    reports.map((r) => (r.issuedCode || '').trim()).filter(Boolean)
  );
  const readyCodes = codes.filter(
    (c) =>
      c.status === 'unused' &&
      !c.dispatchedToWa &&
      !assignedReportCodes.has(c.code)
  );
  const archivedCodes = codes.filter(
    (c) =>
      c.status === 'used' ||
      Boolean(c.dispatchedToWa) ||
      assignedReportCodes.has(c.code)
  );
  const activeManualCode = readyCodes[0] ?? null;
  const visibleBatchCodes = lastBatchCodes.filter((c) =>
    readyCodes.some((rc) => rc.code === c)
  );
  const actionableReports = reports.filter(
    (r) =>
      r.status === 'pending' || (r.status === 'approved' && !r.waSentAtIso)
  );
  const completedReports = reports.filter(
    (r) =>
      r.status === 'redeemed' || (r.status === 'approved' && Boolean(r.waSentAtIso))
  );
  const displayedReports =
    reportTab === 'actionable' ? actionableReports : completedReports;
  const unusedCodeCount = readyCodes.length;
  const usedCodeCount = codes.filter((c) => c.status === 'used').length;

  return (
    <div className="space-y-6">
      {/* Activated User Accounts Menu */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Unlock className="w-4 h-4 sm:w-5 sm:h-5 text-rose-600 shrink-0" />
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Akun Pengguna Sudah Teraktivasi ({activatedUsers.length})
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Batalkan aktivasi akun bila ingin menguji ulang alur verifikasi dari awal.
          </p>
        </div>

        {revokeError && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-700">
            {revokeError}
          </div>
        )}
        {revokeNotice && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-700">
            {revokeNotice}
          </div>
        )}

        {activatedUsers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center text-xs text-slate-500">
            Belum ada akun pengguna yang teraktivasi permanen.
          </div>
        ) : (
          <div className="space-y-2.5">
            {activatedUsers.map((ent) => {
              const shortUid =
                ent.uid.length > 10 ? `${ent.uid.slice(0, 10)}...` : ent.uid;
              const isBusy = revokingUid === ent.uid;

              return (
                <div
                  key={ent.uid}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {ent.displayName || 'Pengguna SMILE'}
                      </span>
                      <span className="text-xs sm:text-sm text-slate-500 break-all">
                        ({ent.email || 'Tanpa email'})
                      </span>
                      {ent.redeemedCode && (
                        <span className="px-2.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 font-mono text-xs font-extrabold text-emerald-700">
                          {ent.redeemedCode}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 tabular-nums">
                      Diaktifkan: {formatActivatedAt(ent.unlockedAt || ent.updatedAt)} · UID:{' '}
                      {shortUid}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {confirmRevokeUid === ent.uid ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRevokeActivation(ent)}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold cursor-pointer"
                        >
                          <RotateCcw
                            className={`w-3.5 h-3.5 ${isBusy ? 'animate-spin' : ''}`}
                          />
                          <span>{isBusy ? 'Membatalkan...' : 'Ya, Batalkan'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmRevokeUid(null)}
                          className="px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                        >
                          Batal
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setRevokeError('');
                          setConfirmRevokeUid(ent.uid);
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs sm:text-sm font-bold cursor-pointer transition-colors disabled:opacity-60"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Batalkan Aktivasi</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Header Banner + KPI */}
      <section className="bg-white rounded-3xl border-2 border-amber-300 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Pusat Top-Up DANA QR, Kode Acak &amp; Laporan Admin
              </h2>
              <p className="text-xs font-semibold text-emerald-700">
                Terhubung ke Firebase sebagai Admin: {firebaseUser.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowVercelGuide((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                showVercelGuide || isVercelHost
                  ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{showVercelGuide ? 'Tutup Info Vercel' : 'Sinkronisasi Vercel'}</span>
            </button>
            <button
              type="button"
              disabled={fbCheck.checking}
              onClick={() => void handleRunFbCheck()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${fbCheck.checking ? 'animate-spin' : ''}`}
              />
              <span>Uji Koneksi Firebase</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutFirebase()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Google</span>
            </button>
          </div>
        </div>

        <div
          className={`rounded-2xl border px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${
            fbCheck.ok === false
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : fbCheck.ok === true
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          <span className="font-semibold">
            {fbCheck.message ||
              `Project Firebase: ${FIREBASE_PROJECT_ID} · DB: ${FIREBASE_DATABASE_ID}`}
          </span>
          <span className="font-mono text-[11px] opacity-80">
            Project: {FIREBASE_PROJECT_ID}
          </span>
        </div>

        {showVercelGuide && (
          <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200 p-4 space-y-2.5 text-xs text-slate-700">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-indigo-950">
                Checklist Sinkronisasi Vercel &amp; Firebase Admin
              </p>
              {currentHostname && (
                <button
                  type="button"
                  onClick={() => handleCopy(currentHostname)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-indigo-200 font-mono text-[11px] font-bold text-indigo-900 cursor-pointer hover:bg-indigo-100"
                >
                  <span>
                    {copiedCode === currentHostname
                      ? 'Hostname Disalin!'
                      : currentHostname}
                  </span>
                  <Copy className="w-3 h-3" />
                </button>
              )}
            </div>
            <ol className="list-decimal list-inside space-y-1 leading-relaxed">
              <li>
                Tambahkan domain Vercel Anda (mis.{' '}
                <span className="font-mono font-semibold">nama-proyek.vercel.app</span>) ke{' '}
                <a
                  href={FIREBASE_AUTH_SETTINGS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-sky-700 underline inline-flex items-center gap-1"
                >
                  <span>Firebase Console → Authentication → Authorized domains</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                .
              </li>
              <li>
                Di Vercel → Project Settings → Environment Variables, tambahkan{' '}
                <span className="font-mono font-bold">GEMINI_API_KEY</span> (untuk suara AI) dan opsional{' '}
                <span className="font-mono font-bold">MASTER_ADMIN_PASSCODE</span>.
              </li>
              <li>
                Database Firestore (<span className="font-mono font-semibold">{FIREBASE_DATABASE_ID}</span>) sudah tertanam otomatis sehingga laporan pembeli di Vercel langsung masuk ke panel Admin ini secara real-time.
              </li>
            </ol>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 tabular-nums">
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3.5">
            <p className="text-xs font-bold text-sky-800">Total Laporan Masuk</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {reports.length}{' '}
              <span className="text-xs font-bold text-amber-700">
                ({pendingCount} menunggu)
              </span>
            </p>
          </div>
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
            <p className="text-xs font-bold text-emerald-800">
              Total Top-Up Terverifikasi
            </p>
            <p className="text-xl font-extrabold text-emerald-700 mt-1">
              Rp {verifiedRevenue.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
            <p className="text-xs font-bold text-amber-800">Kode Belum Dipakai</p>
            <p className="text-2xl font-extrabold text-amber-900 mt-1">
              {unusedCodeCount}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
            <p className="text-xs font-bold text-slate-600">Kode Sudah Aktif</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {usedCodeCount}
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Setup: DANA QR Settings & Unlimited Random Code Generator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* DANA QR Settings */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-sky-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Upload Gambar QRIS / DANA Admin
            </h3>
          </div>

          <form onSubmit={(e) => void handleSaveConfig(e)} className="space-y-3.5">
            <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
              <div className="w-40 min-h-40 max-h-56 rounded-2xl border-2 border-sky-200 bg-white p-2 flex flex-col items-center justify-center shrink-0 overflow-hidden">
                {isSafeQrImageSrc(danaQrImageUrl) ? (
                  <img
                    src={danaQrImageUrl.trim()}
                    alt="Preview Gambar QRIS DANA"
                    referrerPolicy="no-referrer"
                    className="w-full max-h-52 object-contain"
                  />
                ) : (
                  <div className="text-center p-2 space-y-1.5">
                    <QrCode className="w-10 h-10 text-slate-300 mx-auto" />
                    <p className="text-[11px] font-semibold text-slate-400 leading-tight">
                      Belum ada gambar QRIS
                    </p>
                  </div>
                )}
              </div>

              <div className="flex-1 w-full space-y-2.5">
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Upload Gambar Utuh QRIS / DANA
                  </p>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Langsung unggah foto atau tangkapan layar poster QRIS DANA Anda (JPG, PNG, WEBP) tanpa perlu memasukkan teks atau link.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold cursor-pointer">
                      <ImagePlus className="w-4 h-4" />
                      <span>
                        {qrUploading
                          ? 'Memproses...'
                          : isSafeQrImageSrc(danaQrImageUrl)
                          ? 'Ganti Gambar QRIS'
                          : 'Pilih & Upload Gambar QRIS'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={qrUploading}
                        onChange={(e) => void handleQrImageFileChange(e)}
                        className="sr-only"
                      />
                    </label>

                    {isSafeQrImageSrc(danaQrImageUrl) && (
                      <button
                        type="button"
                        onClick={() => {
                          setDanaQrImageUrl('');
                          setQrUploadError('');
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  {qrUploadError && (
                    <p className="text-[11px] font-bold text-rose-600">{qrUploadError}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nama Akun DANA Penerima
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={danaAccountName}
                    onChange={(e) => setDanaAccountName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Nomor DANA / Merchant
                  </label>
                  <input
                    type="text"
                    maxLength={30}
                    value={danaNumber}
                    onChange={(e) => setDanaNumber(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Keterangan Nominal / Paket
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={packagePriceLabel}
                  onChange={(e) => setPackagePriceLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Nomor WhatsApp Master Admin (tujuan permintaan kode pembeli)
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={adminWhatsapp}
                  onChange={(e) => setAdminWhatsapp(e.target.value)}
                  placeholder="+6285117662883"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                />
              </div>
            </div>

            {configError && (
              <p className="text-xs font-bold text-rose-600">{configError}</p>
            )}
            {configNotice && (
              <p className="text-xs font-bold text-emerald-700">{configNotice}</p>
            )}

            <button
              type="submit"
              disabled={savingConfig || qrUploading}
              className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {savingConfig ? 'Menyimpan...' : 'Simpan Gambar QRIS & Pengaturan'}
            </button>
          </form>
        </section>

        {/* Unlimited Random Code Generator */}
        <section className="lg:col-span-6 bg-white rounded-3xl border border-amber-300 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-amber-700" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Generator Kode Acak Permanen (Tak Terbatas)
            </h3>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Setiap kode dibuat secara kriptografis (<span className="font-mono font-bold">SML-XXXX-XXXX-XXXX</span>) dengan lebih dari 1 kuadriliun kombinasi unik dan hanya bisa dipakai satu kali untuk membuka permanen.
          </p>

          <form onSubmit={(e) => void handleGenerateCodes(e)} className="space-y-3">
            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Jumlah Kode
                </label>
                <select
                  value={genCount}
                  onChange={(e) => setGenCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold bg-white"
                >
                  <option value={1}>1 Kode</option>
                  <option value={5}>5 Kode</option>
                  <option value={10}>10 Kode</option>
                  <option value={20}>20 Kode</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Nominal (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100000000}
                  value={genAmountRp}
                  onChange={(e) => setGenAmountRp(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Label / Pembeli
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={genLabel}
                  onChange={(e) => setGenLabel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={genBusy}
              className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-sm border-b-2 border-amber-500 flex items-center justify-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>
                {genBusy
                  ? 'Membuat Kode...'
                  : `Buat ${genCount} Kode Acak Permanen`}
              </span>
            </button>
          </form>

          {/* 1-Click Quick Manual Approval Box (Auto-Rotates Fresh Code & Prevents Repeats) */}
          <div className="rounded-2xl bg-gradient-to-br from-emerald-50 to-sky-50 border-2 border-emerald-300 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                Persetujuan Manual Cepat (1 Kode Baru Siap Kirim)
              </p>
              <span className="px-2 py-0.5 rounded-md bg-white border border-emerald-300 text-[10px] font-extrabold text-emerald-800">
                Anti-Duplikat Otomatis
              </span>
            </div>

            {activeManualCode ? (
              <div className="space-y-2.5">
                <div className="bg-white rounded-xl border border-emerald-200 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-slate-500">
                      Kode Baru Belum Pernah Dikirim / Dipakai
                    </p>
                    <p className="font-mono font-extrabold text-base sm:text-lg text-slate-900 tracking-wide">
                      {activeManualCode.code}
                    </p>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                    Stok Siap: {readyCodes.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    maxLength={80}
                    value={manualBuyerName}
                    onChange={(e) => setManualBuyerName(e.target.value)}
                    placeholder="Nama pembeli (opsional)"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-medium"
                  />
                  <input
                    type="text"
                    maxLength={25}
                    value={manualBuyerWa}
                    onChange={(e) => setManualBuyerWa(e.target.value)}
                    placeholder="No. WA pembeli (opsional, 08xxx)"
                    className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <button
                    type="button"
                    disabled={dispatchBusyCode === activeManualCode.code}
                    onClick={() =>
                      void handleDispatchCodeAndAutoRotate({
                        code: activeManualCode.code,
                        openWa: true,
                        readyPoolLength: readyCodes.length,
                      })
                    }
                    className="flex-1 py-2.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>
                      {dispatchBusyCode === activeManualCode.code
                        ? 'Menyiapkan Kode Baru...'
                        : 'Kirim ke WA & Munculkan Kode Baru'}
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={dispatchBusyCode === activeManualCode.code}
                    onClick={() =>
                      void handleDispatchCodeAndAutoRotate({
                        code: activeManualCode.code,
                        openWa: false,
                        readyPoolLength: readyCodes.length,
                      })
                    }
                    className="py-2.5 px-3.5 rounded-xl bg-white hover:bg-sky-50 border border-slate-300 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {copiedCode === activeManualCode.code
                        ? 'Disalin & Dipindah!'
                        : 'Salin & Tandai Terkirim'}
                    </span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Setelah diklik, kode di atas langsung dipindahkan ke riwayat terkirim agar tidak pernah terkirim dua kali, lalu kode baru muncul otomatis di sini.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-emerald-200 p-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-slate-600 font-medium">
                  Semua kode sebelumnya sudah dikirim/dipakai. Klik untuk menyiapkan 1 kode acak baru:
                </p>
                <button
                  type="button"
                  disabled={genBusy}
                  onClick={() => {
                    if (!firebaseUser || !isAdmin) return;
                    setGenBusy(true);
                    setActionError('');
                    void adminGenerateRandomCodes({
                      user: firebaseUser,
                      count: 1,
                      amountRp: Number(genAmountRp.replace(/\D/g, '')) || 30000,
                      batchLabel: genLabel || 'Akses Penuh SMILE',
                    })
                      .then((created) => setLastBatchCodes(created))
                      .catch((err) =>
                        setActionError(
                          err instanceof Error ? err.message : 'Gagal membuat kode baru.'
                        )
                      )
                      .finally(() => setGenBusy(false));
                  }}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Siapkan 1 Kode Baru
                </button>
              </div>
            )}
          </div>

          {visibleBatchCodes.length > 0 && (
            <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-3 space-y-1.5">
              <p className="text-xs font-extrabold text-emerald-800">
                Batch Kode Baru Belum Dikirim ({visibleBatchCodes.length}):
              </p>
              <div className="flex flex-wrap gap-1.5">
                {visibleBatchCodes.map((c) => (
                  <button
                    key={c}
                    type="button"
                    disabled={dispatchBusyCode === c}
                    onClick={() =>
                      void handleDispatchCodeAndAutoRotate({
                        code: c,
                        openWa: false,
                        readyPoolLength: readyCodes.length,
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-white border border-emerald-300 font-mono text-xs font-extrabold text-slate-900 inline-flex items-center gap-1 cursor-pointer hover:bg-emerald-100"
                    title="Klik untuk salin kode & pindahkan otomatis ke riwayat terkirim"
                  >
                    <span>{c}</span>
                    <Copy className="w-3 h-3 text-emerald-700" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Code Inventory Tabs: Kode Siap Kirim vs Sudah Dikirim / Terpakai */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setCodeTab('ready')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  codeTab === 'ready'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Kode Siap Kirim ({readyCodes.length})
              </button>
              <button
                type="button"
                onClick={() => setCodeTab('archived')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  codeTab === 'archived'
                    ? 'bg-slate-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sudah Dikirim / Terpakai ({archivedCodes.length})
              </button>
            </div>

            <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-2xl">
              {codeTab === 'ready' ? (
                readyCodes.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500 text-center">
                    Tidak ada kode tersisa. Kode yang sudah dikirim/dipakai otomatis pindah ke tab sebelah.
                  </p>
                ) : (
                  readyCodes.map((c) => (
                    <div
                      key={c.id}
                      className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs hover:bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="font-mono font-extrabold text-slate-900 truncate">
                          {c.code}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {c.batchLabel} · Rp {c.amountRp.toLocaleString('id-ID')}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={dispatchBusyCode === c.code}
                          onClick={() =>
                            void handleDispatchCodeAndAutoRotate({
                              code: c.code,
                              openWa: true,
                              readyPoolLength: readyCodes.length,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                          title="Kirim kode via WA & pindahkan otomatis ke Terkirim"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Kirim WA</span>
                        </button>
                        <button
                          type="button"
                          disabled={dispatchBusyCode === c.code}
                          onClick={() =>
                            void handleDispatchCodeAndAutoRotate({
                              code: c.code,
                              openWa: false,
                              readyPoolLength: readyCodes.length,
                            })
                          }
                          className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-sky-50 text-slate-700 cursor-pointer"
                          title="Salin kode & pindahkan otomatis ke Terkirim"
                        >
                          {copiedCode === c.code ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )
              ) : archivedCodes.length === 0 ? (
                <p className="p-4 text-xs text-slate-500 text-center">
                  Belum ada riwayat kode yang dikirim atau dipakai.
                </p>
              ) : (
                archivedCodes.map((c) => (
                  <div
                    key={c.id}
                    className="px-3.5 py-2 flex items-center justify-between gap-2 text-xs bg-slate-50/60"
                  >
                    <div className="min-w-0">
                      <p className="font-mono font-bold text-slate-600 truncate">
                        {maskUnlockCode(c.code, c.status === 'used')}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {c.status === 'used'
                          ? 'Kode sudah masuk & terpakai (disembunyikan) · Game aktif kembali'
                          : c.dispatchedNote || c.batchLabel}{' '}
                        · Rp {c.amountRp.toLocaleString('id-ID')}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold shrink-0 ${
                        c.status === 'used'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {c.status === 'used'
                        ? 'Kode Masuk · Game Aktif'
                        : 'Sudah Dikirim WA'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Real-Time Top-Up Reports Table */}
      <section className="bg-white rounded-3xl border border-sky-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">
              Laporan Masuk Top-Up &amp; Aktivasi Kode (Real-Time Firebase)
            </h3>
            <p className="text-xs text-slate-500">
              Setiap pengguna yang menekan &ldquo;Telah Melakukan Transfer&rdquo; tercatat otomatis di sini untuk langsung disetujui.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportReportsPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Laporan Top-Up (PDF)</span>
          </button>
        </div>

        {actionError && (
          <div className="px-6 py-3 bg-rose-50 border-b border-rose-200 text-xs font-bold text-rose-700">
            {actionError}
          </div>
        )}

        {pendingCount > 0 && (
          <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-amber-900">
            <span>
              Ada {pendingCount} laporan konfirmasi transfer menunggu persetujuan Anda. Cocokkan mutasi DANA (Rp 30.000 + 3 digit akhir nomor WA pengirim) &amp; Screenshot (SS) bukti TF di WhatsApp, lalu klik &ldquo;Setujui &amp; Kirim WA&rdquo;.
            </span>
          </div>
        )}

        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setReportTab('actionable')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              reportTab === 'actionable'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Perlu Diproses ({actionableReports.length})
          </button>
          <button
            type="button"
            onClick={() => setReportTab('completed')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
              reportTab === 'completed'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Sudah Dikirim &amp; Aktif ({completedReports.length})
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-600 border-b border-slate-200">
                <th className="py-3 px-4">Waktu</th>
                <th className="py-3 px-4">Pengirim / Akun Google</th>
                <th className="py-3 px-4">Murid</th>
                <th className="py-3 px-4">Nominal</th>
                <th className="py-3 px-4">Catatan</th>
                <th className="py-3 px-4">Status &amp; Kode</th>
                <th className="py-3 px-4">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs sm:text-sm tabular-nums">
              {displayedReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    {reportTab === 'actionable'
                      ? 'Tidak ada laporan top-up yang perlu diproses saat ini.'
                      : 'Belum ada riwayat laporan yang sudah dikirim atau aktif.'}
                  </td>
                </tr>
              ) : (
                displayedReports.map((rep) => {
                  const buyerWa = extractBuyerWhatsapp(rep.referenceNote);
                  const isRedeemed = rep.status === 'redeemed';
                  const isApprovedAndSent =
                    rep.status === 'approved' && Boolean(rep.waSentAtIso);
                  const isUnsentApproved =
                    rep.status === 'approved' && !rep.waSentAtIso;

                  return (
                    <tr
                      key={rep.id}
                      className={
                        rep.status === 'pending'
                          ? 'bg-amber-50/60 hover:bg-amber-50'
                          : isRedeemed
                          ? 'bg-emerald-50/35 hover:bg-emerald-50/60'
                          : 'hover:bg-slate-50/70'
                      }
                    >
                      <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap">
                        <p>{(rep.createdAtIso || '').slice(0, 16).replace('T', ' ')}</p>
                        <p className="font-mono text-[10px] text-slate-400">
                          ID: {rep.id}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900">{rep.senderName}</p>
                        <p className="text-[11px] text-slate-500">{rep.userEmail}</p>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-700">
                        {rep.studentNickname}
                      </td>
                      <td className="py-3 px-4 font-extrabold text-emerald-700 whitespace-nowrap">
                        Rp {rep.amountRp.toLocaleString('id-ID')}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-[200px]">
                        {rep.referenceNote || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="space-y-1">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                              isRedeemed
                                ? 'bg-emerald-100 text-emerald-800'
                                : isApprovedAndSent
                                ? 'bg-amber-100 text-amber-800'
                                : isUnsentApproved
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {isRedeemed
                              ? 'Kode Diterima · Game Aktif Kembali'
                              : isApprovedAndSent
                              ? 'Sudah Dikirim WA · Menunggu Aktivasi'
                              : isUnsentApproved
                              ? 'Kode Siap Dikirim (Belum Terkirim)'
                              : 'Menunggu Verifikasi'}
                          </span>

                          {isRedeemed && (
                            <p className="font-mono text-[11px] font-semibold text-emerald-800">
                              Kode sudah masuk &amp; terpakai ({maskUnlockCode(rep.issuedCode, true)})
                            </p>
                          )}

                          {isApprovedAndSent && rep.issuedCode && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-mono text-[11px] font-bold text-slate-600">
                                {maskUnlockCode(rep.issuedCode, false)} (Terkirim)
                              </span>
                              {buyerWa && (
                                <button
                                  type="button"
                                  onClick={() => void handleSendReportWaAndArchive(rep)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer"
                                  title="Kirim ulang pesan WA ke pembeli"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                  <span>Kirim Ulang WA</span>
                                </button>
                              )}
                            </div>
                          )}

                          {isUnsentApproved && rep.issuedCode && (
                            <div className="flex flex-wrap items-center gap-1">
                              <span className="font-mono text-xs font-extrabold text-slate-900">
                                {rep.issuedCode}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(rep.issuedCode)}
                                className="p-1 rounded bg-slate-100 hover:bg-sky-100 text-slate-700 cursor-pointer"
                                title="Salin kode yang belum terkirim"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                              {buyerWa ? (
                                <button
                                  type="button"
                                  onClick={() => void handleSendReportWaAndArchive(rep)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer"
                                  title="Kirim kode via WA pembeli & arsipkan"
                                >
                                  <MessageCircle className="w-3 h-3" />
                                  <span>Kirim WA Pembeli</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => void handleMarkReportManualSent(rep)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-800 text-white text-[10px] font-bold cursor-pointer"
                                  title="Tandai kode sudah dikirim manual"
                                >
                                  <span>Tandai Terkirim</span>
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {rep.status === 'pending' ? (
                          <div className="flex flex-wrap items-center gap-1.5">
                            {buyerWa ? (
                              <button
                                type="button"
                                disabled={approvingId === rep.id || deletingReportId === rep.id}
                                onClick={() => void handleApproveReport(rep, true)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>
                                  {approvingId === rep.id
                                    ? 'Memproses...'
                                    : 'Setujui & Kirim WA'}
                                </span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                disabled={approvingId === rep.id || deletingReportId === rep.id}
                                onClick={() => void handleApproveReport(rep, false)}
                                className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                {approvingId === rep.id
                                  ? 'Membuat Kode...'
                                  : 'Setujui & Beri Kode Acak'}
                              </button>
                            )}

                            {confirmDeleteId === rep.id ? (
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={deletingReportId === rep.id}
                                  onClick={() => void handleDeletePendingReport(rep.id)}
                                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                                >
                                  {deletingReportId === rep.id ? 'Menghapus...' : 'Ya, Hapus'}
                                </button>
                                <button
                                  type="button"
                                  disabled={deletingReportId === rep.id}
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(rep.id)}
                                className="p-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer"
                                title="Hapus laporan duplikat/batal"
                                aria-label="Hapus laporan"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ) : (
                          <span
                            className={`text-xs font-bold ${
                              isRedeemed ? 'text-emerald-700' : 'text-slate-400'
                            }`}
                          >
                            {isRedeemed
                              ? 'Game Aktif Tanpa Batas'
                              : isApprovedAndSent
                              ? 'Sudah Dikirim'
                              : 'Siap Kirim'}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
