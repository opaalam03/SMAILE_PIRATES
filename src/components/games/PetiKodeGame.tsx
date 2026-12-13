import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { CHARACTER_INFO, TREASURE_CHEST_IMAGE } from '../../data/curriculum';
import { getLockPuzzles, LockPuzzle } from '../../data/smileGamesData';
import { CharacterId, GradeLevel, PlayerMode } from '../../types';
import { soundEngine } from '../../utils/audio';
import { shuffle5Times } from '../../utils/questionUtils';
import { CharacterAvatar } from '../CharacterAvatar';

interface PetiKodeGameProps {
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

interface ChestVariant {
  name: string;
  woodBase: string;
  woodLid: string;
  woodStripe: string;
  bandColor: string;
  bandStroke: string;
  padlockMetal: string;
  padlockDark: string;
  gemColor: string;
}

const CHEST_VARIANTS: ChestVariant[] = [
  {
    name: 'Peti Kayu Bajak Laut',
    woodBase: '#92400E',
    woodLid: '#B45309',
    woodStripe: '#78350F',
    bandColor: '#64748B',
    bandStroke: '#334155',
    padlockMetal: '#94A3B8',
    padlockDark: '#475569',
    gemColor: '#EF4444',
  },
  {
    name: 'Peti Perunggu Karang',
    woodBase: '#7C2D12',
    woodLid: '#9A3412',
    woodStripe: '#581C87',
    bandColor: '#D97706',
    bandStroke: '#78350F',
    padlockMetal: '#F59E0B',
    padlockDark: '#92400E',
    gemColor: '#06B6D4',
  },
  {
    name: 'Peti Perak Armada',
    woodBase: '#334155',
    woodLid: '#475569',
    woodStripe: '#1E293B',
    bandColor: '#CBD5E1',
    bandStroke: '#475569',
    padlockMetal: '#E2E8F0',
    padlockDark: '#64748B',
    gemColor: '#3B82F6',
  },
  {
    name: 'Peti Pusaka Rimba',
    woodBase: '#065F46',
    woodLid: '#047857',
    woodStripe: '#064E3B',
    bandColor: '#FBBF24',
    bandStroke: '#92400E',
    padlockMetal: '#FCD34D',
    padlockDark: '#B45309',
    gemColor: '#10B981',
  },
  {
    name: 'Peti Emas Berlian',
    woodBase: '#854D0E',
    woodLid: '#A16207',
    woodStripe: '#713F12',
    bandColor: '#FACC15',
    bandStroke: '#854D0E',
    padlockMetal: '#FDE047',
    padlockDark: '#CA8A04',
    gemColor: '#EC4899',
  },
];

const PiratePadlockSvg: React.FC<{
  unlocked: boolean;
  variantIdx?: number;
  className?: string;
}> = ({ unlocked, variantIdx = 0, className = 'w-10 h-10' }) => {
  const idx = ((variantIdx % CHEST_VARIANTS.length) + CHEST_VARIANTS.length) % CHEST_VARIANTS.length;
  const v = CHEST_VARIANTS[idx];
  const bodyPaths = [
    'M14 27 L50 27 L48 49 C47 55, 39 59, 32 59 C25 59, 17 55, 16 49 Z', // Shield
    'M15 28 C15 26, 49 26, 49 28 L50 51 C50 56, 45 59, 32 59 C19 59, 14 56, 14 51 Z', // Heavy Square-Round
    'M20 26 L44 26 L51 34 L51 49 L43 59 L21 59 L13 49 L13 34 Z', // Octagon
    'M13 34 C13 26, 51 26, 51 34 L48 51 C46 57, 38 59, 32 59 C26 59, 18 57, 16 51 Z', // Heart/Leaf Dome
    'M15 28 L24 23 L32 27 L40 23 L49 28 L49 52 C49 56, 42 59, 32 59 C22 59, 15 56, 15 52 Z', // Crown Top
  ];

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      {/* Shackle */}
      <path
        d={
          unlocked
            ? 'M18 28 L18 14 C18 6, 36 6, 36 14 L36 19'
            : 'M20 30 L20 18 C20 9, 44 9, 44 18 L44 30'
        }
        fill="none"
        stroke={v.padlockMetal}
        strokeWidth="6.5"
        strokeLinecap="round"
        transform={unlocked ? 'translate(-4, -3) rotate(-18 22 24)' : undefined}
      />
      <path
        d={
          unlocked
            ? 'M18 28 L18 14 C18 6, 36 6, 36 14 L36 19'
            : 'M20 30 L20 18 C20 9, 44 9, 44 18 L44 30'
        }
        fill="none"
        stroke={v.padlockDark}
        strokeWidth="2"
        strokeLinecap="round"
        transform={unlocked ? 'translate(-4, -3) rotate(-18 22 24)' : undefined}
      />

      {/* Distinct Forged Body */}
      <path
        d={bodyPaths[idx]}
        fill={v.padlockMetal}
        stroke={v.padlockDark}
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Corner Rivets */}
      <circle cx="19" cy="32" r="1.8" fill={v.padlockDark} />
      <circle cx="45" cy="32" r="1.8" fill={v.padlockDark} />

