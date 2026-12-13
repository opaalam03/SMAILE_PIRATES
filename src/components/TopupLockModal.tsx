import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import {
  formatFirebaseAuthError,
  isEmbeddedInAppBrowser,
  signInWithGooglePopup,
  signInWithGoogleRedirect,
  signOutFirebase,
} from '../firebase';
import {
  AccessLockReason,
  TopupConfig,
  TopupReportRecord,
} from '../types';
import {
  clearPendingTopupReportDraft,
  clearTopupRedirectDraft,
  DEFAULT_ADMIN_WHATSAPP,
  DEMO_LIMIT_SECONDS,
  flushPendingTopupReport,
  formatRemainingDemoTime,
  isSafeQrImageSrc,
  loadPendingTopupReportDraft,
  loadTopupRedirectDraft,
  maskUnlockCode,
  normalizeUnlockCode,
  redeemUnlockCodeTransaction,
  savePendingTopupReportDraft,
  saveTopupRedirectDraft,
  submitDanaTopupConfirmation,
} from '../utils/accessControl';
import { soundEngine } from '../utils/audio';

interface TopupLockModalProps {
  isOpen: boolean;
  reason: AccessLockReason;
  firebaseUser: User | null;
  studentNickname: string;
  demoSecondsUsed: number;
  isPermanentlyUnlocked: boolean;
  redeemedCode?: string;
  topupConfig: TopupConfig;
  userReports: TopupReportRecord[];
  onClose: () => void;
  onUnlockedSuccess: (code: string, unlockedUid: string) => void;
}

