import React, { useState } from 'react';
import {
  BookOpen,
  Calculator,
  CheckCircle2,
  GraduationCap,
  Lock,
  Play,
  Sparkles,
  Star,
  User,
  Users,
} from 'lucide-react';
import {
  getSdLevelQuestionCount,
  SD_LEVEL_META,
  SD_LEVEL_NUMBERS,
  SD_QUIZ_META,
} from '../data/sdCurriculumQuestions';
import {
  CharacterId,
  DifficultyLevel,
  GradeLevel,
  PlayerMode,
  StudentProfile,
} from '../types';
import { DIFFICULTY_META, getSdLevelProgress } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';

interface MuridPetualangPageProps {
  student: StudentProfile;
  isPermanentlyUnlocked: boolean;
  onStartGradeQuiz: (grade: GradeLevel, levelNumber: number) => void;
  onRequestUnlockLevel5: () => void;
  onSwitchPlayerMode: (mode: PlayerMode) => void;
  onSwitchDifficulty: (difficulty: DifficultyLevel) => void;
}

const GRADE_CARDS: {
  grade: GradeLevel;
  groupLabel: string;
  helper: CharacterId;
  image: string;
  topics: string;
  accentClass: string;
  badgeClass: string;
}[] = [
  {
    grade: 1,
    groupLabel: 'Kelas Rendah',
    helper: 'bimo',
    image: '/assets/aistudio/kelas_1_76ee832e.png',
    topics: 'Menambah & mengurang bilangan 1–20 dengan gambar, huruf vokal, menyusun kata pendek, warna & bentuk.',
    accentClass: 'border-amber-300 bg-gradient-to-br from-amber-50 to-white',
    badgeClass: 'bg-amber-400 text-slate-950',
  },
  {
    grade: 2,
    groupLabel: 'Kelas Rendah',
    helper: 'luna',
    image: '/assets/aistudio/kelas_2_66fc6c33.png',
    topics: 'Menambah & mengurang dua angka, nilai tempat puluhan-satuan, perkalian dasar awal, tanda baca & waktu.',
    accentClass: 'border-sky-300 bg-gradient-to-br from-sky-50 to-white',
    badgeClass: 'bg-sky-600 text-white',
  },
  {
    grade: 3,
    groupLabel: 'Kelas 3 SD',
    helper: 'sulo',
    image: '/assets/aistudio/kelas_3_f4212c1d.png',
    topics: 'Penjumlahan & pengurangan ratusan, perkalian-pembagian, pecahan sederhana, satuan panjang, sinonim-antonim & IPA.',
    accentClass: 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-white',
    badgeClass: 'bg-emerald-600 text-white',
  },
  {
    grade: 4,
    groupLabel: 'Kelas 4 SD',
    helper: 'bimo',
    image: '/assets/aistudio/kelas_4_2c77ff5a.png',
    topics: 'Keliling & luas persegi/persegi panjang, FPB & KPK, pecahan senilai, gaya & energi, serta gagasan pokok.',
    accentClass: 'border-indigo-300 bg-gradient-to-br from-indigo-50 to-white',
    badgeClass: 'bg-indigo-600 text-white',
  },
  {
    grade: 5,
    groupLabel: 'Kelas 5 SD',
    helper: 'luna',
    image: '/assets/aistudio/kelas_5_eb56e211.png',
    topics: 'Operasi pecahan, volume kubus & balok, kecepatan-jarak-waktu, skala peta, organ manusia, pantun & negara maritim.',
    accentClass: 'border-rose-300 bg-gradient-to-br from-rose-50 to-white',
    badgeClass: 'bg-rose-600 text-white',
  },
  {
    grade: 6,
    groupLabel: 'Kelas 6 SD',
    helper: 'kapten',
    image: '/assets/aistudio/kelas_6_7cfa0982.png',
    topics: 'Bilangan bulat negatif, keliling & luas lingkaran, mean data, volume tabung, diskon, listrik, tata surya & ASEAN.',
    accentClass: 'border-violet-300 bg-gradient-to-br from-violet-50 to-white',
    badgeClass: 'bg-violet-600 text-white',
  },
];

const DIFFICULTIES: DifficultyLevel[] = [
  'mudah',
  'sedang',
  'sulit',
  'lebih_sulit',
];

