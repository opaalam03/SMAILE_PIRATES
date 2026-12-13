import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  MapPin,
  RotateCcw,
  Ship,
  Shuffle,
  Trophy,
} from 'lucide-react';
import { CHARACTER_INFO } from '../../data/curriculum';
import { SHIP_CATALOG, ShipOption } from '../../data/shipsCatalog';
import { CompassMission, getCompassMissions } from '../../data/smileGamesData';
import { CharacterId, PlayerMode } from '../../types';
import { soundEngine } from '../../utils/audio';
import { CharacterAvatar } from '../CharacterAvatar';

type CompassDir = 'Utara' | 'Timur' | 'Selatan' | 'Barat';

const DIR_ANGLES: Record<CompassDir, number> = {
  Utara: 0,
  Timur: 90,
  Selatan: 180,
  Barat: 270,
};

const COMPASS_BACKGROUNDS = [
  { id: 1, title: 'Laguna Tersembunyi', image: '/assets/compass/bg_01.jpg' },
  { id: 2, title: 'Pulau Harta Karun', image: '/assets/compass/bg_02.jpg' },
  { id: 3, title: 'Kepulauan Berapi', image: '/assets/compass/bg_03.jpg' },
];

function pickRandomCompassBg(exclude?: number): number {
  if (exclude === undefined) {
    return Math.floor(Math.random() * COMPASS_BACKGROUNDS.length);
  }
  const candidates = COMPASS_BACKGROUNDS.map((_, i) => i).filter((i) => i !== exclude);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function findOptimalNextStep(
  mission: CompassMission,
  from: { r: number; c: number },
  visitedWaypoints: boolean[]
): { dir: CompassDir; nextPos: { r: number; c: number }; targetLabel: string } | null {
  const unvisitedWaypoints = mission.waypoints.filter((_, i) => !visitedWaypoints[i]);
  const dirs: Array<{ dr: number; dc: number; dir: CompassDir }> = [
    { dr: -1, dc: 0, dir: 'Utara' },
    { dr: 0, dc: 1, dir: 'Timur' },
    { dr: 1, dc: 0, dir: 'Selatan' },
    { dr: 0, dc: -1, dir: 'Barat' },
  ];
  const obsSet = new Set(mission.obstacles.map((o) => `${o.r}_${o.c}`));
  const queue: Array<{
    r: number;
    c: number;
    firstDir?: CompassDir;
    firstPos?: { r: number; c: number };
  }> = [{ r: from.r, c: from.c }];
  const visited = new Set<string>([`${from.r}_${from.c}`]);

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (unvisitedWaypoints.length > 0) {
      const matchedWp = unvisitedWaypoints.find((w) => w.r === cur.r && w.c === cur.c);
      if (matchedWp && cur.firstDir && cur.firstPos) {
        return {
          dir: cur.firstDir,
          nextPos: cur.firstPos,
          targetLabel: `${matchedWp.emoji} ${matchedWp.label}`,
        };
      }
    } else if (cur.r === mission.goal.r && cur.c === mission.goal.c) {
      if (cur.firstDir && cur.firstPos) {
        return {
          dir: cur.firstDir,
          nextPos: cur.firstPos,
          targetLabel: mission.goal.label || 'Peti Harta Karun',
        };
      }
      return null;
    }
    for (const d of dirs) {
      const nr = cur.r + d.dr;
      const nc = cur.c + d.dc;
      const key = `${nr}_${nc}`;
      if (
        nr < 0 ||
        nr >= mission.gridSize ||
        nc < 0 ||
        nc >= mission.gridSize ||
        obsSet.has(key) ||
        visited.has(key)
      ) {
        continue;
      }
      visited.add(key);
      queue.push({
        r: nr,
        c: nc,
        firstDir: cur.firstDir || d.dir,
        firstPos: cur.firstPos || { r: nr, c: nc },
      });
    }
  }
  return null;
}