      {/* Distinct Emblem per Padlock */}
      {idx === 0 && (
        <>
          <circle cx="32" cy="37" r="6" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="30" cy="36.5" r="1.2" fill="#0F172A" />
          <circle cx="34" cy="36.5" r="1.2" fill="#0F172A" />
          <rect x="29.5" y="41" width="5" height="2.3" rx="1" fill="#F8FAFC" stroke="#1E293B" strokeWidth="1" />
        </>
      )}
      {idx === 1 && (
        <g stroke="#0F172A" strokeWidth="2" fill="none" strokeLinecap="round">
          <circle cx="32" cy="33.5" r="2.2" fill="#FEF3C7" />
          <line x1="32" y1="35.7" x2="32" y2="43.5" />
          <line x1="27.5" y1="38" x2="36.5" y2="38" />
          <path d="M26 41 C27.5 44.5, 36.5 44.5, 38 41" />
        </g>
      )}
      {idx === 2 && (
        <g>
          <polygon
            points="32,30 34.5,35.5 40,38 34.5,40.5 32,46 29.5,40.5 24,38 29.5,35.5"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth="1.4"
          />
          <circle cx="32" cy="38" r="2" fill={v.gemColor} />
        </g>
      )}
      {idx === 3 && (
        <polygon
          points="32,30 34.6,35.2 40.3,36 36.2,40 37.2,45.6 32,43 26.8,45.6 27.8,40 23.7,36 29.4,35.2"
          fill={v.gemColor}
          stroke="#FFFFFF"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}
      {idx === 4 && (
        <g>
          <polygon
            points="32,30 38,37.5 32,45 26,37.5"
            fill={v.gemColor}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          <polygon points="24,34 27,31 29,34" fill="#FDE047" />
          <polygon points="40,34 37,31 35,34" fill="#FDE047" />
        </g>
      )}

      {/* Keyhole underneath */}
      <circle cx="32" cy="50" r="2.5" fill={unlocked ? '#059669' : '#0F172A'} />
      <path
        d="M30.5 50 L33.5 50 L34.2 55 L29.8 55 Z"
        fill={unlocked ? '#059669' : '#0F172A'}
      />
    </svg>
  );
};

const PirateChestSvg: React.FC<{
  unlocked: boolean;
  active?: boolean;
  variantIdx?: number;
  className?: string;
}> = ({ unlocked, active = false, variantIdx = 0, className = 'w-16 h-16' }) => {
  const v = CHEST_VARIANTS[variantIdx % CHEST_VARIANTS.length];
  return (
    <svg viewBox="0 0 96 84" className={className} aria-hidden="true">
      {unlocked ? (
        <>
          {/* Open Lid Tilted Back */}
          <path
            d="M14 34 C14 14, 82 14, 82 34 L78 40 L18 40 Z"
            fill={v.woodLid}
            stroke={v.woodStripe}
            strokeWidth="2.5"
          />
          <rect x="24" y="19" width="8" height="20" rx="2" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />
          <rect x="64" y="19" width="8" height="20" rx="2" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />

          {/* Overflowing Gold Coins, Stars & Gems */}
          <ellipse cx="48" cy="42" rx="28" ry="10" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
          <circle cx="30" cy="40" r="5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="42" cy="36" r="5.5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="56" cy="37" r="5.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
          <circle cx="67" cy="40" r="5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" />
          {/* Gems */}
          <polygon points="48,26 54,32 48,38 42,32" fill={v.gemColor} stroke="#FFFFFF" strokeWidth="1.5" />
          <polygon points="34,31 38,35 34,39 30,35" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
          <polygon points="62,31 66,35 62,39 58,35" fill="#34D399" stroke="#FFFFFF" strokeWidth="1.2" />

          {/* Sparkles */}
          <path d="M22 18 L24 23 L29 25 L24 27 L22 32 L20 27 L15 25 L20 23 Z" fill="#FDE047" />
          <path d="M74 14 L75.5 18 L79.5 19.5 L75.5 21 L74 25 L72.5 21 L68.5 19.5 L72.5 18 Z" fill="#FDE047" />

          {/* Open Chest Lower Body */}
          <path
            d="M14 43 L82 43 L79 73 C79 76, 76 78, 72 78 L24 78 C20 78, 17 76, 17 73 Z"
            fill={v.woodBase}
            stroke={v.woodStripe}
            strokeWidth="2.5"
          />
          <path d="M16 54 L80 54 M17 65 L79 65" stroke={v.woodStripe} strokeWidth="2" />
          <rect x="24" y="43" width="8" height="35" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />
          <rect x="64" y="43" width="8" height="35" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />

          {/* Unlocked Clasp + Small Open Padlock */}
          <rect x="43" y="43" width="10" height="12" rx="2" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />
          <g transform="translate(56, 48) scale(0.45)">
            <PiratePadlockSvg unlocked variantIdx={variantIdx} className="w-16 h-16" />
          </g>
        </>
      ) : (
        <>
          {/* Closed Curved Lid */}
          <path
            d="M14 42 C14 19, 82 19, 82 42 Z"
            fill={v.woodLid}
            stroke={v.woodStripe}
            strokeWidth="2.5"
          />
          <path d="M18 33 Q48 28 78 33" stroke={v.woodStripe} strokeWidth="2" fill="none" />

          {/* Closed Chest Base */}
          <path
            d="M14 42 L82 42 L79 73 C79 76, 76 78, 72 78 L24 78 C20 78, 17 76, 17 73 Z"
            fill={v.woodBase}
            stroke={v.woodStripe}
            strokeWidth="2.5"
          />
          <path d="M16 54 L80 54 M17 66 L79 66" stroke={v.woodStripe} strokeWidth="2" />

          {/* Heavy Metal Bands + Studs */}
          <path d="M24 25 L32 25 L32 78 L24 78 Z" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />
          <path d="M64 25 L72 25 L72 78 L64 78 Z" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />
          <circle cx="28" cy="34" r="1.7" fill={v.bandStroke} />
          <circle cx="68" cy="34" r="1.7" fill={v.bandStroke} />
          <circle cx="28" cy="60" r="1.7" fill={v.bandStroke} />
          <circle cx="68" cy="60" r="1.7" fill={v.bandStroke} />

          {/* Center Clasp Plate */}
          <rect x="43" y="34" width="10" height="14" rx="2" fill={v.bandColor} stroke={v.bandStroke} strokeWidth="1.8" />

          {/* Prominent Pirate Skull Padlock Clamped on Front */}
          <g transform="translate(31, 35) scale(0.54)">
            <PiratePadlockSvg unlocked={false} variantIdx={variantIdx} className="w-16 h-16" />
          </g>

          {active && (
            <circle
              cx="48"
              cy="53"
              r="22"
              fill="none"
              stroke="#FBBF24"
              strokeWidth="2.5"
              strokeDasharray="5 4"
            />
          )}
        </>
      )}
    </svg>
  );
};

