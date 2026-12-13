import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Lightbulb,
  RotateCcw,
  Star,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { formatHelperHint, selectAdaptiveDualQuestions } from '../data/advancedQuestions';
import { CHARACTER_INFO, getIslandById } from '../data/curriculum';
import {
  getSdCurriculumDualSession,
  SD_QUIZ_META,
} from '../data/sdCurriculumQuestions';
import {
  CharacterId,
  DifficultyLevel,
  GameQuestion,
  GradeLevel,
  IslandId,
  SequenceStep,
} from '../types';
import { soundEngine } from '../utils/audio';
import { DIFFICULTY_META, LEVEL_STAGE_LABELS } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { VisualTokenView } from './VisualTokenView';

interface DualGamePlayProps {
  islandId: IslandId;
  levelNumber: number;
  player1Name: string;
  player2Name: string;
  grade: GradeLevel;
  difficulty: DifficultyLevel;
  preferredHelper: CharacterId;
  quizMode?: 'sd_quiz' | 'island';
  onCompleteDualLevel: (result: {
    islandId: IslandId;
    levelNumber: number;
    stars: number;
    coinsEarned: number;
    correctCount: number;
    wrongCount: number;
  }) => void;
  onRecordDailyWinner?: (
    winnerName: string,
    runnerUpName: string,
    gameTitle: string,
    scoreLabel: string
  ) => void;
  onExitToMap: () => void;
  onExitToHome?: () => void;
  onPlayNextLevel?: (nextLevel: number) => void;
}

interface LaneResult {
  finished: boolean;
  correct: number;
  wrong: number;
  coins: number;
}

interface PlayerLaneProps {
  laneId: 1 | 2;
  playerName: string;
  questions: GameQuestion[];
  coinPerCorrect: number;
  preferredHelper: CharacterId;
  onFinishLane: (res: LaneResult) => void;
}

