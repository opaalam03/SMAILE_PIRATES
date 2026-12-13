import React, { useEffect, useId, useState } from 'react';
import { ArrowLeft, Flag, Lightbulb, Mountain, RotateCcw, Trophy } from 'lucide-react';
import { CHARACTER_INFO } from '../../data/curriculum';
import {
  getRaceQuestions,
  getRaceQuestionsDual,
  RaceQuestion,
} from '../../data/smileGamesData';
import { CharacterId, GradeLevel, PlayerMode } from '../../types';
import { soundEngine } from '../../utils/audio';
import { shuffle5Times } from '../../utils/questionUtils';
import { CharacterAvatar } from '../CharacterAvatar';
import kelapaBgImg from '../../assets/images/climb_kelapa_clean_1796183003532.jpg';
import bentengBgImg from '../../assets/images/climb_benteng_bright_1796182977141.jpg';
import pohonHijauBgImg from '../../assets/images/climb_pohon_hijau_1796182975925.jpg';

interface LombaPanjatGameProps {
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

type ClimbArenaId = 'kelapa' | 'benteng' | 'akar';
type ClimberId = 'pantai' | 'bajak_laut' | 'rimba';

interface ClimbArenaMeta {
  id: ClimbArenaId;
  title: string;
  shortLabel: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  defaultClimber: ClimberId;
  summitLabel: string;
  badgeClass: string;
  borderClass: string;
  baseBottomPct: number;
  summitSpanPct: number;
  leftTrackPct: number;
  rightTrackPct: number;
  showRope?: boolean;
}

interface ClimberMeta {
  id: ClimberId;
  name: string;
  shortLabel: string;
}

const CLIMB_ARENAS: ClimbArenaMeta[] = [
  {
    id: 'kelapa',
    title: 'Pohon Kelapa Pantai',
    shortLabel: 'Pohon Kelapa',
    subtitle: 'Panjat batang pohon kelapa lebar di pinggir pantai cerah hingga buah kelapa puncak!',
    imageSrc: kelapaBgImg,
    imageAlt: 'Pohon kelapa berbatang lebar di pinggir pantai cerah berpasir keemasan',
    defaultClimber: 'pantai',
    summitLabel: 'Buah Kelapa Puncak',
    badgeClass: 'bg-cyan-700 text-white',
    borderClass: 'border-cyan-400',
    baseBottomPct: 7,
    summitSpanPct: 50,
    leftTrackPct: 40,
    rightTrackPct: 60,
  },
  {
    id: 'benteng',
    title: 'Benteng Menara Pertahanan',
    shortLabel: 'Benteng Menara',
    subtitle: 'Panjat menara batu benteng cerah & tali panjat hingga puncak bendera berkibar!',
    imageSrc: bentengBgImg,
    imageAlt: 'Menara benteng batu terang di bawah langit biru cerah dan hutan hijau',
    defaultClimber: 'bajak_laut',
    summitLabel: 'Puncak Menara Benteng',
    badgeClass: 'bg-amber-700 text-white',
    borderClass: 'border-amber-400',
    baseBottomPct: 8,
    summitSpanPct: 60,
    leftTrackPct: 43,
    rightTrackPct: 57,
    showRope: true,
  },
  {
    id: 'akar',
    title: 'Pohon Hijau Berakar',
    shortLabel: 'Pohon Hijau',
    subtitle: 'Naiki akar & batang pohon hijau tinggi di bawah langit cerah hingga pucuk daun!',
    imageSrc: pohonHijauBgImg,
    imageAlt: 'Pohon hijau tinggi berakar kokoh di bawah langit biru cerah',
    defaultClimber: 'rimba',
    summitLabel: 'Puncak Pohon Hijau',
    badgeClass: 'bg-emerald-700 text-white',
    borderClass: 'border-emerald-400',
    baseBottomPct: 7,
    summitSpanPct: 60,
    leftTrackPct: 40,
    rightTrackPct: 60,
  },
];

const CLIMBERS: ClimberMeta[] = [
  { id: 'pantai', name: 'Pemanjat Pantai', shortLabel: 'Pemanjat Pantai' },
  { id: 'bajak_laut', name: 'Kru Bajak Laut', shortLabel: 'Kru Bajak Laut' },
  { id: 'rimba', name: 'Penjelajah Rimba', shortLabel: 'Penjelajah Rimba' },
];

const OPTION_PALETTES = [
  'bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-slate-900',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-slate-900',
  'bg-sky-50 hover:bg-sky-100 border-sky-300 text-slate-900',
  'bg-violet-50 hover:bg-violet-100 border-violet-300 text-slate-900',
];

const BADGE_PALETTES = [
  'bg-emerald-600 text-white',
  'bg-amber-500 text-slate-950',
  'bg-sky-600 text-white',
  'bg-violet-600 text-white',
];

const TF_PALETTES = [
  'bg-indigo-50 hover:bg-indigo-100 border-indigo-300 text-indigo-950',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950',
];

/**
 * Natural-proportioned, sunset-shaded climbing character illustrations
 * designed to blend harmoniously with realistic photographic backdrops.
 */
const ClimberSvg: React.FC<{
  climber: ClimberId;
  isClimbing?: boolean;
  isSummit?: boolean;
  stepPhase?: number;
  mirror?: boolean;
  className?: string;
}> = ({
  climber,
  isClimbing = false,
  isSummit = false,
  stepPhase = 0,
  mirror = false,
  className = 'w-16 h-16',
}) => {
  const uid = useId().replace(/:/g, '');
  const altStep = stepPhase % 2 === 1;

  const transformStyle = `${mirror ? 'scaleX(-1) ' : ''}${isClimbing ? 'translateY(-4px) scale(1.06)' : ''}`.trim();
  const visibilityShadow =
    '[filter:drop-shadow(0_0_2.5px_rgba(255,255,255,0.98))_drop-shadow(0_4px_8px_rgba(0,0,0,0.72))]';

  if (climber === 'pantai') {
    const leftArmY = altStep ? 13 : 23;
    const rightArmY = altStep ? 23 : 12;
    const leftLegY = altStep ? 81 : 72;
    const rightLegY = altStep ? 72 : 81;

    return (
      <svg
        viewBox="0 0 96 96"
        style={transformStyle ? { transform: transformStyle } : undefined}
        className={`${className} transition-transform duration-300 ${visibilityShadow}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`cSkin_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFEDD5" />
            <stop offset="100%" stopColor="#FDBA74" />
          </linearGradient>
          <linearGradient id={`cPants_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>

        {/* Far climbing arm */}
        <path
          d={`M54 39 L63 ${rightArmY}`}
          fill="none"
          stroke={`url(#cSkin_${uid})`}
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="63" cy={rightArmY} r="4.1" fill={`url(#cSkin_${uid})`} />

        {/* Far leg climbing barefoot */}
        <path
          d={`M53 60 L60 ${rightLegY}`}
          fill="none"
          stroke={`url(#cPants_${uid})`}
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <ellipse cx="62" cy={rightLegY + 2} rx="5" ry="3.2" fill={`url(#cSkin_${uid})`} />

        {/* Red-and-white striped beach climber shirt + warm brown vest */}
        <path
          d="M38 36 L58 36 L60 61 L36 61 Z"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="1"
        />
        <path d="M37 41 H59 M37 48 H59 M36 55 H60" stroke="#EF4444" strokeWidth="3.6" />
        <path d="M38 36 L44 36 L43 61 L36 61 Z" fill="#92400E" />
        <path d="M52 36 L58 36 L60 61 L53 61 Z" fill="#92400E" />

        {/* Near leg bent climbing */}
        <path
          d={`M43 60 Q33 70 44 ${leftLegY}`}
          fill="none"
          stroke={`url(#cPants_${uid})`}
          strokeWidth="8.8"
          strokeLinecap="round"
        />
        <ellipse cx="47" cy={leftLegY + 2} rx="5.3" ry="3.3" fill={`url(#cSkin_${uid})`} />

        {/* Smiling head with dark navy coastal bandana */}
        <circle cx="48" cy="25" r="10.5" fill={`url(#cSkin_${uid})`} />
        <circle cx="52" cy="24" r="1.7" fill="#0F172A" />
        <circle cx="57" cy="24" r="1.5" fill="#0F172A" />
        <circle cx="52.4" cy="23.4" r="0.55" fill="#FFFFFF" />
        <path
          d={isSummit ? 'M48 29 Q53 33 57 28.5' : 'M49 29 Q53 31.5 56 29'}
          fill="none"
          stroke="#7C2D12"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Dark navy bandana */}
        <path d="M37 22 Q48 11 59 21 L57 24 Q48 19 38 24 Z" fill="#1E3A8A" stroke="#93C5FD" strokeWidth="0.9" />
        <path d="M37 22 L28 25 L30 29 L38 24 Z" fill="#1E40AF" />

        {/* Near climbing arm reaching upward */}
        <path
          d={`M42 40 Q38 26 52 ${leftArmY}`}
          fill="none"
          stroke={`url(#cSkin_${uid})`}
          strokeWidth="7.4"
          strokeLinecap="round"
        />
        <circle cx="52" cy={leftArmY} r="4.3" fill={`url(#cSkin_${uid})`} />
      </svg>
    );
  }

  if (climber === 'bajak_laut') {
    const leftArmY = altStep ? 13 : 23;
    const rightArmY = altStep ? 23 : 12;
    const leftLegY = altStep ? 83 : 74;
    const rightLegY = altStep ? 74 : 83;

    return (
      <svg
        viewBox="0 0 96 96"
        style={transformStyle ? { transform: transformStyle } : undefined}
        className={`${className} transition-transform duration-300 ${visibilityShadow}`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`pVest_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EF4444" />
            <stop offset="60%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#991B1B" />
          </linearGradient>
          <linearGradient id={`pPants_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>
          <linearGradient id={`pSkin_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFEDD5" />
            <stop offset="100%" stopColor="#FDBA74" />
          </linearGradient>
        </defs>

        {/* Far climbing arm in crisp white shirt */}
        <path
          d={`M54 38 L63 ${rightArmY}`}
          fill="none"
          stroke="#F8FAFC"
          strokeWidth="7.2"
          strokeLinecap="round"
        />
        <circle cx="63" cy={rightArmY} r="4.1" fill={`url(#pSkin_${uid})`} />

        {/* Far leg in bright ocean-blue pants & golden-cuffed boot */}
        <path
          d={`M53 59 L60 ${rightLegY}`}
          fill="none"
          stroke="#0284C7"
          strokeWidth="8.5"
          strokeLinecap="round"
        />
        <path
          d={`M56 ${rightLegY - 2} L67 ${rightLegY + 1} L66 ${rightLegY + 5} L55 ${rightLegY + 4} Z`}
          fill="#78350F"
        />

        {/* Vivid Crimson Pirate Captain Vest */}
        <path
          d="M37 36 L57 36 L59 61 L35 61 Z"
          fill={`url(#pVest_${uid})`}
          stroke="#FEF08A"
          strokeWidth="1"
        />
        {/* Crisp White Shirt Collar */}
        <path d="M44 36 L52 36 L49 46 Z" fill="#FFFFFF" />
        {/* Bright Gold Waist Sash & Buckle */}
        <rect x="35" y="52" width="24" height="6" rx="2" fill="#FACC15" />
        <rect x="46" y="52" width="6" height="6" rx="1" fill="#0F172A" />
        <path d="M35 58 L29 69 L34 70 L39 58 Z" fill="#EAB308" />

        {/* Near leg in bright sky-blue pants */}
        <path
          d={`M43 59 Q34 70 44 ${leftLegY}`}
          fill="none"
          stroke={`url(#pPants_${uid})`}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d={`M40 ${leftLegY - 2} L53 ${leftLegY + 1} L52 ${leftLegY + 5} L39 ${leftLegY + 4} Z`}
          fill="#92400E"
        />

        {/* Head looking up */}
        <circle cx="48" cy="26" r="10.5" fill={`url(#pSkin_${uid})`} />
        <circle cx="52" cy="25" r="1.6" fill="#0F172A" />
        <path d="M38 22 L58 25" stroke="#0F172A" strokeWidth="1.6" />
        <ellipse cx="56" cy="25" rx="2.4" ry="2.2" fill="#0F172A" />
        {/* Bright navy & gold tricorn pirate hat */}
        <path
          d="M32 22 Q48 6 65 21 L59 24 Q48 20 36 24 Z"
          fill="#1E3A8A"
          stroke="#FACC15"
          strokeWidth="1.6"
        />
        <circle cx="49" cy="15" r="2.3" fill="#FACC15" />

        {/* Near climbing arm in crisp white sleeve reaching high */}
        <path
          d={`M41 40 Q37 26 52 ${leftArmY}`}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="7.8"
          strokeLinecap="round"
        />
        <circle cx="52" cy={leftArmY} r="4.3" fill={`url(#pSkin_${uid})`} />
      </svg>
    );
  }

  // 'rimba' — Penjelajah Rimba (High-contrast golden-orange explorer against green trees)
  const leftArmY = altStep ? 13 : 23;
  const rightArmY = altStep ? 23 : 12;
  const leftLegY = altStep ? 83 : 74;
  const rightLegY = altStep ? 74 : 83;

  return (
    <svg
      viewBox="0 0 96 96"
      style={transformStyle ? { transform: transformStyle } : undefined}
      className={`${className} transition-transform duration-300 ${visibilityShadow}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`rVest_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id={`rSkin_${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFEDD5" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
        <linearGradient id={`rPack_${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
      </defs>

      {/* Bright red explorer backpack */}
      <rect x="27" y="36" width="13" height="23" rx="5" fill={`url(#rPack_${uid})`} stroke="#FEF08A" strokeWidth="1" />
      <path d="M27 44 H40" stroke="#FACC15" strokeWidth="2.2" />

      {/* Far arm in bright tangerine sleeve */}
      <path
        d={`M54 38 L63 ${rightArmY}`}
        fill="none"
        stroke="#FB923C"
        strokeWidth="7.2"
        strokeLinecap="round"
      />
      <circle cx="63" cy={rightArmY} r="4.1" fill={`url(#rSkin_${uid})`} />

      {/* Far leg in bright sky-blue pants */}
      <path
        d={`M53 59 L60 ${rightLegY}`}
        fill="none"
        stroke="#0284C7"
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d={`M56 ${rightLegY - 2} L67 ${rightLegY + 1} L66 ${rightLegY + 5} L55 ${rightLegY + 4} Z`}
        fill="#78350F"
      />

      {/* Bright Golden-Orange Explorer Jacket */}
      <path
        d="M37 36 L57 36 L59 61 L36 61 Z"
        fill={`url(#rVest_${uid})`}
        stroke="#FEF9C3"
        strokeWidth="1"
      />
      <rect x="36" y="53" width="23" height="4.5" fill="#7C2D12" />
      <rect x="47" y="53" width="5" height="4.5" fill="#FEF08A" />

      {/* Near leg in bright sky-blue climbing pants */}
      <path
        d={`M43 59 Q34 70 44 ${leftLegY}`}
        fill="none"
        stroke="#38BDF8"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <path
        d={`M40 ${leftLegY - 2} L53 ${leftLegY + 1} L52 ${leftLegY + 5} L39 ${leftLegY + 4} Z`}
        fill="#92400E"
      />

      {/* Head & Coral-Red Explorer Bandana */}
      <circle cx="48" cy="26" r="10.5" fill={`url(#rSkin_${uid})`} />
      <path d="M38 24 Q43 13 55 17 Q50 14 40 19 Z" fill="#1E293B" />
      <path d="M37 22 Q48 16 58 21 L57 24 Q48 20 37 24 Z" fill="#EF4444" stroke="#FEF08A" strokeWidth="0.9" />
      <circle cx="52" cy="25.5" r="1.6" fill="#0F172A" />
      <path d="M51 31 Q54.5 33 57 30.8" fill="none" stroke="#7C2D12" strokeWidth="1.5" strokeLinecap="round" />

      {/* Near arm in bright yellow-gold sleeve */}
      <path
        d={`M41 40 Q37 26 52 ${leftArmY}`}
        fill="none"
        stroke="#FACC15"
        strokeWidth="7.8"
        strokeLinecap="round"
      />
      <circle cx="52" cy={leftArmY} r="4.3" fill={`url(#rSkin_${uid})`} />
    </svg>
  );
};

const ClimbArenaScene: React.FC<{
  arena: ClimbArenaMeta;
  dualLane?: boolean;
}> = ({ arena, dualLane = false }) => {
  return (
    <>
      <img
        src={arena.imageSrc}
        alt={arena.imageAlt}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
      />
      {/* Light bottom-only edge readability gradient so bright scenes stay vivid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(to bottom, rgba(15,23,42,0.03) 0%, rgba(15,23,42,0) 60%, rgba(15,23,42,0.18) 100%)',
        }}
      />
      {dualLane ? (
        arena.showRope && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <line
              x1="50"
              y1="20"
              x2="50"
              y2="92"
              stroke="#F59E0B"
              strokeWidth="0.9"
              strokeDasharray="1.8 1.2"
            />
            <circle cx="50" cy="20" r="1.2" fill="#FDE68A" />
          </svg>
        )
      ) : (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {arena.id === 'kelapa' && (
            <>
              {/* Subtle dark contrast under-stroke so lines remain crisp against sky/trunk */}
              <path
                d="M 45 92 L 47 34"
                fill="none"
                stroke="rgba(15,23,42,0.45)"
                strokeWidth="1.25"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
              />
              <path
                d="M 55 92 L 53 34"
                fill="none"
                stroke="rgba(15,23,42,0.45)"
                strokeWidth="1.25"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
              />
              {/* Main directional climbing guide lines hugging the coconut trunk */}
              <path
                d="M 45 92 L 47 34"
                fill="none"
                stroke="#FACC15"
                strokeWidth="0.72"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
              />
              <path
                d="M 55 92 L 53 34"
                fill="none"
                stroke="#FDE68A"
                strokeWidth="0.72"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
                opacity="0.92"
              />
              <circle cx="47" cy="34" r="1.15" fill="#FACC15" stroke="#0F172A" strokeWidth="0.35" />
              <circle cx="53" cy="34" r="1.15" fill="#FDE68A" stroke="#0F172A" strokeWidth="0.35" />
            </>
          )}

          {arena.id === 'benteng' && (
            <>
              <line
                x1="44"
                y1="20"
                x2="44"
                y2="92"
                stroke="#F59E0B"
                strokeWidth="0.7"
                strokeDasharray="1.8 1.2"
              />
              <line
                x1="56"
                y1="20"
                x2="56"
                y2="92"
                stroke="#FBBF24"
                strokeWidth="0.7"
                strokeDasharray="1.8 1.2"
                opacity="0.85"
              />
              <circle cx="44" cy="20" r="1.1" fill="#FDE68A" />
              <circle cx="56" cy="20" r="1.1" fill="#FDE68A" />
            </>
          )}

          {arena.id === 'akar' && (
            <>
              {/* Contrast backing along roots, trunk, and upper canopy */}
              <path
                d="M 40.5 92 Q 43.2 56 42 14"
                fill="none"
                stroke="rgba(15,23,42,0.52)"
                strokeWidth="1.25"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
              />
              <path
                d="M 59.5 92 Q 56.8 56 58 14"
                fill="none"
                stroke="rgba(15,23,42,0.52)"
                strokeWidth="1.25"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
              />
              {/* Bright directional guide lines all the way to the lush green summit */}
              <path
                d="M 40.5 92 Q 43.2 56 42 14"
                fill="none"
                stroke="#FACC15"
                strokeWidth="0.72"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
              />
              <path
                d="M 59.5 92 Q 56.8 56 58 14"
                fill="none"
                stroke="#A7F3D0"
                strokeWidth="0.72"
                strokeDasharray="1.9 1.3"
                strokeLinecap="round"
                opacity="0.92"
              />
              <circle cx="42" cy="14" r="1.15" fill="#FACC15" stroke="#0F172A" strokeWidth="0.35" />
              <circle cx="58" cy="14" r="1.15" fill="#A7F3D0" stroke="#0F172A" strokeWidth="0.35" />
            </>
          )}
        </svg>
      )}
    </>
  );
};

interface DualClimbLaneProps {
  laneId: 1 | 2;
  playerName: string;
  arena: ClimbArenaMeta;
  climber: ClimberId;
  questions: RaceQuestion[];
  preferredHelper: CharacterId;
  winnerLane: 1 | 2 | null;
  onWinLane: (laneId: 1 | 2, progress: number) => void;
}

const DualClimbLane: React.FC<DualClimbLaneProps> = ({
  laneId,
  playerName,
  arena,
  climber,
  questions,
  preferredHelper,
  winnerLane,
  onWinLane,
}) => {
  const favoriteHelper: CharacterId = preferredHelper || 'kapten';
  const helperInfo = CHARACTER_INFO[favoriteHelper] || CHARACTER_INFO.kapten;
  const helperShortName = helperInfo.name.split(' ')[0];

  const [qIdx, setQIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'err' | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isClimbingPulse, setIsClimbingPulse] = useState(false);
  const [helpUsed, setHelpUsed] = useState(0);
  const [helpedIdx, setHelpedIdx] = useState<number | null>(null);
  const [eliminated, setEliminated] = useState<number[]>([]);

  const q = questions[qIdx % questions.length];
  const helpExhausted = helpedIdx !== qIdx && helpUsed >= 2;
  const isLaneWinner = winnerLane === laneId;
  const stepPhase = Math.round(progress / 20);
  const climberBottomPct = arena.baseBottomPct + (progress / 100) * arena.summitSpanPct;
  const climberName = CLIMBERS.find((c) => c.id === climber)?.shortLabel || 'Pemanjat';

  const handleUseHelper = () => {
    if (winnerLane !== null || helpedIdx === qIdx || helpUsed >= 2) return;
    soundEngine.playClick();
    setHelpUsed((c) => c + 1);
    setHelpedIdx(qIdx);
    if (!q.isTrueFalse && q.options.length >= 4) {
      const wrongIndices = q.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== q.correctIndex);
      setEliminated(shuffle5Times(wrongIndices).slice(0, 2));
    } else {
      setEliminated([]);
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (winnerLane !== null) return;
    if (optIdx === q.correctIndex) {
      soundEngine.playCorrect();
      const nextProgress = Math.min(100, progress + 20);
      setProgress(nextProgress);
      setFlash('ok');
      setIsClimbingPulse(true);
      setFeedback(nextProgress >= 100 ? 'Puncak tercapai!' : 'Naik lebih tinggi! +20%');
      if (nextProgress >= 100) {
        onWinLane(laneId, nextProgress);
      }
      window.setTimeout(() => {
        setFlash(null);
        setFeedback('');
        setIsClimbingPulse(false);
      }, 650);
    } else {
      soundEngine.playEncourage();
      setFlash('err');
      setFeedback(`Kurang tepat! Benar: ${q.options[q.correctIndex]}`);
      window.setTimeout(() => {
        setFlash(null);
        setFeedback('');
      }, 1500);
    }
    setQIdx((c) => c + 1);
    setHelpedIdx(null);
    setEliminated([]);
  };

  return (
    <div
      className={`rounded-3xl border-2 p-4 sm:p-5 space-y-3.5 transition-all select-none ${
        isLaneWinner
          ? 'bg-emerald-50 border-emerald-400 shadow-md'
          : laneId === 1
          ? 'bg-white border-sky-300'
          : 'bg-white border-amber-300'
      }`}
    >
      {/* Lane Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold shrink-0 ${
              laneId === 1 ? 'bg-sky-600 text-white' : 'bg-amber-400 text-slate-950'
            }`}
          >
            {playerName}
          </span>
          <span className="text-xs font-bold text-slate-600 truncate">{climberName}</span>
        </div>
        <span className="text-xs font-extrabold text-slate-700 tabular-nums shrink-0">
          Ketinggian {progress}%
        </span>
      </div>

      {/* Realistic Climbing Scene Stage */}
      <div
        className={`relative h-[270px] sm:h-[310px] rounded-2xl border-2 overflow-hidden bg-slate-900 ${arena.borderClass}`}
      >
        <ClimbArenaScene arena={arena} dualLane />

        {/* Step Rungs Indicator */}
        <div className="absolute right-2 top-2 bottom-2 flex flex-col justify-between pointer-events-none z-10">
          {[5, 4, 3, 2, 1].map((lvl) => {
            const reached = progress >= lvl * 20;
            return (
              <span
                key={lvl}
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums border backdrop-blur-xs ${
                  reached
                    ? 'bg-emerald-500 text-white border-emerald-200 shadow-xs'
                    : 'bg-slate-950/70 text-white border-white/25'
                }`}
              >
                {lvl === 5 ? 'Puncak!' : `Pos ${lvl}`}
              </span>
            );
          })}
        </div>

        {/* Animated Climber positioned directly on the central trunk/tower/roots */}
        <div
          className="absolute left-1/2 -translate-x-1/2 transition-all duration-500 ease-out flex flex-col items-center z-20 pointer-events-none"
          style={{ bottom: `${climberBottomPct}%` }}
        >
          {feedback && flash === 'ok' && (
            <span className="px-2 py-0.5 rounded-lg bg-emerald-500 text-white text-[10px] font-extrabold shadow-md mb-0.5 whitespace-nowrap">
              Naik!
            </span>
          )}
          <ClimberSvg
            climber={climber}
            isClimbing={isClimbingPulse}
            isSummit={progress >= 100}
            stepPhase={stepPhase}
            className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px]"
          />
        </div>
      </div>

      {/* Question Card */}
      <div
        className={`rounded-2xl border p-3.5 space-y-3 ${
          flash === 'ok'
            ? 'bg-emerald-50 border-emerald-300'
            : flash === 'err'
            ? 'bg-rose-50 border-rose-300'
            : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-extrabold uppercase text-slate-700">
              {q.categoryTag || 'Tantangan'}
            </span>
            <span className="text-[11px] font-bold text-slate-500 tabular-nums">
              Soal #{qIdx + 1}
            </span>
          </div>
          <button
            type="button"
            disabled={helpExhausted || helpedIdx === qIdx}
            onPointerDown={(e) => {
              e.preventDefault();
              handleUseHelper();
            }}
            style={{ touchAction: 'manipulation' }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border shrink-0 ${
              helpExhausted || helpedIdx === qIdx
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

        <p className="font-display font-extrabold text-sm sm:text-base text-slate-900 leading-snug">
          {q.prompt}
        </p>

        {helpedIdx === qIdx && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-amber-950">
            <CharacterAvatar character={favoriteHelper} size="sm" />
            <span>{q.hint}</span>
          </div>
        )}

        {feedback && (
          <p
            className={`text-xs font-extrabold ${
              flash === 'ok' ? 'text-emerald-700' : 'text-rose-600'
            }`}
          >
            {feedback}
          </p>
        )}

        <div className="grid grid-cols-2 gap-2">
          {q.options.map((opt, idx) => {
            const isEliminated = eliminated.includes(idx);
            const palette = q.isTrueFalse
              ? TF_PALETTES[idx % TF_PALETTES.length]
              : OPTION_PALETTES[idx % OPTION_PALETTES.length];
            const badge = q.isTrueFalse
              ? idx === 0
                ? 'bg-indigo-600 text-white'
                : 'bg-amber-500 text-slate-950'
              : BADGE_PALETTES[idx % BADGE_PALETTES.length];
            return (
              <button
                key={`${q.id}_${idx}`}
                type="button"
                disabled={isEliminated || winnerLane !== null}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleAnswer(idx);
                }}
                style={{ touchAction: 'manipulation' }}
                className={`min-h-[48px] px-2.5 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm text-left flex items-center gap-2 transition-transform active:scale-95 ${
                  isEliminated
                    ? 'bg-slate-100 border-slate-200 text-slate-300 line-through opacity-50 cursor-not-allowed'
                    : `${palette} cursor-pointer`
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-extrabold shrink-0 ${
                    isEliminated ? 'bg-slate-200 text-slate-400' : badge
                  }`}
                >
                  {q.isTrueFalse ? (idx === 0 ? 'B' : 'S') : String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-tight break-words">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const LombaPanjatGame: React.FC<LombaPanjatGameProps> = ({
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

  const [arenaId, setArenaId] = useState<ClimbArenaId>('kelapa');
  const [p1Climber, setP1Climber] = useState<ClimberId>('pantai');
  const [p2Climber, setP2Climber] = useState<ClimberId>('bajak_laut');

  const [initialPools] = useState(() =>
    playerMode === 2
      ? getRaceQuestionsDual(grade)
      : { p1: getRaceQuestions(grade), p2: getRaceQuestions(grade) }
  );

  const [p1Questions, setP1Questions] = useState<RaceQuestion[]>(initialPools.p1);
  const [p2Questions, setP2Questions] = useState<RaceQuestion[]>(initialPools.p2);

  const [p1Idx, setP1Idx] = useState(0);
  const [p1Progress, setP1Progress] = useState(0);
  const [p2Progress, setP2Progress] = useState(0);
  const [p1Flash, setP1Flash] = useState<'ok' | 'err' | null>(null);
  const [p1Feedback, setP1Feedback] = useState('');
  const [p1Wrong, setP1Wrong] = useState(0);
  const [p1ClimbingPulse, setP1ClimbingPulse] = useState(false);

  const [p1HelpUsed, setP1HelpUsed] = useState(0);
  const [p1HelpedIdx, setP1HelpedIdx] = useState<number | null>(null);
  const [p1Eliminated, setP1Eliminated] = useState<number[]>([]);

  const [winner, setWinner] = useState<'p1' | 'p2' | null>(null);
  const [rewarded, setRewarded] = useState(false);
  const [dualSeed, setDualSeed] = useState(0);

  const currentArena = CLIMB_ARENAS.find((a) => a.id === arenaId) || CLIMB_ARENAS[0];

  // Gentle rival climb in 1P mode (+10% every 4.8s = ~48s total)
  useEffect(() => {
    if (playerMode !== 1 || winner) return;
    const timer = window.setInterval(() => {
      setP2Progress((prev) => {
        const next = Math.min(100, prev + 10);
        if (next >= 100) {
          setWinner((w) => w || 'p2');
        }
        return next;
      });
    }, 4800);
    return () => window.clearInterval(timer);
  }, [playerMode, winner]);

  useEffect(() => {
    if (winner && !rewarded) {
      setRewarded(true);
      soundEngine.playVictory();
      onRewardCoins(winner === 'p1' || playerMode === 2 ? 45 : 15, 5);
    }
  }, [winner, rewarded, playerMode, onRewardCoins]);

  const handleSelectArena = (nextArenaId: ClimbArenaId) => {
    soundEngine.playClick();
    setArenaId(nextArenaId);
    const meta = CLIMB_ARENAS.find((a) => a.id === nextArenaId);
    if (meta) {
      setP1Climber(meta.defaultClimber);
      const secondary: ClimberId =
        meta.defaultClimber === 'pantai'
          ? 'bajak_laut'
          : meta.defaultClimber === 'bajak_laut'
          ? 'rimba'
          : 'pantai';
      setP2Climber(secondary);
    }
  };

  const handleReset = () => {
    soundEngine.playClick();
    if (playerMode === 2) {
      const dual = getRaceQuestionsDual(grade);
      setP1Questions(dual.p1);
      setP2Questions(dual.p2);
    } else {
      setP1Questions(getRaceQuestions(grade));
      setP2Questions(getRaceQuestions(grade));
    }
    setP1Idx(0);
    setP1Progress(0);
    setP2Progress(0);
    setP1Flash(null);
    setP1Feedback('');
    setP1Wrong(0);
    setP1ClimbingPulse(false);
    setP1HelpUsed(0);
    setP1HelpedIdx(null);
    setP1Eliminated([]);
    setWinner(null);
    setRewarded(false);
    setDualSeed((s) => s + 1);
  };

  const handleUseHelper1P = () => {
    if (winner || p1HelpedIdx === p1Idx || p1HelpUsed >= 2) return;
    const q = p1Questions[p1Idx % p1Questions.length];
    soundEngine.playClick();
    setP1HelpUsed((c) => c + 1);
    setP1HelpedIdx(p1Idx);
    if (!q.isTrueFalse && q.options.length >= 4) {
      const wrongIndices = q.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== q.correctIndex);
      setP1Eliminated(shuffle5Times(wrongIndices).slice(0, 2));
    } else {
      setP1Eliminated([]);
    }
  };

  const handleAnswer1P = (optionIdx: number) => {
    if (winner) return;
    const q = p1Questions[p1Idx % p1Questions.length];
    if (optionIdx === q.correctIndex) {
      soundEngine.playCorrect();
      const nextProgress = Math.min(100, p1Progress + 20);
      setP1Progress(nextProgress);
      setP1Flash('ok');
      setP1ClimbingPulse(true);
      setP1Feedback(nextProgress >= 100 ? 'Berhasil mencapai puncak!' : 'Naik terus ke atas! +20%');
      if (nextProgress >= 100) {
        setWinner('p1');
      }
      window.setTimeout(() => {
        setP1Flash(null);
        setP1Feedback('');
        setP1ClimbingPulse(false);
      }, 650);
    } else {
      soundEngine.playEncourage();
      setP1Flash('err');
      setP1Wrong((w) => w + 1);
      setP1Feedback(`Kurang tepat! Jawaban benar: ${q.options[q.correctIndex]}`);
      window.setTimeout(() => {
        setP1Flash(null);
        setP1Feedback('');
      }, 1500);
    }
    setP1Idx((i) => i + 1);
    setP1HelpedIdx(null);
    setP1Eliminated([]);
  };

  const handleDualWin = (laneId: 1 | 2, winProgress: number) => {
    if (winner !== null) return;
    setWinner(laneId === 1 ? 'p1' : 'p2');
    if (laneId === 1) setP1Progress(winProgress);
    else setP2Progress(winProgress);
    if (onRecordDailyWinner) {
      const winName = laneId === 1 ? player1Name : player2Name;
      const loseName = laneId === 1 ? player2Name : player1Name;
      onRecordDailyWinner(
        winName,
        loseName,
        'Lomba Panjat Puncak',
        `${currentArena.shortLabel} · 100% Puncak`
      );
    }
  };

  const q1 = p1Questions[p1Idx % p1Questions.length];
  const p1HelpExhausted = p1HelpedIdx !== p1Idx && p1HelpUsed >= 2;
  const p1BottomPct = currentArena.baseBottomPct + (p1Progress / 100) * currentArena.summitSpanPct;
  const p2BottomPct = currentArena.baseBottomPct + (p2Progress / 100) * currentArena.summitSpanPct;
  const p1LeftPct =
    currentArena.id === 'kelapa'
      ? 44.5 + (p1Progress / 100) * 2
      : currentArena.id === 'akar'
      ? 40.5 + (p1Progress / 100) * 1.5
      : currentArena.leftTrackPct;
  const p2LeftPct =
    currentArena.id === 'kelapa'
      ? 55.5 - (p2Progress / 100) * 2
      : currentArena.id === 'akar'
      ? 59.5 - (p2Progress / 100) * 1.5
      : currentArena.rightTrackPct;

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-emerald-200 p-4">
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
            <Mountain className="w-5 h-5 text-emerald-600" />
            <span>
              Lomba Panjat Puncak ({playerMode === 2 ? '2 Pemain Layar Terbagi' : `Kelas ${grade}`})
            </span>
          </h2>
          <p className="text-xs text-slate-600">{currentArena.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-sm border border-emerald-200 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Ulangi</span>
        </button>
      </div>

      {/* Arena & Climber Selector */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Pilih Latar Panjat (3 Arena)
            </p>
            <div className="flex flex-wrap gap-2">
              {CLIMB_ARENAS.map((a) => {
                const active = a.id === arenaId;
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => handleSelectArena(a.id)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer transition-all ${
                      active
                        ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50'
                    }`}
                  >
                    <img
                      src={a.imageSrc}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="w-8 h-6 rounded-md object-cover border border-white/40 shrink-0"
                    />
                    <span>{a.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Pilih Pemanjat ({playerMode === 2 ? player1Name : 'Pemain'})
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CLIMBERS.map((c) => {
                const active = p1Climber === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setP1Climber(c.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                      active
                        ? 'bg-amber-300 border-amber-500 text-slate-950 shadow-xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                    }`}
                  >
                    <ClimberSvg climber={c.id} className="w-6 h-6" />
                    <span>{c.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {playerMode === 2 && (
            <div className="space-y-1">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Pemanjat {player2Name}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {CLIMBERS.map((c) => {
                  const active = p2Climber === c.id;
                  return (
                    <button
                      key={`p2_${c.id}`}
                      type="button"
                      onClick={() => {
                        soundEngine.playClick();
                        setP2Climber(c.id);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                        active
                          ? 'bg-sky-600 border-sky-700 text-white shadow-xs'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-sky-50'
                      }`}
                    >
                      <ClimberSvg climber={c.id} className="w-6 h-6" />
                      <span>{c.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Winner Banner */}
      {winner && (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-400 p-6 text-center space-y-3 shadow-sm">
          <Trophy className="w-11 h-11 text-amber-500 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl text-slate-900">
            {playerMode === 2
              ? `${winner === 'p1' ? player1Name : player2Name} Juara Mencapai ${currentArena.summitLabel}!`
              : winner === 'p1'
              ? `Hebat ${player1Name}! Berhasil Mencapai ${currentArena.summitLabel} Pertama!`
              : 'Pemanjat Angin Tiba Lebih Dulu! Ayo Coba Naik Lebih Cepat Lagi!'}
          </h3>
          <p className="text-sm font-bold text-amber-800">
            Hadiah Pendakian: +{winner === 'p1' || playerMode === 2 ? 45 : 15} Koin Emas
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border-b-4 border-amber-500 cursor-pointer"
            >
              Panjat Lagi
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

      {/* Main Arena Content */}
      {playerMode === 2 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <DualClimbLane
            key={`climb_l1_${dualSeed}`}
            laneId={1}
            playerName={player1Name}
            arena={currentArena}
            climber={p1Climber}
            questions={p1Questions}
            preferredHelper={preferredHelper}
            winnerLane={winner === 'p1' ? 1 : winner === 'p2' ? 2 : null}
            onWinLane={handleDualWin}
          />
          <DualClimbLane
            key={`climb_l2_${dualSeed}`}
            laneId={2}
            playerName={player2Name}
            arena={currentArena}
            climber={p2Climber}
            questions={p2Questions}
            preferredHelper={preferredHelper}
            winnerLane={winner === 'p1' ? 1 : winner === 'p2' ? 2 : null}
            onWinLane={handleDualWin}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Photorealistic Climbing Stage */}
          <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-emerald-200 p-4 flex flex-col justify-between gap-3 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${currentArena.badgeClass}`}>
                {currentArena.title}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
                <Flag className="w-3.5 h-3.5 text-amber-500" />
                <span>5 Langkah ke Puncak</span>
              </span>
            </div>

            <div
              className={`relative h-[340px] sm:h-[385px] rounded-2xl border-2 overflow-hidden bg-slate-900 ${currentArena.borderClass}`}
            >
              <ClimbArenaScene arena={currentArena} />

              {/* Altitude markers */}
              <div className="absolute right-2.5 top-3 bottom-3 flex flex-col justify-between pointer-events-none z-10">
                {[5, 4, 3, 2, 1].map((step) => (
                  <span
                    key={step}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold tabular-nums border backdrop-blur-xs ${
                      p1Progress >= step * 20
                        ? 'bg-emerald-500 text-white border-emerald-200 shadow-xs'
                        : 'bg-slate-950/70 text-white border-white/25'
                    }`}
                  >
                    {step === 5 ? 'Puncak!' : `${step * 20}%`}
                  </span>
                ))}
              </div>

              {/* Left Track hugging central palm/tower/tree */}
              <div
                className="absolute -translate-x-1/2 transition-all duration-500 ease-out flex flex-col items-center z-20 pointer-events-none"
                style={{ left: `${p1LeftPct}%`, bottom: `${p1BottomPct}%` }}
              >
                <span
                  className={`px-2 py-0.5 rounded-lg bg-amber-300 border border-amber-500 text-slate-950 text-[10px] font-extrabold shadow-md mb-0.5 whitespace-nowrap ${
                    currentArena.id === 'kelapa' ? '-translate-x-5' : ''
                  }`}
                >
                  {player1Name} ({p1Progress}%)
                </span>
                <ClimberSvg
                  climber={p1Climber}
                  isClimbing={p1ClimbingPulse}
                  isSummit={p1Progress >= 100}
                  stepPhase={Math.round(p1Progress / 20)}
                  className="w-[72px] h-[72px] sm:w-[80px] sm:h-[80px]"
                />
              </div>

              {/* Right Track: Gentle Wind Rival hugging right side of central landmark */}
              <div
                className="absolute -translate-x-1/2 transition-all duration-700 ease-linear flex flex-col items-center z-10 pointer-events-none"
                style={{ left: `${p2LeftPct}%`, bottom: `${p2BottomPct}%` }}
              >
                <span
                  className={`px-2 py-0.5 rounded-lg bg-slate-900/85 border border-white/20 text-white text-[10px] font-bold shadow-md mb-0.5 whitespace-nowrap ${
                    currentArena.id === 'kelapa' ? 'translate-x-5' : ''
                  }`}
                >
                  Lawan ({p2Progress}%)
                </span>
                <ClimberSvg
                  climber={p2Climber}
                  isSummit={p2Progress >= 100}
                  stepPhase={Math.round(p2Progress / 10)}
                  mirror
                  className="w-16 h-16 sm:w-[70px] sm:h-[70px] opacity-95"
                />
              </div>
            </div>

            {/* Dual progress bars summary */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between">
                <span className="font-extrabold text-emerald-900 truncate">{player1Name}</span>
                <span className="font-extrabold text-emerald-700 tabular-nums">{p1Progress}%</span>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 flex items-center justify-between">
                <span className="font-bold text-slate-700 truncate">Pemanjat Angin</span>
                <span className="font-bold text-slate-600 tabular-nums">{p2Progress}%</span>
              </div>
            </div>
          </div>

          {/* Right: Quiz Control Panel */}
          <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-amber-300 p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-extrabold uppercase text-emerald-800">
                    {q1.categoryTag || 'Tantangan'}
                  </span>
                  <span className="text-xs font-bold text-slate-500 tabular-nums">
                    Tantangan #{p1Idx + 1} · Salah: {p1Wrong}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={p1HelpExhausted || p1HelpedIdx === p1Idx || winner !== null}
                  onClick={handleUseHelper1P}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    p1HelpExhausted || p1HelpedIdx === p1Idx || winner !== null
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
                  }`}
                >
                  <Lightbulb className="w-4 h-4" />
                  <span>
                    Bantuan {helperShortName} ({Math.max(0, 2 - p1HelpUsed)}/2)
                  </span>
                </button>
              </div>

              <div
                className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                  p1Flash === 'ok'
                    ? 'bg-emerald-50 border-emerald-300'
                    : p1Flash === 'err'
                    ? 'bg-rose-50 border-rose-300'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <p className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-snug">
                  {q1.prompt}
                </p>
                {p1Feedback && (
                  <p
                    className={`mt-2 text-sm font-extrabold ${
                      p1Flash === 'ok' ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {p1Feedback}
                  </p>
                )}
              </div>

              {p1HelpedIdx === p1Idx && (
                <div className="rounded-2xl bg-amber-50 border border-amber-300 px-4 py-3 flex items-center gap-3 text-sm font-semibold text-amber-950">
                  <CharacterAvatar character={favoriteHelper} size="sm" />
                  <span>
                    Petunjuk {helperInfo.name}: {q1.hint}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q1.options.map((opt, idx) => {
                  const isEliminated = p1Eliminated.includes(idx);
                  const palette = q1.isTrueFalse
                    ? TF_PALETTES[idx % TF_PALETTES.length]
                    : OPTION_PALETTES[idx % OPTION_PALETTES.length];
                  const badge = q1.isTrueFalse
                    ? idx === 0
                      ? 'bg-indigo-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                    : BADGE_PALETTES[idx % BADGE_PALETTES.length];
                  return (
                    <button
                      key={`${q1.id}_${idx}`}
                      type="button"
                      disabled={isEliminated || winner !== null}
                      onClick={() => handleAnswer1P(idx)}
                      style={{ touchAction: 'manipulation' }}
                      className={`min-h-[60px] px-4 py-3 rounded-2xl border-2 font-bold text-sm sm:text-base text-left flex items-center gap-3 transition-transform active:scale-95 ${
                        isEliminated
                          ? 'bg-slate-100 border-slate-200 text-slate-300 line-through opacity-50 cursor-not-allowed'
                          : `${palette} cursor-pointer`
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isEliminated ? 'bg-slate-200 text-slate-400' : badge
                        }`}
                      >
                        {q1.isTrueFalse ? (idx === 0 ? 'B' : 'S') : String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-xs text-slate-600 font-semibold flex flex-wrap items-center justify-between gap-2">
              <span>
                Jawab benar agar{' '}
                <strong className="text-slate-900">
                  {CLIMBERS.find((c) => c.id === p1Climber)?.name}
                </strong>{' '}
                terus memanjat ke {currentArena.summitLabel}!
              </span>
              <span className="tabular-nums font-bold text-emerald-700">
                Sisa langkah: {Math.max(0, 5 - Math.round(p1Progress / 20))} soal benar
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
