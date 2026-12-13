import React, { useState } from 'react';
import {
  BookOpen,
  Info,
  User,
  Users,
} from 'lucide-react';
import {
  CHARACTER_INFO,
} from '../data/curriculum';
import {
  CharacterId,
  DifficultyLevel,
  GradeLevel,
  IslandId,
  PageView,
  PlayerMode,
  StudentProfile,
} from '../types';
import { soundEngine } from '../utils/audio';
import { DIFFICULTY_META } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { IntroVideoPlayer } from './IntroVideoPlayer';
import { SmileGamesVideo } from './SmileGamesVideo';
import { StudentAdventureVideo } from './StudentAdventureVideo';

const CHARACTER_SHORT_GREETINGS: Record<CharacterId, string> = {
  kapten: 'Ahoy! Aku Kapten Daeng Opa siap membantumu!',
  angkatan_laut: 'Siap! Aku Komandan Samudra siap mengawalmu!',
  suku_pribumi: 'Salam lestari! Aku Tetua Rimba siap membimbingmu!',
  luna: 'Hai! Aku Luna, ayo belajar membaca bersama!',
  bimo: 'Halo! Aku Bimo, ayo pecahkan hitungannya!',
  sulo: 'Kuk! Aku Sulo, siap memberi petunjuk pintar!',
};

interface HomePageProps {
  student: StudentProfile;
  onStartAdventure: (overrideGrade?: GradeLevel) => void;
  onStartFavorite: () => void;
  onOpenMap: (islandId?: IslandId) => void;
  onNavigate: (view: PageView) => void;
  onSpeakGreeting: () => void;
  onUpdateLoginConfig: (config: {
    nickname: string;
    partnerNickname: string;
    grade: GradeLevel;
    difficulty: DifficultyLevel;
    playerMode: PlayerMode;
    preferredHelper: CharacterId;
  }) => void;
}

export const KAPTEN_WELCOME_TEXT =
  'Halo, anak-anak hebat! Aku Kapten Daeng Opa. Ayo ikut berpetualang! Kita akan menjelajahi pulau-pulau ajaib sambil belajar, menjaga hutan agar tidak terbakar, dan mengumpulkan harta karun emas serta berlian suku pribumi!';

const GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6];
const DIFFICULTIES: DifficultyLevel[] = [
  'mudah',
  'sedang',
  'sulit',
  'lebih_sulit',
];
const HELPERS: CharacterId[] = [
  'kapten',
  'angkatan_laut',
  'suku_pribumi',
  'luna',
  'bimo',
  'sulo',
];