const PlayerLane: React.FC<PlayerLaneProps> = ({
  laneId,
  playerName,
  questions,
  coinPerCorrect,
  preferredHelper,
  onFinishLane,
}) => {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [coins, setCoins] = useState(0);
  const [solved, setSolved] = useState(false);
  const [outcome, setOutcome] = useState<'ok' | 'err' | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'neutral' | 'ok' | 'retry';
    text: string;
  }>({ type: 'neutral', text: 'Sentuh jawabanmu!' });

  const [wordSlots, setWordSlots] = useState<number[]>([]);
  const [seqPicked, setSeqPicked] = useState<string[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [helpUsed, setHelpUsed] = useState(0);
  const [helpedQIds, setHelpedQIds] = useState<string[]>([]);

  const favoriteHelper: CharacterId = preferredHelper || 'kapten';
  const helperInfo = CHARACTER_INFO[favoriteHelper] || CHARACTER_INFO.kapten;
  const maxHelp = 2;
  const remainingHelps = Math.max(0, maxHelp - helpUsed);

  const q = questions[idx];
  const isP1 = laneId === 1;

  const advanceOrFinish = (nextCorrect: number, nextWrong: number, nextCoins: number) => {
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setSolved(false);
      setOutcome(null);
      setWrongOptId(null);
      setWordSlots([]);
      setSeqPicked([]);
      setShowHelp(false);
      setFeedback({ type: 'neutral', text: 'Sentuh jawabanmu!' });
    } else {
      setFinished(true);
      onFinishLane({
        finished: true,
        correct: nextCorrect,
        wrong: nextWrong,
        coins: nextCoins,
      });
    }
  };

  const handleCorrectHit = () => {
    if (solved || finished) return;
    soundEngine.playCorrect();
    const nextCorrect = correct + 1;
    const nextCoins = coins + coinPerCorrect;
    setCorrect(nextCorrect);
    setCoins(nextCoins);
    setSolved(true);
    setOutcome('ok');
    setWrongOptId(null);
    setFeedback({
      type: 'ok',
      text: `Hebat ${playerName}! +${coinPerCorrect} Koin`,
    });
    window.setTimeout(() => {
      advanceOrFinish(nextCorrect, wrong, nextCoins);
    }, 700);
  };

  const handleWrongHit = (chosenOptId?: string, rightLabel?: string) => {
    if (solved || finished) return;
    soundEngine.playEncourage();
    const nextWrong = wrong + 1;
    setWrong(nextWrong);
    setSolved(true);
    setOutcome('err');
    setWrongOptId(chosenOptId || null);
    setFeedback({
      type: 'retry',
      text: rightLabel
        ? `Belum tepat! Jawaban benar: "${rightLabel}"`
        : 'Belum tepat! Lanjut ke soal berikutnya...',
    });
    window.setTimeout(() => {
      advanceOrFinish(correct, nextWrong, coins);
    }, 1050);
  };

  const handleChoiceTap = (optionId: string) => {
    if (solved || !q) return;
    if (optionId === q.correctOptionId) {
      handleCorrectHit();
    } else {
      const rightLabel = q.options?.find((o) => o.id === q.correctOptionId)?.label;
      handleWrongHit(optionId, rightLabel);
    }
  };

  const handleTileTap = (tileIdx: number) => {
    if (solved || !q?.scrambledLetters || !q.targetWord) return;
    if (wordSlots.includes(tileIdx)) return;
    soundEngine.playClick();
    const next = [...wordSlots, tileIdx];
    setWordSlots(next);
    if (next.length === q.targetWord.length) {
      const built = next.map((ti) => q.scrambledLetters![ti]).join('');
      if (built === q.targetWord) {
        handleCorrectHit();
      } else {
        handleWrongHit(undefined, q.targetWord);
      }
    }
  };

  const handleSeqTap = (step: SequenceStep) => {
    if (solved || !q?.sequenceSteps || seqPicked.includes(step.id)) return;
    const expected = seqPicked.length + 1;
    if (step.correctOrder === expected) {
      soundEngine.playClick();
      const updated = [...seqPicked, step.id];
      setSeqPicked(updated);
      if (updated.length === q.sequenceSteps.length) {
        handleCorrectHit();
      } else {
        setFeedback({ type: 'ok', text: `Langkah ${expected} tepat!` });
      }
    } else {
      handleWrongHit();
    }
  };

  if (finished) {
    return (
      <div
        className={`rounded-3xl border-2 p-6 flex flex-col items-center justify-center text-center space-y-4 min-h-[420px] select-none ${
          isP1
            ? 'bg-sky-50 border-sky-300'
            : 'bg-amber-50 border-amber-300'
        }`}
      >
        <Trophy
          className={`w-14 h-14 ${isP1 ? 'text-sky-600' : 'text-amber-600'}`}
        />
        <h2 className="font-display font-extrabold text-2xl text-slate-900">
          {playerName} Selesai!
        </h2>
        <div className="bg-white rounded-2xl border border-slate-200 px-6 py-4 grid grid-cols-2 gap-6 tabular-nums">
          <div>
            <p className="text-xs font-bold text-slate-500">Benar</p>
            <p className="text-2xl font-extrabold text-emerald-700">{correct}</p>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-500">Koin</p>
            <p className="text-2xl font-extrabold text-amber-700">+{coins}</p>
          </div>
        </div>
        <p className="text-sm font-semibold text-slate-600">
          Menunggu teman menyelesaikan soal...
        </p>
      </div>
    );
  }

  if (!q) return null;

  return (
    <section
      aria-label={`Area Bermain ${playerName}`}
      style={{ touchAction: 'manipulation' }}
      className={`rounded-3xl border-2 p-4 sm:p-5 flex flex-col justify-between space-y-4 select-none ${
        isP1
          ? 'bg-white border-sky-300'
          : 'bg-white border-amber-300'
      }`}
    >
      {/* Lane Header */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap ${
                isP1
                  ? 'bg-sky-600 text-white'
                  : 'bg-amber-400 text-slate-950'
              }`}
            >
              Pemain {laneId}
            </span>
            <span className="font-display font-extrabold text-base sm:text-lg text-slate-900 truncate">
              {playerName}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm font-bold tabular-nums shrink-0">
            <span className="text-amber-700 inline-flex items-center gap-1">
              <Coins className="w-4 h-4 text-amber-500" />+{coins}
            </span>
            <span className="text-slate-600">
              {idx + 1}/{questions.length}
            </span>
          </div>
        </div>

        {/* Lane Progress */}
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${
              isP1 ? 'bg-sky-600' : 'bg-amber-400'
            }`}
            style={{
              width: `${((idx + (solved ? 1 : 0)) / questions.length) * 100}%`,
            }}
          />
        </div>

        {/* Multi-Touch Favorite Helper Button (Max 2 Uses) */}
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          {(() => {
            const alreadyHelped = helpedQIds.includes(q.id);
            const exhausted = !alreadyHelped && helpUsed >= maxHelp;
            return (
              <button
                type="button"
                disabled={exhausted}
                style={{ touchAction: 'manipulation' }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  if (exhausted) return;
                  if (showHelp) {
                    setShowHelp(false);
                    return;
                  }
                  if (!alreadyHelped) {
                    if (helpUsed >= maxHelp) return;
                    setHelpUsed((c) => c + 1);
                    setHelpedQIds((prev) => [...prev, q.id]);
                  }
                  setShowHelp(true);
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                  exhausted
                    ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                    : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
                }`}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                <span>
                  Bantuan {helperInfo.name.split(' ')[0]} ({remainingHelps}/2)
                </span>
              </button>
            );
          })()}

          {(q.categoryTag || q.isTrueFalse) && (
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                q.isTrueFalse
                  ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                  : 'bg-amber-100 text-amber-900 border border-amber-200'
              }`}
            >
              {q.categoryTag || 'Benar / Salah'}
            </span>
          )}
        </div>

        {showHelp && (
          <div className="bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 flex items-center gap-2.5 text-xs font-semibold text-amber-950">
            <CharacterAvatar character={favoriteHelper} size="sm" />
            <span>{formatHelperHint(favoriteHelper, q).display}</span>
          </div>
        )}
      </div>

      {/* Question Prompt & Visual */}
      <div className="space-y-3 flex-1 flex flex-col justify-center">
        <div
          className={`rounded-2xl border p-3.5 text-center space-y-2 ${
            isP1 ? 'bg-sky-50 border-sky-100' : 'bg-amber-50 border-amber-100'
          }`}
        >
          <p className="font-display font-extrabold text-base sm:text-lg text-slate-900 leading-snug">
            {q.prompt}
          </p>

          {q.mainVisual && (
            <div className="flex justify-center py-1">
              <VisualTokenView token={q.mainVisual} />
            </div>
          )}

          {q.kind === 'count' && q.visualGroupA && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 py-1">
              {q.visualGroupA.map((tok, i) => (
                <VisualTokenView
                  key={i}
                  token={{ ...tok, size: 'sm' }}
                />
              ))}
            </div>
          )}

          {q.kind === 'compare' && q.visualGroupA && q.visualGroupB && (
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="bg-white rounded-xl p-2 border border-slate-200">
                <p className="text-[11px] font-bold text-slate-600 mb-1">
                  {q.groupALabel}
                </p>
                <div className="flex flex-wrap justify-center gap-1">
                  {q.visualGroupA.map((t, i) => (
                    <VisualTokenView key={i} token={{ ...t, size: 'sm' }} />
                  ))}
                </div>
              </div>
              <div className="bg-white rounded-xl p-2 border border-slate-200">
                <p className="text-[11px] font-bold text-slate-600 mb-1">
                  {q.groupBLabel}
                </p>
                <div className="flex flex-wrap justify-center gap-1">
                  {q.visualGroupB.map((t, i) => (
                    <VisualTokenView key={i} token={{ ...t, size: 'sm' }} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {q.patternItems && (
            <div className="flex flex-wrap items-center justify-center gap-2 py-1">
              {q.patternItems.map((tok, i) => (
                <VisualTokenView key={i} token={{ ...tok, size: 'sm' }} />
              ))}
              <span className="w-9 h-9 rounded-lg border-2 border-dashed border-sky-500 bg-white flex items-center justify-center font-extrabold text-sky-700">
                ?
              </span>
            </div>
          )}
        </div>

        {/* Multi-Touch Answer Controls (using onPointerDown for zero-delay simultaneous touch) */}
        {(q.kind === 'choice' || q.kind === 'count' || q.kind === 'compare') &&
          q.options && (() => {
            const isTF = Boolean(q.isTrueFalse);
            const hasLongOptions = q.options.some((o) => o.label.length > 26);
            const letterTags = ['A', 'B', 'C', 'D', 'E'];
            const mcCards = [
              'bg-sky-50/90 border-sky-300 hover:border-sky-500 text-slate-900',
              'bg-amber-50/90 border-amber-300 hover:border-amber-500 text-slate-900',
              'bg-violet-50/90 border-violet-300 hover:border-violet-500 text-slate-900',
              'bg-teal-50/90 border-teal-300 hover:border-teal-500 text-slate-900',
            ];
            const mcBadges = [
              'bg-sky-600 text-white',
              'bg-amber-500 text-slate-950',
              'bg-violet-600 text-white',
              'bg-teal-600 text-white',
            ];
            const tfCards = [
              'bg-indigo-50 border-indigo-300 hover:border-indigo-500 text-indigo-950',
              'bg-amber-50 border-amber-300 hover:border-amber-500 text-amber-950',
            ];
            const tfBadges = [
              'bg-indigo-600 text-white',
              'bg-amber-500 text-slate-950',
            ];
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isWinner = solved && opt.id === q.correctOptionId;
                  const isWrongChosen =
                    solved && wrongOptId === opt.id && opt.id !== q.correctOptionId;
                  const idleCard = isTF
                    ? tfCards[optIdx % tfCards.length]
                    : mcCards[optIdx % mcCards.length];
                  const idleBadge = isTF
                    ? tfBadges[optIdx % tfBadges.length]
                    : mcBadges[optIdx % mcBadges.length];
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={solved}
                      style={{ touchAction: 'manipulation' }}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleChoiceTap(opt.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleChoiceTap(opt.id);
                        }
                      }}
                      className={`min-h-[60px] p-3 rounded-2xl border-2 font-display font-bold flex items-center justify-between gap-2 transition-transform active:scale-95 cursor-pointer ${
                        hasLongOptions
                          ? 'text-xs sm:text-sm text-left leading-snug'
                          : 'text-base text-center'
                      } ${
                        isWinner
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                          : isWrongChosen
                          ? 'bg-rose-100 border-rose-500 text-rose-900'
                          : solved
                          ? 'bg-slate-50 border-slate-200 text-slate-500'
                          : `${idleCard} shadow-xs`
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                          isWinner
                            ? 'bg-emerald-600 text-white'
                            : isWrongChosen
                            ? 'bg-rose-600 text-white'
                            : solved
                            ? 'bg-slate-200 text-slate-600'
                            : idleBadge
                        }`}
                      >
                        {isTF ? (optIdx === 0 ? 'B' : 'S') : letterTags[optIdx] || optIdx + 1}
                      </span>

                      <div
                        className={`flex items-center gap-1.5 flex-1 ${
                          hasLongOptions ? 'justify-start' : 'justify-center'
                        }`}
                      >
                        {opt.bgColor && (
                          <span
                            className="w-5 h-5 rounded-full border border-slate-300 shrink-0"
                            style={{ backgroundColor: opt.bgColor }}
                          />
                        )}
                        {opt.visual && (
                          <VisualTokenView token={{ ...opt.visual, size: 'sm' }} />
                        )}
                        <span>{opt.label}</span>
                      </div>

                      <span className="w-5 flex items-center justify-center shrink-0">
                        {isWinner && (
                          <Check className="w-4 h-4 text-emerald-700" aria-label="Benar" />
                        )}
                        {isWrongChosen && (
                          <X className="w-4 h-4 text-rose-600" aria-label="Kurang tepat" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })()}

        {q.kind === 'word_build' && q.targetWord && q.scrambledLetters && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap justify-center gap-2">
                {Array.from({ length: q.targetWord.length }).map((_, sIdx) => {
                  const tIdx = wordSlots[sIdx];
                  const char =
                    tIdx !== undefined ? q.scrambledLetters![tIdx] : '';
                  return (
                    <button
                      key={sIdx}
                      type="button"
                      style={{ touchAction: 'manipulation' }}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        if (!solved && char) {
                          setWordSlots((prev) =>
                            prev.filter((_, i) => i !== sIdx)
                          );
                        }
                      }}
                      className={`w-11 h-11 rounded-xl border-2 font-display font-extrabold text-xl flex items-center justify-center ${
                        solved && outcome === 'err'
                          ? 'bg-rose-50 border-rose-400 text-rose-900'
                          : solved
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                          : char
                          ? 'bg-amber-100 border-amber-400 text-slate-900'
                          : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
                      }`}
                    >
                      {char || '_'}
                    </button>
                  );
                })}
              </div>
              {solved && outcome === 'err' && (
                <p className="text-center text-xs font-extrabold text-emerald-700">
                  Jawaban benar: {q.targetWord}
                </p>
              )}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {q.scrambledLetters.map((ltr, tIdx) => {
                const used = wordSlots.includes(tIdx);
                const tileColors = [
                  'bg-sky-50 border-sky-300 text-sky-900',
                  'bg-amber-50 border-amber-300 text-amber-950',
                  'bg-violet-50 border-violet-300 text-violet-950',
                  'bg-teal-50 border-teal-300 text-teal-950',
                ];
                return (
                  <button
                    key={tIdx}
                    type="button"
                    disabled={used || solved}
                    style={{ touchAction: 'manipulation' }}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handleTileTap(tIdx);
                    }}
                    className={`w-12 h-12 rounded-xl border-2 font-display font-extrabold text-xl flex items-center justify-center active:scale-95 ${
                      used
                        ? 'bg-slate-100 border-slate-200 text-slate-300'
                        : `${tileColors[tIdx % tileColors.length]} shadow-xs cursor-pointer`
                    }`}
                  >
                    {ltr}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {q.kind === 'sequence' && q.sequenceSteps && (
          <div className="grid grid-cols-3 gap-2">
            {q.sequenceSteps.map((step) => {
              const pIdx = seqPicked.indexOf(step.id);
              const picked = pIdx !== -1;
              const showRightOrder = solved && outcome === 'err' && !picked;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={picked || solved}
                  style={{ touchAction: 'manipulation' }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    handleSeqTap(step);
                  }}
                  className={`relative min-h-[90px] p-2.5 rounded-2xl border-2 flex flex-col items-center justify-center gap-1 active:scale-95 ${
                    picked
                      ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
                      : showRightOrder
                      ? 'bg-amber-50 border-amber-400 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-900 cursor-pointer'
                  }`}
                >
                  {picked && (
                    <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center">
                      {pIdx + 1}
                    </span>
                  )}
                  {showRightOrder && (
                    <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-amber-500 text-slate-950 text-xs font-extrabold flex items-center justify-center">
                      {step.correctOrder}
                    </span>
                  )}
                  <VisualTokenView token={{ ...step.visual, size: 'sm' }} />
                  <span className="text-xs font-bold leading-tight text-center">
                    {step.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lane Feedback Bar */}
      <div
        className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-center border ${
          feedback.type === 'ok'
            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
            : feedback.type === 'retry'
            ? 'bg-amber-50 border-amber-300 text-amber-900'
            : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}
      >
        {feedback.text}
      </div>
    </section>
  );
};

export const DualGamePlay: React.FC<DualGamePlayProps> = ({
  islandId,
  levelNumber,
  player1Name,
  player2Name,
  grade,
  difficulty,
  preferredHelper,
  quizMode = 'island',
  onCompleteDualLevel,
  onRecordDailyWinner,
  onExitToMap,
  onExitToHome,
  onPlayNextLevel,
}) => {
  const isSdQuiz = quizMode === 'sd_quiz';
  const sdMeta = SD_QUIZ_META[grade];
  const island = getIslandById(islandId);
  const level =
    island.levels.find((l) => l.levelNumber === levelNumber) || island.levels[0];
  const diffMeta = DIFFICULTY_META[difficulty];

  const [sessionSeed, setSessionSeed] = useState(0);

  const { p1: questionsP1, p2: questionsP2 } = useMemo(
    () => {
      if (isSdQuiz) {
        return getSdCurriculumDualSession(grade, difficulty, levelNumber);
      }
      const allIslandQuestions = island.levels.flatMap((l) => l.questions);
      return selectAdaptiveDualQuestions(
        level.questions,
        islandId,
        grade,
        difficulty,
        allIslandQuestions,
        levelNumber
      );
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isSdQuiz, islandId, levelNumber, grade, difficulty, sessionSeed]
  );

  const [res1, setRes1] = useState<LaneResult | null>(null);
  const [res2, setRes2] = useState<LaneResult | null>(null);
  const [savedDual, setSavedDual] = useState(false);

  const handleFinish1 = (r: LaneResult) => {
    setRes1(r);
    if (res2 && !savedDual) {
      finalizeDual(r, res2);
    }
  };

  const handleFinish2 = (r: LaneResult) => {
    setRes2(r);
    if (res1 && !savedDual) {
      finalizeDual(res1, r);
    }
  };

  const finalizeDual = (r1: LaneResult, r2: LaneResult) => {
    setSavedDual(true);
    soundEngine.playVictory();
    const totalWrong = r1.wrong + r2.wrong;
    const totalCorrect = r1.correct + r2.correct;
    const totalQs = questionsP1.length * 2 || 30;
    const ratio = totalCorrect / totalQs;
    const stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
    onCompleteDualLevel({
      islandId,
      levelNumber,
      stars,
      coinsEarned: r1.coins + r2.coins,
      correctCount: totalCorrect,
      wrongCount: totalWrong,
    });

    if (onRecordDailyWinner) {
      const p1Won = r1.coins > r2.coins || (r1.coins === r2.coins && r1.correct >= r2.correct);
      const isTie = r1.coins === r2.coins && r1.correct === r2.correct;
      onRecordDailyWinner(
        isTie ? `${player1Name} & ${player2Name}` : p1Won ? player1Name : player2Name,
        isTie ? '' : p1Won ? player2Name : player1Name,
        isSdQuiz
          ? `Duel Kuis Kelas ${grade} SD Lv.${levelNumber}`
          : `Duel ${island.shortTitle} Lv.${levelNumber}`,
        `${Math.max(r1.correct, r2.correct)} vs ${Math.min(r1.correct, r2.correct)} Benar`
      );
    }
  };

  const handleReplay = () => {
    setSessionSeed((s) => s + 1);
    setRes1(null);
    setRes2(null);
    setSavedDual(false);
  };

  const bothDone = res1 !== null && res2 !== null;

  return (
    <main className="max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
      {/* Shared Top Bar */}
      <div className="bg-white rounded-2xl border border-sky-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <button
          type="button"
          onClick={onExitToMap}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs sm:text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{isSdQuiz ? 'Menu Level' : 'Peta Pulau'}</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-sky-700">
            {isSdQuiz
              ? `Duel 2 Pemain · Kelas ${grade} SD · Level ${levelNumber}/5 (${questionsP1.length} Soal) · ${diffMeta.label}`
              : `Mode 2 Pemain · Kelas ${grade} · ${LEVEL_STAGE_LABELS[levelNumber] || `Tahap ${levelNumber}`} · ${diffMeta.label}`}
          </p>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
            {isSdQuiz ? sdMeta.title : `${island.title} — ${level.title}`}
          </h1>
        </div>

        <button
          type="button"
          onClick={() =>
            soundEngine.speak(
              `Ayo ${player1Name} dan ${player2Name}, sentuh jawaban kalian di layar masing-masing!`,
              true,
              'kapten'
            )
          }
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
        >
          <Volume2 className="w-4 h-4" />
          <span>Suara Kapten</span>
        </button>
      </div>

      {bothDone ? (
        <section className="bg-white rounded-3xl border-2 border-amber-300 p-6 sm:p-10 text-center space-y-6 shadow-sm max-w-3xl mx-auto">
          <Trophy className="w-16 h-16 text-amber-500 mx-auto" />
          <div className="space-y-1">
            <p className="text-sm font-bold text-amber-700">
              Duel Papan Interaktif Selesai!
            </p>
            <h2 className="text-3xl font-extrabold text-slate-900">
              {res1.coins > res2.coins
                ? `${player1Name} Memimpin Skor!`
                : res2.coins > res1.coins
                ? `${player2Name} Memimpin Skor!`
                : 'Seri! Kalian Sama Hebat!'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left tabular-nums">
            <div
              className={`rounded-2xl border-2 p-5 space-y-2 ${
                res1.coins >= res2.coins
                  ? 'bg-sky-50 border-sky-400'
                  : 'bg-sky-50/60 border-sky-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-display font-extrabold text-lg text-sky-900">
                  Pemain 1: {player1Name}
                </p>
                {res1.coins > res2.coins && (
                  <span className="text-xs font-extrabold text-amber-700">🏆 Unggul</span>
                )}
              </div>
              <p className="text-sm font-bold text-slate-700">
                Benar: {res1.correct}/{questionsP1.length} ({Math.round((res1.correct / Math.max(1, questionsP1.length)) * 100)}%) · Coba Lagi: {res1.wrong}
              </p>
              <p className="text-xl font-extrabold text-amber-700">
                +{res1.coins} Koin Emas
              </p>
            </div>

            <div
              className={`rounded-2xl border-2 p-5 space-y-2 ${
                res2.coins >= res1.coins
                  ? 'bg-amber-50 border-amber-400'
                  : 'bg-amber-50/60 border-amber-200'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="font-display font-extrabold text-lg text-amber-900">
                  Pemain 2: {player2Name}
                </p>
                {res2.coins > res1.coins && (
                  <span className="text-xs font-extrabold text-amber-700">🏆 Unggul</span>
                )}
              </div>
              <p className="text-sm font-bold text-slate-700">
                Benar: {res2.correct}/{questionsP2.length} ({Math.round((res2.correct / Math.max(1, questionsP2.length)) * 100)}%) · Coba Lagi: {res2.wrong}
              </p>
              <p className="text-xl font-extrabold text-amber-700">
                +{res2.coins} Koin Emas
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 text-amber-600 font-bold">
            <Star className="w-6 h-6 fill-amber-400" />
            <span>Semua koin &amp; bintang tersimpan ke profil petualangan!</span>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            {onPlayNextLevel && levelNumber < 5 && (
              <button
                type="button"
                onClick={() => onPlayNextLevel(levelNumber + 1)}
                className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold flex items-center gap-2 cursor-pointer"
              >
                <span>Level Berikutnya (Lv.{levelNumber + 1})</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleReplay}
              className="px-6 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Duel Lagi</span>
            </button>
            <button
              type="button"
              onClick={onExitToMap}
              className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-extrabold flex items-center gap-2 cursor-pointer"
            >
              <span>{isSdQuiz ? 'Pilih Level Lain' : 'Kembali ke Peta'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            {isSdQuiz && onExitToHome && (
              <button
                type="button"
                onClick={onExitToHome}
                className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold flex items-center gap-2 cursor-pointer"
              >
                <span>Beranda</span>
              </button>
            )}
          </div>
        </section>
      ) : (
        /* Split-Screen Double-Touch Arena */
        <div
          className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch"
          style={{ touchAction: 'manipulation' }}
        >
          <PlayerLane
            key={`p1_${sessionSeed}`}
            laneId={1}
            playerName={player1Name}
            questions={questionsP1}
            coinPerCorrect={diffMeta.coinPerCorrect}
            preferredHelper={preferredHelper}
            onFinishLane={handleFinish1}
          />
          <PlayerLane
            key={`p2_${sessionSeed}`}
            laneId={2}
            playerName={player2Name}
            questions={questionsP2}
            coinPerCorrect={diffMeta.coinPerCorrect}
            preferredHelper={preferredHelper}
            onFinishLane={handleFinish2}
          />
        </div>
      )}
    </main>
  );
};