const TOKEN_PALETTES = [
  'bg-sky-50 hover:bg-sky-100 border-sky-300 text-sky-950',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950',
  'bg-violet-50 hover:bg-violet-100 border-violet-300 text-violet-950',
  'bg-teal-50 hover:bg-teal-100 border-teal-300 text-teal-950',
  'bg-cyan-50 hover:bg-cyan-100 border-cyan-300 text-cyan-950',
];

const PancasilaSymbolSvg: React.FC<{ symbol: string; className?: string }> = ({
  symbol,
  className = 'w-10 h-10',
}) => {
  if (symbol === 'Bintang') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#0F172A" stroke="#F59E0B" strokeWidth="3" />
        <polygon
          points="32,12 37.5,24.5 51,26 41,35.5 43.5,49 32,42.5 20.5,49 23,35.5 13,26 26.5,24.5"
          fill="#FACC15"
          stroke="#FEF08A"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (symbol === 'Rantai') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#B91C1C" stroke="#F59E0B" strokeWidth="3" />
        <circle cx="32" cy="18" r="6" fill="none" stroke="#FDE047" strokeWidth="3.5" />
        <rect x="40" y="24" width="10" height="10" rx="2" fill="none" stroke="#FACC15" strokeWidth="3.5" />
        <circle cx="39" cy="44" r="6" fill="none" stroke="#FDE047" strokeWidth="3.5" />
        <rect x="19" y="39" width="10" height="10" rx="2" fill="none" stroke="#FACC15" strokeWidth="3.5" />
        <circle cx="19" cy="28" r="6" fill="none" stroke="#FDE047" strokeWidth="3.5" />
      </svg>
    );
  }
  if (symbol === 'Pohon Beringin') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#F8FAFC" stroke="#15803D" strokeWidth="3" />
        <rect x="28" y="34" width="8" height="18" rx="2" fill="#78350F" />
        <line x1="23" y1="32" x2="23" y2="48" stroke="#92400E" strokeWidth="2" />
        <line x1="41" y1="32" x2="41" y2="48" stroke="#92400E" strokeWidth="2" />
        <circle cx="32" cy="24" r="14" fill="#16A34A" />
        <circle cx="21" cy="28" r="9" fill="#15803D" />
        <circle cx="43" cy="28" r="9" fill="#15803D" />
        <circle cx="32" cy="20" r="10" fill="#22C55E" />
      </svg>
    );
  }
  if (symbol === 'Kepala Banteng') {
    return (
      <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        <rect x="6" y="6" width="52" height="52" rx="12" fill="#B91C1C" stroke="#1E293B" strokeWidth="3" />
        {/* White Horns */}
        <path d="M16 26 C11 18, 16 12, 23 16 L24 23 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
        <path d="M48 26 C53 18, 48 12, 41 16 L40 23 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
        {/* Bull Head */}
        <path d="M21 22 L43 22 L46 33 L39 48 L25 48 L18 33 Z" fill="#0F172A" stroke="#334155" strokeWidth="1.5" />
        <circle cx="26" cy="31" r="2.2" fill="#F8FAFC" />
        <circle cx="38" cy="31" r="2.2" fill="#F8FAFC" />
        <ellipse cx="32" cy="43" rx="6" ry="3.5" fill="#475569" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="6" y="6" width="52" height="52" rx="12" fill="#F8FAFC" stroke="#0284C7" strokeWidth="3" />
      {/* Golden Rice Stalk (Left) */}
      <path d="M22 50 C17 38, 18 22, 26 14" fill="none" stroke="#CA8A04" strokeWidth="2.8" strokeLinecap="round" />
      {[18, 24, 30, 36, 42].map((y, idx) => (
        <ellipse
          key={y}
          cx={idx % 2 === 0 ? 18 : 25}
          cy={y}
          rx="4"
          ry="2.2"
          fill="#FACC15"
          stroke="#A16207"
          strokeWidth="1"
          transform={`rotate(${idx % 2 === 0 ? -30 : 30} ${idx % 2 === 0 ? 18 : 25} ${y})`}
        />
      ))}
      {/* Green & White Cotton Boll (Right) */}
      <path d="M42 50 C46 38, 45 24, 39 16" fill="none" stroke="#15803D" strokeWidth="2.8" strokeLinecap="round" />
      {[20, 30, 40].map((y) => (
        <g key={y}>
          <circle cx="42" cy={y} r="5" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2" />
          <circle cx="42" cy={y} r="1.8" fill="#86EFAC" />
        </g>
      ))}
    </svg>
  );
};

