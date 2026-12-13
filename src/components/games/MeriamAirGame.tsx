import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lightbulb, RotateCcw, Shuffle, Timer, Trophy } from 'lucide-react';
import { CHARACTER_INFO } from '../../data/curriculum';
import { getWaterCannonWaves } from '../../data/smileGamesData';
import { CharacterId, GradeLevel, PlayerMode } from '../../types';
import { soundEngine } from '../../utils/audio';

interface FloatingTarget {
  id: number;
  laneIdx: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  label: string;
  emoji: string;
  image?: string;
  isPortrait?: boolean;
  isGood: boolean;
  chipColor: string;
}

const CANNON_DURATION_SECONDS = 60;
const TARGET_BANDS_Y = [10, 18, 27, 36, 45, 54, 63, 71, 79];

function getWaveTargetCount(wIdx: number): number {
  const options = wIdx === 0 ? [7, 8, 9] : wIdx === 1 ? [7, 8] : [8, 9];
  return options[Math.floor(Math.random() * options.length)];
}

const FOREST_BACKGROUNDS = [
  { id: 1, title: 'Hutan Pinus Terbakar', image: '/assets/forest/bg_01.jpg' },
  { id: 2, title: 'Bukit Asap Tebal', image: '/assets/forest/bg_02.jpg' },
  { id: 3, title: 'Lereng Api Hutan', image: '/assets/forest/bg_03.jpg' },
];

function pickRandomForestBg(exclude?: number): number {
  if (exclude === undefined) {
    return Math.floor(Math.random() * FOREST_BACKGROUNDS.length);
  }
  const candidates = FOREST_BACKGROUNDS.map((_, i) => i).filter((i) => i !== exclude);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

const TARGET_CHIP_COLORS = [
  'bg-white/95 hover:bg-white border-sky-400',
  'bg-white/95 hover:bg-white border-amber-400',
  'bg-white/95 hover:bg-white border-emerald-400',
  'bg-white/95 hover:bg-white border-violet-400',
];

const NOZZLE_PIVOT_BOTTOM_PX = 22; // bottom-1 (4px) + (128 - 92) * 0.5px = 22px
const NOZZLE_MOUTH_RADIUS_PX = 39; // (92 - 14) * 0.5px = 39px

const FireNozzleSvg: React.FC<{
  aimAngle: number;
  firing: boolean;
  className?: string;
}> = ({ aimAngle, firing, className = 'w-[100px] h-[72px] overflow-visible' }) => (
  <svg
    viewBox="-50 -16 200 144"
    className={className}
    aria-label="Moncong Pemadam Kebakaran"
  >
    {/* Heavy Firefighter Hose Base */}
    <path
      d="M42 120 C42 104, 58 104, 58 120"
      fill="#DC2626"
      stroke="#7F1D1D"
      strokeWidth="3"
    />
    <rect
      x="38"
      y="92"
      width="24"
      height="14"
      rx="4"
      fill="#F59E0B"
      stroke="#78350F"
      strokeWidth="2.5"
    />
    <line x1="43" y1="92" x2="43" y2="106" stroke="#92400E" strokeWidth="2" />
    <line x1="57" y1="92" x2="57" y2="106" stroke="#92400E" strokeWidth="2" />

    {/* Rotating Nozzle Head */}
    <g
      transform={`rotate(${aimAngle} 50 92)`}
      style={{ transition: 'transform 50ms linear' }}
    >
      {/* Firefighter Pistol-Grip Handle & Valve Lever */}
      <path
        d="M44 74 L30 85 C27 87, 29 92, 33 91 L46 84 Z"
        fill="#1E293B"
        stroke="#0F172A"
        strokeWidth="2"
      />
      <rect
        x="55"
        y="66"
        width="18"
        height="6"
        rx="3"
        fill="#EF4444"
        stroke="#7F1D1D"
        strokeWidth="1.8"
      />
      <circle cx="72" cy="69" r="4" fill="#FDE047" stroke="#92400E" strokeWidth="1.5" />

      {/* Main Fire Nozzle Body */}
      <rect
        x="39"
        y="56"
        width="22"
        height="34"
        rx="4"
        fill="#DC2626"
        stroke="#7F1D1D"
        strokeWidth="2.5"
      />
      <rect x="43" y="61" width="14" height="22" rx="2" fill="#B91C1C" />

      {/* Brass Coupling Collar */}
      <rect
        x="37"
        y="46"
        width="26"
        height="11"
        rx="3"
        fill="#FBBF24"
        stroke="#92400E"
        strokeWidth="2.2"
      />

      {/* Tapered High-Pressure Nozzle Barrel */}
      <polygon
        points="40,46 60,46 56,22 44,22"
        fill="#E2E8F0"
        stroke="#334155"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Rubber Bumper Tip */}
      <rect
        x="42"
        y="14"
        width="16"
        height="9"
        rx="2.5"
        fill="#0F172A"
        stroke="#475569"
        strokeWidth="1.8"
      />
      <ellipse cx="50" cy="14" rx="5" ry="2" fill="#38BDF8" />

      {/* Small Focused Water Burst at Nozzle Tip */}
      {firing && (
        <g>
          <circle cx="50" cy="12" r="2.8" fill="#E0F2FE" fillOpacity="0.9" />
          <path d="M48.2 13 L50 3 L51.8 13 Z" fill="#38BDF8" />
        </g>
      )}
    </g>
  </svg>
);