function getInitialGradeLevels(student: StudentProfile): Record<GradeLevel, number> {
  const result = {} as Record<GradeLevel, number>;
  ([1, 2, 3, 4, 5, 6] as GradeLevel[]).forEach((g) => {
    const nextUnfinished = SD_LEVEL_NUMBERS.find(
      (lvl) => !getSdLevelProgress(student, g, lvl)?.completed
    );
    result[g] = nextUnfinished || 1;
  });
  return result;
}

export const MuridPetualangPage: React.FC<MuridPetualangPageProps> = ({
  student,
  isPermanentlyUnlocked,
  onStartGradeQuiz,
  onRequestUnlockLevel5,
  onSwitchPlayerMode,
  onSwitchDifficulty,
}) => {
  const [selectedLevels, setSelectedLevels] = useState<Record<GradeLevel, number>>(() =>
    getInitialGradeLevels(student)
  );

  const handleSelectLevel = (grade: GradeLevel, levelNumber: number) => {
    setSelectedLevels((prev) => ({
      ...prev,
      [grade]: levelNumber,
    }));
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Hub Header */}
      <section className="bg-white rounded-3xl border border-sky-200 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <CharacterAvatar character="bimo" size="md" />
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-700">
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
                <span>Menu Game Pelajaran Sekolah Dasar</span>
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                Murid Petualang — Kuis SD Kelas 1 – 6
              </h1>
              <p className="text-sm text-slate-600">
                Level 1–4 bebas dimainkan gratis tanpa batas waktu.{' '}
                {!isPermanentlyUnlocked && (
                  <span className="font-bold text-amber-800">
                    Level 5 setiap kelas terkunci sampai aktivasi kode permanen.{' '}
                  </span>
                )}
                <strong>
                  {student.playerMode === 2
                    ? `${student.nickname} vs ${student.partnerNickname}`
                    : student.nickname}
                </strong>{' '}
                · Kelas Aktif: <strong>Kelas {student.grade} SD</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 p-1.5 bg-sky-50 rounded-2xl border border-sky-200">
            <button
              type="button"
              onClick={() => onSwitchPlayerMode(1)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                student.playerMode === 1
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-4 h-4" aria-hidden="true" />
              <span>1 Pemain</span>
            </button>
            <button
              type="button"
              onClick={() => onSwitchPlayerMode(2)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors whitespace-nowrap inline-flex items-center gap-1.5 ${
                student.playerMode === 2
                  ? 'bg-amber-400 text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" aria-hidden="true" />
              <span>2 Pemain (Duel)</span>
            </button>
          </div>
        </div>

        {/* Difficulty Selector Row */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
            <Calculator className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Kategori Tingkatan Soal:</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full sm:w-auto">
            {DIFFICULTIES.map((diffKey) => {
              const meta = DIFFICULTY_META[diffKey];
              const active = student.difficulty === diffKey;
              return (
                <button
                  key={diffKey}
                  type="button"
                  onClick={() => onSwitchDifficulty(diffKey)}
                  className={`px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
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
      </section>

      {/* 6 Grade Quiz Cards */}
      <section
        aria-label="Pilihan Kelas Murid Petualang"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {GRADE_CARDS.map((item) => {
          const meta = SD_QUIZ_META[item.grade];
          const isCurrent = student.grade === item.grade;
          const activeLevel = selectedLevels[item.grade] || 1;
          const activeQuestionCount = getSdLevelQuestionCount(activeLevel);
          const activeLevelMeta = SD_LEVEL_META[activeLevel];
          const completedLevelsCount = SD_LEVEL_NUMBERS.filter(
            (lvl) => getSdLevelProgress(student, item.grade, lvl)?.completed
          ).length;

          return (
            <div
              key={item.grade}
              className={`rounded-3xl border-2 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4 transition-transform hover:-translate-y-0.5 ${item.accentClass} ${
                isCurrent ? 'ring-2 ring-sky-500 ring-offset-2' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-3 py-1 rounded-xl font-display font-extrabold text-xs sm:text-sm ${item.badgeClass}`}
                  >
                    Kelas {item.grade} SD
                  </span>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 inline-flex items-center gap-1">
                    {isCurrent && (
                      <Sparkles className="w-3.5 h-3.5 text-sky-600" aria-hidden="true" />
                    )}
                    <span>
                      {completedLevelsCount > 0
                        ? `${completedLevelsCount}/5 Level`
                        : isCurrent
                        ? 'Kelas Dipilih'
                        : item.groupLabel}
                    </span>
                  </span>
                </div>

                <div className="aspect-[5/4] w-full rounded-2xl overflow-hidden border border-slate-200 bg-sky-100">
                  <img
                    src={item.image}
                    alt={`Murid Petualang Kelas ${item.grade} SD — ${meta.title}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="space-y-1">
                  <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900 leading-snug">
                    {meta.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.topics}
                  </p>
                </div>

                {/* 5-Level Selector Strip */}
                <div className="pt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-600">
                    <span>Pilih Level (5 Level):</span>
                    <span className="text-sky-700">
                      {activeLevelMeta?.title} · {activeQuestionCount} Soal
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {SD_LEVEL_NUMBERS.map((lvl) => {
                      const lvlCount = getSdLevelQuestionCount(lvl);
                      const prog = getSdLevelProgress(student, item.grade, lvl);
                      const isSel = activeLevel === lvl;
                      const isLevel5Locked = lvl === 5 && !isPermanentlyUnlocked;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleSelectLevel(item.grade, lvl)}
                          className={`relative py-1.5 px-1 rounded-xl border-2 text-center transition-colors cursor-pointer tabular-nums ${
                            isSel
                              ? isLevel5Locked
                                ? 'bg-amber-500 border-amber-600 text-slate-950 shadow-xs'
                                : 'bg-sky-600 border-sky-700 text-white shadow-xs'
                              : isLevel5Locked
                              ? 'bg-amber-50/70 border-amber-300 text-amber-900 hover:bg-amber-100'
                              : prog?.completed
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 hover:bg-emerald-100'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-amber-50'
                          }`}
                          title={
                            isLevel5Locked
                              ? `Level 5 (${lvlCount} Soal) — Terkunci (Butuh Kode Akses)`
                              : `Level ${lvl}: ${lvlCount} Soal`
                          }
                        >
                          <div className="font-display font-extrabold text-[11px] leading-tight flex items-center justify-center gap-0.5">
                            <span>Lv.{lvl}</span>
                            {isLevel5Locked ? (
                              <Lock
                                className={`w-3 h-3 shrink-0 ${
                                  isSel ? 'text-slate-950' : 'text-amber-700'
                                }`}
                                aria-hidden="true"
                              />
                            ) : prog?.completed ? (
                              <CheckCircle2
                                className={`w-3 h-3 shrink-0 ${
                                  isSel ? 'text-amber-300' : 'text-emerald-600'
                                }`}
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>
                          <div
                            className={`text-[10px] font-bold leading-tight ${
                              isSel
                                ? isLevel5Locked
                                  ? 'text-slate-900'
                                  : 'text-sky-100'
                                : 'text-slate-500'
                            }`}
                          >
                            {lvlCount} Soal
                          </div>
                          {prog?.completed && prog.stars > 0 && (
                            <div className="flex items-center justify-center gap-0.5 mt-0.5">
                              {[1, 2, 3].map((st) => (
                                <Star
                                  key={st}
                                  className={`w-2.5 h-2.5 ${
                                    st <= prog.stars
                                      ? 'text-amber-400 fill-amber-400'
                                      : isSel
                                      ? 'text-sky-400'
                                      : 'text-slate-300'
                                  }`}
                                  aria-hidden="true"
                                />
                              ))}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <CharacterAvatar character={item.helper} size="sm" />
                  <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1 truncate tabular-nums">
                    <BookOpen className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />
                    <span>
                      Lv.{activeLevel} · {activeQuestionCount} Soal
                    </span>
                  </span>
                </div>
                {activeLevel === 5 && !isPermanentlyUnlocked ? (
                  <button
                    type="button"
                    onClick={onRequestUnlockLevel5}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-amber-300 font-display font-extrabold text-xs sm:text-sm shadow-sm border-b-2 border-slate-950 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Lock className="w-4 h-4" aria-hidden="true" />
                    <span>Buka Lv.5 (Kode)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartGradeQuiz(item.grade, activeLevel)}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-xs sm:text-sm shadow-sm border-b-2 border-amber-500 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Play className="w-4 h-4 fill-slate-950" aria-hidden="true" />
                    <span>Mainkan Lv.{activeLevel}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
};
