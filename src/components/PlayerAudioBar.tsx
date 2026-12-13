import React from 'react';
import {
  Volume2,
  VolumeX,
  Volume1,
  Music,
  Award,
  Coins,
  Star,
  Clock,
  Unlock,
} from 'lucide-react';
import { StudentProfile } from '../types';
import { formatRemainingDemoTime } from '../utils/accessControl';
import { DIFFICULTY_META, getTotalStars } from '../utils/storage';

interface PlayerAudioBarProps {
  student: StudentProfile;
  voiceEnabled: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  demoSecondsRemaining: number;
  isPermanentlyUnlocked: boolean;
  onToggleVoice: () => void;
  onToggleMusic: () => void;
  onChangeMusicVolume: (volume: number) => void;
  onOpenAwards: () => void;
  onOpenTopup: () => void;
}

export const PlayerAudioBar: React.FC<PlayerAudioBarProps> = ({
  student,
  voiceEnabled,
  musicEnabled,
  musicVolume,
  demoSecondsRemaining,
  isPermanentlyUnlocked,
  onToggleVoice,
  onToggleMusic,
  onChangeMusicVolume,
  onOpenAwards,
  onOpenTopup,
}) => {
  const totalStars = getTotalStars(student);
  const diffLabel = DIFFICULTY_META[student.difficulty]?.label || 'Mudah';
  const volumePercent = Math.round((musicEnabled ? musicVolume : 0) * 100);

  return (
    <div className="bg-sky-100/70 border-b border-sky-200/80">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2 xl:gap-4">
        {/* Active Student(s), Class, Difficulty & Counters */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 min-w-0">
          <div className="text-xs sm:text-sm font-bold text-slate-800 flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-sky-900 truncate max-w-[180px] sm:max-w-xs">
              {student.playerMode === 2
                ? `${student.nickname} & ${student.partnerNickname}`
                : student.nickname}
            </span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-slate-600 whitespace-nowrap">Kelas {student.grade}</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-slate-600 whitespace-nowrap">{diffLabel}</span>
            <span aria-hidden="true" className="text-slate-400">·</span>
            <span className="text-sky-800 whitespace-nowrap">
              {student.playerMode === 2 ? '2 Pemain' : '1 Pemain'}
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm font-bold tabular-nums shrink-0">
            <span className="inline-flex items-center gap-1.5 text-amber-800 whitespace-nowrap">
              <Coins className="w-4 h-4 text-amber-600 shrink-0" aria-hidden="true" />
              {student.coins} Koin
            </span>
            <span className="inline-flex items-center gap-1.5 text-sky-900 whitespace-nowrap">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0" aria-hidden="true" />
              {totalStars} / 75 Bintang
            </span>
          </div>
        </div>

        {/* Audio, Awards & Access Status Controls - Clean non-overlapping wrap */}
        <div className="flex flex-wrap items-center justify-start xl:justify-end gap-2">
          <button
            type="button"
            onClick={onToggleVoice}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              voiceEnabled
                ? 'bg-white text-sky-800 border-sky-300 hover:bg-sky-50'
                : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'
            }`}
            aria-pressed={voiceEnabled}
            aria-label={voiceEnabled ? 'Matikan Suara Karakter' : 'Nyalakan Suara Karakter'}
          >
            {voiceEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-sky-600 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            )}
            <span>{voiceEnabled ? 'Suara Aktif' : 'Suara Mati'}</span>
          </button>

          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border transition-colors shrink-0 whitespace-nowrap ${
              musicEnabled
                ? 'bg-amber-100 text-amber-900 border-amber-300'
                : 'bg-white text-slate-600 border-slate-300'
            }`}
          >
            <button
              type="button"
              onClick={onToggleMusic}
              className="inline-flex items-center gap-1 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
              aria-pressed={musicEnabled}
              aria-label={musicEnabled ? 'Matikan Lagu Bajak Laut' : 'Nyalakan Lagu Bajak Laut'}
            >
              <Music className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Musik</span>
            </button>

            <span aria-hidden="true" className="h-3.5 w-px bg-amber-300/80 shrink-0" />

            <div className="inline-flex items-center gap-1 shrink-0">
              {volumePercent === 0 ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
              ) : volumePercent < 50 ? (
                <Volume1 className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
              )}
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={volumePercent}
                onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
                aria-label="Atur Volume Lagu Bajak Laut"
                title={`Volume Lagu Bajak Laut: ${volumePercent}%`}
                className="w-12 sm:w-14 h-1.5 accent-amber-600 cursor-pointer shrink-0"
              />
              <span className="text-[11px] font-extrabold tabular-nums w-8 text-right shrink-0">
                {volumePercent}%
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAwards}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white text-amber-800 border border-amber-300 hover:bg-amber-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Award className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">Lencana ({student.unlockedAwards.length}/7)</span>
          </button>

          <button
            type="button"
            onClick={onOpenTopup}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
              isPermanentlyUnlocked
                ? 'bg-emerald-600 text-white border-emerald-700 hover:bg-emerald-700'
                : demoSecondsRemaining <= 0
                ? 'bg-rose-600 text-white border-rose-700 hover:bg-rose-700'
                : demoSecondsRemaining <= 120
                ? 'bg-amber-400 text-slate-950 border-amber-500 hover:bg-amber-300'
                : 'bg-sky-700 text-white border-sky-800 hover:bg-sky-800'
            }`}
            title={
              isPermanentlyUnlocked
                ? 'Akses Penuh Permanen Aktif'
                : 'Sisa waktu demo gabungan Peta Pulau & Game Smile — Klik untuk Top Up / Masukkan Kode'
            }
          >
            {isPermanentlyUnlocked ? (
              <>
                <Unlock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Akses Penuh</span>
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {demoSecondsRemaining <= 0
                    ? 'Demo Habis · Top Up'
                    : `Waktu Demo ${formatRemainingDemoTime(demoSecondsRemaining)}`}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