function computeAimAngle(
  targetXPct: number,
  targetYPct: number,
  arenaWidth = 640,
  arenaHeight = 410
): number {
  const pivotX = arenaWidth / 2;
  const pivotY = arenaHeight - NOZZLE_PIVOT_BOTTOM_PX;
  const tx = (targetXPct / 100) * arenaWidth;
  const ty = (targetYPct / 100) * arenaHeight;
  const dx = tx - pivotX;
  const dy = Math.max(8, pivotY - ty);
  const rad = Math.atan2(dx, dy);
  const deg = (rad * 180) / Math.PI;
  return Math.max(-76, Math.min(76, deg));
}

function getNozzleMouthPx(
  arenaWidth: number,
  arenaHeight: number,
  aimAngleDeg: number
): { mouthX: number; mouthY: number } {
  const pivotX = arenaWidth / 2;
  const pivotY = arenaHeight - NOZZLE_PIVOT_BOTTOM_PX;
  const rad = (aimAngleDeg * Math.PI) / 180;
  return {
    mouthX: pivotX + NOZZLE_MOUTH_RADIUS_PX * Math.sin(rad),
    mouthY: pivotY - NOZZLE_MOUTH_RADIUS_PX * Math.cos(rad),
  };
}

interface MeriamAirGameProps {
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

export const MeriamAirGame: React.FC<MeriamAirGameProps> = ({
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

  const [waves, setWaves] = useState(() => getWaterCannonWaves(grade));
  const [waveIdx, setWaveIdx] = useState(0);
  const [targets1, setTargets1] = useState<FloatingTarget[]>([]);
  const [targets2, setTargets2] = useState<FloatingTarget[]>([]);
  const [hits1, setHits1] = useState(0);
  const [hits2, setHits2] = useState(0);
  const [score1, setScore1] = useState(0);
  const [score2, setScore2] = useState(0);
  const [timeLeft, setTimeLeft] = useState(CANNON_DURATION_SECONDS);
  const [splash1, setSplash1] = useState<{ x: number; y: number } | null>(null);
  const [splash2, setSplash2] = useState<{ x: number; y: number } | null>(null);
  const [aimAngle1, setAimAngle1] = useState(0);
  const [aimAngle2, setAimAngle2] = useState(0);
  const [feedback, setFeedback] = useState(waves[0].instruction);
  const [done, setDone] = useState(false);

  const [p1HelpUsed, setP1HelpUsed] = useState(0);
  const [p2HelpUsed, setP2HelpUsed] = useState(0);
  const [bgIndex, setBgIndex] = useState<number>(() => pickRandomForestBg());

  const arena1Ref = useRef<HTMLDivElement | null>(null);
  const arena2Ref = useRef<HTMLDivElement | null>(null);
  const [arenaSizes, setArenaSizes] = useState<{
    1: { w: number; h: number };
    2: { w: number; h: number };
  }>(() => ({
    1: { w: playerMode === 2 ? 420 : 760, h: 410 },
    2: { w: 420, h: 410 },
  }));

  const nextIdRef = useRef(1);
  const recordedRef = useRef(false);
  const wave = waves[waveIdx];
  const activeBg = FOREST_BACKGROUNDS[bgIndex] || FOREST_BACKGROUNDS[0];

  useEffect(() => {
    const syncSizes = () => {
      const r1 = arena1Ref.current?.getBoundingClientRect();
      const r2 = arena2Ref.current?.getBoundingClientRect();
      setArenaSizes((prev) => ({
        1: r1 && r1.width > 0 ? { w: r1.width, h: r1.height } : prev[1],
        2: r2 && r2.width > 0 ? { w: r2.width, h: r2.height } : prev[2],
      }));
    };
    syncSizes();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSizes) : null;
    if (ro) {
      if (arena1Ref.current) ro.observe(arena1Ref.current);
      if (arena2Ref.current) ro.observe(arena2Ref.current);
    }
    window.addEventListener('resize', syncSizes);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncSizes);
    };
  }, [playerMode, done]);

  const formatCountdown = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const spawnTarget = (
    wIdx: number,
    preferredLane?: number,
    existing: FloatingTarget[] = []
  ): FloatingTarget => {
    const w = waves[wIdx];
    const usedLanes = new Set(existing.map((t) => t.laneIdx));
    const freeLanes = TARGET_BANDS_Y.map((_, idx) => idx).filter((idx) => !usedLanes.has(idx));
    const laneIdx =
      preferredLane !== undefined
        ? preferredLane
        : freeLanes.length > 0
        ? freeLanes[Math.floor(Math.random() * freeLanes.length)]
        : Math.floor(Math.random() * TARGET_BANDS_Y.length);

    const isGood = Math.random() < 0.62;
    const pool = isGood ? w.goodTargets : w.decoyTargets;
    const item = pool[Math.floor(Math.random() * pool.length)];
    const id = nextIdRef.current++;
    return {
      id,
      laneIdx,
      x: 16 + Math.random() * 68,
      y: TARGET_BANDS_Y[laneIdx],
      vx: (Math.random() < 0.5 ? 1 : -1) * (0.85 + Math.random() * 0.75),
      vy: (Math.random() < 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.2),
      label: item.label,
      emoji: item.emoji,
      image: item.image,
      isPortrait: item.isPortrait,
      isGood,
      chipColor: TARGET_CHIP_COLORS[id % TARGET_CHIP_COLORS.length],
    };
  };

  const [targetCount, setTargetCount] = useState<number>(() => getWaveTargetCount(0));

  // Smooth target motion & varied 7-9 wave spawn
  useEffect(() => {
    if (done) return;

    const activeCount = getWaveTargetCount(waveIdx);
    setTargetCount(activeCount);
    const selectedLanes = TARGET_BANDS_Y.slice(0, activeCount);

    const createBandTargets = () =>
      selectedLanes.map((_, laneIdx) => {
        const target = spawnTarget(waveIdx, laneIdx);
        return {
          ...target,
          x: laneIdx % 2 === 0 ? 16 + ((laneIdx * 11) % 62) : 84 - ((laneIdx * 11) % 62),
        };
      });

    setTargets1(createBandTargets());
    if (playerMode === 2) {
      setTargets2(createBandTargets());
    }

    const move = (prev: FloatingTarget[]) => {
      const next = prev.map((t) => {
        let nx = t.x + t.vx;
        let ny = t.y + t.vy;
        let nvx = t.vx;
        let nvy = t.vy;
        if (nx < 12 || nx > 88) {
          nvx = -nvx;
          nx = Math.max(12, Math.min(88, nx));
        }
        const bandCenter = TARGET_BANDS_Y[t.laneIdx] ?? 45;
        const minY = bandCenter - 4;
        const maxY = bandCenter + 4;
        if (ny < minY || ny > maxY) {
          nvy = -nvy;
          ny = Math.max(minY, Math.min(maxY, ny));
        }
        return { ...t, x: nx, y: ny, vx: nvx, vy: nvy };
      });
      while (next.length < activeCount) {
        next.push(spawnTarget(waveIdx, undefined, next));
      }
      return next;
    };

    const timer = window.setInterval(() => {
      setTargets1(move);
      if (playerMode === 2) setTargets2(move);
    }, 80);

    return () => window.clearInterval(timer);
  }, [waveIdx, done, playerMode, waves]);

  // Independent 1-minute (60s) countdown for BOTH 1P and 2P modes
  useEffect(() => {
    if (done) return;
    const secTimer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setDone(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(secTimer);
  }, [done]);

  // Victory / End-of-1-Minute rewards
  useEffect(() => {
    if (done && !recordedRef.current) {
      recordedRef.current = true;
      soundEngine.playVictory();
      if (playerMode === 2) {
        onRewardCoins(45, hits1 + hits2);
        if (onRecordDailyWinner) {
          const p1Wins = score1 > score2 || (score1 === score2 && hits1 >= hits2);
          const tie = score1 === score2 && hits1 === hits2;
          onRecordDailyWinner(
            tie ? `${player1Name} & ${player2Name}` : p1Wins ? player1Name : player2Name,
            tie ? '' : p1Wins ? player2Name : player1Name,
            'Meriam Air Pelindung Hutan',
            `${Math.max(score1, score2)} vs ${Math.min(score1, score2)} Poin`
          );
        }
      } else {
        onRewardCoins(45, Math.max(1, hits1));
      }
    }
  }, [
    playerMode,
    done,
    score1,
    score2,
    hits1,
    hits2,
    player1Name,
    player2Name,
    onRewardCoins,
    onRecordDailyWinner,
  ]);

  const applyGoodHitsForPlayer = (player: 1 | 2, deltaHits: number, helperLabel?: string) => {
    const nextTotalHits = (player === 1 ? hits1 : hits2) + deltaHits;
    if (player === 1) {
      setScore1((s) => s + deltaHits * 15);
      setHits1(nextTotalHits);
    } else {
      setScore2((s) => s + deltaHits * 15);
      setHits2(nextTotalHits);
    }

    const activeName = player === 1 ? player1Name : player2Name;
    if (nextTotalHits > 0 && nextTotalHits % 5 === 0) {
      const nextWave = (waveIdx + 1) % waves.length;
      setWaveIdx(nextWave);
      setFeedback(`Gelombang Baru! ${waves[nextWave].instruction}`);
    } else {
      setFeedback(
        helperLabel
          ? `${helperLabel} menyemprot ${deltaHits} target tepat untuk ${activeName}!`
          : `${activeName} menembak tepat! (+${deltaHits * 15} poin)`
      );
    }
  };

  const handleUseHelper = (player: 1 | 2) => {
    if (done) return;
    if (player === 1) {
      if (p1HelpUsed >= 2) return;
      const goodItems = targets1.filter((t) => t.isGood).slice(0, 2);
      const hitDelta = Math.max(1, goodItems.length);
      soundEngine.playCorrect();
      setP1HelpUsed((c) => c + 1);
      if (goodItems.length > 0) {
        const sz = arenaSizes[1];
        setAimAngle1(computeAimAngle(goodItems[0].x, goodItems[0].y, sz.w, sz.h));
        setSplash1({ x: goodItems[0].x, y: goodItems[0].y });
        window.setTimeout(() => setSplash1(null), 280);
        const ids = goodItems.map((g) => g.id);
        setTargets1((prev) => prev.filter((t) => !ids.includes(t.id)));
      }
      applyGoodHitsForPlayer(1, hitDelta, helperInfo.name);
    } else if (playerMode === 2) {
      if (p2HelpUsed >= 2) return;
      const goodItems = targets2.filter((t) => t.isGood).slice(0, 2);
      const hitDelta = Math.max(1, goodItems.length);
      soundEngine.playCorrect();
      setP2HelpUsed((c) => c + 1);
      if (goodItems.length > 0) {
        const sz = arenaSizes[2];
        setAimAngle2(computeAimAngle(goodItems[0].x, goodItems[0].y, sz.w, sz.h));
        setSplash2({ x: goodItems[0].x, y: goodItems[0].y });
        window.setTimeout(() => setSplash2(null), 280);
        const ids = goodItems.map((g) => g.id);
        setTargets2((prev) => prev.filter((t) => !ids.includes(t.id)));
      }
      applyGoodHitsForPlayer(2, hitDelta, helperInfo.name);
    }
  };

  const handleShootTarget = (player: 1 | 2, target: FloatingTarget) => {
    if (done) return;

    const arenaEl = player === 1 ? arena1Ref.current : arena2Ref.current;
    const rect = arenaEl?.getBoundingClientRect();
    const w = rect && rect.width > 0 ? rect.width : arenaSizes[player].w;
    const h = rect && rect.height > 0 ? rect.height : arenaSizes[player].h;
    const angle = computeAimAngle(target.x, target.y, w, h);

    if (player === 1) {
      setAimAngle1(angle);
      setSplash1({ x: target.x, y: target.y });
      window.setTimeout(() => setSplash1(null), 260);
      setTargets1((prev) => prev.filter((t) => t.id !== target.id));

      if (target.isGood) {
        soundEngine.playCorrect();
        applyGoodHitsForPlayer(1, 1);
      } else {
        soundEngine.playEncourage();
        setScore1((s) => Math.max(0, s - 5));
        setFeedback(`Ups ${player1Name}! Jangan semprot "${target.label}" ya!`);
      }
    } else {
      setAimAngle2(angle);
      setSplash2({ x: target.x, y: target.y });
      window.setTimeout(() => setSplash2(null), 260);
      setTargets2((prev) => prev.filter((t) => t.id !== target.id));

      if (target.isGood) {
        soundEngine.playCorrect();
        applyGoodHitsForPlayer(2, 1);
      } else {
        soundEngine.playEncourage();
        setScore2((s) => Math.max(0, s - 5));
        setFeedback(`Ups ${player2Name}! Jangan semprot "${target.label}" ya!`);
      }
    }
  };

  const handleArenaPointerMove = (
    player: 1 | 2,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(5, Math.min(82, ((e.clientY - rect.top) / rect.height) * 100));
    const angle = computeAimAngle(xPct, yPct, rect.width, rect.height);
    if (player === 1) setAimAngle1(angle);
    else setAimAngle2(angle);
  };

  const handleReset = () => {
    recordedRef.current = false;
    const freshWaves = getWaterCannonWaves(grade);
    setWaves(freshWaves);
    setWaveIdx(0);
    setHits1(0);
    setHits2(0);
    setScore1(0);
    setScore2(0);
    setTimeLeft(CANNON_DURATION_SECONDS);
    setAimAngle1(0);
    setAimAngle2(0);
    setP1HelpUsed(0);
    setP2HelpUsed(0);
    setFeedback(freshWaves[0].instruction);
    setBgIndex((prev) => pickRandomForestBg(prev));
    setDone(false);
  };

  const renderArena = (
    lanePlayer: 1 | 2,
    laneTargets: FloatingTarget[],
    laneSplash: { x: number; y: number } | null,
    laneAngle: number,
    laneScore: number,
    laneHits: number,
    playerName: string
  ) => {
    const used = lanePlayer === 1 ? p1HelpUsed : p2HelpUsed;
    const remaining = Math.max(0, 2 - used);
    return (
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-emerald-200">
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
              Skor: {laneScore} · Tepat: {laneHits}
            </span>
          </div>

          <button
            type="button"
            disabled={used >= 2}
            style={{ touchAction: 'manipulation' }}
            onPointerDown={(e) => {
              e.preventDefault();
              handleUseHelper(lanePlayer);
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
          ref={lanePlayer === 1 ? arena1Ref : arena2Ref}
          style={{ touchAction: 'manipulation' }}
          onPointerMove={(e) => handleArenaPointerMove(lanePlayer, e)}
          className="relative h-[360px] sm:h-[410px] rounded-3xl overflow-hidden border-2 border-emerald-400 bg-slate-900 shadow-sm select-none"
        >
          {/* Forest Fire Scene Background */}
          <img
            src={activeBg.image}
            alt={activeBg.title}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            draggable={false}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-900/20 to-slate-950/35 pointer-events-none"
            aria-hidden="true"
          />

          {/* High-Pressure Slim Water Jet Stream Directly From Nozzle Tip to Target */}
          {laneSplash && (() => {
            const { w, h } = arenaSizes[lanePlayer];
            const { mouthX, mouthY } = getNozzleMouthPx(w, h, laneAngle);
            const tx = (laneSplash.x / 100) * w;
            const ty = (laneSplash.y / 100) * h;
            return (
              <svg
                viewBox={`0 0 ${w} ${h}`}
                className="absolute inset-0 w-full h-full z-15 pointer-events-none"
                aria-hidden="true"
              >
                <line
                  x1={mouthX}
                  y1={mouthY}
                  x2={tx}
                  y2={ty}
                  stroke="#38BDF8"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeOpacity="0.72"
                />
                <line
                  x1={mouthX}
                  y1={mouthY}
                  x2={tx}
                  y2={ty}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeDasharray="5 4"
                />
                <circle
                  cx={tx}
                  cy={ty}
                  r="5"
                  fill="#E0F2FE"
                  fillOpacity="0.6"
                  stroke="#38BDF8"
                  strokeWidth="1.4"
                />
              </svg>
            );
          })()}

          {/* Compact Water Impact Splash */}
          {laneSplash && (
            <div
              style={{
                left: `${laneSplash.x}%`,
                top: `${laneSplash.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
              className="absolute z-20 text-base pointer-events-none animate-ping"
              aria-hidden="true"
            >
              💦
            </div>
          )}

          {/* Floating Targets (compact icon-only for fire/smoke/animals, formula pill for math wave) */}
          {laneTargets.map((target) =>
            target.image ? (
              <button
                key={target.id}
                type="button"
                aria-label={target.label}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleShootTarget(lanePlayer, target);
                }}
                style={{
                  left: `${target.x}%`,
                  top: `${target.y}%`,
                  transform: 'translate(-50%, -50%)',
                  touchAction: 'manipulation',
                }}
                className="absolute z-10 p-1 rounded-full cursor-pointer select-none transition-transform hover:scale-110 active:scale-90"
              >
                <img
                  src={target.image}
                  alt={target.label}
                  className={
                    target.isPortrait
                      ? 'w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border-2 border-emerald-400 shadow-md'
                      : 'w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-[0_0_5px_rgba(255,255,255,0.65)]'
                  }
                  draggable={false}
                />
              </button>
            ) : (
              <button
                key={target.id}
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleShootTarget(lanePlayer, target);
                }}
                style={{
                  left: `${target.x}%`,
                  top: `${target.y}%`,
                  transform: 'translate(-50%, -50%)',
                  touchAction: 'manipulation',
                }}
                className={`absolute z-10 px-2.5 py-1.5 rounded-2xl border-2 shadow-lg flex items-center gap-1.5 cursor-pointer select-none active:scale-90 ${target.chipColor}`}
              >
                <span className="text-base sm:text-lg">{target.emoji}</span>
                <span className="font-display font-extrabold text-[11px] sm:text-xs text-slate-900 whitespace-nowrap">
                  {target.label}
                </span>
              </button>
            )
          )}

          {/* Firefighter Hose & Nozzle Cannon Mounted at Bottom Center */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center">
            <FireNozzleSvg aimAngle={laneAngle} firing={Boolean(laneSplash)} />
          </div>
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
          <h2 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
            🚒 Meriam Air Pemadam Hutan ({playerMode === 2 ? '2 Pemain 1 Menit' : 'Lomba 1 Menit'})
          </h2>
          <p className="text-xs text-slate-600 tabular-nums">
            {wave.title} · {playerMode === 2 ? 'Adu cepat 60 detik' : `Skor: ${score1} · Tepat: ${hits1}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-display font-extrabold text-sm tabular-nums border ${
              timeLeft <= 10
                ? 'bg-rose-100 border-rose-300 text-rose-800 animate-pulse'
                : 'bg-emerald-50 border-emerald-300 text-emerald-900'
            }`}
          >
            <Timer className="w-4 h-4" />
            <span>{formatCountdown(timeLeft)}</span>
          </div>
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

      {/* Mission Bar, Background Choice & 60s Race Progress */}
      <div className="bg-emerald-50 rounded-2xl border border-emerald-300 px-4 py-3 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-bold text-emerald-950">{feedback}</p>
          <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-extrabold tabular-nums">
            Gelombang {(waveIdx % waves.length) + 1} / {waves.length} · {targetCount} Target
          </span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <span className="text-xs font-extrabold text-emerald-900">
            🌲 Latar Hutan ({activeBg.title}):
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {FOREST_BACKGROUNDS.map((bg, idx) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setBgIndex(idx);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  bgIndex === idx
                    ? 'bg-emerald-700 text-white border-emerald-800'
                    : 'bg-white hover:bg-emerald-100 text-slate-700 border-emerald-200'
                }`}
              >
                Latar {bg.id}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBgIndex((prev) => pickRandomForestBg(prev));
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 cursor-pointer"
            >
              <Shuffle className="w-3 h-3" />
              <span>Acak</span>
            </button>
          </div>
        </div>
        {!done && (
          <div className="h-2 w-full rounded-full bg-emerald-200/80 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ${
                timeLeft <= 10 ? 'bg-rose-500' : 'bg-emerald-600'
              }`}
              style={{ width: `${(timeLeft / CANNON_DURATION_SECONDS) * 100}%` }}
            />
          </div>
        )}
      </div>

      {done ? (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-400 p-6 sm:p-8 text-center space-y-4">
          <Trophy className="w-12 h-12 text-amber-500 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl text-slate-900">
            {playerMode === 2
              ? score1 > score2
                ? `Waktu Habis! Hebat ${player1Name}, Juara Pemadam Hutan!`
                : score2 > score1
                ? `Waktu Habis! Hebat ${player2Name}, Juara Pemadam Hutan!`
                : 'Waktu Habis! Seri — Hutan Terlindungi Bersama!'
              : 'Waktu 1 Menit Selesai! Hutan & Kapal SMILE Terlindungi!'}
          </h3>
          {playerMode === 2 ? (
            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto bg-white rounded-2xl border border-amber-200 p-4 tabular-nums">
              <div>
                <p className="text-xs font-bold text-sky-700">{player1Name}</p>
                <p className="text-xl font-extrabold text-slate-900">{score1} Poin</p>
                <p className="text-xs text-slate-500">{hits1} tembakan tepat</p>
              </div>
              <div>
                <p className="text-xs font-bold text-amber-700">{player2Name}</p>
                <p className="text-xl font-extrabold text-slate-900">{score2} Poin</p>
                <p className="text-xs text-slate-500">{hits2} tembakan tepat</p>
              </div>
            </div>
          ) : (
            <p className="text-sm font-bold text-amber-800">
              Total Skor 1 Menit: {score1} ({hits1} tembakan tepat) · Hadiah: +45 Koin Emas
            </p>
          )}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border-b-4 border-amber-500 cursor-pointer"
            >
              Main 1 Menit Lagi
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
          {renderArena(1, targets1, splash1, aimAngle1, score1, hits1, player1Name)}
          {renderArena(2, targets2, splash2, aimAngle2, score2, hits2, player2Name)}
        </div>
      ) : (
        renderArena(1, targets1, splash1, aimAngle1, score1, hits1, player1Name)
      )}
    </div>
  );
};
