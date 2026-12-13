import React, { useState } from 'react';
import {
  Star,
  Lock,
  CheckCircle2,
  Play,
  Volume2,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import {
  ISLANDS,
  OCEAN_MAP_IMAGE,
  TREASURE_CHEST_IMAGE,
} from '../data/curriculum';
import { CharacterId, IslandConfig, IslandId, PlayerMode, StudentProfile } from '../types';
import {
  DIFFICULTY_META,
  getIslandStars,
  getQuestionCountForSession,
  isIslandCompleted,
  isLevelUnlocked,
  LEVEL_STAGE_LABELS,
} from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { IslandIllustration } from './IslandIllustration';

interface WorldMapProps {
  student: StudentProfile;
  selectedIslandId: IslandId;
  unlockAllLevels: boolean;
  onSelectIsland: (id: IslandId) => void;
  onStartLevel: (islandId: IslandId, levelNumber: number) => void;
  onSwitchPlayerMode: (mode: PlayerMode) => void;
  onSpeakText: (text: string, character?: CharacterId) => void;
  onBackHome: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  student,
  selectedIslandId,
  unlockAllLevels,
  onSelectIsland,
  onStartLevel,
  onSwitchPlayerMode,
  onSpeakText,
  onBackHome,
}) => {
  const [mapImgError, setMapImgError] = useState(false);
  const [chestImgError, setChestImgError] = useState(false);
  const [showTreasureModal, setShowTreasureModal] = useState(false);
  const [isSailing, setIsSailing] = useState(false);

  const selectedIsland: IslandConfig =
    ISLANDS.find((i) => i.id === selectedIslandId) || ISLANDS[0];

  const completedIslandsCount = ISLANDS.filter((isl) =>
    isIslandCompleted(student, isl.id)
  ).length;

  const handleIslandClick = (island: IslandConfig) => {
    setIsSailing(true);
    onSelectIsland(island.id);
    onSpeakText(`${island.title}. ${island.guideLine}`, island.guideCharacter);
    window.setTimeout(() => setIsSailing(false), 650);
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Peta Dunia Bajak Laut
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Pilih pulau tujuanmu! Kelas {student.grade} · Tingkat {DIFFICULTY_META[student.difficulty].label}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-white rounded-xl border border-sky-200">
            <button
              type="button"
              onClick={() => onSwitchPlayerMode(1)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                student.playerMode === 1
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1 Pemain
            </button>
            <button
              type="button"
              onClick={() => onSwitchPlayerMode(2)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
                student.playerMode === 2
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              2 Pemain (Layar Terbagi)
            </button>
          </div>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Beranda</span>
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Pirate Map + Selected Island Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Interactive Treasure Map Canvas (3:2 matching uploaded treasure map artwork) */}
        <section
          aria-label="Peta Harta Karun Lima Pulau"
          className="lg:col-span-8 relative w-full aspect-[3/2] rounded-3xl overflow-hidden border-2 border-amber-400 shadow-sm bg-sky-200"
        >
          {!mapImgError && (
            <img
              src={OCEAN_MAP_IMAGE}
              alt="Peta harta karun SMILE dengan Pulau Gunung Api, Pulau Harta Karun, Pulau Air Terjun, Pulau Mercusuar, dan Pulau Rahasia"
              referrerPolicy="no-referrer"
              onError={() => setMapImgError(true)}
              className="absolute inset-0 w-full h-full object-fill select-none"
            />
          )}

          {/* Animated Sailing Pirate Ship sailing to selected island */}
          <div
            style={{
              left: `${selectedIsland.mapPosition.x}%`,
              top: `${Math.max(10, selectedIsland.mapPosition.y - 12)}%`,
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-30 pointer-events-none transition-all duration-700 ease-out"
            aria-hidden="true"
          >
            <div className={`animate-ship-bob ${isSailing ? 'scale-110' : 'scale-100'} transition-transform`}>
              <img
                src="/assets/ships/ship_01.png"
                alt="Kapal Bajak Laut SMILE"
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain drop-shadow-md"
                draggable={false}
              />
            </div>
          </div>

          {/* 5 Interactive Island Hotspots aligned to the 5 islands on the treasure map */}
          {ISLANDS.map((island) => {
            const isSelected = island.id === selectedIslandId;
            const completed = isIslandCompleted(student, island.id);
            const stars = getIslandStars(student, island.id);

            return (
              <button
                key={island.id}
                type="button"
                onClick={() => handleIslandClick(island)}
                style={{
                  left: `${island.mapPosition.x}%`,
                  top: `${island.mapPosition.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                aria-label={`${island.title} (${stars} dari 15 bintang)`}
                className={`absolute z-10 w-[23%] h-[23%] flex flex-col items-center justify-end pb-0.5 group cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded-2xl transition-all duration-200 ${
                  isSelected
                    ? 'scale-105 z-20 ring-2 ring-white/90 bg-white/10'
                    : 'hover:scale-105'
                }`}
              >
                <div
                  className={`px-2 py-1 rounded-xl border-2 shadow-md flex items-center gap-1.5 transition-colors ${
                    isSelected
                      ? 'bg-amber-300 border-white text-slate-950'
                      : island.isFavorite
                      ? 'bg-emerald-600 border-white text-white hover:bg-emerald-700'
                      : completed
                      ? 'bg-emerald-50 border-emerald-400 text-slate-900'
                      : 'bg-white/95 border-amber-300 text-slate-900 hover:bg-amber-50'
                  }`}
                >
                  {island.isFavorite && (
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-1 py-0.5 rounded bg-amber-300 text-slate-950 leading-none">
                      Utama
                    </span>
                  )}
                  <span className="hidden sm:inline text-[10px] font-extrabold leading-none whitespace-nowrap">
                    {island.shortTitle}
                  </span>
                  <span className="flex items-center gap-0.5 text-[10px] sm:text-xs font-extrabold tabular-nums leading-none whitespace-nowrap">
                    <Star
                      className={`w-3 h-3 ${
                        island.isFavorite && !isSelected
                          ? 'text-amber-300 fill-amber-300'
                          : 'text-amber-500 fill-amber-400'
                      }`}
                      aria-hidden="true"
                    />
                    {stars}/15
                    {completed && (
                      <CheckCircle2
                        className={`w-3 h-3 ml-0.5 ${
                          island.isFavorite && !isSelected ? 'text-white' : 'text-emerald-600'
                        }`}
                        aria-label="Selesai"
                      />
                    )}
                  </span>
                </div>
              </button>
            );
          })}

          {/* Red X Treasure Mark Hotspot (bottom right) */}
          <button
            type="button"
            onClick={() => setShowTreasureModal(true)}
            style={{
              left: '80.5%',
              top: '89%',
              transform: 'translate(-50%, -50%)',
            }}
            className="absolute z-10 cursor-pointer group focus-visible:outline-2 focus-visible:outline-white rounded-xl"
            aria-label="Peti Harta Karun Utama di Tanda X"
          >
            <div
              className={`px-2.5 py-1 rounded-xl border-2 shadow-md flex items-center gap-1 transition-transform group-hover:scale-105 ${
                student.treasureUnlocked
                  ? 'bg-amber-400 border-white text-slate-950 animate-float-slow'
                  : 'bg-slate-900/90 border-amber-300 text-white'
              }`}
            >
              <span className="text-xs" aria-hidden="true">
                {student.treasureUnlocked ? '🏆' : '❌'}
              </span>
              <span className="text-[10px] sm:text-[11px] font-extrabold whitespace-nowrap">
                {student.treasureUnlocked
                  ? 'Pusaka Terbuka!'
                  : `Pusaka (${completedIslandsCount}/5)`}
              </span>
            </div>
          </button>
        </section>

        {/* Selected Island Summary Card */}
        <section className="lg:col-span-4 bg-white rounded-3xl border border-sky-200 shadow-sm p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  {selectedIsland.isFavorite
                    ? 'Game Utama & Favorit'
                    : 'Pulau Tujuan Dipilih'}
                </p>
                <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
                  {selectedIsland.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSpeakText(
                    `${selectedIsland.title}. ${selectedIsland.guideLine}`,
                    selectedIsland.guideCharacter
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 text-xs font-bold border border-sky-200 cursor-pointer shrink-0"
              >
                <Volume2 className="w-4 h-4" aria-hidden="true" />
                <span>Dengar</span>
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden border border-sky-200 bg-sky-100">
              <IslandIllustration
                islandId={selectedIsland.id}
                selected
                completed={isIslandCompleted(student, selectedIsland.id)}
              />
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {selectedIsland.description}
            </p>

            {/* Guide Character Callout */}
            <div className="bg-sky-50 rounded-2xl border border-sky-100 p-3.5 flex items-center gap-3">
              <CharacterAvatar
                character={selectedIsland.guideCharacter}
                size="sm"
              />
              <p className="text-xs sm:text-sm text-slate-800 font-medium leading-snug">
                &ldquo;{selectedIsland.guideLine}&rdquo;
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-slate-600 gap-2">
            <span className="truncate">Hadiah Pulau: {selectedIsland.badgeTitle}</span>
            <span className="tabular-nums shrink-0">
              {isIslandCompleted(student, selectedIsland.id)
                ? 'Lencana Didapat'
                : `${getIslandStars(student, selectedIsland.id)}/15 ★`}
            </span>
          </div>
        </section>
      </div>

      {/* Quick Accessible Island Cards Strip directly above 5-Level Treasure Strip */}
      <section aria-label="Daftar Pulau Cepat" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              Pilih Pulau Petualangan (5 Pulau)
            </h2>
            <p className="text-xs text-slate-600">
              Pilih salah satu pulau di bawah ini untuk melihat 5 level harta karunnya.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {ISLANDS.map((island) => {
            const stars = getIslandStars(student, island.id);
            const done = isIslandCompleted(student, island.id);
            const active = island.id === selectedIslandId;
            return (
              <button
                key={island.id}
                type="button"
                onClick={() => handleIslandClick(island)}
                className={`text-left rounded-2xl border p-4 transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300/70 shadow-sm'
                    : island.isFavorite
                    ? 'bg-emerald-50/60 border-emerald-300 hover:border-emerald-500'
                    : 'bg-white border-slate-200 hover:border-sky-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm sm:text-base text-slate-900 leading-tight">
                    {island.title}
                  </span>
                  {done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <span className="text-xs font-bold text-sky-700 tabular-nums shrink-0">
                      {stars}/15 ★
                    </span>
                  )}
                </div>
                <div className="mt-2 rounded-xl overflow-hidden border border-sky-200 bg-sky-100">
                  <IslandIllustration
                    islandId={island.id}
                    selected={active}
                    completed={done}
                    compact
                  />
                </div>
                {island.isFavorite && (
                  <p className="text-[11px] font-extrabold text-emerald-700 mt-1.5">
                    Game Utama · Favorit
                  </p>
                )}
                <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                  {island.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Horizontal 5-Level Treasure Strip directly below the island choices */}
      <section
        aria-label="Level Harta Karun"
        className="bg-white rounded-3xl border border-amber-300 shadow-sm p-5 sm:p-6 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
              Level Harta Karun — {selectedIsland.title}
            </h3>
            <p className="text-xs text-slate-600">
              {unlockAllLevels
                ? 'Mode Mengajar Guru Aktif: Semua level terbuka untuk demonstrasi kelas. (Min. 60% = 2★ · 85% = 3★)'
                : 'Selesaikan setiap tahap secara berurutan untuk membuka tahap berikutnya! (Min. 60% = 2★ · 85% = 3★)'}
            </p>
          </div>
          <span className="text-xs font-bold text-amber-800">
            5 Level Berhadiah Emas &amp; Berlian Suku Asli
          </span>
        </div>

        <div className="flex flex-nowrap overflow-x-auto gap-3 pb-1 md:grid md:grid-cols-5 md:overflow-visible">
          {selectedIsland.levels.map((lvl) => {
            const prog = student.islands[selectedIsland.id]?.[lvl.levelNumber];
            const isDone = prog?.completed;
            const earnedStars = prog?.stars || 0;
            const unlocked = isLevelUnlocked(
              student,
              selectedIsland.id,
              lvl.levelNumber,
              unlockAllLevels
            );
            const stageLabel =
              LEVEL_STAGE_LABELS[lvl.levelNumber] || `Tahap ${lvl.levelNumber}`;
            const qCount = getQuestionCountForSession(
              student.grade,
              student.difficulty
            );

            return (
              <div
                key={lvl.levelNumber}
                className={`shrink-0 w-[210px] md:w-auto rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition-colors ${
                  isDone
                    ? 'bg-emerald-50/70 border-emerald-300'
                    : unlocked
                    ? 'bg-slate-50 border-slate-200 hover:border-sky-300'
                    : 'bg-slate-100/80 border-slate-200 opacity-85'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <span
                    className={`inline-block text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                      isDone
                        ? 'bg-emerald-100 text-emerald-800'
                        : unlocked
                        ? 'bg-sky-100 text-sky-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {stageLabel}
                  </span>

                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-extrabold text-sm sm:text-base text-slate-900 truncate">
                      {lvl.title}
                    </span>
                    {isDone ? (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 shrink-0"
                        aria-label="Selesai"
                      />
                    ) : !unlocked ? (
                      <Lock
                        className="w-4 h-4 text-slate-400 shrink-0"
                        aria-label="Terkunci"
                      />
                    ) : null}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-snug">
                    {unlocked
                      ? lvl.subtitle
                      : `Selesaikan Level ${lvl.levelNumber - 1} untuk membuka`}
                  </p>

                  {lvl.levelReward && (
                    <p className="text-[11px] font-bold text-amber-800 flex items-center gap-1 bg-amber-50 px-2 py-1 rounded-lg border border-amber-200">
                      <span aria-hidden="true">{lvl.levelReward.emoji}</span>
                      <span className="truncate">{lvl.levelReward.name}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div
                    className="flex items-center justify-between gap-1"
                    aria-label={`${earnedStars} dari 3 bintang`}
                  >
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= earnedStars
                              ? 'text-amber-500 fill-amber-400'
                              : 'text-slate-300'
                          }`}
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-slate-500 tabular-nums">
                      {qCount} Soal
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() =>
                      onStartLevel(selectedIsland.id, lvl.levelNumber)
                    }
                    className={`w-full py-2 px-3 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap ${
                      unlocked
                        ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-sm border-b-2 border-amber-500 cursor-pointer'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {unlocked ? (
                      <>
                        <Play className="w-3.5 h-3.5 fill-slate-950" aria-hidden="true" />
                        <span>{isDone ? 'Main Lagi' : 'Mulai'}</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Terkunci</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Main Treasure Chest Modal */}
      {showTreasureModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="treasure-modal-title"
        >
          <div className="bg-white rounded-3xl border-2 border-amber-300 max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-xl text-center">
            <div className="w-44 h-44 mx-auto rounded-2xl overflow-hidden border-2 border-amber-300 bg-amber-50">
              {!chestImgError ? (
                <img
                  src={TREASURE_CHEST_IMAGE}
                  alt="Peti Harta Karun Utama SMILE"
                  referrerPolicy="no-referrer"
                  onError={() => setChestImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-5xl">
                  🏆
                </div>
              )}
            </div>

            {student.treasureUnlocked ? (
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-amber-700 font-bold text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>Selamat, {student.nickname}!</span>
                </div>
                <h2
                  id="treasure-modal-title"
                  className="text-2xl font-extrabold text-slate-900"
                >
                  Peti Pusaka Suku Pribumi Terbuka!
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Luar biasa! Kamu telah menyelesaikan seluruh 5 level di kelima pulau dan mendapatkan Piala Pusaka Emas &amp; Berlian Suku Asli!
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-slate-600 font-bold text-sm">
                  <Lock className="w-4 h-4" />
                  <span>Terkunci ({completedIslandsCount} dari 5 Pulau Selesai)</span>
                </div>
                <h2
                  id="treasure-modal-title"
                  className="text-2xl font-extrabold text-slate-900"
                >
                  Peti Harta Karun Utama
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Selesaikan semua 5 level di Pulau Air Terjun, Pulau Mercusuar, Pulau Harta Karun, Pulau Gunung Api, dan Pulau Rahasia untuk membuka harta karun emas &amp; berlian ini!
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowTreasureModal(false)}
              className="w-full py-3 px-6 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-base cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </main>
  );
};
