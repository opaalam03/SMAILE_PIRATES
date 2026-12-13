import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lightbulb, RotateCcw, Sparkles, Timer, Trophy } from 'lucide-react';
import { CHARACTER_INFO } from '../../data/curriculum';
import { getOceanBonusQuestion, OceanBonusQuestion } from '../../data/smileGamesData';
import { CharacterId, GradeLevel, PlayerMode } from '../../types';
import { soundEngine } from '../../utils/audio';
import { shuffle5Times } from '../../utils/questionUtils';
import { CharacterAvatar } from '../CharacterAvatar';

type SpeedTier = 'lambat' | 'sedang' | 'cepat';

interface OceanCatalogItem {
  id: string;
  label: string;
  image: string;
  isTrash: boolean;
  naturalFacing?: 'left' | 'neutral';
  preferredSpeed?: SpeedTier;
}

interface OceanItem {
  id: number;
  x: number;
  baseX: number;
  y: number;
  baseY: number;
  vx: number;
  fallVy: number;
  motionKind: 'swim' | 'fall';
  waveAmp: number;
  waveFreq: number;
  phaseOffset: number;
  driftVy: number;
  tickAge: number;
  speedTier: SpeedTier;
  tiltDeg: number;
  catalogId: string;
  label: string;
  image: string;
  isTrash: boolean;
  naturalFacing: 'left' | 'neutral';
  labelBadgeClass: string;
}

interface NetScoopEffect {
  id: number;
  x: number;
  y: number;
  isTrash: boolean;
  label: string;
}

const RACE_DURATION_SECONDS = 60;

const OCEAN_BACKGROUNDS = [
  {
    id: 'reef',
    title: 'Terumbu Karang Cerah',
    image: '/assets/ocean/bg_01.jpg',
  },
  {
    id: 'cave',
    title: 'Gua Karang Samudra',
    image: '/assets/ocean/bg_02.jpg',
  },
  {
    id: 'panorama',
    title: 'Taman Laut Tropis',
    image: '/assets/ocean/bg_03.jpg',
  },
];

const TRASH_CATALOG: OceanCatalogItem[] = [
  { id: 'trash_01', label: 'Kantong Plastik', image: '/assets/ocean/trash_01.png', isTrash: true },
  { id: 'trash_02', label: 'Kain Bekas', image: '/assets/ocean/trash_02.png', isTrash: true },
  { id: 'trash_03', label: 'Sisa Makanan', image: '/assets/ocean/trash_03.png', isTrash: true },
  { id: 'trash_04', label: 'Kaleng Bekas', image: '/assets/ocean/trash_04.png', isTrash: true },
  { id: 'trash_05', label: 'Botol Plastik', image: '/assets/ocean/trash_05.png', isTrash: true },
  { id: 'trash_06', label: 'Botol Kaca', image: '/assets/ocean/trash_06.png', isTrash: true },
  { id: 'trash_07', label: 'Botol Hijau', image: '/assets/ocean/trash_07.png', isTrash: true },
  { id: 'trash_08', label: 'Botol Detergen', image: '/assets/ocean/trash_08.png', isTrash: true },
  { id: 'trash_09', label: 'Jeriken Kuning', image: '/assets/ocean/trash_09.png', isTrash: true },
  { id: 'trash_10', label: 'Jeriken Oli', image: '/assets/ocean/trash_10.png', isTrash: true },
];