const TreasureChestIconSvg: React.FC<{
  unlocked?: boolean;
  className?: string;
}> = ({ unlocked = true, className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 64 64" className={className} aria-label="Peti Harta Karun">
    <defs>
      <linearGradient id="chestWood" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#B45309" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
      <linearGradient id="chestGold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FEF08A" />
        <stop offset="50%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#B45309" />
      </linearGradient>
    </defs>
    {unlocked ? (
      <>
        {/* Open Lid */}
        <path
          d="M10 22 C10 10, 54 10, 54 22 L54 27 L10 27 Z"
          fill="url(#chestWood)"
          stroke="#451A03"
          strokeWidth="2.4"
        />
        <rect x="10" y="21" width="44" height="5" rx="1.5" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.4" />
        {/* Sparkling Gold Coins & Gems inside */}
        <circle cx="23" cy="29" r="4.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2" />
        <circle cx="32" cy="27" r="5" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.2" />
        <circle cx="41" cy="29" r="4.5" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2" />
        <polygon points="32,19 36,24 32,29 28,24" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.2" />
        <polygon points="20,23 23,26 20,29 17,26" fill="#F43F5E" stroke="#BE123C" strokeWidth="1" />
        <polygon points="44,23 47,26 44,29 41,26" fill="#34D399" stroke="#059669" strokeWidth="1" />
        {/* Sparkles */}
        <path d="M12 10 L13.5 13.5 L17 15 L13.5 16.5 L12 20 L10.5 16.5 L7 15 L10.5 13.5 Z" fill="#FEF08A" />
        <path d="M52 8 L53 11 L56 12 L53 13 L52 16 L51 13 L48 12 L51 11 Z" fill="#FEF08A" />
      </>
    ) : (
      <>
        {/* Closed Lid */}
        <path
          d="M10 28 C10 15, 54 15, 54 28 L54 33 L10 33 Z"
          fill="url(#chestWood)"
          stroke="#451A03"
          strokeWidth="2.4"
        />
        <rect x="19" y="18" width="4.5" height="14" rx="1" fill="url(#chestGold)" />
        <rect x="40.5" y="18" width="4.5" height="14" rx="1" fill="url(#chestGold)" />
      </>
    )}
    {/* Chest Base */}
    <rect x="10" y="31" width="44" height="23" rx="4" fill="url(#chestWood)" stroke="#451A03" strokeWidth="2.4" />
    {/* Gold Trim Bands */}
    <rect x="10" y="31" width="44" height="5" rx="1" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.4" />
    <rect x="18" y="35" width="4.5" height="18" fill="url(#chestGold)" />
    <rect x="41.5" y="35" width="4.5" height="18" fill="url(#chestGold)" />
    {/* Center Lock Plate */}
    <rect x="27" y="29" width="10" height="12" rx="2.5" fill="url(#chestGold)" stroke="#78350F" strokeWidth="1.6" />
    <circle cx="32" cy="34.5" r="1.8" fill="#451A03" />
    <rect x="31.2" y="35.5" width="1.6" height="3.2" rx="0.6" fill="#451A03" />
  </svg>
);

const NauticalCompassSvg: React.FC<{
  activeDir: CompassDir;
  suggestedDir?: CompassDir | null;
  className?: string;
}> = ({ activeDir, suggestedDir, className = 'w-28 h-28' }) => {
  const angle = DIR_ANGLES[suggestedDir || activeDir] ?? 0;
  return (
    <svg viewBox="0 0 160 160" className={className} aria-label="Gambar Kompas Pelaut">
      <defs>
        <radialGradient id="compassRim" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="65%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#78350F" />
        </radialGradient>
        <radialGradient id="compassDial" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#FFFBEB" />
          <stop offset="80%" stopColor="#FEF3C7" />
          <stop offset="100%" stopColor="#FDE68A" />
        </radialGradient>
      </defs>

      {/* Top Compass Ring Loop */}
      <circle cx="80" cy="11" r="7" fill="none" stroke="#B45309" strokeWidth="4" />

      {/* Outer Brass Bezel */}
      <circle cx="80" cy="83" r="68" fill="url(#compassRim)" stroke="#78350F" strokeWidth="3" />
      <circle cx="80" cy="83" r="59" fill="url(#compassDial)" stroke="#92400E" strokeWidth="2.5" />

      {/* Degree Tick Ring */}
      {Array.from({ length: 24 }).map((_, i) => {
        const deg = i * 15;
        const isMajor = deg % 45 === 0;
        return (
          <line
            key={i}
            x1="80"
            y1={isMajor ? '26' : '28'}
            x2="80"
            y2={isMajor ? '33' : '31'}
            stroke="#92400E"
            strokeWidth={isMajor ? '2.2' : '1.2'}
            transform={`rotate(${deg} 80 83)`}
          />
        );
      })}

      {/* 8-Point Compass Rose Star */}
      <g transform="translate(80, 83)">
        <polygon points="0,-36 7,-7 36,0 7,7 0,36 -7,7 -36,0 -7,-7" fill="#0284C7" fillOpacity="0.18" stroke="#0369A1" strokeWidth="1.2" />
        <polygon points="0,-24 5,-5 24,0 5,5 0,24 -5,5 -24,0 -5,-5" fill="#F59E0B" fillOpacity="0.28" transform="rotate(45)" />
      </g>

      {/* Cardinal Direction Labels */}
      <text x="80" y="45" textAnchor="middle" fill="#DC2626" fontSize="14" fontWeight="900">
        U
      </text>
      <text x="122" y="88" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900">
        T
      </text>
      <text x="80" y="131" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900">
        S
      </text>
      <text x="38" y="88" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="900">
        B
      </text>

      {/* Rotating Magnetic Needle */}
      <g
        transform={`rotate(${angle} 80 83)`}
        style={{ transition: 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        {/* North-pointing Red Tip */}
        <polygon points="80,46 86,83 80,87 74,83" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.2" />
        {/* South-pointing Slate Tail */}
        <polygon points="80,120 86,83 80,79 74,83" fill="#1E293B" stroke="#0F172A" strokeWidth="1.2" />
      </g>

      {/* Center Brass Pivot */}
      <circle cx="80" cy="83" r="6.5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
      <circle cx="80" cy="83" r="2.5" fill="#FEF3C7" />
    </svg>
  );
};

interface NavigasiKompasGameProps {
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

interface CompassLaneProps {
  laneId: 1 | 2;
  playerName: string;
  missions: CompassMission[];
  winnerLane: 1 | 2 | null;
  preferredHelper: CharacterId;
  ship: ShipOption;
  bgImage: string;
  bgTitle: string;
  onWinLane: (laneId: 1 | 2, steps: number) => void;
}

const CompassLane: React.FC<CompassLaneProps> = ({
  laneId,
  playerName,
  missions,
  winnerLane,
  preferredHelper,
  ship,
  bgImage,
  bgTitle,
  onWinLane,
}) => {
  const [mIdx, setMIdx] = useState(0);
  const [shipPos, setShipPos] = useState(() => missions[0].start);
  const [visitedWaypoints, setVisitedWaypoints] = useState<boolean[]>(() =>
    missions[0].waypoints.map(() => false)
  );
  const [activeDir, setActiveDir] = useState<CompassDir>('Utara');
  const [visited, setVisited] = useState<string[]>(() => [
    `${missions[0].start.r}_${missions[0].start.c}`,
  ]);
  const [steps, setSteps] = useState(0);
  const [feedback, setFeedback] = useState(missions[0].clue);
  const [helpUsed, setHelpUsed] = useState(0);
  const [recommendedStep, setRecommendedStep] = useState<{
    dir: CompassDir;
    nextPos: { r: number; c: number };
    targetLabel?: string;
  } | null>(null);

  const favoriteHelper: CharacterId = preferredHelper || 'kapten';
  const helperInfo = CHARACTER_INFO[favoriteHelper] || CHARACTER_INFO.kapten;
  const helperShortName = helperInfo.name.split(' ')[0];

  const mission = missions[mIdx];
  const isP1 = laneId === 1;
  const maxHelp = mission.gridSize >= 7 ? 3 : 2;
  const allWaypointsVisited = visitedWaypoints.every(Boolean);
  const shouldFlipShip =
    activeDir === 'Barat' ? !ship.flipForRight : activeDir === 'Timur' ? ship.flipForRight : ship.flipForRight;

  const handleUseHelper = () => {
    if (winnerLane !== null || recommendedStep || helpUsed >= maxHelp) return;
    const best = findOptimalNextStep(mission, shipPos, visitedWaypoints);
    if (!best) return;
    soundEngine.playClick();
    setHelpUsed((c) => c + 1);
    setRecommendedStep(best);
    setFeedback(`${helperInfo.name}: Ikuti arah kompas ${best.dir} menuju ${best.targetLabel}!`);
  };

  const move = (dr: number, dc: number, dirName: CompassDir) => {
    if (winnerLane !== null) return;
    setActiveDir(dirName);
    const nr = shipPos.r + dr;
    const nc = shipPos.c + dc;
    if (nr < 0 || nr >= mission.gridSize || nc < 0 || nc >= mission.gridSize) {
      soundEngine.playEncourage();
      setFeedback(`Batas laut di ${dirName}!`);
      return;
    }
    const obstacle = mission.obstacles.find((o) => o.r === nr && o.c === nc);
    if (obstacle) {
      soundEngine.playEncourage();
      setFeedback(`Awas ${obstacle.label}!`);
      return;
    }

    soundEngine.playClick();
    setRecommendedStep(null);
    setShipPos({ r: nr, c: nc });
    setVisited((v) => [...v, `${nr}_${nc}`]);
    const nextSteps = steps + 1;
    setSteps(nextSteps);

    const hitWpIdx = mission.waypoints.findIndex((w) => w.r === nr && w.c === nc);
    let nextVisitedWaypoints = visitedWaypoints;
    if (hitWpIdx !== -1 && !visitedWaypoints[hitWpIdx]) {
      nextVisitedWaypoints = visitedWaypoints.map((v, i) => (i === hitWpIdx ? true : v));
      setVisitedWaypoints(nextVisitedWaypoints);
      soundEngine.playCorrect();
      const remaining = mission.waypoints.find((_, i) => !nextVisitedWaypoints[i]);
      if (remaining) {
        setFeedback(
          `Singgah di ${mission.waypoints[hitWpIdx].label}! Lanjut ke ${remaining.emoji} ${remaining.label}!`
        );
      } else {
        setFeedback(
          `Singgah di ${mission.waypoints[hitWpIdx].label}! Semua pulau selesai — lanjut ke Peti Harta!`
        );
      }
      return;
    }

    const nextAllVisited = nextVisitedWaypoints.every(Boolean);
    if (nr === mission.goal.r && nc === mission.goal.c) {
      if (!nextAllVisited) {
        const remainingList = mission.waypoints
          .filter((_, i) => !nextVisitedWaypoints[i])
          .map((w) => `${w.emoji} ${w.label}`)
          .join(' & ');
        soundEngine.playEncourage();
        setFeedback(`Singgah dulu ke ${remainingList} sebelum membuka Peti Harta!`);
        return;
      }
      soundEngine.playCorrect();
      if (mIdx + 1 >= missions.length) {
        onWinLane(laneId, nextSteps);
      } else {
        const next = mIdx + 1;
        setMIdx(next);
        setShipPos(missions[next].start);
        setVisitedWaypoints(missions[next].waypoints.map(() => false));
        setVisited([`${missions[next].start.r}_${missions[next].start.c}`]);
        setFeedback(`Rute ${mIdx + 1} tuntas! Lanjut ${missions[next].waypoints[0].label}!`);
      }
    } else {
      const nextTarget = mission.waypoints.find((_, i) => !nextVisitedWaypoints[i]);
      setFeedback(
        nextAllVisited
          ? `Arah ${dirName} · Menuju Peti Harta Karun!`
          : `Arah ${dirName} · Menuju ${nextTarget?.emoji} ${nextTarget?.label}`
      );
    }
  };

  const handleCellTap = (r: number, c: number) => {
    const dr = r - shipPos.r;
    const dc = c - shipPos.c;
    if (Math.abs(dr) + Math.abs(dc) !== 1) return;
    const dirName: CompassDir =
      dr === -1 ? 'Utara' : dr === 1 ? 'Selatan' : dc === 1 ? 'Timur' : 'Barat';
    move(dr, dc, dirName);
  };

  return (
    <div
      style={{ touchAction: 'manipulation' }}
      className={`rounded-3xl border-2 p-4 space-y-3 bg-white select-none ${
        isP1 ? 'border-sky-300' : 'border-amber-300'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`px-3 py-1 rounded-xl text-xs font-extrabold ${
              isP1 ? 'bg-sky-600 text-white' : 'bg-amber-400 text-slate-950'
            }`}
          >
            {playerName}
          </span>
          <span className="text-xs font-extrabold text-slate-700 tabular-nums">
            Rute {mIdx + 1}/{missions.length} · {steps}
          </span>
        </div>
        <button
          type="button"
          disabled={Boolean(recommendedStep) || helpUsed >= maxHelp}
          onPointerDown={(e) => {
            e.preventDefault();
            handleUseHelper();
          }}
          style={{ touchAction: 'manipulation' }}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
            recommendedStep || helpUsed >= maxHelp
              ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
              : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
          }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>
            Bantuan {helperShortName} ({Math.max(0, maxHelp - helpUsed)}/{maxHelp})
          </span>
        </button>
      </div>

      {/* 3-Objective Island + Treasure Chest Tracker */}
      <div className="grid grid-cols-3 gap-1.5 text-[10px] sm:text-[11px] font-bold">
        {mission.waypoints.map((wp, idx) => {
          const done = visitedWaypoints[idx];
          return (
            <div
              key={`${wp.label}_${idx}`}
              className={`px-2 py-1.5 rounded-xl border flex items-center gap-1 ${
                done
                  ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-950'
              }`}
            >
              {done ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              ) : (
                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
              <span className="truncate">
                {idx + 1}. {wp.emoji} {wp.label}
              </span>
            </div>
          );
        })}
        <div
          className={`px-2 py-1.5 rounded-xl border flex items-center gap-1 ${
            allWaypointsVisited
              ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
        >
          <TreasureChestIconSvg unlocked={allWaypointsVisited} className="w-4 h-4 shrink-0" />
          <span className="truncate">3. Peti Harta</span>
        </div>
      </div>

      {/* Sea Grid (8x8, 7x7, or 6x6) */}
      <div className="relative rounded-2xl border-2 border-sky-300 p-2 overflow-hidden bg-sky-700">
        <img
          src={bgImage}
          alt={bgTitle}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          draggable={false}
        />
        <div className="absolute inset-0 bg-sky-950/20 pointer-events-none" aria-hidden="true" />
        <div
          className={`relative z-10 grid ${
            mission.gridSize === 8
              ? 'grid-cols-8 gap-0.5 sm:gap-1'
              : mission.gridSize === 7
              ? 'grid-cols-7 gap-1'
              : 'grid-cols-6 gap-1.5'
          }`}
        >
          {Array.from({ length: mission.gridSize * mission.gridSize }).map((_, idx) => {
            const r = Math.floor(idx / mission.gridSize);
            const c = idx % mission.gridSize;
            const isShip = shipPos.r === r && shipPos.c === c;
            const wpIdx = mission.waypoints.findIndex((w) => w.r === r && w.c === c);
            const waypointObj = wpIdx !== -1 ? mission.waypoints[wpIdx] : null;
            const isWpDone = wpIdx !== -1 && visitedWaypoints[wpIdx];
            const isGoal = mission.goal.r === r && mission.goal.c === c;
            const obs = mission.obstacles.find((o) => o.r === r && o.c === c);
            const isAdjacent = Math.abs(r - shipPos.r) + Math.abs(c - shipPos.c) === 1;
            const isVisited = visited.includes(`${r}_${c}`);
            const isSuggestedCell =
              recommendedStep?.nextPos.r === r && recommendedStep?.nextPos.c === c;
            return (
              <button
                key={`${r}_${c}`}
                type="button"
                disabled={!isAdjacent || winnerLane !== null}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleCellTap(r, c);
                }}
                style={{ touchAction: 'manipulation' }}
                className={`aspect-square rounded-lg border flex flex-col items-center justify-center transition-transform ${
                  mission.gridSize === 8
                    ? 'text-xs sm:text-sm'
                    : mission.gridSize === 7
                    ? 'text-sm sm:text-base'
                    : 'text-base sm:text-lg'
                } ${
                  isShip
                    ? 'bg-amber-200/95 border-white shadow-sm p-0.5'
                    : isSuggestedCell
                    ? 'bg-amber-200 border-amber-400 ring-2 sm:ring-4 ring-amber-300 animate-pulse cursor-pointer active:scale-95'
                    : waypointObj
                    ? isWpDone
                      ? 'bg-emerald-300/95 border-white'
                      : `bg-yellow-300 border-white ring-2 ring-amber-200 ${
                          isAdjacent ? 'cursor-pointer active:scale-95' : ''
                        }`
                    : isGoal
                    ? `${
                        allWaypointsVisited
                          ? 'bg-emerald-400 border-white ring-2 ring-amber-200'
                          : 'bg-amber-200/90 border-amber-300'
                      } ${isAdjacent ? 'cursor-pointer active:scale-95' : ''}`
                    : obs
                    ? `bg-slate-900/50 border-white/30 backdrop-blur-[1px] ${isAdjacent ? 'cursor-pointer' : ''}`
                    : isAdjacent
                    ? 'bg-white/25 hover:bg-white/40 border-white/85 backdrop-blur-[1px] cursor-pointer active:scale-95'
                    : 'bg-sky-900/20 border-white/35 backdrop-blur-[0.5px] cursor-default'
                }`}
              >
                {isShip ? (
                  <img
                    src={ship.image}
                    alt={ship.name}
                    className={`w-[92%] h-[92%] object-contain drop-shadow-xs transition-transform ${
                      shouldFlipShip ? '-scale-x-100' : ''
                    }`}
                    draggable={false}
                  />
                ) : waypointObj ? (
                  <span title={waypointObj.label}>{isWpDone ? '✅' : waypointObj.emoji}</span>
                ) : isGoal ? (
                  <TreasureChestIconSvg
                    unlocked={allWaypointsVisited}
                    className="w-[82%] h-[82%] drop-shadow-xs"
                  />
                ) : obs ? (
                  obs.emoji
                ) : isSuggestedCell ? (
                  <span className="text-amber-950 text-xs font-extrabold">★</span>
                ) : isVisited ? (
                  <span className="text-white/80 text-xs font-bold">•</span>
                ) : (
                  ''
                )}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-xs font-bold text-slate-700 text-center min-h-[2rem]">{feedback}</p>

      {/* Compass Illustration + Dual-touch Colorful D-pad */}
      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            move(-1, 0, 'Utara');
          }}
          style={{ touchAction: 'manipulation' }}
          className={`w-28 py-2 rounded-xl bg-sky-600 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 cursor-pointer ${
            recommendedStep?.dir === 'Utara' ? 'ring-4 ring-amber-400 animate-pulse' : ''
          }`}
        >
          <ArrowUp className="w-3.5 h-3.5" />
          <span>Utara</span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              move(0, -1, 'Barat');
            }}
            style={{ touchAction: 'manipulation' }}
            className={`w-22 py-2 rounded-xl bg-violet-600 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 cursor-pointer ${
              recommendedStep?.dir === 'Barat' ? 'ring-4 ring-amber-400 animate-pulse' : ''
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Barat</span>
          </button>
          <NauticalCompassSvg
            activeDir={activeDir}
            suggestedDir={recommendedStep?.dir}
            className="w-16 h-16 shrink-0"
          />
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              move(0, 1, 'Timur');
            }}
            style={{ touchAction: 'manipulation' }}
            className={`w-22 py-2 rounded-xl bg-teal-600 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 cursor-pointer ${
              recommendedStep?.dir === 'Timur' ? 'ring-4 ring-amber-400 animate-pulse' : ''
            }`}
          >
            <span>Timur</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            move(1, 0, 'Selatan');
          }}
          style={{ touchAction: 'manipulation' }}
          className={`w-28 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs flex items-center justify-center gap-1 active:scale-95 cursor-pointer ${
            recommendedStep?.dir === 'Selatan' ? 'ring-4 ring-amber-400 animate-pulse' : ''
          }`}
        >
          <ArrowDown className="w-3.5 h-3.5" />
          <span>Selatan</span>
        </button>
      </div>
    </div>
  );
};

export const NavigasiKompasGame: React.FC<NavigasiKompasGameProps> = ({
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

  const [gridSize, setGridSize] = useState<6 | 7 | 8>(7);
  const [missions, setMissions] = useState(() => getCompassMissions(7));
  const [missionIdx, setMissionIdx] = useState(0);
  const [shipPos, setShipPos] = useState(() => missions[0].start);
  const [visitedWaypoints, setVisitedWaypoints] = useState<boolean[]>(() =>
    missions[0].waypoints.map(() => false)
  );
  const [activeDir, setActiveDir] = useState<CompassDir>('Utara');
  const [visited, setVisited] = useState<string[]>(() => [
    `${missions[0].start.r}_${missions[0].start.c}`,
  ]);
  const [stepsCount, setStepsCount] = useState(0);
  const [feedback, setFeedback] = useState(missions[0].clue);
  const [allDone, setAllDone] = useState(false);
  const [winnerLane, setWinnerLane] = useState<1 | 2 | null>(null);
  const [dualSeed, setDualSeed] = useState(0);
  const [helpUsed1P, setHelpUsed1P] = useState(0);
  const [recommended1P, setRecommended1P] = useState<{
    dir: CompassDir;
    nextPos: { r: number; c: number };
    targetLabel?: string;
  } | null>(null);
  const [bgIndex, setBgIndex] = useState<number>(() => pickRandomCompassBg());
  const [p1ShipId, setP1ShipId] = useState<string>('ship_02');
  const [p2ShipId, setP2ShipId] = useState<string>('ship_01');
  const [showShipPicker, setShowShipPicker] = useState<boolean>(false);
  const [editingShipFor, setEditingShipFor] = useState<1 | 2>(1);

  const mission = missions[missionIdx];
  const activeBg = COMPASS_BACKGROUNDS[bgIndex] || COMPASS_BACKGROUNDS[0];
  const p1Ship = SHIP_CATALOG.find((s) => s.id === p1ShipId) || SHIP_CATALOG[1];
  const p2Ship = SHIP_CATALOG.find((s) => s.id === p2ShipId) || SHIP_CATALOG[0];
  const maxHelp1P = mission.gridSize >= 7 ? 3 : 2;
  const allWaypointsVisited = visitedWaypoints.every(Boolean);
  const shouldFlip1PShip =
    activeDir === 'Barat'
      ? !p1Ship.flipForRight
      : activeDir === 'Timur'
      ? p1Ship.flipForRight
      : p1Ship.flipForRight;

  const handleUseHelper1P = () => {
    if (allDone || recommended1P || helpUsed1P >= maxHelp1P) return;
    const best = findOptimalNextStep(mission, shipPos, visitedWaypoints);
    if (!best) return;
    soundEngine.playClick();
    setHelpUsed1P((c) => c + 1);
    setRecommended1P(best);
    setFeedback(`${helperInfo.name}: Arahkan kompas ke ${best.dir} menuju ${best.targetLabel}!`);
  };

  const moveShip = (dr: number, dc: number, dirName: CompassDir) => {
    if (allDone) return;
    setActiveDir(dirName);
    const nr = shipPos.r + dr;
    const nc = shipPos.c + dc;

    if (nr < 0 || nr >= mission.gridSize || nc < 0 || nc >= mission.gridSize) {
      soundEngine.playEncourage();
      setFeedback(`Batas laut! Kapal tidak bisa berlayar lebih jauh ke ${dirName}.`);
      return;
    }

    const hitObstacle = mission.obstacles.find((o) => o.r === nr && o.c === nc);
    if (hitObstacle) {
      soundEngine.playEncourage();
      setFeedback(`Awas ${hitObstacle.label}! Pilih arah kompas lain agar kapal aman.`);
      return;
    }

    soundEngine.playClick();
    setRecommended1P(null);
    setShipPos({ r: nr, c: nc });
    setVisited((v) => [...v, `${nr}_${nc}`]);
    setStepsCount((s) => s + 1);

    const hitWpIdx = mission.waypoints.findIndex((w) => w.r === nr && w.c === nc);
    let nextVisitedWaypoints = visitedWaypoints;
    if (hitWpIdx !== -1 && !visitedWaypoints[hitWpIdx]) {
      nextVisitedWaypoints = visitedWaypoints.map((v, i) => (i === hitWpIdx ? true : v));
      setVisitedWaypoints(nextVisitedWaypoints);
      soundEngine.playCorrect();
      const remaining = mission.waypoints.find((_, i) => !nextVisitedWaypoints[i]);
      if (remaining) {
        setFeedback(
          `Mantap! Berhasil singgah di ${mission.waypoints[hitWpIdx].label} (${mission.waypoints[hitWpIdx].emoji})! Lanjut ke ${remaining.emoji} ${remaining.label}!`
        );
      } else {
        setFeedback(
          `Hebat! Semua pulau sudah disinggahi! Sekarang berlayar menuju Peti Harta Karun!`
        );
      }
      return;
    }

    const nextAllVisited = nextVisitedWaypoints.every(Boolean);
    if (nr === mission.goal.r && nc === mission.goal.c) {
      if (!nextAllVisited) {
        const remainingList = mission.waypoints
          .filter((_, i) => !nextVisitedWaypoints[i])
          .map((w) => `${w.emoji} ${w.label}`)
          .join(' & ');
        soundEngine.playEncourage();
        setFeedback(`Singgah dulu ke ${remainingList} sebelum membuka Peti Harta Karun!`);
        return;
      }

      soundEngine.playCorrect();
      if (missionIdx + 1 >= missions.length) {
        soundEngine.playVictory();
        onRewardCoins(50, missions.length);
        setAllDone(true);
      } else {
        setFeedback('Hebat! Peti Harta Karun terbuka! Melanjutkan ke pelayaran berikutnya...');
        window.setTimeout(() => {
          const next = missionIdx + 1;
          setMissionIdx(next);
          setShipPos(missions[next].start);
          setVisitedWaypoints(missions[next].waypoints.map(() => false));
          setVisited([`${missions[next].start.r}_${missions[next].start.c}`]);
          setFeedback(missions[next].clue);
        }, 800);
      }
    } else {
      const nextTarget = mission.waypoints.find((_, i) => !nextVisitedWaypoints[i]);
      setFeedback(
        nextAllVisited
          ? `Jarum kompas mengarah ke ${dirName}. Teruskan berlayar menuju Peti Harta Karun!`
          : `Jarum kompas mengarah ke ${dirName}. Lanjut singgah ke ${nextTarget?.emoji} ${nextTarget?.label}!`
      );
    }
  };

  const handleTileTap1P = (r: number, c: number) => {
    const dr = r - shipPos.r;
    const dc = c - shipPos.c;
    if (Math.abs(dr) + Math.abs(dc) !== 1) return;
    const dirName: CompassDir =
      dr === -1 ? 'Utara' : dr === 1 ? 'Selatan' : dc === 1 ? 'Timur' : 'Barat';
    moveShip(dr, dc, dirName);
  };

  const handleDualWin = (laneId: 1 | 2, steps: number) => {
    if (winnerLane !== null) return;
    setWinnerLane(laneId);
    setAllDone(true);
    soundEngine.playVictory();
    onRewardCoins(50, 3);
    if (onRecordDailyWinner) {
      const winName = laneId === 1 ? player1Name : player2Name;
      const loseName = laneId === 1 ? player2Name : player1Name;
      onRecordDailyWinner(
        winName,
        loseName,
        'Navigasi Kompas Kapten',
        `Tiba dalam ${steps} Langkah`
      );
    }
  };

  const applyGridSize = (nextSize: 6 | 7 | 8, reshuffleBg = false) => {
    const freshMissions = getCompassMissions(nextSize);
    setGridSize(nextSize);
    setMissions(freshMissions);
    setMissionIdx(0);
    setShipPos(freshMissions[0].start);
    setVisitedWaypoints(freshMissions[0].waypoints.map(() => false));
    setActiveDir('Utara');
    setVisited([`${freshMissions[0].start.r}_${freshMissions[0].start.c}`]);
    setStepsCount(0);
    setFeedback(freshMissions[0].clue);
    setAllDone(false);
    setWinnerLane(null);
    setHelpUsed1P(0);
    setRecommended1P(null);
    if (reshuffleBg) {
      setBgIndex((prev) => pickRandomCompassBg(prev));
    }
    setDualSeed((s) => s + 1);
  };

  const handleReset = () => {
    applyGridSize(gridSize, true);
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
            🧭 Navigasi Kompas &amp; Pulau ({playerMode === 2 ? '2 Pemain Layar Terbagi' : 'Daeng Opa'})
          </h2>
          <p className="text-xs text-slate-600">
            {playerMode === 2
              ? `Papan ${gridSize}×${gridSize} · Berlayar melewati pulau singgah & karang!`
              : `Papan ${gridSize}×${gridSize} · Misi ${missionIdx + 1} dari ${missions.length} · Langkah: ${stepsCount}`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setShowShipPicker((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs sm:text-sm border border-amber-300 cursor-pointer"
          >
            <Ship className="w-4 h-4" />
            <span>Pilih Perahu</span>
            {showShipPicker ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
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

      {/* 3 Background Map + Grid Size Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50/90 rounded-2xl border border-sky-200 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold text-sky-950 mr-1">
            🗺️ Peta ({activeBg.title}):
          </span>
          {COMPASS_BACKGROUNDS.map((bg, idx) => (
            <button
              key={bg.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setBgIndex(idx);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                bgIndex === idx
                  ? 'bg-sky-600 text-white border-sky-700'
                  : 'bg-white hover:bg-sky-100 text-slate-700 border-sky-200'
              }`}
            >
              Latar {bg.id}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setBgIndex((prev) => pickRandomCompassBg(prev));
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 cursor-pointer"
          >
            <Shuffle className="w-3 h-3" />
            <span>Acak</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-extrabold text-sky-950">Kotak Gerak:</span>
          {([8, 7, 6] as const).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => {
                if (gridSize !== sz) {
                  soundEngine.playClick();
                  applyGridSize(sz);
                }
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border transition-colors cursor-pointer ${
                gridSize === sz
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-white hover:bg-emerald-50 text-slate-700 border-sky-200'
              }`}
            >
              {sz}×{sz} {sz === 8 ? 'Ekstra' : sz === 7 ? 'Luas' : 'Sedang'}
            </button>
          ))}
        </div>
      </div>

      {/* Collapsible 15 Uploaded Boats Picker */}
      {showShipPicker && (
        <section className="bg-white rounded-3xl border-2 border-amber-300 p-4 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                Pilih Perahu / Kapal Navigasi (15 Armada)
              </h3>
              <p className="text-xs text-slate-600">
                Ketuk perahu favoritmu untuk digunakan berlayar di peta kompas!
              </p>
            </div>
            {playerMode === 2 && (
              <div className="flex items-center gap-1.5 p-1 bg-sky-50 rounded-xl border border-sky-200">
                <button
                  type="button"
                  onClick={() => setEditingShipFor(1)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                    editingShipFor === 1 ? 'bg-sky-600 text-white' : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  <img src={p1Ship.image} alt="" className="w-5 h-4 object-contain" />
                  <span>{player1Name}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingShipFor(2)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-extrabold cursor-pointer ${
                    editingShipFor === 2 ? 'bg-amber-400 text-slate-950' : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  <img src={p2Ship.image} alt="" className="w-5 h-4 object-contain" />
                  <span>{player2Name}</span>
                </button>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {SHIP_CATALOG.map((ship) => {
              const targetId = playerMode === 2 && editingShipFor === 2 ? p2ShipId : p1ShipId;
              const isSelected = targetId === ship.id;
              return (
                <button
                  key={ship.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    if (playerMode === 2 && editingShipFor === 2) {
                      setP2ShipId(ship.id);
                    } else {
                      setP1ShipId(ship.id);
                    }
                  }}
                  className={`rounded-2xl border-2 p-2 flex flex-col items-center gap-1 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 shadow-xs'
                      : 'bg-slate-50/70 hover:bg-sky-50/60 border-slate-200'
                  }`}
                >
                  <img
                    src={ship.image}
                    alt={ship.name}
                    className="h-11 w-full object-contain drop-shadow-xs"
                    draggable={false}
                  />
                  <span className="text-[10px] font-extrabold text-slate-900 truncate w-full text-center">
                    {ship.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {allDone ? (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-400 p-6 sm:p-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-4">
            <NauticalCompassSvg activeDir="Utara" className="w-24 h-24" />
            <Trophy className="w-12 h-12 text-amber-500" />
          </div>
          <h3 className="font-display font-extrabold text-2xl text-slate-900">
            {playerMode === 2
              ? `Navigator Tercepat: ${winnerLane === 1 ? player1Name : player2Name}!`
              : `Navigator Ulung! Semua ${missions.length} Tantangan Pulau & Peti Harta Selesai!`}
          </h3>
          <p className="text-sm font-bold text-amber-800">
            Menguasai kompas Utara, Timur, Selatan, &amp; Barat melewati gugusan pulau! Hadiah: +50 Koin Emas
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border-b-4 border-amber-500 cursor-pointer"
            >
              Berlayar Lagi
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
          <CompassLane
            key={`c1_${gridSize}_${dualSeed}`}
            laneId={1}
            playerName={player1Name}
            missions={missions.slice(0, 3)}
            winnerLane={winnerLane}
            preferredHelper={preferredHelper}
            ship={p1Ship}
            bgImage={activeBg.image}
            bgTitle={activeBg.title}
            onWinLane={handleDualWin}
          />
          <CompassLane
            key={`c2_${gridSize}_${dualSeed}`}
            laneId={2}
            playerName={player2Name}
            missions={missions.slice(0, 3)}
            winnerLane={winnerLane}
            preferredHelper={preferredHelper}
            ship={p2Ship}
            bgImage={activeBg.image}
            bgTitle={activeBg.title}
            onWinLane={handleDualWin}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* 5x5 Archipelago Sea Grid Map */}
          <div className="lg:col-span-7 space-y-3">
            {/* Three-step Island Passage + Peti Harta Karun Objectives */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {mission.waypoints.map((wp, idx) => {
                const done = visitedWaypoints[idx];
                return (
                  <div
                    key={`${wp.label}_${idx}`}
                    className={`rounded-2xl border-2 px-3 py-2 flex items-center gap-2 text-xs font-extrabold ${
                      done
                        ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                        : 'bg-amber-50 border-amber-400 text-amber-950 shadow-xs'
                    }`}
                  >
                    <span className="text-lg shrink-0">{done ? '✅' : wp.emoji}</span>
                    <div className="min-w-0">
                      <p className="text-[10px] uppercase tracking-wider opacity-75">
                        Tujuan {idx + 1} (Singgah)
                      </p>
                      <p className="truncate">{wp.label}</p>
                    </div>
                  </div>
                );
              })}
              <div
                className={`rounded-2xl border-2 px-3 py-2 flex items-center gap-2 text-xs font-extrabold ${
                  allWaypointsVisited
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950 shadow-xs'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <TreasureChestIconSvg unlocked={allWaypointsVisited} className="w-7 h-7 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider opacity-75">
                    Tujuan 3 (Akhir)
                  </p>
                  <p className="truncate">{mission.goal.label || 'Peti Harta Karun'}</p>
                </div>
              </div>
            </div>

            <div className="relative rounded-3xl border-2 border-sky-300 p-3 sm:p-4 shadow-sm overflow-hidden bg-sky-700">
              <img
                src={activeBg.image}
                alt={activeBg.title}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                draggable={false}
              />
              <div className="absolute inset-0 bg-sky-950/20 pointer-events-none" aria-hidden="true" />
              <div
                className={`relative z-10 grid ${
                  mission.gridSize === 8
                    ? 'grid-cols-8 gap-1'
                    : mission.gridSize === 7
                    ? 'grid-cols-7 gap-1.5'
                    : 'grid-cols-6 gap-1.5 sm:gap-2'
                }`}
              >
                {Array.from({ length: mission.gridSize * mission.gridSize }).map((_, idx) => {
                  const r = Math.floor(idx / mission.gridSize);
                  const c = idx % mission.gridSize;
                  const isShip = shipPos.r === r && shipPos.c === c;
                  const wpIdx = mission.waypoints.findIndex((w) => w.r === r && w.c === c);
                  const waypointObj = wpIdx !== -1 ? mission.waypoints[wpIdx] : null;
                  const isWpDone = wpIdx !== -1 && visitedWaypoints[wpIdx];
                  const isGoal = mission.goal.r === r && mission.goal.c === c;
                  const obstacle = mission.obstacles.find((o) => o.r === r && o.c === c);
                  const isAdjacent = Math.abs(r - shipPos.r) + Math.abs(c - shipPos.c) === 1;
                  const isVisited = visited.includes(`${r}_${c}`);
                  const isSuggestedCell =
                    recommended1P?.nextPos.r === r && recommended1P?.nextPos.c === c;

                  return (
                    <button
                      key={`${r}_${c}`}
                      type="button"
                      disabled={!isAdjacent}
                      onClick={() => handleTileTap1P(r, c)}
                      className={`aspect-square rounded-xl border flex flex-col items-center justify-center select-none transition-all relative ${
                        mission.gridSize === 8
                          ? 'text-base sm:text-xl'
                          : mission.gridSize === 7
                          ? 'text-lg sm:text-2xl'
                          : 'text-xl sm:text-2xl'
                      } ${
                        isShip
                          ? 'bg-amber-200/95 border-white shadow-md scale-105 p-0.5 cursor-default'
                          : isSuggestedCell
                          ? 'bg-amber-200 border-amber-400 ring-4 ring-amber-300 animate-pulse cursor-pointer active:scale-95'
                          : waypointObj
                          ? isWpDone
                            ? 'bg-emerald-300/95 border-white shadow-sm cursor-default'
                            : `bg-yellow-300 border-white ring-2 ring-amber-200 shadow-sm ${
                                isAdjacent ? 'cursor-pointer active:scale-95' : 'cursor-default'
                              }`
                          : isGoal
                          ? `${
                              allWaypointsVisited
                                ? 'bg-emerald-400 border-white ring-2 ring-amber-200 shadow-sm'
                                : 'bg-amber-200/95 border-amber-300 shadow-sm'
                            } ${isAdjacent ? 'ring-2 ring-white cursor-pointer active:scale-95' : 'cursor-default'}`
                          : obstacle
                          ? `bg-slate-900/50 border-white/30 backdrop-blur-[1px] ${isAdjacent ? 'cursor-pointer' : 'cursor-default'}`
                          : isAdjacent
                          ? 'bg-white/25 hover:bg-white/40 border-white/85 backdrop-blur-[1px] cursor-pointer active:scale-95'
                          : 'bg-sky-900/20 border-white/35 backdrop-blur-[0.5px] cursor-default'
                      }`}
                    >
                      {isShip ? (
                        <img
                          src={p1Ship.image}
                          alt={p1Ship.name}
                          className={`w-[92%] h-[92%] object-contain drop-shadow-sm transition-transform ${
                            shouldFlip1PShip ? '-scale-x-100' : ''
                          }`}
                          draggable={false}
                        />
                      ) : waypointObj ? (
                        <div className="flex flex-col items-center">
                          <span aria-label={waypointObj.label}>
                            {isWpDone ? '✅' : waypointObj.emoji}
                          </span>
                          <span
                            className={`font-extrabold text-slate-900 bg-white/85 px-1 rounded leading-tight ${
                              mission.gridSize >= 8 ? 'text-[7px] sm:text-[8px]' : 'text-[8px]'
                            }`}
                          >
                            {waypointObj.label.replace(/^Pulau\s+/i, '')}
                          </span>
                        </div>
                      ) : isGoal ? (
                        <div className="flex flex-col items-center">
                          <TreasureChestIconSvg
                            unlocked={allWaypointsVisited}
                            className={
                              mission.gridSize >= 8
                                ? 'w-5 h-5 sm:w-6 sm:h-6'
                                : 'w-6 h-6 sm:w-7 sm:h-7'
                            }
                          />
                          <span
                            className={`font-extrabold text-amber-950 bg-white/90 px-1 rounded leading-tight ${
                              mission.gridSize >= 8 ? 'text-[7px] sm:text-[8px]' : 'text-[8px]'
                            }`}
                          >
                            Peti Harta
                          </span>
                        </div>
                      ) : obstacle ? (
                        <span aria-label={obstacle.label}>{obstacle.emoji}</span>
                      ) : isSuggestedCell ? (
                        <span className="text-amber-950 text-base sm:text-lg font-extrabold">★</span>
                      ) : isVisited ? (
                        <span className="text-white/90 text-base sm:text-lg font-bold">•</span>
                      ) : (
                        <span className="text-sky-100/60 text-sm sm:text-base">~</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Interactive Nautical Compass Illustration & Controls */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-sky-200 p-5 sm:p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                {mission.title}
              </span>
              <button
                type="button"
                disabled={Boolean(recommended1P) || helpUsed1P >= maxHelp1P}
                onClick={handleUseHelper1P}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold border ${
                  recommended1P || helpUsed1P >= maxHelp1P
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>
                  Bantuan {helperShortName} ({Math.max(0, maxHelp1P - helpUsed1P)}/{maxHelp1P})
                </span>
              </button>
            </div>

            {recommended1P && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 flex items-center gap-2.5 text-xs font-bold text-amber-950">
                <CharacterAvatar character={favoriteHelper} size="sm" />
                <span>
                  {helperInfo.name}: Ikuti arah kompas {recommended1P.dir} yang berkedip!
                </span>
              </div>
            )}

            {/* Prominent Compass Graphic Banner */}
            <div className="bg-gradient-to-br from-amber-50 via-sky-50 to-cyan-50 rounded-2xl border border-amber-200 p-3.5 flex items-center gap-4">
              <NauticalCompassSvg
                activeDir={activeDir}
                suggestedDir={recommended1P?.dir}
                className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 drop-shadow-xs"
              />
              <div className="space-y-1.5">
                <span className="inline-block px-2.5 py-0.5 rounded-lg bg-amber-300 text-slate-950 text-[11px] font-extrabold">
                  Jarum Kompas: {recommended1P?.dir || activeDir}
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-800 leading-snug">
                  {feedback}
                </p>
              </div>
            </div>

            {/* Cardinal D-Pad */}
            <div className="bg-sky-50 rounded-2xl border border-sky-100 p-4 flex flex-col items-center gap-2.5">
              <button
                type="button"
                onClick={() => moveShip(-1, 0, 'Utara')}
                className={`w-32 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                  recommended1P?.dir === 'Utara' ? 'ring-4 ring-amber-400 animate-pulse' : ''
                }`}
              >
                <ArrowUp className="w-4 h-4" />
                <span>Utara</span>
              </button>

              <div className="flex items-center justify-center gap-2.5 w-full">
                <button
                  type="button"
                  onClick={() => moveShip(0, -1, 'Barat')}
                  className={`flex-1 max-w-[130px] py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                    recommended1P?.dir === 'Barat' ? 'ring-4 ring-amber-400 animate-pulse' : ''
                  }`}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Barat</span>
                </button>

                <span className="px-2.5 py-1.5 rounded-xl bg-white border border-sky-200 text-xs font-extrabold text-sky-900">
                  U·T·S·B
                </span>

                <button
                  type="button"
                  onClick={() => moveShip(0, 1, 'Timur')}
                  className={`flex-1 max-w-[130px] py-3 rounded-2xl bg-teal-600 hover:bg-teal-700 text-white font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                    recommended1P?.dir === 'Timur' ? 'ring-4 ring-amber-400 animate-pulse' : ''
                  }`}
                >
                  <span>Timur</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => moveShip(1, 0, 'Selatan')}
                className={`w-32 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                  recommended1P?.dir === 'Selatan' ? 'ring-4 ring-amber-400 animate-pulse' : ''
                }`}
              >
                <ArrowDown className="w-4 h-4" />
                <span>Selatan</span>
              </button>
            </div>

            <div className="text-xs text-slate-600 flex flex-wrap gap-2.5 justify-center items-center">
              <span className="inline-flex items-center gap-1">
                <img src={p1Ship.image} alt="" className="w-4 h-4 object-contain" /> {p1Ship.name}
              </span>
              {mission.waypoints.map((wp, idx) => (
                <span key={`${wp.label}_leg_${idx}`}>
                  {wp.emoji} {wp.label}
                </span>
              ))}
              <span className="inline-flex items-center gap-1 font-bold text-amber-800">
                <TreasureChestIconSvg unlocked className="w-4 h-4" /> Peti Harta
              </span>
              <span>🪨 Karang</span>
              <span>🌋 Berapi</span>
              <span>🌀 Pusaran</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