interface LockLaneProps {
  laneId: 1 | 2;
  playerName: string;
  puzzles: LockPuzzle[];
  winnerLane: 1 | 2 | null;
  preferredHelper: CharacterId;
  onWinLane: (laneId: 1 | 2, unlockedCount: number) => void;
}

const LockLane: React.FC<LockLaneProps> = ({
  laneId,
  playerName,
  puzzles,
  winnerLane,
  preferredHelper,
  onWinLane,
}) => {
  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [helpUsed, setHelpUsed] = useState(0);
  const [helpedIdxList, setHelpedIdxList] = useState<number[]>([]);

  const favoriteHelper: CharacterId = preferredHelper || 'kapten';
  const helperInfo = CHARACTER_INFO[favoriteHelper] || CHARACTER_INFO.kapten;
  const helperShortName = helperInfo.name.split(' ')[0];

  const puzzle = puzzles[idx];
  const isP1 = laneId === 1;
  const alreadyHelpedCurrent = helpedIdxList.includes(idx);
  const helpExhausted = !alreadyHelpedCurrent && helpUsed >= 2;
  const nextRequiredToken = showHint ? puzzle.answer[pickedIndices.length] : undefined;
  const highlightedTokenIdx =
    nextRequiredToken !== undefined
      ? puzzle.tokens.findIndex((tok, i) => tok === nextRequiredToken && !pickedIndices.includes(i))
      : -1;

  const handleToggleHint = () => {
    if (winnerLane !== null) return;
    if (showHint) {
      setShowHint(false);
      return;
    }
    if (!alreadyHelpedCurrent) {
      if (helpUsed >= 2) return;
      setHelpUsed((c) => c + 1);
      setHelpedIdxList((prev) => [...prev, idx]);
    }
    soundEngine.playClick();
    setShowHint(true);
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (winnerLane !== null || isError) return;
    if (pickedIndices[slotIdx] === undefined) return;
    soundEngine.playClick();
    setPickedIndices((prev) => prev.filter((_, i) => i !== slotIdx));
    setStatusMsg('');
  };

  const handleTap = (tokenIdx: number) => {
    if (winnerLane !== null || isError || pickedIndices.includes(tokenIdx)) return;
    soundEngine.playClick();
    const nextPicked = [...pickedIndices, tokenIdx];
    setPickedIndices(nextPicked);
    setStatusMsg('');

    if (nextPicked.length === puzzle.answer.length) {
      const assembled = nextPicked.map((i) => puzzle.tokens[i]);
      const matches = assembled.every((val, i) => val === puzzle.answer[i]);
      if (matches) {
        soundEngine.playCorrect();
        setIsError(false);
        setStatusMsg('Krek! Gembok peti bajak laut terbuka!');
        window.setTimeout(() => {
          if (idx + 1 >= puzzles.length) {
            onWinLane(laneId, puzzles.length);
          } else {
            setIdx((c) => c + 1);
            setPickedIndices([]);
            setShowHint(false);
            setStatusMsg('');
          }
        }, 550);
      } else {
        soundEngine.playEncourage();
        setIsError(true);
        setStatusMsg('Urutan kode belum tepat, ulangi!');
        window.setTimeout(() => {
          setPickedIndices([]);
          setIsError(false);
        }, 700);
      }
    }
  };

  const chestVariantIdx = (idx + (isP1 ? 0 : 2)) % CHEST_VARIANTS.length;

  return (
    <div
      style={{ touchAction: 'manipulation' }}
      className={`rounded-3xl border-2 p-4 sm:p-5 space-y-4 bg-white select-none ${
        isP1 ? 'border-sky-300' : 'border-amber-300'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
            isP1 ? 'bg-sky-600 text-white' : 'bg-amber-400 text-slate-950'
          }`}
        >
          {playerName}
        </span>
        <span className="text-xs font-extrabold text-slate-700 tabular-nums">
          Peti {idx + 1} / {puzzles.length}
        </span>
      </div>

      {/* Progress 5 chests & 5 different pirate padlocks */}
      <div className="grid grid-cols-5 gap-1.5">
        {puzzles.map((p, i) => {
          const unlocked = i < idx || winnerLane === laneId;
          const active = i === idx && winnerLane === null;
          const variant = (i + (isP1 ? 0 : 2)) % CHEST_VARIANTS.length;
          return (
            <div
              key={p.id}
              className={`rounded-xl border-2 p-1.5 text-center flex flex-col items-center justify-center gap-0.5 ${
                unlocked
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                  : active
                  ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <PirateChestSvg
                unlocked={unlocked}
                active={active}
                variantIdx={variant}
                className="w-10 h-9"
              />
              <span className="text-[10px] font-extrabold leading-tight">
                {unlocked ? 'Buka!' : `Peti ${i + 1}`}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex items-start justify-between gap-2 bg-amber-50/70 border border-amber-200 rounded-2xl p-3">
        <div className="flex items-center gap-2.5">
          <PiratePadlockSvg
            unlocked={statusMsg.includes('terbuka')}
            variantIdx={chestVariantIdx}
            className="w-10 h-10 shrink-0"
          />
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              {puzzle.levelTag && (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-900 text-white text-[10px] font-extrabold">
                  {puzzle.levelTag}
                </span>
              )}
              <p className="text-[11px] font-extrabold uppercase text-amber-800">
                {CHEST_VARIANTS[chestVariantIdx].name} · {puzzle.title}
              </p>
              <span className="px-1.5 py-0.5 rounded-md bg-white border border-amber-300 text-[10px] font-extrabold text-amber-900">
                {puzzle.tokens.length} Pilihan
              </span>
              {puzzle.starNote && (
                <span className="px-1.5 py-0.5 rounded-md bg-amber-300 text-slate-950 text-[10px] font-extrabold">
                  {puzzle.starNote}
                </span>
              )}
            </div>
            <p className="font-display font-extrabold text-sm sm:text-base text-slate-900 mt-0.5">
              {puzzle.instruction}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={helpExhausted}
          onPointerDown={(e) => {
            e.preventDefault();
            handleToggleHint();
          }}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold shrink-0 border ${
            helpExhausted
              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>
            Bantuan {helperShortName} ({Math.max(0, 2 - helpUsed)}/2)
          </span>
        </button>
      </div>

      {showHint && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-center gap-2.5 text-xs font-semibold text-amber-950">
          <CharacterAvatar character={favoriteHelper} size="sm" />
          <span>{puzzle.hint}</span>
        </div>
      )}

      {/* Slots */}
      <div className="flex flex-wrap justify-center gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200 min-h-[60px]">
        {puzzle.answer.map((_, slotIdx) => {
          const tIdx = pickedIndices[slotIdx];
          const val = tIdx !== undefined ? puzzle.tokens[tIdx] : '';
          return (
            <button
              key={slotIdx}
              type="button"
              disabled={!val || isError}
              style={{ touchAction: 'manipulation' }}
              onPointerDown={(e) => {
                e.preventDefault();
                handleRemoveSlot(slotIdx);
              }}
              className={`min-w-[44px] ${
                puzzle.visualKind === 'pancasila' && val ? 'h-auto py-1.5 px-2' : 'h-11 px-2.5'
              } rounded-xl border-2 flex items-center justify-center gap-1.5 font-display font-extrabold text-sm transition-colors ${
                isError && val
                  ? 'bg-rose-100 border-rose-400 text-rose-900'
                  : val
                  ? 'bg-amber-300 border-amber-500 text-slate-950 cursor-pointer hover:bg-amber-200'
                  : 'bg-white border-dashed border-slate-300 text-slate-400 cursor-default'
              }`}
            >
              {val && puzzle.visualKind === 'pancasila' ? (
                <>
                  <PancasilaSymbolSvg symbol={val} className="w-6 h-6 shrink-0" />
                  <span className="text-xs">{val}</span>
                </>
              ) : (
                val || slotIdx + 1
              )}
            </button>
          );
        })}
      </div>

      {statusMsg && (
        <p
          className={`text-center text-xs font-bold flex items-center justify-center gap-1 ${
            isError ? 'text-rose-600' : 'text-emerald-700'
          }`}
        >
          {isError ? <AlertCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
          <span>{statusMsg}</span>
        </p>
      )}

      {/* Tokens */}
      <div className="flex flex-wrap justify-center gap-2">
        {puzzle.tokens.map((tok, i) => {
          const used = pickedIndices.includes(i);
          const isSuggested = i === highlightedTokenIdx;
          const isStar = tok === '★';
          const isPancasila = puzzle.visualKind === 'pancasila';
          return (
            <button
              key={`${puzzle.id}_${i}`}
              type="button"
              disabled={used}
              onPointerDown={(e) => {
                e.preventDefault();
                handleTap(i);
              }}
              style={{ touchAction: 'manipulation' }}
              className={`min-w-[50px] px-3 py-2 rounded-xl border-2 font-display font-extrabold text-sm sm:text-base cursor-pointer select-none active:scale-95 flex flex-col items-center gap-1 ${
                used
                  ? 'bg-slate-100 border-slate-200 text-slate-300 opacity-50'
                  : isSuggested
                  ? 'bg-amber-200 border-amber-500 text-amber-950 ring-4 ring-amber-300 animate-pulse'
                  : isStar
                  ? 'bg-gradient-to-br from-amber-300 to-yellow-200 border-amber-500 text-amber-950 shadow-xs'
                  : TOKEN_PALETTES[i % TOKEN_PALETTES.length]
              }`}
            >
              {isPancasila && <PancasilaSymbolSvg symbol={tok} className="w-9 h-9" />}
              <span>{tok}</span>
            </button>
          );
        })}
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            if (!isError) {
              setPickedIndices([]);
              setStatusMsg('');
            }
          }}
          style={{ touchAction: 'manipulation' }}
          className="px-3.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold cursor-pointer"
        >
          Kosongkan Susunan
        </button>
      </div>
    </div>
  );
};

export const PetiKodeGame: React.FC<PetiKodeGameProps> = ({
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

  const [puzzles, setPuzzles] = useState(() => getLockPuzzles(grade));
  const [puzzles2, setPuzzles2] = useState(() =>
    puzzles.map((p) => ({ ...p, tokens: shuffle5Times(p.tokens) }))
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [helpUsed, setHelpUsed] = useState(0);
  const [helpedIdxList, setHelpedIdxList] = useState<number[]>([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [isError, setIsError] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [winnerLane, setWinnerLane] = useState<1 | 2 | null>(null);
  const [dualSeed, setDualSeed] = useState(0);
  const [justUnlocked, setJustUnlocked] = useState(false);

  const puzzle = puzzles[currentIdx];
  const alreadyHelpedCurrent = helpedIdxList.includes(currentIdx);
  const helpExhausted = !alreadyHelpedCurrent && helpUsed >= 2;
  const nextRequiredToken = showHint ? puzzle.answer[pickedIndices.length] : undefined;
  const highlightedTokenIdx =
    nextRequiredToken !== undefined
      ? puzzle.tokens.findIndex((tok, i) => tok === nextRequiredToken && !pickedIndices.includes(i))
      : -1;

  const handleToggleHint1P = () => {
    if (isDone) return;
    if (showHint) {
      setShowHint(false);
      return;
    }
    if (!alreadyHelpedCurrent) {
      if (helpUsed >= 2) return;
      setHelpUsed((c) => c + 1);
      setHelpedIdxList((prev) => [...prev, currentIdx]);
    }
    soundEngine.playClick();
    setShowHint(true);
  };

  const handleRemoveSlot1P = (slotIdx: number) => {
    if (isDone || isError || justUnlocked || pickedIndices[slotIdx] === undefined) return;
    soundEngine.playClick();
    setPickedIndices((prev) => prev.filter((_, i) => i !== slotIdx));
    setStatusMsg('');
  };

  const handleTapToken = (tokenIdx: number) => {
    if (isDone || isError || justUnlocked || pickedIndices.includes(tokenIdx)) return;
    soundEngine.playClick();
    const nextPicked = [...pickedIndices, tokenIdx];
    setPickedIndices(nextPicked);
    setStatusMsg('');

    if (nextPicked.length === puzzle.answer.length) {
      const assembled = nextPicked.map((i) => puzzle.tokens[i]);
      const matches = assembled.every((val, idx) => val === puzzle.answer[idx]);
      if (matches) {
        soundEngine.playCorrect();
        setIsError(false);
        setJustUnlocked(true);
        setStatusMsg('Krek! Gembok peti bajak laut terbuka!');
        window.setTimeout(() => {
          setJustUnlocked(false);
          if (currentIdx + 1 >= puzzles.length) {
            soundEngine.playVictory();
            onRewardCoins(50, puzzles.length);
            setIsDone(true);
          } else {
            setCurrentIdx((c) => c + 1);
            setPickedIndices([]);
            setShowHint(false);
            setStatusMsg('');
          }
        }, 750);
      } else {
        soundEngine.playEncourage();
        setIsError(true);
        setStatusMsg('Urutan kode belum pas, ayo susun ulang kepingan kuncinya!');
        window.setTimeout(() => {
          setPickedIndices([]);
          setIsError(false);
        }, 750);
      }
    }
  };

  const handleDualWin = (laneId: 1 | 2, unlockedCount: number) => {
    if (winnerLane !== null) return;
    setWinnerLane(laneId);
    setIsDone(true);
    soundEngine.playVictory();
    onRewardCoins(50, unlockedCount);
    if (onRecordDailyWinner) {
      const winName = laneId === 1 ? player1Name : player2Name;
      const loseName = laneId === 1 ? player2Name : player1Name;
      onRecordDailyWinner(
        winName,
        loseName,
        'Buka Gembok Peti Kode',
        `${unlockedCount}/5 Gembok Lebih Cepat`
      );
    }
  };

  const handleResetGame = () => {
    const freshP1 = getLockPuzzles(grade);
    setPuzzles(freshP1);
    setPuzzles2(
      freshP1.slice(0, 5).map((p) => ({
        ...p,
        tokens: shuffle5Times(p.tokens),
      }))
    );
    setCurrentIdx(0);
    setPickedIndices([]);
    setShowHint(false);
    setHelpUsed(0);
    setHelpedIdxList([]);
    setStatusMsg('');
    setIsError(false);
    setJustUnlocked(false);
    setIsDone(false);
    setWinnerLane(null);
    setDualSeed((s) => s + 1);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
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
            <PiratePadlockSvg unlocked={isDone} variantIdx={currentIdx} className="w-7 h-7 inline-block" />
            <span>
              Buka Gembok Peti Kode ({playerMode === 2 ? '2 Pemain Layar Terbagi' : `Kelas ${grade}`})
            </span>
          </h2>
          <p className="text-xs text-slate-600">
            {playerMode === 2
              ? 'Adu cepat membuka 5 peti bajak laut dengan 5 gembok berbeda (5–6 pilihan & kode ★)!'
              : 'Buka 5 variasi peti bajak laut & 5 gembok berbeda dengan 5–6 pilihan kode & huruf bintang (★)!'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleResetGame}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-sm border border-sky-200 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Ulangi</span>
        </button>
      </div>

      {/* 5 Varied Pirate Chests & Padlocks Row (1P Mode) */}
      {playerMode === 1 && (
        <div className="grid grid-cols-5 gap-2 sm:gap-3">
          {puzzles.map((p, idx) => {
            const unlocked = isDone || idx < currentIdx || (idx === currentIdx && justUnlocked);
            const active = !isDone && idx === currentIdx && !justUnlocked;
            const variant = CHEST_VARIANTS[idx % CHEST_VARIANTS.length];
            return (
              <div
                key={p.id}
                className={`rounded-2xl border-2 p-2.5 sm:p-3 text-center flex flex-col items-center gap-1 transition-all ${
                  unlocked
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-xs'
                    : active
                    ? 'bg-amber-50 border-amber-400 text-amber-950 shadow-sm ring-2 ring-amber-300/70'
                    : 'bg-white border-slate-200 text-slate-500'
                }`}
              >
                <PirateChestSvg
                  unlocked={unlocked}
                  active={active}
                  variantIdx={idx}
                  className="w-14 h-12 sm:w-16 sm:h-14"
                />
                <span className="text-[11px] font-extrabold leading-tight">
                  {unlocked ? 'Terbuka!' : `Gembok ${idx + 1}`}
                </span>
                <span className="hidden sm:block text-[10px] font-semibold opacity-80 leading-tight truncate max-w-full">
                  {variant.name}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {isDone ? (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-400 p-6 sm:p-8 text-center space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-4">
            <img
              src={TREASURE_CHEST_IMAGE}
              alt="Peti Harta Karun Bajak Laut Terbuka"
              className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-4 border-amber-400 shadow-md"
            />
            <div className="flex items-center gap-1.5">
              <PirateChestSvg unlocked variantIdx={0} className="w-16 h-14" />
              <PirateChestSvg unlocked variantIdx={3} className="w-16 h-14" />
              <PirateChestSvg unlocked variantIdx={4} className="w-16 h-14" />
            </div>
          </div>
          <Trophy className="w-10 h-10 text-amber-500 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl text-slate-900">
            {playerMode === 2
              ? `Selamat ${winnerLane === 1 ? player1Name : player2Name}! Gembok Peti Bajak Laut Berhasil Dibuka Duluan!`
              : 'Semua 5 Gembok Peti Bajak Laut Terbuka! Harta Emas & Berlian Milikmu!'}
          </h3>
          <p className="text-sm font-bold text-amber-800">
            Hadiah Peti Pusaka: +50 Koin Emas
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleResetGame}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border-b-4 border-amber-500 cursor-pointer"
            >
              Main Lagi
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
      ) : playerMode === 2 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <LockLane
            key={`l1_${dualSeed}`}
            laneId={1}
            playerName={player1Name}
            puzzles={puzzles.slice(0, 5)}
            winnerLane={winnerLane}
            preferredHelper={preferredHelper}
            onWinLane={handleDualWin}
          />
          <LockLane
            key={`l2_${dualSeed}`}
            laneId={2}
            playerName={player2Name}
            puzzles={puzzles2.slice(0, 5)}
            winnerLane={winnerLane}
            preferredHelper={preferredHelper}
            onWinLane={handleDualWin}
          />
        </div>
      ) : (
        <div className="bg-white rounded-3xl border-2 border-amber-300 p-5 sm:p-6 space-y-5 shadow-sm">
          {/* Active Pirate Chest + Padlock Showcase */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-amber-50 via-orange-50/70 to-amber-50 rounded-2xl border border-amber-200 p-4">
            <div className="flex items-center gap-3.5">
              <div className="relative shrink-0 bg-white rounded-2xl border border-amber-300 p-2 shadow-xs flex items-center gap-1">
                <PirateChestSvg
                  unlocked={justUnlocked}
                  active={!justUnlocked}
                  variantIdx={currentIdx}
                  className="w-16 h-14 sm:w-20 sm:h-16"
                />
                <PiratePadlockSvg
                  unlocked={justUnlocked}
                  variantIdx={currentIdx}
                  className="w-10 h-10 sm:w-11 sm:h-11"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {puzzle.levelTag && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-900 text-white text-[11px] font-extrabold">
                      {puzzle.levelTag}
                    </span>
                  )}
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                    {CHEST_VARIANTS[currentIdx % CHEST_VARIANTS.length].name} · {puzzle.title}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-amber-300 text-[11px] font-extrabold text-amber-900">
                    {puzzle.tokens.length} Pilihan
                  </span>
                  {puzzle.starNote && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-300 text-slate-950 text-[11px] font-extrabold">
                      {puzzle.starNote}
                    </span>
                  )}
                </div>
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 mt-0.5">
                  {puzzle.instruction}
                </h3>
              </div>
            </div>
            <button
              type="button"
              disabled={helpExhausted}
              onClick={handleToggleHint1P}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border ${
                helpExhausted
                  ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>
                Bantuan {helperShortName} ({Math.max(0, 2 - helpUsed)}/2)
              </span>
            </button>
          </div>

          {showHint && (
            <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-center gap-3 text-sm font-semibold text-amber-950">
              <CharacterAvatar character={favoriteHelper} size="sm" />
              <span>
                Petunjuk {helperInfo.name}: {puzzle.hint} (Kepingan berikutnya ditandai berkedip!)
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-2.5 p-4 rounded-2xl bg-slate-50 border border-slate-200 min-h-[76px]">
            {puzzle.answer.map((_, slotIdx) => {
              const tokenIndex = pickedIndices[slotIdx];
              const val = tokenIndex !== undefined ? puzzle.tokens[tokenIndex] : '';
              return (
                <button
                  key={slotIdx}
                  type="button"
                  disabled={!val || isError || justUnlocked}
                  onClick={() => handleRemoveSlot1P(slotIdx)}
                  className={`min-w-[56px] ${
                    puzzle.visualKind === 'pancasila' && val ? 'h-auto py-2 px-3' : 'h-14 px-3'
                  } rounded-xl border-2 flex items-center justify-center gap-2 font-display font-extrabold text-base sm:text-lg transition-colors ${
                    isError && val
                      ? 'bg-rose-100 border-rose-400 text-rose-900'
                      : val
                      ? 'bg-amber-300 border-amber-500 text-slate-950 cursor-pointer hover:bg-amber-200'
                      : 'bg-white border-dashed border-slate-300 text-slate-400 cursor-default'
                  }`}
                >
                  {val && puzzle.visualKind === 'pancasila' ? (
                    <>
                      <PancasilaSymbolSvg symbol={val} className="w-8 h-8 shrink-0" />
                      <span className="text-sm">{val}</span>
                    </>
                  ) : (
                    val || slotIdx + 1
                  )}
                </button>
              );
            })}
          </div>

          {statusMsg && (
            <p
              className={`text-center text-sm font-bold flex items-center justify-center gap-1.5 ${
                isError ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {isError ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
              <span>{statusMsg}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-3">
            {puzzle.tokens.map((tok, idx) => {
              const used = pickedIndices.includes(idx);
              const isSuggested = idx === highlightedTokenIdx;
              const isStar = tok === '★';
              const isPancasila = puzzle.visualKind === 'pancasila';
              return (
                <button
                  key={`${puzzle.id}_${idx}`}
                  type="button"
                  disabled={used || justUnlocked}
                  onClick={() => handleTapToken(idx)}
                  className={`min-w-[64px] px-4 py-3 rounded-2xl border-2 font-display font-extrabold text-base sm:text-lg transition-all cursor-pointer touch-manipulation flex flex-col items-center gap-1.5 ${
                    used
                      ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default opacity-50'
                      : isSuggested
                      ? 'bg-amber-200 border-amber-500 text-amber-950 ring-4 ring-amber-300 animate-pulse shadow-sm'
                      : isStar
                      ? 'bg-gradient-to-br from-amber-300 to-yellow-200 border-amber-500 text-amber-950 active:scale-95 shadow-xs'
                      : `${TOKEN_PALETTES[idx % TOKEN_PALETTES.length]} active:scale-95 shadow-xs`
                  }`}
                >
                  {isPancasila && <PancasilaSymbolSvg symbol={tok} className="w-12 h-12" />}
                  <span>{tok}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setPickedIndices([])}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
            >
              Kosongkan Susunan
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
