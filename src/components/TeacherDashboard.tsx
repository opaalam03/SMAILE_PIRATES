import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Lock,
  ArrowLeft,
  RotateCcw,
  UserPlus,
  CheckCircle2,
  Star,
  Award,
  KeyRound,
  Download,
  Unlock,
  ShieldCheck,
  Eye,
  EyeOff,
  LogOut,
  Bell,
} from 'lucide-react';
import { ISLANDS } from '../data/curriculum';
import {
  IslandId,
  StudentProfile,
  TopupConfig,
  TopupReportRecord,
} from '../types';
import {
  ALL_LEVEL_NUMBERS,
  DIFFICULTY_META,
  getIslandStars,
  getTotalStars,
  isIslandCompleted,
} from '../utils/storage';
import { AdminTopupPanel } from './AdminTopupPanel';

const DOMAIN_LABELS: Record<IslandId, string> = {
  rimba: 'Pelestarian Alam & Sains',
  huruf: 'Literasi Membaca & Kosakata',
  angka: 'Numerasi & Berhitung',
  warna: 'Visual, Warna & Geometri',
  misteri: 'Logika & Pemecahan Masalah',
};

interface TeacherDashboardProps {
  students: StudentProfile[];
  activeStudentId: string;
  teacherPin: string;
  unlockAllLevels: boolean;
  firebaseUser: User | null;
  topupConfig: TopupConfig;
  adminReports?: TopupReportRecord[];
  adminPendingCount?: number;
  masterAdminToken: string | null;
  onChangeMasterAdminToken: (token: string | null) => void;
  onSelectStudent: (id: string) => void;
  onAddStudent: (nickname: string) => void;
  onResetStudent: (id: string) => void;
  onUpdatePin: (newPin: string) => void;
  onToggleUnlockAllLevels: () => void;
  onBackHome: () => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  students,
  activeStudentId,
  teacherPin,
  unlockAllLevels,
  firebaseUser,
  topupConfig,
  adminReports,
  adminPendingCount = 0,
  masterAdminToken,
  onChangeMasterAdminToken,
  onSelectStudent,
  onAddStudent,
  onResetStudent,
  onUpdatePin,
  onToggleUnlockAllLevels,
  onBackHome,
}) => {
  const [loginMode, setLoginMode] = useState<'teacher' | 'master_admin'>('teacher');
  const [teacherUnlocked, setTeacherUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [masterPassInput, setMasterPassInput] = useState('');
  const [showMasterPass, setShowMasterPass] = useState(false);
  const [masterPassError, setMasterPassError] = useState('');
  const [verifyingMaster, setVerifyingMaster] = useState(false);

  const [newStudentName, setNewStudentName] = useState('');
  const [newPinInput, setNewPinInput] = useState('');
  const [pinSavedNotice, setPinSavedNotice] = useState(false);
  const [confirmResetId, setConfirmResetId] = useState<string | null>(null);

  const isMasterAdmin = Boolean(masterAdminToken);
  const isUnlocked = isMasterAdmin || teacherUnlocked;

  // Verify existing in-memory Master Admin token against server session
  useEffect(() => {
    if (!masterAdminToken) return;
    fetch('/api/master-admin/session', {
      headers: { Authorization: `Bearer ${masterAdminToken}` },
    })
      .then((res) => {
        if (!res.ok) {
          onChangeMasterAdminToken(null);
        }
      })
      .catch(() => {
        onChangeMasterAdminToken(null);
      });
  }, [masterAdminToken, onChangeMasterAdminToken]);

  const selectedStudent =
    students.find((s) => s.id === activeStudentId) || students[0];

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === teacherPin) {
      setTeacherUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN Guru belum sesuai. Silakan coba lagi.');
    }
  };

  const handleMasterAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!masterPassInput.trim()) {
      setMasterPassError('Masukkan kata sandi Master Admin terlebih dahulu.');
      return;
    }
    setVerifyingMaster(true);
    setMasterPassError('');
    try {
      const res = await fetch('/api/master-admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: masterPassInput }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setMasterPassError(data.error || 'Kata sandi Master Admin salah.');
        return;
      }
      setMasterPassInput('');
      setTeacherUnlocked(false);
      onChangeMasterAdminToken(data.token);
    } catch {
      setMasterPassError('Gagal terhubung ke server verifikasi Master Admin.');
    } finally {
      setVerifyingMaster(false);
    }
  };

  const handleLockPortal = () => {
    if (masterAdminToken) {
      void fetch('/api/master-admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${masterAdminToken}` },
      }).catch(() => {});
      onChangeMasterAdminToken(null);
    }
    setTeacherUnlocked(false);
    setPinInput('');
    setMasterPassInput('');
    setPinError('');
    setMasterPassError('');
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;
    onAddStudent(newStudentName.trim());
    setNewStudentName('');
  };

  const handleSaveNewPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPinInput.trim().length >= 4) {
      onUpdatePin(newPinInput.trim());
      setNewPinInput('');
      setPinSavedNotice(true);
      window.setTimeout(() => setPinSavedNotice(false), 2500);
    }
  };

  const handleExportPdf = () => {
    const docPdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });
    const dateStamp = new Date().toISOString().slice(0, 10);

    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(15);
    docPdf.setTextColor(12, 74, 110);
    docPdf.text('Rekap Nilai & Capaian Belajar Siswa SMILE', 14, 16);

    docPdf.setFont('helvetica', 'normal');
    docPdf.setFontSize(9.5);
    docPdf.setTextColor(71, 85, 105);
    docPdf.text(
      `SMILE - Smart Media Interaktif Layar Edukasi | Tanggal Cetak: ${dateStamp} | Jumlah Siswa: ${students.length}`,
      14,
      23
    );

    autoTable(docPdf, {
      startY: 28,
      head: [
        [
          'Nama Siswa',
          'Kelas',
          'Tingkat',
          'Bintang',
          'Koin',
          'Benar',
          'Salah',
          'Akurasi',
          ...ISLANDS.map((isl) => isl.title),
        ],
      ],
      body: students.map((st) => {
        const totalAns = st.totalCorrect + st.totalWrong;
        const acc = totalAns > 0 ? Math.round((st.totalCorrect / totalAns) * 100) : 0;
        return [
          st.nickname,
          `Kelas ${st.grade}`,
          DIFFICULTY_META[st.difficulty]?.label || st.difficulty,
          `${getTotalStars(st)} / 75`,
          String(st.coins),
          String(st.totalCorrect),
          String(st.totalWrong),
          `${acc}%`,
          ...ISLANDS.map((isl) => `${getIslandStars(st, isl.id)} / 15`),
        ];
      }),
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

    const afterSummaryY =
      ((docPdf as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable
        ?.finalY ?? 85) + 10;

    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(12);
    docPdf.setTextColor(12, 74, 110);
    docPdf.text(
      `Rincian Skor per Pulau — ${selectedStudent.nickname} (Kelas ${selectedStudent.grade})`,
      14,
      afterSummaryY
    );

    autoTable(docPdf, {
      startY: afterSummaryY + 4,
      head: [
        [
          'Materi Pulau',
          'Bidang Kompetensi',
          'Status',
          'Level Selesai',
          'Benar',
          'Salah',
          'Bintang',
          'Perkembangan',
        ],
      ],
      body: ISLANDS.map((island) => {
        const levels = selectedStudent.islands[island.id];
        const doneLevels = ALL_LEVEL_NUMBERS.filter((l) => levels[l]?.completed).length;
        const islandCorrect = ALL_LEVEL_NUMBERS.reduce(
          (acc, l) => acc + (levels[l]?.correctCount || 0),
          0
        );
        const islandWrong = ALL_LEVEL_NUMBERS.reduce(
          (acc, l) => acc + (levels[l]?.wrongCount || 0),
          0
        );
        const stars = getIslandStars(selectedStudent, island.id);
        const pct = Math.round((doneLevels / 5) * 100);
        const fullDone = isIslandCompleted(selectedStudent, island.id);
        return [
          island.title,
          DOMAIN_LABELS[island.id],
          fullDone ? 'Selesai' : doneLevels > 0 ? 'Sedang Belajar' : 'Belum Mulai',
          `${doneLevels} / 5`,
          String(islandCorrect),
          String(islandWrong),
          `${stars} / 15`,
          `${pct}%`,
        ];
      }),
      styles: {
        fontSize: 8.5,
        cellPadding: 2.5,
      },
      headStyles: {
        fillColor: [217, 119, 6],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [255, 251, 235],
      },
    });

    docPdf.save(`rekap-nilai-smile-${dateStamp}.pdf`);
  };

  if (!isUnlocked) {
    return (
      <main className="max-w-md mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="bg-white rounded-3xl border border-sky-200 shadow-sm p-6 sm:p-8 space-y-6 text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${
              loginMode === 'master_admin'
                ? 'bg-amber-100 text-amber-700'
                : 'bg-sky-100 text-sky-700'
            }`}
          >
            {loginMode === 'master_admin' ? (
              <ShieldCheck className="w-7 h-7" />
            ) : (
              <Lock className="w-7 h-7" />
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {loginMode === 'master_admin'
                ? 'Portal Master Admin SMILE'
                : 'Portal Khusus Guru'}
            </h1>
            <p className="text-sm text-slate-600">
              {loginMode === 'master_admin'
                ? 'Masukkan kata sandi Master Admin untuk mengelola QR DANA, kode acak permanen, dan laporan top-up.'
                : 'Masukkan PIN Guru untuk memantau laporan belajar dan progres peserta didik.'}
            </p>
          </div>

          {adminPendingCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setLoginMode('master_admin');
                setPinError('');
              }}
              className="w-full text-left rounded-2xl bg-amber-50 border-2 border-amber-400 p-3 flex items-start gap-2.5 cursor-pointer hover:bg-amber-100/70 transition-colors"
            >
              <Bell className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 animate-bounce" />
              <div className="text-xs text-amber-950 space-y-0.5">
                <p className="font-extrabold">
                  {adminPendingCount} Laporan Top-Up Menunggu Persetujuan!
                </p>
                <p className="text-amber-800 font-medium">
                  Klik di sini lalu masuk ke <strong>Master Admin</strong> untuk melihat &amp; menyetujui laporan transaksi.
                </p>
              </div>
            </button>
          )}

          {/* Role Mode Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setLoginMode('teacher');
                setMasterPassError('');
              }}
              className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                loginMode === 'teacher'
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Masuk Guru
            </button>
            <button
              type="button"
              onClick={() => {
                setLoginMode('master_admin');
                setPinError('');
              }}
              className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                loginMode === 'master_admin'
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Master Admin
            </button>
          </div>

          {loginMode === 'teacher' ? (
            <form onSubmit={handlePinSubmit} className="space-y-4 text-left">
              <div>
                <label
                  htmlFor="teacher-pin-input"
                  className="block text-sm font-bold text-slate-700 mb-1.5"
                >
                  PIN Guru
                </label>
                <input
                  id="teacher-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError('');
                  }}
                  placeholder="Masukkan PIN Guru (Default: 1234)"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-center text-xl font-bold tracking-widest focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                />
                {pinError && (
                  <p className="text-xs font-bold text-rose-600 mt-1.5">
                    {pinError}
                  </p>
                )}
                <p className="text-xs text-slate-500 mt-1.5">
                  PIN standar Guru adalah <strong>1234</strong> (khusus layar pemantauan guru).
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-base cursor-pointer"
              >
                Masuk Dashboard Guru
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => void handleMasterAdminSubmit(e)}
              className="space-y-4 text-left"
            >
              <div>
                <label
                  htmlFor="master-admin-pass"
                  className="block text-sm font-bold text-slate-700 mb-1.5"
                >
                  Kata Sandi Master Admin
                </label>
                <div className="relative">
                  <input
                    id="master-admin-pass"
                    type={showMasterPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    maxLength={120}
                    value={masterPassInput}
                    onChange={(e) => {
                      setMasterPassInput(e.target.value);
                      setMasterPassError('');
                    }}
                    placeholder="Masukkan kata sandi Master Admin"
                    className="w-full pl-4 pr-11 py-3 rounded-xl border border-amber-300 text-sm sm:text-base font-bold focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowMasterPass((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800 cursor-pointer"
                    aria-label={showMasterPass ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  >
                    {showMasterPass ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {masterPassError && (
                  <p className="text-xs font-bold text-rose-600 mt-1.5">
                    {masterPassError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={verifyingMaster}
                className="w-full py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-display font-extrabold text-base border-b-2 border-amber-500 cursor-pointer"
              >
                {verifyingMaster ? 'Memverifikasi...' : 'Masuk Portal Master Admin'}
              </button>
            </form>
          )}

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>
      </main>
    );
  }

  const completedIslands = ISLANDS.filter((isl) =>
    isIslandCompleted(selectedStudent, isl.id)
  );
  const totalStars = getTotalStars(selectedStudent);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {isMasterAdmin
                ? 'Portal Master Admin & Guru SMILE'
                : 'Dashboard Guru SMILE'}
            </h1>
            <span
              className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                isMasterAdmin
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-sky-100 text-sky-800'
              }`}
            >
              {isMasterAdmin ? 'Master Admin' : 'Mode Guru'}
            </span>
          </div>
          <p className="text-sm text-slate-600">
            {isMasterAdmin
              ? 'Kelola QR DANA, buat kode acak permanen, pantau laporan top-up, dan monitor perkembangan siswa.'
              : 'Pantau perkembangan peserta didik, capaian per pulau, dan kelola progres pembelajaran kelas.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isMasterAdmin && (
            <button
              type="button"
              onClick={() => {
                setTeacherUnlocked(false);
                setLoginMode('master_admin');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs sm:text-sm border border-amber-300 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Masuk Master Admin</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLockPortal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs sm:text-sm border border-slate-200 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{isMasterAdmin ? 'Keluar Master Admin' : 'Kunci Portal'}</span>
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs sm:text-sm border border-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </button>
        </div>
      </div>

      {/* Master Admin Only: Firebase Top-Up DANA QR, Unlimited Random Code Generator & Real-Time Reports */}
      {isMasterAdmin && (
        <AdminTopupPanel
          firebaseUser={firebaseUser}
          topupConfig={topupConfig}
          sharedReports={adminReports}
        />
      )}

      {/* Student Selector + Add Student */}
      <section className="bg-white rounded-3xl border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 flex-1">
            <label className="block text-sm font-bold text-slate-800">
              Pilih Peserta Didik (Nama Panggilan / Kode)
            </label>
            <div className="flex flex-wrap gap-2">
              {students.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectStudent(st.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                    st.id === selectedStudent.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-sky-50'
                  }`}
                >
                  {st.nickname} (Kls {st.grade})
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleCreateStudent}
            className="flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              maxLength={24}
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="Tambah kode / nama siswa..."
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-sky-600"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah</span>
            </button>
          </form>
        </div>
      </section>

      {/* Selected Student Summary KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4 tabular-nums">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Peserta Didik</p>
          <p className="text-lg font-extrabold text-slate-900 truncate mt-1">
            {selectedStudent.nickname}
          </p>
          <p className="text-xs font-semibold text-sky-700 mt-0.5">
            Kelas {selectedStudent.grade} · {DIFFICULTY_META[selectedStudent.difficulty]?.label}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Pulau Selesai</p>
          <p className="text-2xl font-extrabold text-sky-700 mt-1">
            {completedIslands.length} / 5
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Benar / Salah</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            <span className="text-emerald-600">{selectedStudent.totalCorrect}</span>
            {' / '}
            <span className="text-amber-700">{selectedStudent.totalWrong}</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Bintang &amp; Koin</p>
          <p className="text-lg font-extrabold text-amber-700 mt-1 flex items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
              {totalStars}/75
            </span>
            <span>·</span>
            <span>{selectedStudent.coins} Koin</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
          <p className="text-xs font-semibold text-slate-500">Lencana</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 flex items-center gap-1.5">
            <Award className="w-5 h-5 text-amber-600" />
            {selectedStudent.unlockedAwards.length} / 7
          </p>
        </div>
      </section>

      {/* Per-Island Score Breakdown Table */}
      <section className="bg-white rounded-3xl border border-sky-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Rincian Skor Setiap Materi Pulau
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Data tersimpan otomatis di perangkat ini
            </span>
          </div>
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Rekap Nilai (PDF)</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-xs font-bold text-slate-600 border-b border-slate-200">
                <th className="py-3 px-6">Materi Pulau</th>
                <th className="py-3 px-4">Status Pulau</th>
                <th className="py-3 px-4">Level Selesai</th>
                <th className="py-3 px-4">Benar</th>
                <th className="py-3 px-4">Salah</th>
                <th className="py-3 px-4">Bintang</th>
                <th className="py-3 px-6">Perkembangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm tabular-nums">
              {ISLANDS.map((island) => {
                const levels = selectedStudent.islands[island.id];
                const doneLevels = ALL_LEVEL_NUMBERS.filter(
                  (l) => levels[l]?.completed
                ).length;
                const islandCorrect = ALL_LEVEL_NUMBERS.reduce(
                  (acc, l) => acc + (levels[l]?.correctCount || 0),
                  0
                );
                const islandWrong = ALL_LEVEL_NUMBERS.reduce(
                  (acc, l) => acc + (levels[l]?.wrongCount || 0),
                  0
                );
                const stars = getIslandStars(selectedStudent, island.id);
                const pct = Math.round((doneLevels / 5) * 100);
                const fullDone = isIslandCompleted(selectedStudent, island.id);

                return (
                  <tr key={island.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-bold text-slate-900">
                      {island.title}
                    </td>
                    <td className="py-4 px-4">
                      {fullDone ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                          <CheckCircle2 className="w-4 h-4" />
                          Selesai
                        </span>
                      ) : doneLevels > 0 ? (
                        <span className="text-sky-700 font-bold">Sedang Belajar</span>
                      ) : (
                        <span className="text-slate-400 font-semibold">Belum Mulai</span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-700">
                      {doneLevels} / 5
                    </td>
                    <td className="py-4 px-4 font-bold text-emerald-700">
                      {islandCorrect}
                    </td>
                    <td className="py-4 px-4 font-bold text-amber-700">
                      {islandWrong}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-800">
                      {stars} / 15 ★
                    </td>
                    <td className="py-4 px-6 min-w-[160px]">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: island.accentHex,
                            }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-600 w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Competency Domain Breakdown */}
      <section className="bg-white rounded-3xl border border-sky-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">
            Analisis Kompetensi per Bidang — {selectedStudent.nickname}
          </h2>
          <span className="text-xs font-semibold text-slate-500">
            Berdasarkan ketepatan menjawab soal (Benar vs Salah)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {ISLANDS.map((island) => {
            const levels = selectedStudent.islands[island.id];
            const c = ALL_LEVEL_NUMBERS.reduce((a, l) => a + (levels[l]?.correctCount || 0), 0);
            const w = ALL_LEVEL_NUMBERS.reduce((a, l) => a + (levels[l]?.wrongCount || 0), 0);
            const total = c + w;
            const acc = total > 0 ? Math.round((c / total) * 100) : 0;
            const statusText =
              total === 0
                ? 'Belum Diuji'
                : acc >= 80
                ? 'Mahir'
                : acc >= 55
                ? 'Berkembang'
                : 'Perlu Bimbingan';
            const badgeColor =
              total === 0
                ? 'bg-slate-100 text-slate-600'
                : acc >= 80
                ? 'bg-emerald-100 text-emerald-800'
                : acc >= 55
                ? 'bg-amber-100 text-amber-800'
                : 'bg-rose-100 text-rose-800';

            return (
              <div
                key={island.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-extrabold text-slate-900 leading-snug">
                    {DOMAIN_LABELS[island.id]}
                  </p>
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold shrink-0 ${badgeColor}`}>
                    {statusText}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${acc}%`,
                      backgroundColor: island.accentHex,
                    }}
                  />
                </div>
                <p className="text-xs font-bold text-slate-600 tabular-nums">
                  Akurasi: {total > 0 ? `${acc}% (${c}/${total})` : '—'}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Teacher Controls: Teaching Mode Override, Reset Progress & Update PIN */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-3xl border border-amber-300 p-6 space-y-4 shadow-xs">
          <div className="flex items-center gap-2 text-amber-800">
            <Unlock className="w-5 h-5" />
            <h3 className="text-lg font-extrabold text-slate-900">
              Mode Mengajar Kelas
            </h3>
          </div>
          <p className="text-sm text-slate-600">
            Aktifkan untuk membuka seluruh Level 1–5 di semua pulau secara langsung saat demonstrasi di depan kelas.
          </p>
          <button
            type="button"
            onClick={onToggleUnlockAllLevels}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-sm border cursor-pointer transition-colors ${
              unlockAllLevels
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700'
                : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border-amber-300'
            }`}
          >
            {unlockAllLevels
              ? 'Semua Level Terbuka (Aktif)'
              : 'Buka Semua Level (Mode Mengajar)'}
          </button>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="text-lg font-extrabold text-slate-900">
            Atur Ulang Progres Siswa
          </h3>
          <p className="text-sm text-slate-600">
            Mengulang progres akan menghapus koin, bintang, dan lencana milik{' '}
            <strong>{selectedStudent.nickname}</strong> sehingga dapat bermain kembali dari awal.
          </p>

          {confirmResetId === selectedStudent.id ? (
            <div className="flex flex-wrap items-center gap-3 bg-rose-50 border border-rose-200 rounded-2xl p-4">
              <span className="text-sm font-bold text-rose-900">
                Yakin ingin mengulang progres {selectedStudent.nickname}?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetStudent(selectedStudent.id);
                  setConfirmResetId(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold cursor-pointer"
              >
                Ya, Ulangi
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetId(null)}
                className="px-4 py-2 rounded-xl bg-white text-slate-700 text-sm font-bold border border-slate-300 cursor-pointer"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmResetId(selectedStudent.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-bold text-sm border border-rose-200 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Ulangi Progres {selectedStudent.nickname}</span>
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs">
          <h3 className="text-lg font-extrabold text-slate-900">
            Ubah PIN Dashboard Guru
          </h3>
          <form onSubmit={handleSaveNewPin} className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[180px]">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                inputMode="numeric"
                minLength={4}
                maxLength={8}
                value={newPinInput}
                onChange={(e) => setNewPinInput(e.target.value)}
                placeholder="PIN baru (min. 4 angka)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:border-sky-600"
              />
            </div>
            <button
              type="submit"
              disabled={newPinInput.trim().length < 4}
              className="px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm cursor-pointer"
            >
              Simpan PIN
            </button>
          </form>
          {pinSavedNotice && (
            <p className="text-xs font-bold text-emerald-700">
              PIN guru berhasil diperbarui!
            </p>
          )}
        </div>
      </section>
    </main>
  );
};