const WILDLIFE_CATALOG: OceanCatalogItem[] = [
  { id: 'creature_01', label: 'Ikan Dori', image: '/assets/ocean/creature_01.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_02', label: 'Ikan Tang Kuning', image: '/assets/ocean/creature_02.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_03', label: 'Ikan Layaran', image: '/assets/ocean/creature_03.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_04', label: 'Ikan Bidadari', image: '/assets/ocean/creature_04.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_05', label: 'Belut Laut', image: '/assets/ocean/creature_05.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'lambat' },
  { id: 'creature_06', label: 'Ikan Trigger', image: '/assets/ocean/creature_06.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_07', label: 'Ikan Api', image: '/assets/ocean/creature_07.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_08', label: 'Ikan Mandarin', image: '/assets/ocean/creature_08.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'lambat' },
  { id: 'creature_09', label: 'Ikan Lepu', image: '/assets/ocean/creature_09.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'lambat' },
  { id: 'creature_10', label: 'Kuda Laut', image: '/assets/ocean/creature_10.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'lambat' },
  { id: 'creature_11', label: 'Penyu Hijau', image: '/assets/ocean/creature_11.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_12', label: 'Ikan Pari', image: '/assets/ocean/creature_12.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_13', label: 'Hiu Martil', image: '/assets/ocean/creature_13.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_14', label: 'Lumba-lumba', image: '/assets/ocean/creature_14.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_15', label: 'Ikan Kaisar', image: '/assets/ocean/creature_15.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_16', label: 'Gurita Merah', image: '/assets/ocean/creature_16.png', isTrash: false, naturalFacing: 'neutral', preferredSpeed: 'lambat' },
  { id: 'creature_17', label: 'Gurita Bintik', image: '/assets/ocean/creature_17.png', isTrash: false, naturalFacing: 'neutral', preferredSpeed: 'lambat' },
  { id: 'creature_18', label: 'Ikan Hiu', image: '/assets/ocean/creature_18.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_19', label: 'Ubur-ubur', image: '/assets/ocean/creature_19.png', isTrash: false, naturalFacing: 'neutral', preferredSpeed: 'lambat' },
  { id: 'creature_20', label: 'Paus Biru', image: '/assets/ocean/creature_20.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'lambat' },
  { id: 'creature_21', label: 'Ikan Badut', image: '/assets/ocean/creature_21.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'cepat' },
  { id: 'creature_22', label: 'Kepiting Laut', image: '/assets/ocean/creature_22.png', isTrash: false, naturalFacing: 'neutral', preferredSpeed: 'lambat' },
  { id: 'creature_23', label: 'Penyu Sisik', image: '/assets/ocean/creature_23.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_24', label: 'Kuda Laut Emas', image: '/assets/ocean/creature_24.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'lambat' },
  { id: 'creature_25', label: 'Ikan Kupu-kupu', image: '/assets/ocean/creature_25.png', isTrash: false, naturalFacing: 'left', preferredSpeed: 'sedang' },
  { id: 'creature_26', label: 'Bintang Laut', image: '/assets/ocean/creature_26.png', isTrash: false, naturalFacing: 'neutral', preferredSpeed: 'lambat' },
];

const SPAWN_BANDS_Y = [20, 34, 48, 62, 76];

const TRASH_BADGE_COLORS = [
  'bg-amber-50/95 border-amber-400 text-amber-950',
  'bg-rose-50/95 border-rose-300 text-rose-950',
  'bg-orange-50/95 border-orange-300 text-orange-950',
];

const WILDLIFE_BADGE_COLORS = [
  'bg-emerald-50/95 border-emerald-400 text-emerald-950',
  'bg-sky-50/95 border-sky-300 text-sky-950',
  'bg-teal-50/95 border-teal-300 text-teal-950',
];

const QUIZ_CARD_PALETTES = [
  'bg-sky-50 hover:bg-sky-100 border-sky-300 text-slate-900',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-slate-900',
  'bg-violet-50 hover:bg-violet-100 border-violet-300 text-slate-900',
  'bg-teal-50 hover:bg-teal-100 border-teal-300 text-slate-900',
];

const QUIZ_TF_PALETTES = [
  'bg-indigo-50 hover:bg-indigo-100 border-indigo-300 text-indigo-950',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950',
];

const OCEAN_BUBBLES = [
  { left: 6, size: 10, duration: 5.4, delay: 0.1 },
  { left: 13, size: 15, duration: 7.2, delay: 1.4 },
  { left: 21, size: 8, duration: 4.8, delay: 0.7 },
  { left: 29, size: 18, duration: 8.1, delay: 2.3 },
  { left: 37, size: 11, duration: 5.9, delay: 0.3 },
  { left: 45, size: 14, duration: 6.8, delay: 3.1 },
  { left: 53, size: 9, duration: 5.1, delay: 1.9 },
  { left: 61, size: 16, duration: 7.6, delay: 0.9 },
  { left: 68, size: 10, duration: 5.5, delay: 2.7 },
  { left: 76, size: 13, duration: 6.4, delay: 0.5 },
  { left: 84, size: 17, duration: 8.4, delay: 1.7 },
  { left: 91, size: 9, duration: 5.2, delay: 2.9 },
  { left: 17, size: 12, duration: 6.6, delay: 3.6 },
  { left: 57, size: 14, duration: 7.0, delay: 4.0 },
];

const CastNetSvg: React.FC<{ casting?: boolean; className?: string }> = ({
  casting = false,
  className = 'w-20 h-20',
}) => (
  <svg
    viewBox="0 0 120 120"
    className={`${className} ${casting ? 'animate-net-cast' : ''}`}
    aria-hidden="true"
  >
    {/* Throwing Rope attached to top */}
    <path
      d="M60 12 C62 4, 76 3, 86 10"
      fill="none"
      stroke="#D97706"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <circle cx="60" cy="18" r="5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />

    {/* Outer Wide Cast Net Canopy */}
    <circle
      cx="60"
      cy="62"
      r="48"
      fill="#E0F2FE"
      fillOpacity="0.26"
      stroke="#F59E0B"
      strokeWidth="3.5"
      strokeDasharray="6 4"
    />
    {/* Concentric Net Rings */}
    <circle cx="60" cy="62" r="38" fill="none" stroke="#F8FAFC" strokeWidth="1.8" strokeOpacity="0.85" />
    <circle cx="60" cy="62" r="27" fill="none" stroke="#BAE6FD" strokeWidth="1.6" strokeOpacity="0.85" />
    <circle cx="60" cy="62" r="16" fill="none" stroke="#F8FAFC" strokeWidth="1.5" strokeOpacity="0.9" />

    {/* Radial Net Strings + Diamond Webbing */}
    <g stroke="#F8FAFC" strokeWidth="1.5" strokeOpacity="0.85">
      <line x1="60" y1="18" x2="60" y2="110" />
      <line x1="12" y1="62" x2="108" y2="62" />
      <line x1="26" y1="28" x2="94" y2="96" />
      <line x1="94" y1="28" x2="26" y2="96" />
      <line x1="36" y1="20" x2="84" y2="104" />
      <line x1="84" y1="20" x2="36" y2="104" />
      <line x1="18" y1="38" x2="102" y2="86" />
      <line x1="102" y1="38" x2="18" y2="86" />
    </g>

    {/* Lead Sinker Weights Around Cast Net Rim (Jala Lempar) */}
    {[
      [60, 14], [84, 20], [102, 38], [108, 62],
      [102, 86], [84, 104], [60, 110], [36, 104],
      [18, 86], [12, 62], [18, 38], [36, 20],
    ].map(([wx, wy], i) => (
      <circle
        key={i}
        cx={wx}
        cy={wy}
        r="4"
        fill="#FBBF24"
        stroke="#78350F"
        strokeWidth="1.6"
      />
    ))}

    {/* Center Horn / Swivel */}
    <circle cx="60" cy="62" r="6" fill="#0284C7" stroke="#F8FAFC" strokeWidth="2" />
  </svg>
);

interface JaringSamudraGameProps {
  grade: GradeLevel;
  playerMode: PlayerMode;
  player1Name: string;
  player2Name: string;
  preferredHelper: CharacterId;
  onRewardCoins: (coins: number, correctDelta: number) => void;
  onRecordDailyWinner?: (
    winnerName: string,
    runnerUpName: string,
    gameTitle: string,
    scoreLabel: string
  ) => void;
  onBack: () => void;
}

function pickRandomBgIndex(excludeIndex?: number): number {
  const indices = OCEAN_BACKGROUNDS.map((_, i) => i);
  const candidates =
    excludeIndex !== undefined && indices.length > 1
      ? indices.filter((i) => i !== excludeIndex)
      : indices;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export const JaringSamudraGame: React.FC<JaringSamudraGameProps> = ({
  grade,
  playerMode,
  player1Name,
  player2Name,
  preferredHelper,
  onRewardCoins,
  onRecordDailyWinner,
  onBack,
}) => {
  const favoriteHelper: CharacterId = preferredHelper || 'kapten';
  const helperInfo = CHARACTER_INFO[favoriteHelper] || CHARACTER_INFO.kapten;
  const helperShortName = helperInfo.name.split(' ')[0];

  const [bgIndex, setBgIndex] = useState<number>(() => pickRandomBgIndex());
  const [items1, setItems1] = useState<OceanItem[]>([]);
  const [items2, setItems2] = useState<OceanItem[]>([]);
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [cleaned1, setCleaned1] = useState(0);
  const [cleaned2, setCleaned2] = useState(0);
  const [timeLeft, setTimeLeft] = useState(RACE_DURATION_SECONDS);
  const [feedback, setFeedback] = useState(
    playerMode === 2
      ? 'Lomba Cepat 1 Menit! Jaring sampah sebanyak-banyaknya sebelum 60 detik berakhir!'
      : 'Lomba Cepat 1 Menit! Jaring sampah sebanyak mungkin dalam 60 detik tanpa mengenai biota laut.'
  );
  const [phase, setPhase] = useState<'playing' | 'quiz' | 'done'>('playing');
  const [bonusQuestion, setBonusQuestion] = useState<OceanBonusQuestion>(() =>
    getOceanBonusQuestion(grade)
  );
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<string | null>(null);

  // Net hover & scoop animation state per lane
  const [netHover1, setNetHover1] = useState<{ x: number; y: number } | null>(null);
  const [netHover2, setNetHover2] = useState<{ x: number; y: number } | null>(null);
  const [netScoop1, setNetScoop1] = useState<NetScoopEffect | null>(null);
  const [netScoop2, setNetScoop2] = useState<NetScoopEffect | null>(null);

  // Favorite helper (strictly max 2 uses per player per session)
  const [p1HelpUsed, setP1HelpUsed] = useState(0);
  const [p2HelpUsed, setP2HelpUsed] = useState(0);
  const [quizShowHint, setQuizShowHint] = useState(false);
  const [quizEliminated, setQuizEliminated] = useState<number[]>([]);

  const nextIdRef = useRef(1);
  const scoopIdRef = useRef(1);
  const recordedRef = useRef(false);

  const activeBg = OCEAN_BACKGROUNDS[bgIndex] || OCEAN_BACKGROUNDS[0];

  const spawnItem = (
    preferredBand?: number,
    existing: OceanItem[] = [],
    forceMotion?: 'swim' | 'fall'
  ): OceanItem => {
    const bandIdx =
      preferredBand !== undefined
        ? preferredBand
        : Math.floor(Math.random() * SPAWN_BANDS_Y.length);

    const existingTrash = existing.filter((it) => it.isTrash).length;
    const forceTrash = forceMotion === 'fall' || existingTrash < 3;
    const isTrash = forceTrash ? true : Math.random() < 0.58;
    const pool = isTrash ? TRASH_CATALOG : WILDLIFE_CATALOG;
    const pick = pool[Math.floor(Math.random() * pool.length)];

    const speedRoll = Math.random();
    const speedTier: SpeedTier = pick.preferredSpeed
      ? speedRoll < 0.6
        ? pick.preferredSpeed
        : speedRoll < 0.82
        ? 'sedang'
        : 'cepat'
      : speedRoll < 0.34
      ? 'lambat'
      : speedRoll < 0.72
      ? 'sedang'
      : 'cepat';

    const speedMagnitude =
      speedTier === 'lambat'
        ? 0.28 + Math.random() * 0.16
        : speedTier === 'sedang'
        ? 0.68 + Math.random() * 0.28
        : 1.28 + Math.random() * 0.45;

    const existingFallingCount = existing.filter((it) => it.motionKind === 'fall').length;
    const motionKind: 'swim' | 'fall' =
      forceMotion === 'swim'
        ? 'swim'
        : isTrash && (forceMotion === 'fall' || existingFallingCount < 1 || Math.random() < 0.4)
        ? 'fall'
        : 'swim';

    const fromLeft = Math.random() < 0.5;
    const baseY = SPAWN_BANDS_Y[bandIdx] + (Math.random() * 6 - 3);
    const waveAmp = motionKind === 'fall' ? 3.5 + Math.random() * 5.5 : 4 + Math.random() * 9.5;
    const waveFreq =
      speedTier === 'cepat'
        ? 0.12 + Math.random() * 0.08
        : speedTier === 'sedang'
        ? 0.08 + Math.random() * 0.06
        : 0.05 + Math.random() * 0.05;
    const phaseOffset = Math.random() * Math.PI * 2;
    const driftVy = (Math.random() < 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.09);

    const fallVy =
      speedTier === 'lambat'
        ? 0.28 + Math.random() * 0.12
        : speedTier === 'sedang'
        ? 0.48 + Math.random() * 0.18
        : 0.78 + Math.random() * 0.26;

    const id = nextIdRef.current++;
    const palettePool = isTrash ? TRASH_BADGE_COLORS : WILDLIFE_BADGE_COLORS;
    const baseX = 12 + Math.random() * 76;
    const y0 =
      motionKind === 'fall'
        ? -3
        : Math.max(17, Math.min(84, baseY + Math.sin(phaseOffset) * waveAmp));

    return {
      id,
      x: motionKind === 'fall' ? baseX : fromLeft ? -2 : 102,
      baseX,
      y: y0,
      baseY,
      vx: motionKind === 'fall' ? 0 : (fromLeft ? 1 : -1) * speedMagnitude,
      fallVy: motionKind === 'fall' ? fallVy : 0,
      motionKind,
      waveAmp,
      waveFreq,
      phaseOffset,
      driftVy,
      tickAge: 0,
      speedTier,
      tiltDeg: 0,
      catalogId: pick.id,
      label: pick.label,
      image: pick.image,
      isTrash,
      naturalFacing: pick.naturalFacing || 'neutral',
      labelBadgeClass: palettePool[id % palettePool.length],
    };
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    recordedRef.current = false;

    const initialSet = (): OceanItem[] => {
      const items: OceanItem[] = [];
      [0, 1, 2, 3, 4].forEach((band, idx) => {
        const item = spawnItem(band, items, 'swim');
        items.push({
          ...item,
          x: idx % 2 === 0 ? 14 + idx * 14 : 86 - idx * 12,
        });
      });
      // Add 2 falling trash items descending from the top surface
      const fall1 = spawnItem(0, items, 'fall');
      const fall2 = spawnItem(1, items, 'fall');
      items.push(
        { ...fall1, y: 14, baseX: 28 },
        { ...fall2, y: 28, baseX: 68 }
      );
      return items;
    };

    setItems1(initialSet());
    if (playerMode === 2) {
      setItems2(initialSet());
    }

    const moveTimer = window.setInterval(() => {
      const stepList = (prev: OceanItem[]) => {
        const moved = prev
          .map((it) => {
            const nextAge = it.tickAge + 1;
            if (it.motionKind === 'fall') {
              const nextY = it.y + it.fallVy;
              const swayX = Math.sin(nextAge * it.waveFreq + it.phaseOffset) * it.waveAmp;
              const nextX = Math.max(8, Math.min(92, it.baseX + swayX));
              const tilt = Math.sin(nextAge * it.waveFreq + it.phaseOffset) * 14;
              return {
                ...it,
                x: nextX,
                y: nextY,
                tickAge: nextAge,
                tiltDeg: tilt,
              };
            }

            const nextBaseY = Math.max(
              22,
              Math.min(78, it.baseY + it.driftVy)
            );
            const nextDriftVy =
              nextBaseY <= 22 || nextBaseY >= 78 ? -it.driftVy : it.driftVy;
            const waveDelta = Math.sin(nextAge * it.waveFreq + it.phaseOffset) * it.waveAmp;
            const prevWaveDelta = Math.sin(it.tickAge * it.waveFreq + it.phaseOffset) * it.waveAmp;
            const nextY = Math.max(17, Math.min(85, nextBaseY + waveDelta));
            const dy = waveDelta - prevWaveDelta + nextDriftVy;
            const tilt = it.isTrash
              ? Math.sin(nextAge * it.waveFreq + it.phaseOffset) * 10
              : Math.max(-14, Math.min(14, dy * 6));

            return {
              ...it,
              x: it.x + it.vx,
              y: nextY,
              baseY: nextBaseY,
              driftVy: nextDriftVy,
              tickAge: nextAge,
              tiltDeg: tilt,
            };
          })
          .filter((it) =>
            it.motionKind === 'fall' ? it.y <= 96 : it.x >= -8 && it.x <= 108
          );

        while (moved.length < 7) {
          moved.push(spawnItem(undefined, moved));
        }
        return moved;
      };
      setItems1(stepList);
      if (playerMode === 2) setItems2(stepList);
    }, 65);

    const secTimer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setPhase(playerMode === 2 ? 'done' : 'quiz');
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      window.clearInterval(moveTimer);
      window.clearInterval(secTimer);
    };
  }, [phase, playerMode]);

  useEffect(() => {
    if (playerMode === 2 && phase === 'done' && !recordedRef.current) {
      recordedRef.current = true;
      soundEngine.playVictory();
      onRewardCoins(45, cleaned1 + cleaned2);
      if (onRecordDailyWinner) {
        const p1Wins = score1 > score2 || (score1 === score2 && cleaned1 >= cleaned2);
        const tie = score1 === score2 && cleaned1 === cleaned2;
        onRecordDailyWinner(
          tie ? `${player1Name} & ${player2Name}` : p1Wins ? player1Name : player2Name,
          tie ? '' : p1Wins ? player2Name : player1Name,
          'Jaring Bersih Samudra',
          `${Math.max(score1, score2)} vs ${Math.min(score1, score2)} Poin`
        );
      }
    }
  }, [
    playerMode,
    phase,
    score1,
    score2,
    cleaned1,
    cleaned2,
    player1Name,
    player2Name,
    onRewardCoins,
    onRecordDailyWinner,
  ]);

  const triggerNetScoop = (player: 1 | 2, x: number, y: number, isTrash: boolean, label: string) => {
    const scoopId = scoopIdRef.current++;
    const payload: NetScoopEffect = { id: scoopId, x, y, isTrash, label };
    if (player === 1) {
      setNetScoop1(payload);
      window.setTimeout(() => {
        setNetScoop1((cur) => (cur?.id === scoopId ? null : cur));
      }, 650);
    } else {
      setNetScoop2(payload);
      window.setTimeout(() => {
        setNetScoop2((cur) => (cur?.id === scoopId ? null : cur));
      }, 650);
    }
  };

  const handleUsePlayingHelper = (lanePlayer: 1 | 2) => {
    if (phase !== 'playing') return;
    if (lanePlayer === 1) {
      if (p1HelpUsed >= 2) return;
      const trashItems = items1.filter((it) => it.isTrash).slice(0, 2);
      const trashIds = trashItems.map((it) => it.id);
      const liftCount = Math.max(1, trashIds.length);
      soundEngine.playCorrect();
      setP1HelpUsed((c) => c + 1);
      if (trashItems[0]) {
        triggerNetScoop(1, trashItems[0].x, trashItems[0].y, true, `Jaring ${helperShortName}!`);
      }
      if (trashIds.length > 0) {
        setItems1((prev) => prev.filter((it) => !trashIds.includes(it.id)));
      }
      const nextCleaned = cleaned1 + liftCount;
      setCleaned1(nextCleaned);
      setScore1((s) => s + liftCount * 10);
      setFeedback(`${helperInfo.name} membantu ${player1Name} menjaring ${liftCount} sampah!`);
    } else if (playerMode === 2) {
      if (p2HelpUsed >= 2) return;
      const trashItems = items2.filter((it) => it.isTrash).slice(0, 2);
      const trashIds = trashItems.map((it) => it.id);
      const liftCount = Math.max(1, trashIds.length);
      soundEngine.playCorrect();
      setP2HelpUsed((c) => c + 1);
      if (trashItems[0]) {
        triggerNetScoop(2, trashItems[0].x, trashItems[0].y, true, `Jaring ${helperShortName}!`);
      }
      if (trashIds.length > 0) {
        setItems2((prev) => prev.filter((it) => !trashIds.includes(it.id)));
      }
      const nextCleaned = cleaned2 + liftCount;
      setCleaned2(nextCleaned);
      setScore2((s) => s + liftCount * 10);
      setFeedback(`${helperInfo.name} membantu ${player2Name} menjaring ${liftCount} sampah!`);
    }
  };

  const handleUseQuizHelper = () => {
    if (quizAnswered || quizShowHint || p1HelpUsed >= 2) return;
    soundEngine.playClick();
    setP1HelpUsed((c) => c + 1);
    setQuizShowHint(true);
    if (!bonusQuestion.isTrueFalse && bonusQuestion.options.length >= 4) {
      const wrongs = bonusQuestion.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== bonusQuestion.correct);
      setQuizEliminated(shuffle5Times(wrongs).slice(0, 2));
    }
  };

  const handleTapItem = (player: 1 | 2, item: OceanItem) => {
    if (phase !== 'playing') return;

    const bonusFast = item.speedTier === 'cepat' ? 15 : 10;
    triggerNetScoop(
      player,
      item.x,
      item.y,
      item.isTrash,
      item.isTrash ? `+${bonusFast} Terjaring!` : 'Biota Laut!'
    );

    if (player === 1) {
      setItems1((prev) => prev.filter((i) => i.id !== item.id));
      if (item.isTrash) {
        soundEngine.playCorrect();
        setCleaned1((c) => c + 1);
        setScore1((s) => s + bonusFast);
        setFeedback(
          `${player1Name} menjaring ${item.label}${item.speedTier === 'cepat' ? ' (Gerak Cepat +15!)' : ' (+10)!'}`
        );
      } else {
        soundEngine.playEncourage();
        setScore1((s) => Math.max(0, s - 5));
        setFeedback(`Hati-hati ${player1Name}! ${item.label} adalah penghuni laut, jangan dijaring!`);
      }
    } else {
      setItems2((prev) => prev.filter((i) => i.id !== item.id));
      if (item.isTrash) {
        soundEngine.playCorrect();
        setCleaned2((c) => c + 1);
        setScore2((s) => s + bonusFast);
        setFeedback(
          `${player2Name} menjaring ${item.label}${item.speedTier === 'cepat' ? ' (Gerak Cepat +15!)' : ' (+10)!'}`
        );
      } else {
        soundEngine.playEncourage();
        setScore2((s) => Math.max(0, s - 5));
        setFeedback(`Hati-hati ${player2Name}! ${item.label} adalah penghuni laut, jangan dijaring!`);
      }
    }
  };

  const handleReset = () => {
    recordedRef.current = false;
    setBgIndex((prev) => pickRandomBgIndex(prev));
    setItems1([]);
    setItems2([]);
    setScore1(0);
    setScore2(0);
    setCleaned1(0);
    setCleaned2(0);
    setTimeLeft(RACE_DURATION_SECONDS);
    setFeedback(
      playerMode === 2
        ? 'Lomba Cepat 1 Menit! Jaring sampah sebanyak-banyaknya sebelum 60 detik berakhir!'
        : 'Lomba Cepat 1 Menit! Jaring sampah sebanyak mungkin dalam 60 detik tanpa mengenai biota laut.'
    );
    setBonusQuestion(getOceanBonusQuestion(grade));
    setPhase('playing');
    setQuizAnswered(false);
    setQuizFeedback(null);
    setNetScoop1(null);
    setNetScoop2(null);
    setP1HelpUsed(0);
    setP2HelpUsed(0);
    setQuizShowHint(false);
    setQuizEliminated([]);
  };

  const handleBonusAnswer = (idx: number) => {
    if (quizAnswered) return;
    setQuizAnswered(true);
    if (idx === bonusQuestion.correct) {
      soundEngine.playCorrect();
      setScore1((s) => s + 30);
      setQuizFeedback('Tepat sekali! Bonus +30 Poin untuk menjaga ekosistem laut!');
      onRewardCoins(45, cleaned1 + 1);
    } else {
      soundEngine.playEncourage();
      setQuizFeedback(
        `Belum tepat! Jawaban yang benar: "${bonusQuestion.options[bonusQuestion.correct]}"`
      );
      onRewardCoins(25, cleaned1);
    }
    window.setTimeout(() => setPhase('done'), 1300);
  };

  const renderOceanLane = (
    lanePlayer: 1 | 2,
    laneItems: OceanItem[],
    laneScore: number,
    laneCleaned: number,
    playerName: string
  ) => {
    const used = lanePlayer === 1 ? p1HelpUsed : p2HelpUsed;
    const remaining = Math.max(0, 2 - used);
    const hoverPos = lanePlayer === 1 ? netHover1 : netHover2;
    const setHoverPos = lanePlayer === 1 ? setNetHover1 : setNetHover2;
    const scoop = lanePlayer === 1 ? netScoop1 : netScoop2;

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-cyan-200">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold ${
                lanePlayer === 1
                  ? 'bg-sky-600 text-white'
                  : 'bg-amber-400 text-slate-950'
              }`}
            >
              {playerName}
            </span>
            <span className="text-xs font-extrabold text-slate-700 tabular-nums">
              Skor: {laneScore} · Terjaring: {laneCleaned} sampah
            </span>
          </div>

          <button
            type="button"
            disabled={used >= 2}
            style={{ touchAction: 'manipulation' }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleUsePlayingHelper(lanePlayer);
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
              used >= 2
                ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>
              Bantuan {helperShortName} ({remaining}/2)
            </span>
          </button>
        </div>

        <div
          style={{ touchAction: 'manipulation' }}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            setHoverPos({ x, y });
          }}
          onPointerLeave={() => setHoverPos(null)}
          className="relative h-[380px] sm:h-[430px] rounded-3xl overflow-hidden border-2 border-cyan-400 bg-sky-900 shadow-sm select-none"
        >
          {/* Randomized Underwater Seabed Background Image */}
          <img
            src={activeBg.image}
            alt={activeBg.title}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-bottom pointer-events-none select-none"
          />

          {/* Alternating Looping Sunlight Rays Shining Into Seabed */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            <div
              className="animate-sunray-a absolute -top-8 left-[6%] w-24 sm:w-32 h-[115%] bg-gradient-to-b from-amber-100/55 via-cyan-100/20 to-transparent blur-[2px] origin-top"
            />
            <div
              className="animate-sunray-b absolute -top-8 left-[32%] w-28 sm:w-36 h-[115%] bg-gradient-to-b from-white/50 via-sky-100/20 to-transparent blur-[2px] origin-top"
            />
            <div
              className="animate-sunray-a absolute -top-8 left-[58%] w-24 sm:w-32 h-[115%] bg-gradient-to-b from-amber-100/50 via-cyan-100/20 to-transparent blur-[2px] origin-top"
            />
            <div
              className="animate-sunray-b absolute -top-8 right-[6%] w-20 sm:w-28 h-[115%] bg-gradient-to-b from-white/45 via-sky-100/20 to-transparent blur-[2px] origin-top"
            />
          </div>

          {/* Continuous Looping Underwater Rising Bubbles */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {OCEAN_BUBBLES.map((b, bIdx) => (
              <span
                key={bIdx}
                className="animate-bubble-rise absolute bottom-0 rounded-full border border-white/75 bg-white/25 shadow-[inset_2px_2px_4px_rgba(255,255,255,0.85)]"
                style={{
                  left: `${b.left}%`,
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  animationDuration: `${b.duration}s`,
                  animationDelay: `${b.delay}s`,
                }}
              />
            ))}
          </div>

          <div
            className="absolute inset-0 bg-gradient-to-b from-sky-900/10 via-transparent to-sky-950/15 pointer-events-none"
            aria-hidden="true"
          />

          {/* Jala Lempar Ready Badge & Active Seabed Theme */}
          <div className="absolute top-2.5 left-3 right-3 z-10 flex items-center justify-between gap-2 pointer-events-none">
            <div className="inline-flex items-center gap-1.5 bg-white/90 border border-cyan-300 rounded-xl px-2.5 py-1 shadow-xs">
              <CastNetSvg className="w-7 h-7" />
              <span className="text-[11px] font-extrabold text-sky-900">Jala Lempar Siap</span>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 bg-slate-900/60 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl border border-white/25 backdrop-blur-[2px]">
              <Sparkles className="w-3 h-3 text-amber-300" aria-hidden="true" />
              <span>{activeBg.title}</span>
            </span>
          </div>

          {/* Floating Ocean Items: Text Label Always ABOVE the Sprite */}
          {laneItems.map((item) => {
            const flipRight = item.naturalFacing === 'left' && item.vx > 0;
            return (
              <button
                key={item.id}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleTapItem(lanePlayer, item);
                }}
                style={{
                  left: `${item.x}%`,
                  top: `${item.y}%`,
                  transform: 'translate(-50%, -50%)',
                  touchAction: 'manipulation',
                }}
                className="absolute z-10 flex flex-col items-center gap-0.5 cursor-pointer select-none transition-transform hover:scale-105 active:scale-90 group"
              >
                {/* Text Label Positioned Directly ABOVE Object */}
                <span
                  className={`px-2 py-0.5 rounded-lg border text-[10px] sm:text-[11px] font-extrabold whitespace-nowrap shadow-sm ${item.labelBadgeClass}`}
                >
                  {item.label}
                </span>

                {/* Real Extracted 3D Sprite Underneath */}
                <div
                  className="relative flex items-center justify-center p-0.5 transition-transform"
                  style={{
                    transform: `rotate(${item.tiltDeg.toFixed(1)}deg)`,
                  }}
                >
                  <img
                    src={item.image}
                    alt={item.label}
                    draggable={false}
                    className={`w-14 h-12 sm:w-16 sm:h-14 object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.45)] pointer-events-none select-none ${
                      flipRight ? '-scale-x-100' : ''
                    }`}
                  />
                </div>
              </button>
            );
          })}

          {/* Hover Cast Net Follower (Desktop Pointer) */}
          {hoverPos && !scoop && (
            <div
              className="absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2 opacity-90"
              style={{ left: `${hoverPos.x}%`, top: `${hoverPos.y}%` }}
              aria-hidden="true"
            >
              <CastNetSvg className="w-20 h-20 drop-shadow-md" />
            </div>
          )}

          {/* Animated Large Cast Net ("Jala Lempar") on Tap / Catch */}
          {scoop && (
            <div
              key={scoop.id}
              className="absolute z-30 pointer-events-none -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: `${scoop.x}%`, top: `${scoop.y}%` }}
            >
              <span
                className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold shadow-sm mb-0.5 animate-bounce ${
                  scoop.isTrash
                    ? 'bg-emerald-500 text-white'
                    : 'bg-rose-500 text-white'
                }`}
              >
                {scoop.label}
              </span>
              <CastNetSvg casting className="w-28 h-28 drop-shadow-xl" />
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-sky-200 p-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Game Smile</span>
        </button>
        <div className="text-center">
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 inline-flex items-center gap-2">
            <CastNetSvg className="w-8 h-8 inline-block" />
            <span>
              Jaring Bersih Samudra ({playerMode === 2 ? '2 Pemain Layar Terbagi' : 'Jaga Habitat Laut'})
            </span>
          </h2>
          <p className="text-xs text-slate-600 tabular-nums">
            Lomba Cepat 1 Menit · Sisa Waktu: {timeLeft} / 60 detik ·{' '}
            {playerMode === 2 ? `${player1Name}: ${score1} vs ${player2Name}: ${score2}` : `Skor: ${score1}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setBgIndex((prev) => pickRandomBgIndex(prev))}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-50 hover:bg-cyan-100 text-cyan-900 font-bold text-xs sm:text-sm border border-cyan-200 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Acak Latar</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-sm border border-sky-200 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Ulangi</span>
          </button>
        </div>
      </div>

      {/* 1-Minute Speed Race Timer & Feedback Bar */}
      <div className="bg-sky-50 rounded-2xl border border-sky-200 px-4 py-3 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-sky-900">{feedback}</p>
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-extrabold tabular-nums border ${
                timeLeft <= 10
                  ? 'bg-rose-100 border-rose-300 text-rose-800 animate-pulse'
                  : 'bg-white border-sky-300 text-sky-900'
              }`}
            >
              <Timer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:
                {String(timeLeft % 60).padStart(2, '0')}
              </span>
            </span>
            {playerMode === 1 && (
              <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-extrabold tabular-nums">
                Terjaring: {cleaned1} Sampah
              </span>
            )}
          </div>
        </div>
        <div className="w-full h-2 rounded-full bg-sky-200/80 overflow-hidden">
          <div
            className={`h-full transition-all duration-500 ${
              timeLeft <= 10 ? 'bg-rose-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${Math.round((timeLeft / RACE_DURATION_SECONDS) * 100)}%` }}
          />
        </div>
      </div>

      {phase === 'playing' &&
        (playerMode === 2 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderOceanLane(1, items1, score1, cleaned1, player1Name)}
            {renderOceanLane(2, items2, score2, cleaned2, player2Name)}
          </div>
        ) : (
          renderOceanLane(1, items1, score1, cleaned1, player1Name)
        ))}

      {phase === 'quiz' && playerMode === 1 && (
        <div className="bg-white rounded-3xl border-2 border-emerald-400 p-6 max-w-2xl mx-auto space-y-4 text-center">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-block px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
              {bonusQuestion.isTrueFalse
                ? 'Bonus Benar / Salah Ekosistem Laut'
                : 'Misi Bonus Komandan Samudra'}
            </span>
            <button
              type="button"
              disabled={quizAnswered || quizShowHint || p1HelpUsed >= 2}
              onClick={handleUseQuizHelper}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold border ${
                quizAnswered || quizShowHint || p1HelpUsed >= 2
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>
                Bantuan {helperShortName} ({Math.max(0, 2 - p1HelpUsed)}/2)
              </span>
            </button>
          </div>

          {quizShowHint && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 flex items-center gap-3 text-left text-xs sm:text-sm font-semibold text-amber-950">
              <CharacterAvatar character={favoriteHelper} size="sm" />
              <span>{bonusQuestion.hint}</span>
            </div>
          )}

          <h3 className="font-display font-extrabold text-xl text-slate-900">
            {bonusQuestion.prompt}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bonusQuestion.options.map((opt, idx) => {
              const isEliminated = quizEliminated.includes(idx);
              const idleColor = bonusQuestion.isTrueFalse
                ? QUIZ_TF_PALETTES[idx % QUIZ_TF_PALETTES.length]
                : QUIZ_CARD_PALETTES[idx % QUIZ_CARD_PALETTES.length];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={quizAnswered || isEliminated}
                  onClick={() => handleBonusAnswer(idx)}
                  className={`p-4 rounded-2xl border-2 font-bold text-sm transition-colors ${
                    quizAnswered && idx === bonusQuestion.correct
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                      : isEliminated
                      ? 'bg-slate-100 border-slate-200 text-slate-400 line-through opacity-55 cursor-not-allowed'
                      : `${idleColor} cursor-pointer`
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {quizFeedback && (
            <p className="text-sm font-extrabold text-sky-900 pt-1">{quizFeedback}</p>
          )}
        </div>
      )}

      {phase === 'done' && (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-400 p-6 sm:p-8 text-center space-y-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl text-slate-900">
            {playerMode === 2
              ? score1 > score2
                ? `Hebat ${player1Name}! Juara Pembersih Samudra!`
                : score2 > score1
                ? `Hebat ${player2Name}! Juara Pembersih Samudra!`
                : 'Seri! Kalian Sama Hebatnya Menjaga Laut!'
              : 'Lautan Bersih & Satwa Selamat!'}
          </h3>
          {playerMode === 2 ? (
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto bg-white rounded-2xl border border-amber-200 p-4 tabular-nums">
              <div>
                <p className="text-xs font-bold text-sky-700">{player1Name}</p>
                <p className="text-xl font-extrabold text-slate-900">{score1} Poin</p>
                <p className="text-xs text-slate-500">{cleaned1} sampah</p>
              </div>
              <div>
                <p className="text-xs font-bold text-amber-700">{player2Name}</p>
                <p className="text-xl font-extrabold text-slate-900">{score2} Poin</p>
                <p className="text-xs text-slate-500">{cleaned2} sampah</p>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-700">
              Dalam 1 menit kamu mengangkat <strong>{cleaned1} sampah laut</strong> dengan jaring kecilmu, meraih skor{' '}
              <strong>{score1}</strong> dan Mutiara Pelindung Samudra!
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border-b-4 border-amber-500 cursor-pointer"
            >
              Main Lagi (Latar Baru)
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-3 rounded-xl bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm border border-slate-300 cursor-pointer"
            >
              Pilih Game Lain
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
