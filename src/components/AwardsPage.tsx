import React, { useState } from 'react';
import { Award, Lock, CheckCircle2, ArrowLeft, Star, Coins } from 'lucide-react';
import { ISLANDS, TREASURE_CHEST_IMAGE } from '../data/curriculum';
import { StudentProfile } from '../types';
import {
  AWARD_DEFINITIONS,
  getIslandStars,
  getTotalStars,
  isIslandCompleted,
} from '../utils/storage';

interface AwardsPageProps {
  student: StudentProfile;
  onGoMap: () => void;
  onGoHome: () => void;
}

export const AwardsPage: React.FC<AwardsPageProps> = ({
  student,
  onGoMap,
  onGoHome,
}) => {
  const [chestErr, setChestErr] = useState(false);
  const totalStars = getTotalStars(student);
  const completedIslandsCount = ISLANDS.filter((i) =>
    isIslandCompleted(student, i.id)
  ).length;

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Koleksi Penghargaan {student.nickname}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Kumpulkan bintang, lencana pulau, dan buka Peti Harta Karun Utama!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onGoMap}
            className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer whitespace-nowrap"
          >
            Ke Peta Pulau
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-200 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Beranda</span>
          </button>
        </div>
      </div>

      {/* Summary & Treasure Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-sky-200 p-6 shadow-sm flex flex-col justify-between space-y-5">
          <div className="grid grid-cols-3 gap-4 tabular-nums">
            <div className="bg-amber-50 rounded-2xl border border-amber-200 p-4 text-center">
              <Coins className="w-6 h-6 text-amber-600 mx-auto mb-1" />
              <p className="text-2xl font-extrabold text-slate-900">
                {student.coins}
              </p>
              <p className="text-xs font-bold text-slate-600">Koin Emas</p>
            </div>
            <div className="bg-sky-50 rounded-2xl border border-sky-200 p-4 text-center">
              <Star className="w-6 h-6 text-amber-500 fill-amber-400 mx-auto mb-1" />
              <p className="text-2xl font-extrabold text-slate-900">
                {totalStars} / 75
              </p>
              <p className="text-xs font-bold text-slate-600">Bintang</p>
            </div>
            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 text-center">
              <Award className="w-6 h-6 text-emerald-600 mx-auto mb-1" />
              <p className="text-2xl font-extrabold text-slate-900">
                {student.unlockedAwards.length} / 7
              </p>
              <p className="text-xs font-bold text-slate-600">Lencana</p>
            </div>
          </div>

          {/* Visual Island Progress */}
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">
              Perkembangan Peta Petualangan ({completedIslandsCount}/5 Pulau Selesai)
            </h2>
            <div className="space-y-2.5">
              {ISLANDS.map((island) => {
                const stars = getIslandStars(student, island.id);
                const pct = Math.round((stars / 15) * 100);
                return (
                  <div key={island.id} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700 tabular-nums">
                      <span>{island.title}</span>
                      <span>{stars} / 15 Bintang</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: island.accentHex,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Treasure Chest Status */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-amber-300 p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-40 h-40 rounded-2xl overflow-hidden border-2 border-amber-300 bg-amber-50">
            {!chestErr ? (
              <img
                src={TREASURE_CHEST_IMAGE}
                alt="Peti Harta Karun Utama"
                referrerPolicy="no-referrer"
                onError={() => setChestErr(true)}
                className={`w-full h-full object-cover ${
                  student.treasureUnlocked ? '' : 'grayscale opacity-75'
                }`}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-5xl">
                🏆
              </div>
            )}
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900">
              {student.treasureUnlocked
                ? 'Harta Karun Pusaka Suku Pribumi Terbuka!'
                : 'Peti Harta Karun Utama'}
            </h2>
            <p className="text-sm text-slate-600">
              {student.treasureUnlocked
                ? 'Selamat! Kamu sudah menaklukkan seluruh 5 pulau petualangan!'
                : `Selesaikan ${5 - completedIslandsCount} pulau lagi untuk membuka peti emas dan berlian ini.`}
            </p>
          </div>
        </div>
      </section>

      {/* 7 Awards Grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-slate-900">
          Daftar Lencana &amp; Piala
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {AWARD_DEFINITIONS.map((award) => {
            const unlocked = student.unlockedAwards.includes(award.id);
            return (
              <div
                key={award.id}
                className={`rounded-2xl border p-5 flex items-start gap-4 transition-colors ${
                  unlocked
                    ? 'bg-white border-amber-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-85'
                }`}
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    unlocked ? 'bg-amber-100' : 'bg-slate-200'
                  }`}
                >
                  {unlocked ? (
                    <Award
                      className="w-8 h-8"
                      style={{ color: award.color }}
                      aria-hidden="true"
                    />
                  ) : (
                    <Lock className="w-7 h-7 text-slate-500" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-display font-bold text-base text-slate-900">
                      {award.title}
                    </h3>
                    {unlocked && (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 shrink-0"
                        aria-label="Sudah didapat"
                      />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {award.description}
                  </p>
                  <p className="text-xs font-bold text-sky-800 pt-1">
                    {unlocked ? 'Sudah Terbuka!' : `Cara: ${award.unlockHint}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
