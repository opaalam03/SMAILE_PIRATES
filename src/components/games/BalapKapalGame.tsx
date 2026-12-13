import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp, Flag, Lightbulb, RotateCcw, Ship, Trophy } from 'lucide-react';
import { CHARACTER_INFO } from '../../data/curriculum';
import {
  getRaceQuestions,
  getRaceQuestionsDual,
  RaceQuestion,
} from '../../data/smileGamesData';
import { SHIP_CATALOG } from '../../data/shipsCatalog';
import { CharacterId, GradeLevel, PlayerMode } from '../../types';
import { soundEngine } from '../../utils/audio';
import { shuffle5Times } from '../../utils/questionUtils';
import { CharacterAvatar } from '../CharacterAvatar';

interface BalapKapalGameProps {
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

const OPTION_PALETTES = [
  'bg-sky-50 hover:bg-sky-100 border-sky-300 text-slate-900',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-slate-900',
  'bg-violet-50 hover:bg-violet-100 border-violet-300 text-slate-900',
  'bg-teal-50 hover:bg-teal-100 border-teal-300 text-slate-900',
];

const BADGE_PALETTES = [
  'bg-sky-600 text-white',
  'bg-amber-500 text-slate-950',
  'bg-violet-600 text-white',
  'bg-teal-600 text-white',
];

const TF_PALETTES = [
  'bg-indigo-50 hover:bg-indigo-100 border-indigo-300 text-indigo-950',
  'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-950',
];

export const BalapKapalGame: React.FC<BalapKapalGameProps> = ({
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

  const [initialPools] = useState(() =>
    playerMode === 2
      ? getRaceQuestionsDual(grade)
      : { p1: getRaceQuestions(grade), p2: getRaceQuestions(grade) }
  );

  const [p1Questions, setP1Questions] = useState<RaceQuestion[]>(initialPools.p1);
  const [p2Questions, setP2Questions] = useState<RaceQuestion[]>(initialPools.p2);

  const [p1ShipId, setP1ShipId] = useState<string>('ship_02'); // Pinisi Nusantara
  const [p2ShipId, setP2ShipId] = useState<string>(playerMode === 2 ? 'ship_01' : 'ship_10');
  const [showShipPicker, setShowShipPicker] = useState<boolean>(false);
  const [showAllShips, setShowAllShips] = useState<boolean>(false);
  const [editingShipFor, setEditingShipFor] = useState<1 | 2>(1);

  const [p1Idx, setP1Idx] = useState(0);
  const [p2Idx, setP2Idx] = useState(0);

  const [p1Progress, setP1Progress] = useState(0);
  const [p2Progress, setP2Progress] = useState(0);

  const [p1Flash, setP1Flash] = useState<'ok' | 'err' | null>(null);
  const [p2Flash, setP2Flash] = useState<'ok' | 'err' | null>(null);
  const [p1Feedback, setP1Feedback] = useState<string>('');
  const [p2Feedback, setP2Feedback] = useState<string>('');
  const [p1Wrong, setP1Wrong] = useState(0);
  const [p2Wrong, setP2Wrong] = useState(0);
  const [winner, setWinner] = useState<'p1' | 'p2' | null>(null);
  const [rewarded, setRewarded] = useState(false);

  // Favorite helper (max 2 uses per player per race)
  const [p1HelpUsed, setP1HelpUsed] = useState(0);
  const [p2HelpUsed, setP2HelpUsed] = useState(0);
  const [p1HelpedIdx, setP1HelpedIdx] = useState<number | null>(null);
  const [p2HelpedIdx, setP2HelpedIdx] = useState<number | null>(null);
  const [p1Eliminated, setP1Eliminated] = useState<number[]>([]);
  const [p2Eliminated, setP2Eliminated] = useState<number[]>([]);

  const p1Ship = SHIP_CATALOG.find((s) => s.id === p1ShipId) || SHIP_CATALOG[1];
  const p2Ship = SHIP_CATALOG.find((s) => s.id === p2ShipId) || SHIP_CATALOG[0];

  useEffect(() => {
    if (playerMode !== 1 || winner) return;
    const timer = window.setInterval(() => {
      setP2Progress((prev) => {
        const next = Math.min(100, prev + 5);
        if (next >= 100) {
          setWinner((w) => w || 'p2');
        }
        return next;
      });
    }, 4200);
    return () => window.clearInterval(timer);
  }, [playerMode, winner]);

  useEffect(() => {
    if (winner && !rewarded) {
      setRewarded(true);
      soundEngine.playVictory();
      onRewardCoins(winner === 'p1' || playerMode === 2 ? 40 : 15, 5);
      if (playerMode === 2 && onRecordDailyWinner) {
        const winName = winner === 'p1' ? player1Name : player2Name;
        const loseName = winner === 'p1' ? player2Name : player1Name;
        onRecordDailyWinner(
          winName,
          loseName,
          'Balap Kapal Layar',
          `${Math.max(p1Progress, p2Progress)}% vs ${Math.min(p1Progress, p2Progress)}%`
        );
      }
    }
  }, [
    winner,
    rewarded,
    playerMode,
    onRewardCoins,
    onRecordDailyWinner,
    player1Name,
    player2Name,
    p1Progress,
    p2Progress,
  ]);

  const handleReset = () => {
    if (playerMode === 2) {
      const dual = getRaceQuestionsDual(grade);
      setP1Questions(dual.p1);
      setP2Questions(dual.p2);
    } else {
      setP1Questions(getRaceQuestions(grade));
      setP2Questions(getRaceQuestions(grade));
    }
    setP1Idx(0);
    setP2Idx(0);
    setP1Progress(0);
    setP2Progress(0);
    setP1Flash(null);
    setP2Flash(null);
    setP1Feedback('');
    setP2Feedback('');
    setP1Wrong(0);
    setP2Wrong(0);
    setP1HelpUsed(0);
    setP2HelpUsed(0);
    setP1HelpedIdx(null);
    setP2HelpedIdx(null);
    setP1Eliminated([]);
    setP2Eliminated([]);
    setWinner(null);
    setRewarded(false);
  };

  const handleSelectShip = (shipId: string) => {
    soundEngine.playClick();
    if (editingShipFor === 1) {
      setP1ShipId(shipId);
    } else {
      setP2ShipId(shipId);
    }
  };

  const handleUseHelper = (player: 1 | 2) => {
    if (winner) return;
    if (player === 1) {
      if (p1HelpedIdx === p1Idx || p1HelpUsed >= 2) return;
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
    } else if (playerMode === 2) {
      if (p2HelpedIdx === p2Idx || p2HelpUsed >= 2) return;
      const q = p2Questions[p2Idx % p2Questions.length];
      soundEngine.playClick();
      setP2HelpUsed((c) => c + 1);
      setP2HelpedIdx(p2Idx);
      if (!q.isTrueFalse && q.options.length >= 4) {
        const wrongIndices = q.options
          .map((_, idx) => idx)
          .filter((idx) => idx !== q.correctIndex);
        setP2Eliminated(shuffle5Times(wrongIndices).slice(0, 2));
      } else {
        setP2Eliminated([]);
      }
    }
  };

  const handleAnswer = (player: 1 | 2, optionIdx: number) => {
    if (winner) return;
    if (showShipPicker) setShowShipPicker(false);

    if (player === 1) {
      const q = p1Questions[p1Idx % p1Questions.length];
      if (optionIdx === q.correctIndex) {
        soundEngine.playCorrect();
        setP1Flash('ok');
        setP1Feedback('Melaju kencang! +20%');
        const nextProg = Math.min(100, p1Progress + 20);
        setP1Progress(nextProg);
        if (nextProg >= 100) setWinner('p1');
        window.setTimeout(() => {
          setP1Flash(null);
          setP1Feedback('');
        }, 700);
      } else {
        soundEngine.playEncourage();
        setP1Flash('err');
        setP1Wrong((w) => w + 1);
        setP1Feedback(`Kurang tepat! Jawaban benar: ${q.options[q.correctIndex]}`);
        window.setTimeout(() => {
          setP1Flash(null);
          setP1Feedback('');
        }, 1600);
      }
      setP1Idx((i) => i + 1);
      setP1HelpedIdx(null);
      setP1Eliminated([]);
    } else if (playerMode === 2) {
      const q = p2Questions[p2Idx % p2Questions.length];
      if (optionIdx === q.correctIndex) {
        soundEngine.playCorrect();
        setP2Flash('ok');
        setP2Feedback('Melaju kencang! +20%');
        const nextProg = Math.min(100, p2Progress + 20);
        setP2Progress(nextProg);
        if (nextProg >= 100) setWinner('p2');
        window.setTimeout(() => {
          setP2Flash(null);
          setP2Feedback('');
        }, 700);
      } else {
        soundEngine.playEncourage();
        setP2Flash('err');
        setP2Wrong((w) => w + 1);
        setP2Feedback(`Kurang tepat! Jawaban benar: ${q.options[q.correctIndex]}`);
        window.setTimeout(() => {
          setP2Flash(null);
          setP2Feedback('');
        }, 1600);
      }
      setP2Idx((i) => i + 1);
      setP2HelpedIdx(null);
      setP2Eliminated([]);
    }
  };

  const q1 = p1Questions[p1Idx % p1Questions.length];
  const q2 = p2Questions[p2Idx % p2Questions.length];
  const letterTags = ['A', 'B', 'C', 'D'];
  const activeEditingShipId = editingShipFor === 1 ? p1ShipId : p2ShipId;
  const visibleShips = (() => {
    if (showAllShips) return SHIP_CATALOG;
    const topFive = SHIP_CATALOG.slice(0, 5);
    if (topFive.some((s) => s.id === activeEditingShipId)) return topFive;
    const activeShipObj = SHIP_CATALOG.find((s) => s.id === activeEditingShipId);
    return activeShipObj ? [...SHIP_CATALOG.slice(0, 4), activeShipObj] : topFive;
  })();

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
            <img
              src={p1Ship.image}
              alt=""
              className={`w-8 h-8 object-contain ${p1Ship.flipForRight ? '-scale-x-100' : ''}`}
            />
            <span>
              Balap Kapal Layar ({playerMode === 2 ? '2 Pemain Layar Terbagi' : '1 Pemain vs Kapal Angin'})
            </span>
          </h2>
          <p className="text-xs text-slate-600">
            Jawab cepat &amp; tepat (5 kali benar = garis finis!) · Kelas {grade}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowShipPicker((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm border border-amber-300 cursor-pointer"
          >
            <Ship className="w-4 h-4" />
            <span>Pilih Kapal</span>
            {showShipPicker ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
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

      {/* Ship / Boat Picker Panel */}
      {showShipPicker && (
        <section className="bg-white rounded-3xl border-2 border-sky-300 p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-extrabold text-base sm:text-lg text-slate-900">
                Pilih Kapal atau Perahu Andalanmu (15 Armada)
              </h3>
              <p className="text-xs text-slate-600">
                Ketuk kapal yang kamu suka untuk memakainya di lintasan balap!
              </p>
            </div>
            <div className="flex items-center gap-1.5 p-1 bg-sky-50 rounded-xl border border-sky-200">
              <button
                type="button"
                onClick={() => setEditingShipFor(1)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                  editingShipFor === 1
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                <img
                  src={p1Ship.image}
                  alt=""
                  className={`w-6 h-5 object-contain ${p1Ship.flipForRight ? '-scale-x-100' : ''}`}
                />
                <span>Kapal {player1Name}</span>
              </button>
              <button
                type="button"
                onClick={() => setEditingShipFor(2)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold cursor-pointer transition-colors ${
                  editingShipFor === 2
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                <img
                  src={p2Ship.image}
                  alt=""
                  className={`w-6 h-5 object-contain ${p2Ship.flipForRight ? '-scale-x-100' : ''}`}
                />
                <span>{playerMode === 2 ? `Kapal ${player2Name}` : 'Kapal Lawan'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
            {visibleShips.map((ship) => {
              const isSelected = activeEditingShipId === ship.id;
              const isOtherSelected =
                (editingShipFor === 1 ? p2ShipId : p1ShipId) === ship.id;
              return (
                <button
                  key={ship.id}
                  type="button"
                  onClick={() => handleSelectShip(ship.id)}
                  className={`rounded-2xl border-2 p-2.5 flex flex-col items-center gap-1.5 transition-all cursor-pointer text-center ${
                    isSelected
                      ? editingShipFor === 1
                        ? 'bg-sky-50 border-sky-500 ring-2 ring-sky-300 shadow-sm'
                        : 'bg-amber-50 border-amber-500 ring-2 ring-amber-300 shadow-sm'
                      : 'bg-slate-50/70 hover:bg-sky-50/60 border-slate-200 hover:border-sky-300'
                  }`}
                >
                  <div className="w-full h-14 sm:h-16 flex items-center justify-center rounded-xl bg-gradient-to-b from-sky-100/80 to-cyan-100/90 p-1">
                    <img
                      src={ship.image}
                      alt={ship.name}
                      className="max-h-full max-w-full object-contain drop-shadow-xs"
                    />
                  </div>
                  <div className="w-full">
                    <p className="text-[11px] font-extrabold text-slate-900 leading-tight truncate">
                      {ship.name}
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500 truncate">
                      {isSelected
                        ? editingShipFor === 1
                          ? `Dipakai ${player1Name}`
                          : playerMode === 2
                          ? `Dipakai ${player2Name}`
                          : 'Kapal Lawan'
                        : isOtherSelected
                        ? playerMode === 2
                          ? `Dipakai ${editingShipFor === 1 ? player2Name : player1Name}`
                          : 'Dipakai Lawan'
                        : ship.category}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {SHIP_CATALOG.length > 5 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setShowAllShips((v) => !v);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 font-bold text-xs border border-sky-200 cursor-pointer"
              >
                {showAllShips ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Sembunyikan Kapal Lainnya (Tampilkan 5)</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Lihat {SHIP_CATALOG.length - 5} Kapal Lainnya</span>
                  </>
                )}
              </button>
            </div>
          )}
        </section>
      )}

      {/* Ocean Race Track */}
      <div className="bg-gradient-to-b from-sky-500 via-sky-600 to-cyan-700 rounded-3xl border-2 border-sky-300 p-4 sm:p-5 text-white space-y-4 shadow-sm">
        {/* Track 1 */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-sky-900/50 border border-white/20">
                {player1Name}
              </span>
              <span className="text-sky-100">· {p1Ship.name}</span>
            </span>
            <span className="tabular-nums bg-sky-900/40 px-2 py-0.5 rounded-md">{p1Progress}%</span>
          </div>
          <div className="relative h-16 sm:h-20 rounded-2xl bg-gradient-to-r from-sky-900/40 via-cyan-800/35 to-blue-900/45 border border-white/25 overflow-hidden flex items-center px-3">
            {[20, 40, 60, 80].map((mark) => (
              <div
                key={mark}
                style={{ left: `${mark}%` }}
                className="absolute inset-y-0 border-l border-dashed border-white/25 pointer-events-none"
                aria-hidden="true"
              />
            ))}
            <div
              className="absolute inset-y-0 left-0 bg-amber-300/25 transition-all duration-300"
              style={{ width: `${p1Progress}%` }}
            />
            <div
              className="absolute z-10 transition-all duration-300 -translate-x-1/2 flex items-center"
              style={{ left: `${Math.min(86, Math.max(8, p1Progress))}%` }}
            >
              <img
                src={p1Ship.image}
                alt={p1Ship.name}
                className={`h-14 sm:h-16 w-auto object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.45)] ${
                  p1Ship.flipForRight ? '-scale-x-100' : ''
                }`}
              />
            </div>
            <div className="ml-auto shrink-0 relative z-10 flex flex-col items-center">
              <Flag className="w-5 h-5 text-amber-300" />
              <span className="text-[9px] font-extrabold text-amber-200 uppercase">Finis</span>
            </div>
          </div>
        </div>

        {/* Track 2 */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-extrabold">
            <span className="inline-flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950">
                {playerMode === 2 ? player2Name : 'Kapal Angin'}
              </span>
              <span className="text-sky-100">· {p2Ship.name}</span>
            </span>
            <span className="tabular-nums bg-sky-900/40 px-2 py-0.5 rounded-md">{p2Progress}%</span>
          </div>
          <div className="relative h-16 sm:h-20 rounded-2xl bg-gradient-to-r from-sky-900/40 via-cyan-800/35 to-blue-900/45 border border-white/25 overflow-hidden flex items-center px-3">
            {[20, 40, 60, 80].map((mark) => (
              <div
                key={mark}
                style={{ left: `${mark}%` }}
                className="absolute inset-y-0 border-l border-dashed border-white/25 pointer-events-none"
                aria-hidden="true"
              />
            ))}
            <div
              className="absolute inset-y-0 left-0 bg-emerald-300/25 transition-all duration-300"
              style={{ width: `${p2Progress}%` }}
            />
            <div
              className="absolute z-10 transition-all duration-300 -translate-x-1/2 flex items-center"
              style={{ left: `${Math.min(86, Math.max(8, p2Progress))}%` }}
            >
              <img
                src={p2Ship.image}
                alt={p2Ship.name}
                className={`h-14 sm:h-16 w-auto object-contain drop-shadow-[0_4px_6px_rgba(15,23,42,0.45)] ${
                  p2Ship.flipForRight ? '-scale-x-100' : ''
                }`}
              />
            </div>
            <div className="ml-auto shrink-0 relative z-10 flex flex-col items-center">
              <Flag className="w-5 h-5 text-amber-300" />
              <span className="text-[9px] font-extrabold text-amber-200 uppercase">Finis</span>
            </div>
          </div>
        </div>
      </div>

      {/* Winner Banner or Split Touch Panels */}
      {winner ? (
        <div className="bg-amber-50 rounded-3xl border-2 border-amber-400 p-6 sm:p-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <img
              src={winner === 'p1' ? p1Ship.image : p2Ship.image}
              alt="Kapal Pemenang"
              className={`h-20 w-auto object-contain drop-shadow-md ${
                (winner === 'p1' ? p1Ship : p2Ship).flipForRight ? '-scale-x-100' : ''
              }`}
            />
            <Trophy className="w-12 h-12 text-amber-500" />
          </div>
          <h3 className="font-display font-extrabold text-2xl text-slate-900">
            {winner === 'p1'
              ? `Selamat ${player1Name}! ${p1Ship.name} Mencapai Garis Finis Pertama!`
              : playerMode === 2
              ? `Selamat ${player2Name}! ${p2Ship.name} Menang Balap Kapal!`
              : `${p2Ship.name} Lebih Dulu Sampai! Ayo Coba Lagi!`}
          </h3>
          <div className="flex flex-wrap justify-center gap-4 text-xs sm:text-sm font-bold text-slate-700 tabular-nums">
            <span className="bg-white px-3.5 py-2 rounded-xl border border-amber-200">
              {player1Name}: {Math.round(p1Progress / 20)} Benar · {p1Wrong} Salah
            </span>
            {playerMode === 2 && (
              <span className="bg-white px-3.5 py-2 rounded-xl border border-amber-200">
                {player2Name}: {Math.round(p2Progress / 20)} Benar · {p2Wrong} Salah
              </span>
            )}
          </div>
          <p className="text-sm font-bold text-amber-800">
            Hadiah Koin Emas: +{winner === 'p1' || playerMode === 2 ? 40 : 15} Koin Emas
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm border-b-4 border-amber-500 cursor-pointer"
            >
              Balapan Lagi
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
      ) : (
        <div
          className={`grid gap-4 ${
            playerMode === 2 ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-2xl mx-auto'
          }`}
        >
          {/* Player 1 Touch Zone */}
          <div
            className={`rounded-3xl border-2 p-5 space-y-3.5 transition-colors ${
              p1Flash === 'ok'
                ? 'bg-emerald-50 border-emerald-400'
                : p1Flash === 'err'
                ? 'bg-rose-50 border-rose-300'
                : 'bg-white border-sky-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-sky-600 text-white text-xs font-extrabold">
                  {player1Name}
                </span>
                {(q1.categoryTag || q1.isTrueFalse) && (
                  <span
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                      q1.isTrueFalse
                        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        : 'bg-amber-100 text-amber-900 border border-amber-200'
                    }`}
                  >
                    {q1.categoryTag || 'Benar / Salah'}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={p1HelpedIdx === p1Idx || p1HelpUsed >= 2}
                style={{ touchAction: 'manipulation' }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handleUseHelper(1);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  p1HelpedIdx === p1Idx || p1HelpUsed >= 2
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

            {p1HelpedIdx === p1Idx && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-semibold text-amber-950">
                <CharacterAvatar character={favoriteHelper} size="sm" />
                <span>
                  {q1.hint}
                  {!q1.isTrueFalse && ' (2 pengecoh disisihkan!)'}
                </span>
              </div>
            )}

            <p className="font-display font-extrabold text-lg sm:text-xl text-slate-900 min-h-[3rem]">
              {q1.prompt}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {q1.options.map((opt, idx) => {
                const isEliminated = p1Eliminated.includes(idx);
                const cardColor = q1.isTrueFalse
                  ? TF_PALETTES[idx % TF_PALETTES.length]
                  : OPTION_PALETTES[idx % OPTION_PALETTES.length];
                const badgeColor = q1.isTrueFalse
                  ? idx === 0
                    ? 'bg-indigo-600 text-white'
                    : 'bg-amber-500 text-slate-950'
                  : BADGE_PALETTES[idx % BADGE_PALETTES.length];
                return (
                  <button
                    key={`${p1Idx}_${idx}`}
                    type="button"
                    disabled={isEliminated}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      if (!isEliminated) handleAnswer(1, idx);
                    }}
                    className={`py-3.5 px-3 rounded-2xl border-2 font-display font-bold text-sm sm:text-base flex items-center gap-2 transition-transform touch-manipulation select-none ${
                      isEliminated
                        ? 'bg-slate-100 border-slate-200 text-slate-400 line-through opacity-55 cursor-not-allowed'
                        : `${cardColor} active:scale-95 cursor-pointer`
                    }`}
                  >
                    <span
                      className={`w-6 h-6 rounded-md text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                        isEliminated ? 'bg-slate-200 text-slate-400' : badgeColor
                      }`}
                    >
                      {q1.isTrueFalse ? (idx === 0 ? 'B' : 'S') : letterTags[idx] || idx + 1}
                    </span>
                    <span className="flex-1 text-center leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>
            <p
              className={`text-xs font-bold min-h-[1.25rem] text-center ${
                p1Flash === 'err'
                  ? 'text-rose-700'
                  : p1Flash === 'ok'
                  ? 'text-emerald-700'
                  : 'text-slate-400'
              }`}
            >
              {p1Feedback || ' '}
            </p>
          </div>

          {/* Player 2 Touch Zone (Dual Touch Split Screen) */}
          {playerMode === 2 && (
            <div
              className={`rounded-3xl border-2 p-5 space-y-3.5 transition-colors ${
                p2Flash === 'ok'
                  ? 'bg-emerald-50 border-emerald-400'
                  : p2Flash === 'err'
                  ? 'bg-rose-50 border-rose-300'
                  : 'bg-white border-amber-300'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-xl bg-amber-500 text-slate-950 text-xs font-extrabold">
                    {player2Name}
                  </span>
                  {(q2.categoryTag || q2.isTrueFalse) && (
                    <span
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold ${
                        q2.isTrueFalse
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          : 'bg-amber-100 text-amber-900 border border-amber-200'
                      }`}
                    >
                      {q2.categoryTag || 'Benar / Salah'}
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={p2HelpedIdx === p2Idx || p2HelpUsed >= 2}
                  style={{ touchAction: 'manipulation' }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleUseHelper(2);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                    p2HelpedIdx === p2Idx || p2HelpUsed >= 2
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>
                    Bantuan {helperShortName} ({Math.max(0, 2 - p2HelpUsed)}/2)
                  </span>
                </button>
              </div>

              {p2HelpedIdx === p2Idx && (
                <div className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 flex items-center gap-2 text-xs font-semibold text-amber-950">
                  <CharacterAvatar character={favoriteHelper} size="sm" />
                  <span>
                    {q2.hint}
                    {!q2.isTrueFalse && ' (2 pengecoh disisihkan!)'}
                  </span>
                </div>
              )}

              <p className="font-display font-extrabold text-lg sm:text-xl text-slate-900 min-h-[3rem]">
                {q2.prompt}
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {q2.options.map((opt, idx) => {
                  const isEliminated = p2Eliminated.includes(idx);
                  const cardColor = q2.isTrueFalse
                    ? TF_PALETTES[idx % TF_PALETTES.length]
                    : OPTION_PALETTES[idx % OPTION_PALETTES.length];
                  const badgeColor = q2.isTrueFalse
                    ? idx === 0
                      ? 'bg-indigo-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                    : BADGE_PALETTES[idx % BADGE_PALETTES.length];
                  return (
                    <button
                      key={`${p2Idx}_${idx}`}
                      type="button"
                      disabled={isEliminated}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        if (!isEliminated) handleAnswer(2, idx);
                      }}
                      className={`py-3.5 px-3 rounded-2xl border-2 font-display font-bold text-sm sm:text-base flex items-center gap-2 transition-transform touch-manipulation select-none ${
                        isEliminated
                          ? 'bg-slate-100 border-slate-200 text-slate-400 line-through opacity-55 cursor-not-allowed'
                          : `${cardColor} active:scale-95 cursor-pointer`
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                          isEliminated ? 'bg-slate-200 text-slate-400' : badgeColor
                        }`}
                      >
                        {q2.isTrueFalse ? (idx === 0 ? 'B' : 'S') : letterTags[idx] || idx + 1}
                      </span>
                      <span className="flex-1 text-center leading-snug">{opt}</span>
                    </button>
                  );
                })}
              </div>
              <p
                className={`text-xs font-bold min-h-[1.25rem] text-center ${
                  p2Flash === 'err'
                    ? 'text-rose-700'
                    : p2Flash === 'ok'
                    ? 'text-emerald-700'
                    : 'text-slate-400'
                }`}
              >
                {p2Feedback || ' '}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
