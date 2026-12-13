import React, { useState } from 'react';
import {
  Anchor,
  Play,
  Trophy,
} from 'lucide-react';
import { DailyWinnerEntry, PlayerMode, StudentProfile } from '../types';
import { DIFFICULTY_META, getTodayDateKey } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { BalapKapalGame } from './games/BalapKapalGame';
import { JaringSamudraGame } from './games/JaringSamudraGame';
import { LombaPanjatGame } from './games/LombaPanjatGame';
import { MeriamAirGame } from './games/MeriamAirGame';
import { NavigasiKompasGame } from './games/NavigasiKompasGame';
import { PetiKodeGame } from './games/PetiKodeGame';

type SmileGameId = 'balap' | 'jaring' | 'peti' | 'kompas' | 'meriam' | 'panjat';

interface SmileGamesHubProps {
  student: StudentProfile;
  dailyWinners: DailyWinnerEntry[];
  onSwitchPlayerMode: (mode: PlayerMode) => void;
  onRewardCoins: (coins: number, correctDelta: number) => void;
  onRecordDailyWinner: (
    winnerName: string,
    runnerUpName: string,
    gameTitle: string,
    scoreLabel: string
  ) => void;
}

const GAME_CARDS: {
  id: SmileGameId;
  title: string;
  badge: string;
  description: string;
  helper: 'kapten' | 'angkatan_laut' | 'suku_pribumi' | 'luna' | 'bimo' | 'sulo';
  accentClass: string;
  coverImage: string;
}[] = [
  {
    id: 'balap',
    title: '1. Balap Kapal Layar',
    badge: '1P / 2P Layar Terbagi',
    description:
      'Adu cepat menjawab tantangan berhitung & pengetahuan agar kapal layar SMILE melaju paling depan menuju garis finis!',
    helper: 'bimo',
    accentClass: 'border-sky-300 bg-gradient-to-br from-sky-50 to-white',
    coverImage: '/assets/aistudio/balap_kapal_layar_2bfb32a8.jfif',
  },
  {
    id: 'jaring',
    title: '2. Jaring Bersih Samudra',
    badge: '1P / 2P Layar Terbagi',
    description:
      'Ketuk dan angkat sampah plastik, kaleng, serta jaring rusak dari lautan sambil melindungi penyu, ikan, dan terumbu karang!',
    helper: 'angkatan_laut',
    accentClass: 'border-cyan-300 bg-gradient-to-br from-cyan-50 to-white',
    coverImage: '/assets/aistudio/jaring_bersih_samudera_04f2b222.jfif',
  },
  {
    id: 'peti',
    title: '3. Buka Gembok Peti Kode',
    badge: '1P / 2P Layar Terbagi',
    description:
      'Susun kepingan huruf, pecahan, atau urutan angka secara tepat untuk membuka gembok emas pada peti pusaka Suku Pribumi!',
    helper: 'luna',
    accentClass: 'border-amber-300 bg-gradient-to-br from-amber-50 to-white',
    coverImage: '/assets/aistudio/buka_gembok_peti_2be8fdef.jfif',
  },
  {
    id: 'kompas',
    title: '4. Navigasi Kompas Kapten',
    badge: '1P / 2P Layar Terbagi',
    description:
      'Pandu Kapal SMILE mengikuti arah Utara, Timur, Selatan, dan Barat melewati batu karang serta pusaran air menuju pulau tujuan!',
    helper: 'kapten',
    accentClass: 'border-indigo-300 bg-gradient-to-br from-indigo-50 to-white',
    coverImage: '/assets/aistudio/navigasi_kompas_152cb1ad.jfif',
  },
  {
    id: 'meriam',
    title: '5. Meriam Air Pelindung Hutan',
    badge: '1P / 2P Layar Terbagi',
    description:
      'Tembak target bara api, asap kebakaran, dan hitungan tepat dengan semprotan meriam air untuk menyelamatkan hutan dan kapal!',
    helper: 'suku_pribumi',
    accentClass: 'border-emerald-300 bg-gradient-to-br from-emerald-50 to-white',
    coverImage: '/assets/aistudio/meriam_air_kebakaran_6e537c96.jfif',
  },
  {
    id: 'panjat',
    title: '6. Lomba Panjat Puncak',
    badge: '1P / 2P Layar Terbagi',
    description:
      'Jawab soal agar Pemanjat Pantai meniti pohon kelapa pantai, Kru Bajak Laut memanjat benteng menara, atau Penjelajah meniti akar pohon tertinggi sampai puncak!',
    helper: 'sulo',
    accentClass: 'border-lime-400 bg-gradient-to-br from-lime-50 to-white',
    coverImage: '/assets/aistudio/lomba_panjat_e5b9982d.jfif',
  },
];