export const HomePage: React.FC<HomePageProps> = ({
  student,
  onStartAdventure,
  onOpenMap,
  onNavigate,
  onUpdateLoginConfig,
}) => {
  const [nameInput, setNameInput] = useState(
    student.nickname === 'Murid 1' ? '' : student.nickname
  );
  const [partnerInput, setPartnerInput] = useState(
    student.partnerNickname === 'Murid 2' ? '' : student.partnerNickname
  );
  const [grade, setGrade] = useState<GradeLevel>(student.grade || 1);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(
    student.difficulty || 'mudah'
  );
  const [playerMode, setPlayerMode] = useState<PlayerMode>(
    student.playerMode || 1
  );
  const [preferredHelper, setPreferredHelper] = useState<CharacterId>(
    student.preferredHelper || 'kapten'
  );
  const [loginError, setLoginError] = useState('');

  const syncConfig = (
    nextGrade = grade,
    nextDiff = difficulty,
    nextMode = playerMode,
    nextHelper = preferredHelper,
    nextName = nameInput,
    nextPartner = partnerInput
  ) => {
    onUpdateLoginConfig({
      nickname: nextName.trim() || 'Murid 1',
      partnerNickname: nextPartner.trim() || 'Murid 2',
      grade: nextGrade,
      difficulty: nextDiff,
      playerMode: nextMode,
      preferredHelper: nextHelper,
    });
  };

  const validateAndSyncBeforePlay = (): boolean => {
    if (!nameInput.trim()) {
      setLoginError('Silakan masukkan Nama Murid terlebih dahulu.');
      return false;
    }
    if (playerMode === 2 && !partnerInput.trim()) {
      setLoginError('Silakan masukkan Nama Murid 2 untuk mode 2 Pemain.');
      return false;
    }
    setLoginError('');
    syncConfig(grade, difficulty, playerMode, preferredHelper, nameInput, partnerInput);
    return true;
  };

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateAndSyncBeforePlay()) return;
    onStartAdventure(grade);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Dedicated 3-Column Aligned Video Showcase Row */}
      <section aria-label="Galeri Video Petualangan SMILE" className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        <StudentAdventureVideo
          selectedGrade={grade}
          onSelectGrade={(g) => {
            setGrade(g);
            syncConfig(g, difficulty, playerMode, preferredHelper, nameInput, partnerInput);
          }}
          onOpenStudentAdventure={(g) => {
            setGrade(g);
            setLoginError('');
            syncConfig(g, difficulty, playerMode, preferredHelper, nameInput, partnerInput);
            onNavigate('student_adventure');
          }}
          onOpenGradeQuiz={(g) => {
            setGrade(g);
            setLoginError('');
            syncConfig(g, difficulty, playerMode, preferredHelper, nameInput, partnerInput);
            onStartAdventure(g);
          }}
        />
        <IntroVideoPlayer
          onOpenMap={(islandId) => {
            syncConfig();
            onOpenMap(islandId);
          }}
        />
        <SmileGamesVideo
          onOpenSmileGames={() => {
            syncConfig();
            onNavigate('games');
          }}
        />
      </section>

      {/* Hero Horizontal Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Full-Width Horizontal Card: Masuk Petualangan Murid Form */}
        <div className="lg:col-span-12 bg-white rounded-3xl border border-sky-200 shadow-sm p-5 sm:p-6 space-y-4">
          {/* Compact Horizontal Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
            <h1 className="font-display font-extrabold text-xl sm:text-2xl text-slate-900 leading-tight">
              Masuk Petualangan Murid (SD Kelas 1 – 6)
            </h1>
            <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
              Selamat Datang, Penjelajah Cilik · Belajar, Bermain, Raih Prestasi!
            </p>
          </div>

          {/* Horizontal Login Masuk Murid Form */}
          <form onSubmit={handleStart} className="space-y-4">
            {/* Row 1: Jumlah Pemain + Nama Murid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-4 space-y-1.5">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  1. Pilih Jumlah Pemain
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPlayerMode(1);
                      setLoginError('');
                      syncConfig(grade, difficulty, 1, preferredHelper);
                    }}
                    className={`h-11 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      playerMode === 1
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>1 Pemain</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayerMode(2);
                      setLoginError('');
                      syncConfig(grade, difficulty, 2, preferredHelper);
                    }}
                    className={`h-11 px-3 rounded-xl border-2 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      playerMode === 2
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50'
                    }`}
                  >
                    <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>2 Pemain</span>
                  </button>
                </div>
              </div>

              <div
                className={`md:col-span-8 grid gap-3 ${
                  playerMode === 2 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                <div>
                  <label
                    htmlFor="student-name"
                    className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
                  >
                    2. {playerMode === 2 ? 'Nama Murid 1 (Kiri)' : 'Nama Murid'}
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    maxLength={24}
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      setLoginError('');
                    }}
                    onBlur={() => syncConfig()}
                    placeholder="Masukkan Nama Murid"
                    className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm sm:text-base font-medium placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                  />
                </div>

                {playerMode === 2 && (
                  <div>
                    <label
                      htmlFor="partner-name"
                      className="block text-xs font-extrabold uppercase tracking-wider text-slate-600 mb-1.5"
                    >
                      Nama Murid 2 (Kanan)
                    </label>
                    <input
                      id="partner-name"
                      type="text"
                      maxLength={24}
                      value={partnerInput}
                      onChange={(e) => {
                        setPartnerInput(e.target.value);
                        setLoginError('');
                      }}
                      onBlur={() => syncConfig()}
                      placeholder="Masukkan Nama Murid 2"
                      className="w-full h-11 px-4 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm sm:text-base font-medium placeholder:text-slate-400 focus:outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Kelas 1 - 6 + Tingkatan Soal */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end">
              <div className="lg:col-span-6 space-y-1.5">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  3. Pilih Kelas (SD Kelas 1 – 6)
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {GRADES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        setGrade(g);
                        syncConfig(g, difficulty, playerMode, preferredHelper);
                      }}
                      className={`h-11 px-2 rounded-xl border-2 font-display font-bold text-xs sm:text-sm flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                        grade === g
                          ? 'bg-amber-400 border-amber-500 text-slate-950'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                      }`}
                    >
                      Kelas {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-6 space-y-1.5">
                <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-600">
                  4. Pilih Tingkatan Soal
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {DIFFICULTIES.map((diffKey) => {
                    const meta = DIFFICULTY_META[diffKey];
                    return (
                      <button
                        key={diffKey}
                        type="button"
                        onClick={() => {
                          setDifficulty(diffKey);
                          syncConfig(grade, diffKey, playerMode, preferredHelper);
                        }}
                        className={`h-11 px-2.5 rounded-xl border-2 font-bold text-xs sm:text-[13px] flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap ${
                          difficulty === diffKey
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50'
                        }`}
                      >
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {loginError && (
              <p className="text-sm font-bold text-rose-600 text-center" role="alert">
                {loginError}
              </p>
            )}

            {/* Row 3: Horizontal Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center pt-1">
              <button
                type="button"
                onClick={() => onNavigate('guide')}
                className="md:col-span-6 h-12 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 font-bold text-xs sm:text-sm border border-sky-200 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                <span>PANDUAN BERMAIN</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="md:col-span-6 h-12 px-4 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Info className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                <span>TENTANG APLIKASI</span>
              </button>
            </div>
          </form>
        </div>

        {/* Full-Width Single Horizontal Row: Choose Preferred Helper Card */}
        <div className="lg:col-span-12 bg-white rounded-3xl border border-sky-200 shadow-sm p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display font-extrabold text-lg text-slate-900">
              Pilih Teman Bantuan Favoritmu
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Bebas minta bantuan saat bermain kepada salah satu kru berikut:
            </p>
          </div>
          <div className="flex flex-nowrap overflow-x-auto gap-3 pb-1 md:grid md:grid-cols-6 md:overflow-visible">
            {HELPERS.map((helperId) => {
              const info = CHARACTER_INFO[helperId];
              const isActive = preferredHelper === helperId;
              return (
                <button
                  key={helperId}
                  type="button"
                  onClick={() => {
                    setPreferredHelper(helperId);
                    syncConfig(grade, difficulty, playerMode, helperId);
                    soundEngine.speak(
                      CHARACTER_SHORT_GREETINGS[helperId],
                      false,
                      helperId
                    );
                  }}
                  className={`shrink-0 w-[160px] md:w-auto p-3 rounded-2xl border-2 text-center flex flex-col items-center gap-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-sky-50 border-sky-600'
                      : 'bg-slate-50 border-slate-200 hover:bg-sky-50/60'
                  }`}
                >
                  <CharacterAvatar character={helperId} size="sm" />
                  <div className="min-w-0 w-full">
                    <p className="font-display font-bold text-xs sm:text-sm text-slate-900 truncate">
                      {info.name}
                    </p>
                    <p className="text-[11px] text-slate-600 line-clamp-2 leading-tight mt-0.5">
                      {info.role}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
};