export const TopupLockModal: React.FC<TopupLockModalProps> = ({
  isOpen,
  reason,
  firebaseUser,
  studentNickname,
  demoSecondsUsed,
  isPermanentlyUnlocked,
  redeemedCode,
  topupConfig,
  userReports,
  onClose,
  onUnlockedSuccess,
}) => {
  const [imgQrFailed, setImgQrFailed] = useState(false);
  const [qrZoomed, setQrZoomed] = useState(false);

  const [codeInput, setCodeInput] = useState('');
  const [redeemBusy, setRedeemBusy] = useState(false);
  const [redeemError, setRedeemError] = useState('');
  const [redeemSuccess, setRedeemSuccess] = useState('');
  const [redeemNeedsMobileRedirect, setRedeemNeedsMobileRedirect] = useState(false);

  const [senderName, setSenderName] = useState('');
  const [amountRp, setAmountRp] = useState('30000');
  const [amountManuallyEdited, setAmountManuallyEdited] = useState(false);
  const [referenceNote, setReferenceNote] = useState('');
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState('');
  const [reportSuccess, setReportSuccess] = useState('');
  const [reportPendingAuthNotice, setReportPendingAuthNotice] = useState('');
  const [connectBusy, setConnectBusy] = useState(false);
  const [connectError, setConnectError] = useState('');
  const [connectNeedsMobileRedirect, setConnectNeedsMobileRedirect] = useState(false);
  const [redirectBusy, setRedirectBusy] = useState(false);
  const [submittedReportId, setSubmittedReportId] = useState('');
  const [submittedWaHref, setSubmittedWaHref] = useState('');

  const [copiedDana, setCopiedDana] = useState(false);

  const waDigitsOnly = referenceNote.replace(/\D/g, '');
  const last3WaDigits = waDigitsOnly.length >= 6 ? waDigitsOnly.slice(-3) : '';
  const suggestedUniqueAmount = last3WaDigits
    ? 30000 + Number(last3WaDigits)
    : null;

  useEffect(() => {
    setImgQrFailed(false);
    setQrZoomed(false);
  }, [topupConfig.danaQrImageUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const draft = loadTopupRedirectDraft();
    if (draft) {
      if (draft.senderName) setSenderName(draft.senderName);
      if (draft.referenceNote) setReferenceNote(draft.referenceNote);
      if (draft.amountRp) setAmountRp(draft.amountRp);
      if (draft.codeInput) setCodeInput(draft.codeInput);
      clearTopupRedirectDraft();
    }
  }, [isOpen]);

  useEffect(() => {
    if (firebaseUser?.displayName && !senderName) {
      setSenderName(firebaseUser.displayName);
    }
    if (firebaseUser) {
      setRedeemNeedsMobileRedirect(false);
      setConnectNeedsMobileRedirect(false);
      setConnectError('');
    }
  }, [firebaseUser, senderName]);

  const authUid = firebaseUser?.uid || '';
  useEffect(() => {
    setRedeemError('');
    setReportError('');
    setConnectError('');
    if (!authUid) {
      setRedeemSuccess('');
      setReportSuccess('');
      setSubmittedReportId('');
      setSubmittedWaHref('');
    } else {
      setReportPendingAuthNotice('');
    }
  }, [authUid]);

  // Flush any queued DANA report automatically once Google Auth is active or browser returns from WhatsApp
  useEffect(() => {
    if (!isOpen || !firebaseUser) return;

    const runFlush = () => {
      const pending = loadPendingTopupReportDraft();
      if (!pending) return;
      void flushPendingTopupReport(firebaseUser, userReports).then((res) => {
        if (res.status === 'submitted' && res.reportId) {
          soundEngine.playCorrect();
          setReportPendingAuthNotice('');
          setReportError('');
          setSubmittedReportId(res.reportId);
          setReportSuccess(
            `Laporan transfer BERHASIL dikirim & tercatat di panel Admin SMILE (ID: ${res.reportId}).`
          );
        } else if (res.status === 'already_saved' && res.reportId) {
          setReportPendingAuthNotice('');
          setReportError('');
          setSubmittedReportId(res.reportId);
        }
      });
    };

    runFlush();

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        runFlush();
      }
    };
    window.addEventListener('focus', runFlush);
    document.addEventListener('visibilitychange', handleResume);
    return () => {
      window.removeEventListener('focus', runFlush);
      document.removeEventListener('visibilitychange', handleResume);
    };
  }, [isOpen, firebaseUser, userReports]);

  if (!isOpen) return null;

  const remainingSeconds = Math.max(0, DEMO_LIMIT_SECONDS - demoSecondsUsed);
  const isDemoExhausted = remainingSeconds <= 0;

  const headline = isPermanentlyUnlocked
    ? 'Akses Permanen SMILE Sudah Aktif!'
    : reason === 'level5_locked'
    ? 'Level 5 Terkunci — Khusus Versi Penuh'
    : reason === 'demo_expired' || isDemoExhausted
    ? 'Waktu Demo 10 Menit Sudah Habis'
    : 'Buka Akses Permanen Game SMILE';

  const subtitle = isPermanentlyUnlocked
    ? 'Terima kasih telah mendukung pengembangan media belajar SMILE. Seluruh game dan Level 5 terbuka selamanya.'
    : reason === 'level5_locked'
    ? 'Murid Petualang Level 1–4 tetap bebas dimainkan gratis. Untuk membuka Level 5 (35 Soal) di semua kelas serta bermain Peta Pulau & Game Smile tanpa batas waktu, silakan lakukan top-up DANA dan masukkan kode akses.'
    : 'Waktu demo gabungan 10 menit untuk Peta Pulau & Game Smile telah berakhir (atau hampir habis). Game Murid Petualang Level 1–4 tetap gratis dimainkan, sedangkan Peta Pulau, Game Smile, dan semua Level 5 terkunci hingga kode sandi dimasukkan.';

  const handleCloseModal = () => {
    clearTopupRedirectDraft();
    setRedeemNeedsMobileRedirect(false);
    setConnectNeedsMobileRedirect(false);
    setRedeemError('');
    setRedeemSuccess('');
    setReportError('');
    setReportSuccess('');
    setReportPendingAuthNotice('');
    setConnectError('');
    setSubmittedReportId('');
    setSubmittedWaHref('');
    onClose();
  };

  const handleMobileRedirectAuth = async (autoSubmitReport = false) => {
    setReportError('');
    setRedeemError('');
    setConnectError('');
    saveTopupRedirectDraft({
      reason,
      senderName,
      amountRp,
      referenceNote,
      codeInput,
      autoSubmitReportAfterAuth: autoSubmitReport,
    });
    setRedirectBusy(true);
    try {
      await signInWithGoogleRedirect();
    } catch (err) {
      setRedirectBusy(false);
      const authMsg = formatFirebaseAuthError(err);
      const fallbackText =
        authMsg ||
        'Gagal mengalihkan ke halaman masuk Google. Jika dibuka di dalam aplikasi WhatsApp, silakan buka link SMILE di browser Chrome atau Safari.';
      setReportError(fallbackText);
      setRedeemError(fallbackText);
      setConnectError(fallbackText);
    }
  };

  const handleConnectGoogleForReport = async () => {
    setConnectError('');
    setReportError('');
    setConnectNeedsMobileRedirect(false);
    setConnectBusy(true);
    try {
      const signedUser = await signInWithGooglePopup();
      const pending = loadPendingTopupReportDraft();
      if (pending) {
        const res = await flushPendingTopupReport(signedUser, userReports);
        if ((res.status === 'submitted' || res.status === 'already_saved') && res.reportId) {
          soundEngine.playCorrect();
          setReportPendingAuthNotice('');
          setSubmittedReportId(res.reportId);
          setReportSuccess(
            `Akun Google terhubung (${signedUser.email}) & laporan transfer BERHASIL tercatat di sistem Admin SMILE (ID: ${res.reportId}).`
          );
        }
      }
    } catch (err) {
      const authMsg = formatFirebaseAuthError(err);
      setConnectNeedsMobileRedirect(true);
      setConnectError(
        authMsg ||
          (isEmbeddedInAppBrowser()
            ? 'Link dibuka dari browser dalam aplikasi (WA/IG). Buka link di Chrome/Safari atau tekan "Masuk Google (Mode HP)".'
            : 'Pop-up login Google diblokir/ditutup. Klik "Masuk Google (Mode HP)" di bawah.')
      );
    } finally {
      setConnectBusy(false);
    }
  };

  const handleRedeem = async (explicitCode?: string) => {
    const targetCode = normalizeUnlockCode(explicitCode ?? codeInput);
    setRedeemError('');
    setRedeemSuccess('');
    setRedeemNeedsMobileRedirect(false);

    setRedeemBusy(true);
    try {
      let activeUser = firebaseUser;
      if (!activeUser) {
        try {
          activeUser = await signInWithGooglePopup();
        } catch (authErr) {
          const authMsg = formatFirebaseAuthError(authErr);
          saveTopupRedirectDraft({
            reason,
            senderName,
            amountRp,
            referenceNote,
            codeInput: targetCode,
          });
          setRedeemNeedsMobileRedirect(true);
          setRedeemError(
            authMsg ||
              (isEmbeddedInAppBrowser()
                ? 'Link dibuka dari browser dalam aplikasi (WA/IG). Buka link di Chrome/Safari atau tekan tombol "Masuk Google (Mode HP)" di bawah.'
                : 'Pop-up masuk Google gagal/diblokir di HP. Tekan tombol "Masuk Google (Mode HP)" di bawah untuk melanjutkan aktivasi kode.')
          );
          return;
        }
      }

      const matchingApprovedReport = userReports.find(
        (rep) =>
          rep.paymentMethod === 'DANA_QR' &&
          rep.status === 'approved' &&
          normalizeUnlockCode(rep.issuedCode) === targetCode
      );

      const res = await redeemUnlockCodeTransaction({
        user: activeUser,
        rawCode: targetCode,
        studentNickname,
        localDemoSeconds: demoSecondsUsed,
        existingApprovedReportId: matchingApprovedReport?.id,
      });
      if (!res.ok) {
        setRedeemError(res.error);
        soundEngine.playEncourage();
        return;
      }
      clearTopupRedirectDraft();
      soundEngine.playVictory();
      setRedeemSuccess(
        'Kode terverifikasi! Seluruh fitur game (Peta Pulau, Game Smile, & Level 5) kini aktif kembali dan dapat dimainkan tanpa pembatasan.'
      );
      setCodeInput(res.code);
      onUnlockedSuccess(res.code, activeUser.uid);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.toLowerCase().includes('permission')) {
        setRedeemError(
          'Kode tidak valid atau sudah digunakan oleh akun lain.'
        );
      } else {
        setRedeemError('Gagal memverifikasi kode. Coba lagi sebentar.');
      }
    } finally {
      setRedeemBusy(false);
    }
  };

  const effectiveWa = (topupConfig.adminWhatsapp || DEFAULT_ADMIN_WHATSAPP).trim();
  const cleanWa = effectiveWa.replace(/\D/g, '');
  const formattedWa = cleanWa.startsWith('0')
    ? `62${cleanWa.slice(1)}`
    : cleanWa;
  const buildWaHref = (params: {
    email?: string | null;
    displayName?: string | null;
    reportId?: string;
    note?: string;
    amount?: number;
    fallbackMobileNote?: boolean;
  }) => {
    if (!formattedWa) return '';
    const finalAmount =
      params.amount ?? (Number(amountRp.replace(/\D/g, '')) || 0);
    const noteText = (params.note ?? referenceNote).trim();
    const msgLines = [
      '*KONFIRMASI TELAH TRANSFER TOP-UP SMILE*',
      params.reportId ? `ID Laporan SMILE: ${params.reportId}` : '',
      `Nama Pengirim DANA: ${senderName.trim() || params.displayName || studentNickname}`,
      `Email Akun Google: ${params.email || 'Belum terhubung di HP'}`,
      `Nama Murid: ${studentNickname}`,
      `Nomor WhatsApp Pengirim: ${noteText || '-'}`,
      `Nominal Transfer Unik: Rp ${finalAmount.toLocaleString('id-ID')}`,
      '',
      params.fallbackMobileNote
        ? 'Saya sudah transfer DANA (nominal Rp 30.000 + 3 angka terakhir nomor WA) melalui HP. Saya lampirkan Screenshot (SS) bukti transfer pada chat ini. Mohon verifikasi & kirimkan Kode Sandi Permanen SMILE lewat balasan WA ini. Terima kasih.'
        : 'Saya sudah transfer DANA (nominal Rp 30.000 + 3 angka terakhir nomor WA) dan laporan sudah tercatat di sistem SMILE. Saya lampirkan juga Screenshot (SS) bukti transfer pada chat ini. Mohon persetujuan & Kode Sandi Permanen SMILE. Terima kasih.',
    ].filter(Boolean);
    return `https://wa.me/${formattedWa}?text=${encodeURIComponent(msgLines.join('\n'))}`;
  };

  const triggerSyncWaLaunch = (href: string) => {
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

  const handleSubmitDanaReport = async (e: React.FormEvent) => {
    e.preventDefault();
    setReportError('');
    setReportSuccess('');
    setReportPendingAuthNotice('');
    setConnectError('');

    const cleanAmount = Number(amountRp.replace(/\D/g, '')) || 0;
    if (senderName.trim().length < 2) {
      setReportError('Masukkan nama pengirim / pemilik akun DANA minimal 2 huruf.');
      return;
    }
    if (cleanAmount <= 0) {
      setReportError('Masukkan nominal transfer DANA yang valid (mis. 30890).');
      return;
    }
    if (waDigitsOnly.length < 9) {
      setReportError(
        'Masukkan nomor WhatsApp Anda yang aktif (minimal 9 angka) agar 3 digit terakhir otomatis menjadi kode nominal transfer.'
      );
      return;
    }

    const activeUser = firebaseUser;
    const createdAtMs = Date.now();
    const preGeneratedId = activeUser
      ? `dana_${activeUser.uid.slice(0, 12)}_${createdAtMs}`
      : '';

    // Persist pending report BEFORE launching WhatsApp so mobile tab-switch never drops the Firestore write
    savePendingTopupReportDraft({
      reportId: preGeneratedId,
      senderName: senderName.trim(),
      studentNickname,
      amountRp: cleanAmount,
      referenceNote: referenceNote.trim(),
      createdAtMs,
    });

    const finalWaHref = buildWaHref({
      email: activeUser?.email || 'Belum dihubungkan saat kirim',
      displayName: activeUser?.displayName || senderName.trim(),
      reportId: preGeneratedId || undefined,
      note: referenceNote,
      amount: cleanAmount,
      fallbackMobileNote: !activeUser,
    });

    // Launch WhatsApp synchronously inside the exact click gesture so it completes in 1 click
    setSubmittedWaHref(finalWaHref);
    triggerSyncWaLaunch(finalWaHref);

    if (!activeUser) {
      clearTopupRedirectDraft();
      setSubmittedReportId('');
      setReportPendingAuthNotice(
        'WhatsApp Admin sudah dibuka, tetapi laporan BELUM masuk ke panel notifikasi Admin SMILE karena Anda belum menghubungkan Akun Google di perangkat ini. Klik tombol "Hubungkan Google & Kirim ke Sistem Admin" di bawah agar laporan langsung masuk ke panel Admin.'
      );
      return;
    }

    setReportBusy(true);
    try {
      const reportId = await submitDanaTopupConfirmation({
        user: activeUser,
        senderName,
        studentNickname,
        amountRp: cleanAmount,
        referenceNote,
        reportId: preGeneratedId,
      });

      clearPendingTopupReportDraft();
      clearTopupRedirectDraft();
      soundEngine.playCorrect();
      setSubmittedReportId(reportId);
      setReportSuccess(
        `Laporan transfer BERHASIL tercatat di sistem Admin SMILE (ID: ${reportId}) & WhatsApp Admin langsung dibuka. Jangan lupa lampirkan Screenshot (SS) bukti transfer DANA Anda!`
      );
      setReferenceNote('');
      setAmountManuallyEdited(false);
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.startsWith('{')) {
        setReportError(
          'WhatsApp sudah dibuka, namun pengiriman ke database Admin tertunda/gagal (sedang disimpan di antrean otomatis). Pastikan koneksi internet aktif dan email Google terverifikasi.'
        );
      } else {
        setReportError(
          raw ||
            'WhatsApp sudah dibuka, namun gagal mencatat ke database Admin. Data tersimpan di antrean untuk dikirim ulang otomatis.'
        );
      }
    } finally {
      setReportBusy(false);
    }
  };

  const handleCopyDanaNumber = () => {
    if (!topupConfig.danaNumber) return;
    void navigator.clipboard?.writeText(topupConfig.danaNumber);
    setCopiedDana(true);
    window.setTimeout(() => setCopiedDana(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="topup-lock-title"
    >
      <div className="bg-white rounded-3xl border-2 border-amber-300 shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="shrink-0 bg-gradient-to-r from-sky-900 via-sky-800 to-cyan-800 text-white px-5 sm:px-7 py-4 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shrink-0 mt-0.5">
              {isPermanentlyUnlocked ? (
                <Unlock className="w-6 h-6" />
              ) : (
                <Lock className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-amber-300 text-slate-950 text-[11px] font-extrabold uppercase tracking-wider leading-tight">
                  Akses Penuh SMILE · Web &amp; APK
                </span>
                {!isPermanentlyUnlocked && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-white text-slate-950 text-[11px] font-extrabold leading-tight tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    <span>Sisa Waktu Demo: {formatRemainingDemoTime(remainingSeconds)}</span>
                  </span>
                )}
              </div>
              <h2
                id="topup-lock-title"
                className="font-display font-extrabold text-lg sm:text-2xl text-white leading-snug"
              >
                {headline}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseModal}
            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 text-white cursor-pointer shrink-0"
            aria-label="Tutup jendela top-up"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-5">
          {/* Status Summary */}
          <div className="rounded-2xl bg-sky-50 border border-sky-200 p-4 space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed flex-1">
                {subtitle}
              </p>

              {firebaseUser && (
                <div className="shrink-0 flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl border border-emerald-300 max-w-full">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="text-left min-w-0">
                    <p className="text-xs font-extrabold text-slate-900 leading-tight break-words">
                      {firebaseUser.displayName || 'Akun Terhubung'}
                    </p>
                    <p className="text-[11px] text-slate-600 break-all">
                      {firebaseUser.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutFirebase()}
                    className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-rose-600 cursor-pointer shrink-0"
                    title="Keluar akun Google"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-sky-200/80 text-xs">
              <div className="bg-white rounded-xl border border-emerald-200 px-3 py-2 text-slate-800">
                <span className="font-extrabold text-emerald-700">Gratis Selamanya: </span>
                <span>Murid Petualang Level 1–4 semua kelas (1–6 SD).</span>
              </div>
              <div className="bg-white rounded-xl border border-amber-200 px-3 py-2 text-slate-800">
                <span className="font-extrabold text-amber-800">Akses Kode Permanen: </span>
                <span>Peta Pulau, Game Smile &amp; Level 5 semua kelas.</span>
              </div>
            </div>
          </div>

          {isPermanentlyUnlocked ? (
            <section className="rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-sky-50 border-2 border-emerald-400 p-5 sm:p-6 space-y-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 text-[11px] font-extrabold uppercase tracking-wider">
                    Laporan Verifikasi Pengguna · Aktif Permanen
                  </span>
                  <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                    Kode Anda Sudah Terverifikasi &amp; Game Bebas Dimainkan!
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    Selamat! Kode akses Anda telah diterima dan diverifikasi oleh sistem SMILE. Seluruh fitur game kini sudah dapat digunakan kembali tanpa adanya pembatasan waktu maupun level.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="bg-white rounded-2xl border border-emerald-200 p-3.5 space-y-1">
                  <p className="font-bold text-slate-500 uppercase text-[10px]">
                    Status Verifikasi
                  </p>
                  <p className="font-extrabold text-emerald-700">
                    Terverifikasi &amp; Aktif Selamanya
                  </p>
                  {(redeemedCode || codeInput) && (
                    <p className="font-mono text-[11px] text-slate-600">
                      Kode: {maskUnlockCode(redeemedCode || codeInput, true)}
                    </p>
                  )}
                </div>
                <div className="bg-white rounded-2xl border border-emerald-200 p-3.5 space-y-1">
                  <p className="font-bold text-slate-500 uppercase text-[10px]">
                    Fitur Game Terbuka
                  </p>
                  <p className="font-extrabold text-slate-900">
                    Peta Pulau, Game Smile &amp; Level 5
                  </p>
                  <p className="text-[11px] text-slate-600">
                    Semua kelas 1–6 SD &amp; mode 2 pemain aktif.
                  </p>
                </div>
                <div className="bg-white rounded-2xl border border-emerald-200 p-3.5 space-y-1">
                  <p className="font-bold text-slate-500 uppercase text-[10px]">
                    Batasan Bermain
                  </p>
                  <p className="font-extrabold text-emerald-700">
                    Tanpa Batas Waktu
                  </p>
                  <p className="text-[11px] text-slate-600">
                    {firebaseUser?.email || 'Tersimpan pada perangkat ini'}
                  </p>
                </div>
              </div>

              {redeemSuccess && (
                <div className="text-xs font-bold text-emerald-900 bg-emerald-100/80 border border-emerald-300 rounded-xl px-4 py-2.5 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>{redeemSuccess}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleCloseModal}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-extrabold text-sm sm:text-base shadow-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Unlock className="w-5 h-5 shrink-0" />
                <span>Lanjut Bermain Semua Fitur Sekarang</span>
              </button>
            </section>
          ) : (
            <>

          {/* Two Columns: DANA QR + Confirmation | Code Redemption */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Column 1: DANA QR & Payment Confirmation */}
            <section className="lg:col-span-7 bg-slate-50 rounded-2xl border border-slate-200 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <QrCode className="w-5 h-5 text-sky-700 shrink-0" />
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900 leading-snug">
                    1. Scan QR Code DANA untuk Top-Up
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 text-xs font-extrabold shrink-0">
                  DANA QR
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-white p-4 rounded-2xl border border-sky-200">
                <div className="w-full sm:w-52 min-h-44 max-h-72 rounded-2xl border-2 border-sky-300 bg-white p-2 flex flex-col items-center justify-center shrink-0 overflow-hidden">
                  {isSafeQrImageSrc(topupConfig.danaQrImageUrl) && !imgQrFailed ? (
                    <button
                      type="button"
                      onClick={() => setQrZoomed(true)}
                      className="w-full flex flex-col items-center gap-1.5 cursor-pointer group"
                      title="Klik untuk memperbesar gambar QRIS DANA"
                    >
                      <img
                        src={topupConfig.danaQrImageUrl.trim()}
                        alt="QRIS DANA Resmi Admin SMILE"
                        referrerPolicy="no-referrer"
                        onError={() => setImgQrFailed(true)}
                        className="w-full max-h-60 object-contain rounded-lg"
                      />
                      <span className="text-[11px] font-bold text-sky-700 group-hover:underline">
                        Ketuk gambar untuk perbesar
                      </span>
                    </button>
                  ) : (
                    <div className="text-center p-3 space-y-1.5">
                      <QrCode className="w-12 h-12 text-slate-300 mx-auto" />
                      <p className="text-[11px] font-semibold text-slate-500 leading-snug">
                        Gambar QRIS DANA belum diunggah Admin
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-xs sm:text-sm flex-1 w-full min-w-0">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-500">
                      Paket Aktivasi Permanen
                    </p>
                    <p className="font-extrabold text-emerald-700 leading-snug">
                      {topupConfig.packagePriceLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-500">
                      Penerima DANA
                    </p>
                    <p className="font-bold text-slate-900 leading-snug">
                      {topupConfig.danaAccountName}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
                    <span className="font-mono font-bold text-slate-800 break-all text-xs sm:text-sm">
                      {topupConfig.danaNumber}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyDanaNumber}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-[11px] font-bold text-slate-700 hover:bg-sky-50 cursor-pointer shrink-0"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedDana ? 'Disalin' : 'Salin'}</span>
                    </button>
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-[11px] text-amber-950 space-y-1 leading-snug">
                    <p className="font-extrabold text-amber-900">
                      Petunjuk Transfer &amp; Verifikasi Admin:
                    </p>
                    <p>
                      • Transfer sebesar <strong>Rp 30.000 + 3 angka terakhir nomor WA Anda</strong> (contoh: jika nomor WA <span className="font-mono font-bold">081234567890</span>, transfer <strong>Rp 30.890</strong>).
                    </p>
                    <p>
                      • Setelah transfer, isi form di bawah lalu <strong>wajib kirim Screenshot (SS) bukti transfer</strong> melalui tombol WhatsApp Admin di bawah.
                    </p>
                  </div>
                </div>
              </div>

              {/* DANA Confirmation Form -> saves directly to Firebase topupReports + WhatsApp request */}
              <form onSubmit={(e) => void handleSubmitDanaReport(e)} className="space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  2. Konfirmasi Telah Melakukan Transfer &amp; Lapor ke Admin
                </p>

                {firebaseUser ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span className="text-emerald-950 font-semibold truncate">
                        Terhubung: <strong>{firebaseUser.email}</strong> (Notifikasi otomatis masuk ke Admin SMILE)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signOutFirebase()}
                      className="px-2 py-1 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-bold hover:bg-emerald-100 cursor-pointer shrink-0"
                    >
                      Ganti Akun
                    </button>
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-300 p-3 space-y-2">
                    <div className="flex items-start gap-2 text-[11px] text-amber-950 leading-snug">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="font-extrabold text-amber-900">
                          Akun Google Belum Terhubung di Perangkat/Akun Ini
                        </p>
                        <p>
                          Hubungkan Akun Google terlebih dahulu agar laporan transaksi Anda <strong>otomatis masuk sebagai notifikasi ke panel Admin SMILE</strong> (bukan hanya ke WhatsApp).
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={connectBusy}
                        onClick={() => void handleConnectGoogleForReport()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer"
                      >
                        <LogIn className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {connectBusy ? 'Menghubungkan...' : 'Hubungkan Akun Google'}
                        </span>
                      </button>
                      {(connectNeedsMobileRedirect || isEmbeddedInAppBrowser()) && (
                        <button
                          type="button"
                          disabled={redirectBusy}
                          onClick={() => void handleMobileRedirectAuth(true)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-sky-50 border border-sky-300 text-sky-900 font-bold text-xs cursor-pointer"
                        >
                          <Smartphone className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {redirectBusy ? 'Mengalihkan...' : 'Masuk Google (Mode HP)'}
                          </span>
                        </button>
                      )}
                    </div>
                    {connectError && (
                      <p className="text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 leading-snug">
                        {connectError}
                      </p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <input
                    type="text"
                    maxLength={200}
                    value={referenceNote}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReferenceNote(val);
                      setReportError('');
                      if (!amountManuallyEdited) {
                        const digits = val.replace(/\D/g, '');
                        if (digits.length >= 6) {
                          setAmountRp(String(30000 + Number(digits.slice(-3))));
                        } else {
                          setAmountRp('30000');
                        }
                      }
                    }}
                    placeholder="Masukkan Nomor WhatsApp Anda"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold focus:outline-none focus:border-sky-600"
                  />
                  {suggestedUniqueAmount !== null && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-[11px] text-emerald-900">
                      <span>
                        Nominal Transfer Unik Anda:{' '}
                        <strong className="font-extrabold">
                          Rp {suggestedUniqueAmount.toLocaleString('id-ID')}
                        </strong>{' '}
                        <span className="text-emerald-700">
                          (30.000 + 3 digit akhir WA: {last3WaDigits})
                        </span>
                      </span>
                      {Number(amountRp.replace(/\D/g, '')) !== suggestedUniqueAmount && (
                        <button
                          type="button"
                          onClick={() => {
                            setAmountRp(String(suggestedUniqueAmount));
                            setAmountManuallyEdited(false);
                          }}
                          className="px-2 py-0.5 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
                        >
                          Pakai Rp {suggestedUniqueAmount.toLocaleString('id-ID')}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    maxLength={100}
                    value={senderName}
                    onChange={(e) => {
                      setSenderName(e.target.value);
                      setReportError('');
                    }}
                    placeholder="Nama pengirim di DANA (mis. Ibu Rina)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-medium focus:outline-none focus:border-sky-600"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100000000}
                    value={amountRp}
                    onChange={(e) => {
                      setAmountRp(e.target.value);
                      setAmountManuallyEdited(true);
                      setReportError('');
                    }}
                    placeholder="Nominal Rp (mis. 30890)"
                    className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold tabular-nums focus:outline-none focus:border-sky-600"
                  />
                </div>

                {reportError && (
                  <p className="text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-3">
                    {reportError}
                  </p>
                )}

                {reportPendingAuthNotice && (
                  <div className="text-xs font-bold text-amber-950 bg-amber-50 border-2 border-amber-400 rounded-xl p-3 space-y-2.5">
                    <p>{reportPendingAuthNotice}</p>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={connectBusy}
                        onClick={() => void handleConnectGoogleForReport()}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-xs cursor-pointer"
                      >
                        <LogIn className="w-4 h-4 shrink-0" />
                        <span>
                          {connectBusy
                            ? 'Menghubungkan & Mengirim...'
                            : 'Hubungkan Google & Kirim ke Sistem Admin Sekarang'}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={redirectBusy}
                        onClick={() => void handleMobileRedirectAuth(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-sky-50 border border-sky-300 text-sky-900 font-bold text-xs cursor-pointer"
                      >
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                        <span>Masuk Google (Mode HP)</span>
                      </button>
                      {submittedWaHref && (
                        <a
                          href={submittedWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Buka WhatsApp Admin</span>
                        </a>
                      )}
                    </div>
                  </div>
                )}

                {reportSuccess && (
                  <div className="text-xs font-bold text-emerald-900 bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-2">
                    <p>{reportSuccess}</p>
                    {submittedReportId && (
                      <p className="font-mono text-[11px] text-emerald-800">
                        ID Laporan Sistem: {submittedReportId}
                      </p>
                    )}
                    {submittedWaHref && (
                      <a
                        href={submittedWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Buka WhatsApp Admin</span>
                      </a>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={reportBusy}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-display font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {reportBusy
                      ? 'Mencatat ke Sistem Admin & Membuka WA...'
                      : firebaseUser
                      ? 'Telah Melakukan Transfer & Kirim ke Sistem Admin + WA'
                      : 'Telah Melakukan Transfer & Lapor WA Admin'}
                  </span>
                </button>

                <div className="rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-[11px] text-slate-700 leading-relaxed">
                  <span>
                    Jika ada kendala (sudah transfer, gagal login di HP, atau belum menerima kode), silakan hubungi Admin kembali melalui WhatsApp:{' '}
                  </span>
                  {formattedWa ? (
                    <a
                      href={`https://wa.me/${formattedWa}?text=${encodeURIComponent('Halo Admin SMILE, saya mengalami kendala dan butuh bantuan terkait top-up / kode akses.')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-extrabold text-emerald-700 hover:text-emerald-800 underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{effectiveWa}</span>
                    </a>
                  ) : (
                    <strong className="text-emerald-700">{effectiveWa}</strong>
                  )}
                </div>
              </form>
            </section>

            {/* Column 2: Password / Random Code Redemption + User Report Feed */}
            <section className="lg:col-span-5 flex flex-col gap-4">
              <div className="bg-amber-50 rounded-2xl border-2 border-amber-300 p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center gap-2">
                  <KeyRound className="w-5 h-5 text-amber-700" />
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                    2. Masukkan Kode Sandi Permanen
                  </h3>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Setelah transfer DANA diverifikasi Admin, masukkan kode sandi unik yang diberikan (contoh:{' '}
                  <span className="font-mono font-bold">SML-7K9P-M4XQ-2R8V</span>). Sekali aktif, terbuka selamanya di akun Anda.
                </p>

                <div className="space-y-2.5">
                  <input
                    type="text"
                    maxLength={32}
                    value={codeInput}
                    onChange={(e) => {
                      setCodeInput(normalizeUnlockCode(e.target.value));
                      setRedeemError('');
                    }}
                    placeholder="SML-XXXX-XXXX-XXXX"
                    className="w-full px-4 py-3 rounded-xl border-2 border-amber-300 bg-white text-center font-mono font-extrabold text-base tracking-wider uppercase text-slate-900 focus:outline-none focus:border-sky-600"
                  />

                  {redeemError && (
                    <div className="text-xs font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-xl p-2.5 space-y-2">
                      <p>{redeemError}</p>
                      {redeemNeedsMobileRedirect && !firebaseUser && (
                        <button
                          type="button"
                          disabled={redirectBusy}
                          onClick={() => void handleMobileRedirectAuth()}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-[11px] cursor-pointer"
                        >
                          <Smartphone className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            {redirectBusy
                              ? 'Mengalihkan ke Google...'
                              : 'Masuk Google (Mode HP)'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                  {redeemSuccess && (
                    <div className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-xl p-3 flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{redeemSuccess}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={redeemBusy || !codeInput.trim()}
                    onClick={() => void handleRedeem()}
                    className="w-full py-3 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-slate-200 disabled:text-slate-400 text-slate-950 font-display font-extrabold text-sm border-b-2 border-amber-500 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>
                      {redeemBusy
                        ? 'Memverifikasi Kode...'
                        : 'Aktifkan Kode & Buka Semua Game'}
                    </span>
                  </button>
                </div>
              </div>

              {/* User's own recent top-up confirmations & auto-received codes */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5 flex-1">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Riwayat Konfirmasi Top-Up Anda
                </h4>
                {!firebaseUser ? (
                  <p className="text-xs text-slate-500">
                    Riwayat konfirmasi transfer dan kode akses yang disetujui Admin otomatis tampil di sini setelah Anda mengirim laporan atau mengaktifkan kode.
                  </p>
                ) : userReports.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    Belum ada riwayat konfirmasi top-up di akun ini.
                  </p>
                ) : (
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {userReports.slice(0, 5).map((rep) => (
                      <div
                        key={rep.id}
                        className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-slate-800 truncate">
                            {rep.senderName} · Rp {rep.amountRp.toLocaleString('id-ID')}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                              rep.status === 'redeemed'
                                ? 'bg-emerald-100 text-emerald-800'
                                : rep.status === 'approved'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {rep.status === 'redeemed'
                              ? 'Terverifikasi · Game Aktif'
                              : rep.status === 'approved'
                              ? 'Kode Siap'
                              : 'Menunggu'}
                          </span>
                        </div>
                        {rep.status === 'approved' && rep.issuedCode && (
                          <div className="flex items-center justify-between gap-2 bg-white border border-sky-200 rounded-lg px-2.5 py-1.5">
                            <span className="font-mono font-extrabold text-sky-800">
                              {rep.issuedCode}
                            </span>
                            <button
                              type="button"
                              disabled={redeemBusy}
                              onClick={() => void handleRedeem(rep.issuedCode)}
                              className="px-2.5 py-1 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold text-[11px] cursor-pointer"
                            >
                              Pakai Kode
                            </button>
                          </div>
                        )}
                        {rep.adminNote && (
                          <p className="text-[11px] text-slate-500">{rep.adminNote}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </div>
          </>
          )}
        </div>
      </div>

      {qrZoomed && isSafeQrImageSrc(topupConfig.danaQrImageUrl) && !imgQrFailed && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setQrZoomed(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Perbesar Gambar QRIS DANA"
        >
          <div
            className="bg-white rounded-3xl p-4 sm:p-5 max-w-md w-full space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                Pindai QRIS DANA Resmi Admin SMILE
              </p>
              <button
                type="button"
                onClick={() => setQrZoomed(false)}
                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                aria-label="Tutup perbesar QR"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200 p-2 flex items-center justify-center">
              <img
                src={topupConfig.danaQrImageUrl.trim()}
                alt="QRIS DANA Resmi Admin SMILE Diperbesar"
                referrerPolicy="no-referrer"
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