export const SmileGamesHub: React.FC<SmileGamesHubProps> = ({
  student,
  dailyWinners,
  onSwitchPlayerMode,
  onRewardCoins,
  onRecordDailyWinner,
}) => {
  const [activeGame, setActiveGame] = useState<SmileGameId | null>(null);
  const todayKey = getTodayDateKey();
  const todaysWinners = dailyWinners.filter((w) => w.dateKey === todayKey);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {activeGame === 'balap' && (
        <BalapKapalGame
          grade={student.grade}
          playerMode={student.playerMode}
          player1Name={student.nickname}
          player2Name={student.partnerNickname}
          preferredHelper={student.preferredHelper}
          onRewardCoins={onRewardCoins}
          onRecordDailyWinner={onRecordDailyWinner}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'jaring' && (
        <JaringSamudraGame
          grade={student.grade}
          playerMode={student.playerMode}
          player1Name={student.nickname}
          player2Name={student.partnerNickname}
          preferredHelper={student.preferredHelper}
          onRewardCoins={onRewardCoins}
          onRecordDailyWinner={onRecordDailyWinner}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'peti' && (
        <PetiKodeGame
          grade={student.grade}
          playerMode={student.playerMode}
          player1Name={student.nickname}
          player2Name={student.partnerNickname}
          preferredHelper={student.preferredHelper}
          onRewardCoins={onRewardCoins}
          onRecordDailyWinner={onRecordDailyWinner}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'kompas' && (
        <NavigasiKompasGame
          playerMode={student.playerMode}
          player1Name={student.nickname}
          player2Name={student.partnerNickname}
          preferredHelper={student.preferredHelper}
          onRewardCoins={onRewardCoins}
          onRecordDailyWinner={onRecordDailyWinner}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'meriam' && (
        <MeriamAirGame
          grade={student.grade}
          playerMode={student.playerMode}
          player1Name={student.nickname}
          player2Name={student.partnerNickname}
          preferredHelper={student.preferredHelper}
          onRewardCoins={onRewardCoins}
          onRecordDailyWinner={onRecordDailyWinner}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === 'panjat' && (
        <LombaPanjatGame
          grade={student.grade}
          playerMode={student.playerMode}
          player1Name={student.nickname}
          player2Name={student.partnerNickname}
          preferredHelper={student.preferredHelper}
          onRewardCoins={onRewardCoins}
          onRecordDailyWinner={onRecordDailyWinner}
          onBack={() => setActiveGame(null)}
        />
      )}

      {activeGame === null && (
        <>
          {/* Hub Header */}
          <section className="bg-white rounded-3xl border border-sky-200 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <CharacterAvatar character="kapten" size="md" />
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-700">
                  <Anchor className="w-4 h-4" aria-hidden="true" />
                  <span>Arena Petualangan Interaktif</span>
                </div>
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900">
                  Game Smile — 6 Petualangan Bajak Laut
                </h1>
                <p className="text-sm text-slate-600">
                  Semua 6 game mendukung 1 Pemain maupun 2 Pemain Layar Terbagi!{' '}
                  <strong>Kelas {student.grade}</strong> · Tingkat{' '}
                  <strong>{DIFFICULTY_META[student.difficulty].label}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              <div className="flex items-center gap-1 p-1.5 bg-sky-50 rounded-2xl border border-sky-200">
                <button
                  type="button"
                  onClick={() => onSwitchPlayerMode(1)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors whitespace-nowrap ${
                    student.playerMode === 1
                      ? 'bg-sky-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  1 Pemain
                </button>
                <button
                  type="button"
                  onClick={() => onSwitchPlayerMode(2)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors whitespace-nowrap ${
                    student.playerMode === 2
                      ? 'bg-amber-400 text-slate-950 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  2 Pemain (Layar Terbagi)
                </button>
              </div>
              <p className="text-xs font-bold text-slate-600">
                {student.playerMode === 2
                  ? `Duel: ${student.nickname} (Kiri) vs ${student.partnerNickname} (Kanan)`
                  : `Kapten Aktif: ${student.nickname}`}
              </p>
            </div>
          </section>

          {/* 6 Game Cards Grid */}
          <section
            aria-label="Daftar 6 Game Smile"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {GAME_CARDS.map((card) => (
              <div
                key={card.id}
                className={`group rounded-3xl border-2 p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4 transition-transform hover:-translate-y-0.5 ${card.accentClass}`}
              >
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => setActiveGame(card.id)}
                    className="w-full aspect-video rounded-2xl overflow-hidden border border-slate-200 bg-sky-100 block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                    aria-label={`Buka game ${card.title}`}
                  >
                    <img
                      src={card.coverImage}
                      alt={card.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                  </button>

                  <div className="space-y-1.5">
                    <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      {card.badge}
                    </span>
                    <h2 className="font-display font-extrabold text-xl text-slate-900 leading-snug">
                      {card.title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CharacterAvatar character={card.helper} size="sm" />
                    <span className="text-xs font-bold text-slate-700">
                      {student.playerMode === 2 ? 'Mode Duel 2P' : 'Mode 1P'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveGame(card.id)}
                    className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-sm shadow-sm border-b-2 border-amber-500 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 fill-slate-950" aria-hidden="true" />
                    <span>Mainkan</span>
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Daily Classroom Leaderboard */}
          <section className="bg-white rounded-3xl border border-amber-300 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" aria-hidden="true" />
                <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
                  Papan Juara Harian Kelas ({todayKey})
                </h2>
              </div>
              <span className="text-xs font-bold text-amber-800 bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                Pemenang Duel 2 Pemain Hari Ini
              </span>
            </div>

            {todaysWinners.length === 0 ? (
              <p className="text-sm text-slate-600 bg-slate-50 rounded-2xl border border-slate-200 p-4 text-center">
                Belum ada duel 2 pemain hari ini. Aktifkan mode <strong>2 Pemain (Layar Terbagi)</strong> dan tantang teman sekelasmu!
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {todaysWinners.slice(0, 6).map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 flex items-center gap-3"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-sm flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-extrabold text-sm text-slate-900 truncate">
                        {entry.winnerName}
                      </p>
                      <p className="text-xs font-semibold text-slate-600 truncate">
                        {entry.gameTitle} · {entry.scoreLabel}
                      </p>
                      {entry.runnerUpName && (
                        <p className="text-[11px] text-slate-500 truncate">
                          Lawan: {entry.runnerUpName}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
};
