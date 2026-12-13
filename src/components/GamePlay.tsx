import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  Lightbulb,
  Coins,
  Star,
  RotateCcw,
  ArrowRight,
  Check,
  X,
  Award,
  BookOpen,
} from 'lucide-react';
import { formatHelperHint, selectAdaptiveQuestions } from '../data/advancedQuestions';
import {
  CHARACTER_INFO,
  FEEDBACK_MESSAGES,
  getIslandById,
  TREASURE_CHEST_IMAGE,
} from '../data/curriculum';
import { shuffle5Times } from '../utils/questionUtils';
import {
  getSdCurriculumQuestions,
  SD_LEVEL_META,
  SD_QUIZ_META,
} from '../data/sdCurriculumQuestions';
import {
  AwardDefinition,
  CharacterId,
  DifficultyLevel,
  GameQuestion,
  GradeLevel,
  IslandId,
  MatchPair,
  SequenceStep,
} from '../types';
import { soundEngine } from '../utils/audio';
import {
  AWARD_DEFINITIONS,
  DIFFICULTY_META,
  LEVEL_REWARDS,
  LEVEL_STAGE_LABELS,
} from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { VisualTokenView } from './VisualTokenView';

interface MissedItem {
  id: string;
  prompt: string;
  correctAnswer: string;
  hint: string;
}

function resolveCorrectAnswerText(q: GameQuestion): string {
  if (q.options && q.correctOptionId) {
    return q.options.find((o) => o.id === q.correctOptionId)?.label || '-';
  }
  if (q.targetWord) return q.targetWord;
  if (q.pairs) return q.pairs.map((p) => `${p.leftLabel} = ${p.rightLabel}`).join(', ');
  if (q.sequenceSteps) {
    return [...q.sequenceSteps]
      .sort((a, b) => a.correctOrder - b.correctOrder)
      .map((s) => s.label)
      .join(' → ');
  }
  return '-';
}

interface GamePlayProps {
  islandId: IslandId;
  levelNumber: number;
  grade: GradeLevel;
  difficulty: DifficultyLevel;
  preferredHelper: CharacterId;
  quizMode?: 'sd_quiz' | 'island';
  onCompleteLevel: (result: {
    islandId: IslandId;
    levelNumber: number;
    stars: number;
    coinsEarned: number;
    correctCount: number;
    wrongCount: number;
  }) => string[]; // returns newly unlocked award IDs
  onExitToMap: () => void;
  onExitToHome?: () => void;
  onPlayNextLevel: (nextLevel: number) => void;
  onGoAwards: () => void;
}

export const GamePlay: React.FC<GamePlayProps> = ({
  islandId,
  levelNumber,
  grade,
  difficulty,
  preferredHelper,
  quizMode = 'island',
  onCompleteLevel,
  onExitToMap,
  onExitToHome,
  onPlayNextLevel,
  onGoAwards,
}) => {
  const isSdQuiz = quizMode === 'sd_quiz';
  const sdMeta = SD_QUIZ_META[grade];
  const island = getIslandById(islandId);
  const level =
    island.levels.find((l) => l.levelNumber === levelNumber) || island.levels[0];
  const levelReward = level.levelReward || LEVEL_REWARDS[levelNumber] || LEVEL_REWARDS[1];
  const coinPerCorrect = DIFFICULTY_META[difficulty]?.coinPerCorrect || 10;

  const [sessionSeed, setSessionSeed] = useState(0);

  const questions: GameQuestion[] = useMemo(() => {
    if (isSdQuiz) {
      return getSdCurriculumQuestions(
        grade,
        difficulty,
        false,
        shuffle5Times,
        levelNumber
      );
    }
    const allIslandQuestions = island.levels.flatMap((l) => l.questions);
    return selectAdaptiveQuestions(
      level.questions,
      islandId,
      grade,
      difficulty,
      false,
      shuffle5Times,
      allIslandQuestions,
      levelNumber
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSdQuiz, islandId, levelNumber, grade, difficulty, sessionSeed]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [questionSolved, setQuestionSolved] = useState(false);
  const [questionOutcome, setQuestionOutcome] = useState<'pending' | 'correct' | 'wrong'>('pending');
  const [selectedWrongOptionId, setSelectedWrongOptionId] = useState<string | null>(null);
  const [missedItems, setMissedItems] = useState<MissedItem[]>([]);
  const [feedback, setFeedback] = useState<{
    type: 'neutral' | 'success' | 'try_again';
    message: string;
  }>({
    type: 'neutral',
    message: 'Ayo baca atau dengarkan soal lalu pilih jawaban yang tepat!',
  });
  const [showHint, setShowHint] = useState(false);
  const [helpUsedCount, setHelpUsedCount] = useState(0);
  const [helpedQuestionIds, setHelpedQuestionIds] = useState<string[]>([]);
  const [captainJump, setCaptainJump] = useState(false);
  const autoAdvanceRef = useRef<number | null>(null);

  const favoriteHelper: CharacterId = preferredHelper || 'kapten';
  const helperInfo = CHARACTER_INFO[favoriteHelper] || CHARACTER_INFO.kapten;
  const maxHelpCount = 2;
  const remainingHelps = Math.max(0, maxHelpCount - helpUsedCount);

  // Word builder state
  const [selectedTileIndices, setSelectedTileIndices] = useState<number[]>([]);

  // Match pairs state
  const [rightPairsShuffled, setRightPairsShuffled] = useState<MatchPair[]>([]);
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);

  // Sequence state
  const [pickedSequenceIds, setPickedSequenceIds] = useState<string[]>([]);

  // Summary state
  const [isFinished, setIsFinished] = useState(false);
  const [earnedStars, setEarnedStars] = useState(3);
  const [newlyUnlockedAwards, setNewlyUnlockedAwards] = useState<AwardDefinition[]>([]);

  const currentQuestion = questions[currentIndex];

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current !== null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvance();
  }, []);

  // Reset per-question interactive states when question changes
  useEffect(() => {
    if (!currentQuestion || isFinished) return;
    clearAutoAdvance();
    setQuestionSolved(false);
    setQuestionOutcome('pending');
    setSelectedWrongOptionId(null);
    setShowHint(false);
    setSelectedTileIndices([]);
    setSelectedLeftId(null);
    setMatchedPairIds([]);
    setPickedSequenceIds([]);
    setFeedback({
      type: 'neutral',
      message: 'Ayo pilih jawaban yang menurutmu paling tepat!',
    });

    if (currentQuestion.kind === 'match_pairs' && currentQuestion.pairs) {
      setRightPairsShuffled(shuffle5Times(currentQuestion.pairs));
    }

    soundEngine.speak(
      currentQuestion.spokenPrompt,
      false,
      currentQuestion.guideCharacter || favoriteHelper
    );
  }, [currentQuestion, currentIndex, isFinished]);

  const finishLevel = (
    finalCorrect: number,
    finalWrong: number,
    finalCoins: number
  ) => {
    clearAutoAdvance();
    const ratio = questions.length > 0 ? finalCorrect / questions.length : 1;
    const finalStars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
    setEarnedStars(finalStars);
    const unlockedIds = onCompleteLevel({
      islandId,
      levelNumber,
      stars: finalStars,
      coinsEarned: finalCoins,
      correctCount: finalCorrect,
      wrongCount: finalWrong,
    });
    const awardDefs = AWARD_DEFINITIONS.filter((a) =>
      unlockedIds.includes(a.id)
    );
    setNewlyUnlockedAwards(awardDefs);
    setIsFinished(true);
    soundEngine.playVictory();
    soundEngine.speak(
      isSdQuiz
        ? `Hebat sekali! Kamu menyelesaikan Kuis Kelas ${grade} SD Level ${levelNumber} dengan ${finalStars} bintang dan meraih ${finalCoins} koin!`
        : `Selamat! Kamu berhasil menyelesaikan ${level.title} dengan ${finalStars} bintang dan meraih ${levelReward.name}!`,
      false,
      island.guideCharacter || favoriteHelper
    );
  };

  const advanceWithTotals = (
    nextCorrect: number,
    nextWrong: number,
    nextCoins: number
  ) => {
    clearAutoAdvance();
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
    } else {
      finishLevel(nextCorrect, nextWrong, nextCoins);
    }
  };

  const triggerCorrect = () => {
    if (questionSolved) return;
    soundEngine.playCorrect();
    setCaptainJump(true);
    window.setTimeout(() => setCaptainJump(false), 650);

    const msg =
      FEEDBACK_MESSAGES.correct[
        Math.floor(Math.random() * FEEDBACK_MESSAGES.correct.length)
      ];
    const nextCorrect = correctCount + 1;
    const nextCoins = coinsEarned + coinPerCorrect;
    setQuestionSolved(true);
    setQuestionOutcome('correct');
    setCorrectCount(nextCorrect);
    setCoinsEarned(nextCoins);
    setFeedback({ type: 'success', message: msg });
    soundEngine.speak(
      msg,
      false,
      currentQuestion?.guideCharacter || favoriteHelper
    );
  };

  const triggerWrongAndAdvance = (wrongOptId?: string, extraDetail?: string) => {
    if (questionSolved) return;
    soundEngine.playEncourage();
    const nextWrong = wrongCount + 1;
    setQuestionSolved(true);
    setQuestionOutcome('wrong');
    if (wrongOptId) setSelectedWrongOptionId(wrongOptId);
    setWrongCount(nextWrong);

    if (currentQuestion) {
      setMissedItems((prev) =>
        prev.some((m) => m.id === currentQuestion.id)
          ? prev
          : [
              ...prev,
              {
                id: currentQuestion.id,
                prompt: currentQuestion.prompt,
                correctAnswer: resolveCorrectAnswerText(currentQuestion),
                hint: currentQuestion.hint,
              },
            ]
      );
    }

    const msg = extraDetail || FEEDBACK_MESSAGES.wrong[0];
    setFeedback({ type: 'try_again', message: msg });
    soundEngine.speak(
      msg,
      false,
      currentQuestion?.guideCharacter || favoriteHelper
    );

    clearAutoAdvance();
    autoAdvanceRef.current = window.setTimeout(() => {
      advanceWithTotals(correctCount, nextWrong, coinsEarned);
    }, 1150);
  };

  const handleChoiceClick = (optionId: string) => {
    if (questionSolved || !currentQuestion) return;
    if (optionId === currentQuestion.correctOptionId) {
      triggerCorrect();
    } else {
      const rightOpt = currentQuestion.options?.find(
        (o) => o.id === currentQuestion.correctOptionId
      );
      const detail = rightOpt
        ? `Belum tepat! Jawaban yang benar adalah "${rightOpt.label}". Ayo lanjut ke soal berikutnya!`
        : FEEDBACK_MESSAGES.wrong[0];
      triggerWrongAndAdvance(optionId, detail);
    }
  };

  // Word builder handlers
  const handleLetterTileClick = (tileIdx: number) => {
    if (questionSolved || !currentQuestion?.scrambledLetters || !currentQuestion.targetWord)
      return;
    if (selectedTileIndices.includes(tileIdx)) return;

    soundEngine.playClick();
    const next = [...selectedTileIndices, tileIdx];
    setSelectedTileIndices(next);

    if (next.length === currentQuestion.targetWord.length) {
      const builtWord = next
        .map((idx) => currentQuestion.scrambledLetters![idx])
        .join('');
      if (builtWord === currentQuestion.targetWord) {
        triggerCorrect();
      } else {
        triggerWrongAndAdvance(
          undefined,
          `Belum tepat! Kata yang benar adalah "${currentQuestion.targetWord}". Ayo lanjut ke soal berikutnya!`
        );
      }
    }
  };

  const handleRemoveLetterSlot = (slotPos: number) => {
    if (questionSolved) return;
    soundEngine.playClick();
    setSelectedTileIndices((prev) => prev.filter((_, idx) => idx !== slotPos));
  };

  // Match pairs handlers
  const handleLeftPairClick = (pairId: string) => {
    if (questionSolved || matchedPairIds.includes(pairId)) return;
    soundEngine.playClick();
    setSelectedLeftId(pairId);
  };

  const handleRightPairClick = (rightPairId: string) => {
    if (questionSolved || !selectedLeftId || matchedPairIds.includes(rightPairId))
      return;
    if (selectedLeftId === rightPairId) {
      soundEngine.playCorrect();
      const updated = [...matchedPairIds, rightPairId];
      setMatchedPairIds(updated);
      setSelectedLeftId(null);
      if (
        currentQuestion?.pairs &&
        updated.length === currentQuestion.pairs.length
      ) {
        triggerCorrect();
      } else {
        setFeedback({
          type: 'success',
          message: 'Pasangan cocok! Ayo lanjutkan pasangan lainnya.',
        });
      }
    } else {
      setSelectedLeftId(null);
      triggerWrongAndAdvance(
        undefined,
        'Pasangan belum cocok, tidak apa-apa! Ayo lanjutkan ke soal berikutnya!'
      );
    }
  };

  // Sequence handlers
  const handleSequenceStepClick = (step: SequenceStep) => {
    if (questionSolved || pickedSequenceIds.includes(step.id)) return;
    const expectedOrder = pickedSequenceIds.length + 1;
    if (step.correctOrder === expectedOrder) {
      soundEngine.playClick();
      const updated = [...pickedSequenceIds, step.id];
      setPickedSequenceIds(updated);
      if (
        currentQuestion?.sequenceSteps &&
        updated.length === currentQuestion.sequenceSteps.length
      ) {
        triggerCorrect();
      } else {
        setFeedback({
          type: 'success',
          message: `Bagus! Langkah ke-${expectedOrder} sudah tepat.`,
        });
      }
    } else {
      triggerWrongAndAdvance(
        undefined,
        'Urutannya belum tepat, tidak apa-apa! Ayo lanjut ke soal berikutnya!'
      );
    }
  };

  const handleNextQuestion = () => {
    advanceWithTotals(correctCount, wrongCount, coinsEarned);
  };

  const handleRestartLevel = () => {
    clearAutoAdvance();
    setSessionSeed((s) => s + 1);
    setCurrentIndex(0);
    setCorrectCount(0);
    setWrongCount(0);
    setCoinsEarned(0);
    setMissedItems([]);
    setShowHint(false);
    setHelpUsedCount(0);
    setHelpedQuestionIds([]);
    setIsFinished(false);
    setNewlyUnlockedAwards([]);
  };

  if (isFinished) {
    const hasNextLevel = isSdQuiz
      ? levelNumber < 5
      : island.levels.some((l) => l.levelNumber === levelNumber + 1);
    const unlockedTreasure = newlyUnlockedAwards.some(
      (a) => a.id === 'piala_petualang'
    );

    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-3xl border-2 border-amber-300 shadow-sm p-6 sm:p-10 text-center space-y-6">
          <div className="flex justify-center">
            <CharacterAvatar character="kapten" size="lg" jumping />
          </div>

          <div className="space-y-2">
            <p className="text-sm font-bold uppercase tracking-wider text-amber-700">
              {isSdQuiz
                ? `Kuis Kelas ${grade} SD · Level ${levelNumber} Selesai!`
                : 'Misi Selesai!'}
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900">
              {isSdQuiz
                ? `${SD_LEVEL_META[levelNumber]?.title || `Level ${levelNumber}`} — ${sdMeta.title}`
                : level.title}
            </h1>
            <p className="text-base text-slate-600">
              {isSdQuiz
                ? `Hebat sekali! Kamu sudah menyelesaikan Level ${levelNumber} (${questions.length} soal) untuk Kelas ${grade} SD.`
                : `Hebat sekali! Kamu sudah menyelesaikan tantangan di ${island.title}.`}
            </p>
          </div>

          {/* Stars Row */}
          <div className="flex items-center justify-center gap-3 py-2" aria-label={`Mendapatkan ${earnedStars} bintang`}>
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-12 h-12 transition-transform ${
                  s <= earnedStars
                    ? 'text-amber-500 fill-amber-400 scale-105'
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          {/* Score Metrics */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto bg-sky-50 rounded-2xl border border-sky-200 p-4 tabular-nums">
            <div>
              <p className="text-xs font-semibold text-slate-600">Koin Emas</p>
              <p className="text-xl font-extrabold text-amber-700">+{coinsEarned}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Benar</p>
              <p className="text-xl font-extrabold text-emerald-700">{correctCount}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-600">Salah</p>
              <p className="text-xl font-extrabold text-slate-700">{wrongCount}</p>
            </div>
          </div>

          {/* Native Treasure Reward Earned for Island Mode Only */}
          {!isSdQuiz && (
            <div className="max-w-md mx-auto bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl border-2 border-amber-300 p-4 flex items-center gap-4 text-left">
              <div className="w-14 h-14 rounded-2xl bg-white border border-amber-200 flex items-center justify-center text-3xl shrink-0">
                {levelReward.emoji}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Hadiah Harta Level {levelNumber} Didapat!
                </p>
                <p className="font-display font-extrabold text-base text-slate-900">
                  {levelReward.name}
                </p>
                <p className="text-xs text-slate-600 leading-snug">
                  {levelReward.description}
                </p>
              </div>
            </div>
          )}

          {/* Learning Summary / Review of Missed Questions */}
          {missedItems.length > 0 ? (
            <div className="bg-sky-50/90 rounded-2xl border border-sky-200 p-5 text-left space-y-3">
              <div className="flex items-center gap-2 text-sky-900 font-display font-extrabold text-base">
                <BookOpen className="w-5 h-5 text-sky-700 shrink-0" />
                <span>Catatan Belajar — Hal yang Perlu Diingat ({missedItems.length})</span>
              </div>
              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {missedItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-sky-100 p-3 space-y-1 text-xs sm:text-sm"
                  >
                    <p className="font-bold text-slate-900">{item.prompt}</p>
                    <p className="font-bold text-emerald-700">
                      Jawaban Tepat: {item.correctAnswer}
                    </p>
                    <p className="text-slate-600">{item.hint}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-4 text-sm font-bold text-emerald-800">
              Luar biasa! Semua soal dijawab tepat tanpa catatan perbaikan!
            </div>
          )}

          {/* Newly Unlocked Badges / Treasure */}
          {newlyUnlockedAwards.length > 0 && (
            <div className="bg-amber-50 rounded-2xl border border-amber-300 p-5 space-y-3">
              <div className="flex items-center justify-center gap-2 text-amber-900 font-display font-extrabold text-lg">
                <Award className="w-6 h-6 text-amber-600" />
                <span>Penghargaan Baru Terbuka!</span>
              </div>
              {unlockedTreasure && (
                <div className="w-36 h-36 mx-auto rounded-2xl overflow-hidden border-2 border-amber-400">
                  <img
                    src={TREASURE_CHEST_IMAGE}
                    alt="Peti Harta Karun Utama"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-wrap justify-center gap-3">
                {newlyUnlockedAwards.map((award) => (
                  <div
                    key={award.id}
                    className="bg-white rounded-xl border border-amber-200 px-4 py-2 text-sm font-bold text-slate-900"
                  >
                    🏅 {award.title}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {hasNextLevel && (
              <button
                type="button"
                onClick={() => onPlayNextLevel(levelNumber + 1)}
                className="px-6 py-3.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-base border-b-4 border-amber-500 flex items-center gap-2 cursor-pointer"
              >
                <span>Level Berikutnya (Lv.{levelNumber + 1})</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={handleRestartLevel}
              className="px-5 py-3.5 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Main Lagi</span>
            </button>
            <button
              type="button"
              onClick={onExitToMap}
              className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-base flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{isSdQuiz ? 'Pilih Level Lain' : 'Kembali ke Peta'}</span>
            </button>
            {isSdQuiz && onExitToHome && (
              <button
                type="button"
                onClick={onExitToHome}
                className="px-5 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-base flex items-center gap-2 cursor-pointer"
              >
                <span>Beranda</span>
              </button>
            )}
            {newlyUnlockedAwards.length > 0 && (
              <button
                type="button"
                onClick={onGoAwards}
                className="px-5 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-base flex items-center gap-2 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Lihat Lencana</span>
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  if (!currentQuestion) return null;

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Top Level HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-sky-200 px-4 py-3 shadow-sm">
        <button
          type="button"
          onClick={onExitToMap}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{isSdQuiz ? 'Menu Level' : 'Peta Pulau'}</span>
        </button>

        <div className="text-center">
          <p className="text-xs font-bold text-sky-700">
            {isSdQuiz
              ? `${sdMeta.badge} · Level ${levelNumber}/5 (${questions.length} Soal) · Tingkat ${DIFFICULTY_META[difficulty]?.label}`
              : `${island.title} · Kelas ${grade} · ${LEVEL_STAGE_LABELS[levelNumber] || `Tahap ${levelNumber}`}`}
          </p>
          <h1 className="text-base sm:text-lg font-extrabold text-slate-900">
            {isSdQuiz ? sdMeta.title : level.title}
          </h1>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold tabular-nums">
          <span className="text-amber-700 inline-flex items-center gap-1">
            <Coins className="w-4 h-4 text-amber-500" aria-hidden="true" />
            +{coinsEarned}
          </span>
          <span className="text-slate-700">
            Soal {currentIndex + 1}/{questions.length}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-3 bg-sky-100 rounded-full overflow-hidden border border-sky-200">
        <div
          className="h-full bg-amber-400 transition-all duration-300"
          style={{
            width: `${((currentIndex + (questionSolved ? 1 : 0)) / questions.length) * 100}%`,
          }}
        />
      </div>

      {/* Guided Mission Briefing Banner on First Question */}
      {currentIndex === 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold text-amber-950">
          <span>
            {isSdQuiz
              ? `🧭 Level ${levelNumber} (${questions.length} Soal) · ${SD_LEVEL_META[levelNumber]?.title}: ${SD_LEVEL_META[levelNumber]?.subtitle}`
              : `🧭 Misi ${level.title}: ${level.subtitle}`}
          </span>
          <span className="text-amber-800">
            Target: 60% benar (2★) · 85% benar (3★)
          </span>
        </div>
      )}

      {/* Guide Character Instruction & Voice Replay */}
      <section className="bg-white rounded-3xl border border-sky-200 shadow-sm p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-sky-50 rounded-2xl border border-sky-100 p-4">
          <div className="flex items-center gap-3.5">
            <CharacterAvatar
              character={currentQuestion.guideCharacter}
              size="md"
              jumping={captainJump}
            />
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-xs font-bold text-sky-800">
                  {CHARACTER_INFO[currentQuestion.guideCharacter]?.name || 'Kapten Daeng Opa'}
                </p>
                {(currentQuestion.categoryTag || currentQuestion.isTrueFalse) && (
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ${
                      currentQuestion.isTrueFalse
                        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                        : 'bg-amber-100 text-amber-900 border border-amber-200'
                    }`}
                  >
                    {currentQuestion.categoryTag || 'Benar / Salah'}
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {currentQuestion.prompt}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                soundEngine.speak(
                  currentQuestion.spokenPrompt,
                  true,
                  currentQuestion.guideCharacter || favoriteHelper
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              <span>Ulangi Suara</span>
            </button>
            {(() => {
              const alreadyHelped = helpedQuestionIds.includes(currentQuestion.id);
              const helpExhausted = !alreadyHelped && helpUsedCount >= maxHelpCount;
              return (
                <button
                  type="button"
                  disabled={helpExhausted}
                  onClick={() => {
                    if (showHint) {
                      setShowHint(false);
                      return;
                    }
                    if (!alreadyHelped) {
                      if (helpUsedCount >= maxHelpCount) return;
                      setHelpUsedCount((c) => c + 1);
                      setHelpedQuestionIds((prev) => [...prev, currentQuestion.id]);
                    }
                    setShowHint(true);
                    const helperMsg = formatHelperHint(favoriteHelper, currentQuestion);
                    soundEngine.speak(helperMsg.spoken, true, favoriteHelper);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap border transition-colors ${
                    helpExhausted
                      ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                      : 'bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-950 cursor-pointer'
                  }`}
                >
                  <Lightbulb className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {helpExhausted
                      ? `Bantuan ${helperInfo.name.split(' ')[0]} (0/2)`
                      : `Bantuan ${helperInfo.name.split(' ')[0]} (${remainingHelps}/2)`}
                  </span>
                </button>
              );
            })()}
          </div>
        </div>

        {showHint && (
          <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <CharacterAvatar character={favoriteHelper} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-amber-900">
                  {formatHelperHint(favoriteHelper, currentQuestion).title} · Sisa bantuan: {remainingHelps}/2
                </p>
                <p className="text-sm font-semibold text-slate-800">
                  {formatHelperHint(favoriteHelper, currentQuestion).display}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Visual Stage (Main Illustration / Counters / Comparison / Pattern) */}
        {currentQuestion.mainVisual && (
          <div className="flex flex-col items-center justify-center py-4 bg-slate-50 rounded-2xl border border-slate-200">
            <VisualTokenView token={currentQuestion.mainVisual} />
            {currentQuestion.mainVisual.label && (
              <p className="mt-2 font-display font-bold text-lg text-slate-800">
                {currentQuestion.mainVisual.label}
              </p>
            )}
          </div>
        )}

        {currentQuestion.kind === 'count' && currentQuestion.visualGroupA && (
          <div className="bg-sky-50/70 rounded-2xl border border-sky-200 p-5 flex flex-wrap items-center justify-center gap-3">
            {currentQuestion.visualGroupA.map((tok, idx) => (
              <VisualTokenView key={idx} token={tok} />
            ))}
          </div>
        )}

        {currentQuestion.kind === 'compare' &&
          currentQuestion.visualGroupA &&
          currentQuestion.visualGroupB && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-sky-50/80 rounded-2xl border border-sky-200 p-4 text-center space-y-3">
                <p className="font-display font-bold text-base text-sky-900">
                  {currentQuestion.groupALabel || 'Kelompok A'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 min-h-[72px]">
                  {currentQuestion.visualGroupA.map((tok, idx) => (
                    <VisualTokenView key={idx} token={tok} />
                  ))}
                </div>
              </div>
              <div className="bg-amber-50/80 rounded-2xl border border-amber-200 p-4 text-center space-y-3">
                <p className="font-display font-bold text-base text-amber-900">
                  {currentQuestion.groupBLabel || 'Kelompok B'}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 min-h-[72px]">
                  {currentQuestion.visualGroupB.map((tok, idx) => (
                    <VisualTokenView key={idx} token={tok} />
                  ))}
                </div>
              </div>
            </div>
          )}

        {currentQuestion.patternItems && (
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-wrap items-center justify-center gap-4">
            {currentQuestion.patternItems.map((tok, idx) => (
              <div key={idx} className="flex items-center gap-3">
                <VisualTokenView token={tok} />
              </div>
            ))}
            <div className="w-14 h-14 rounded-2xl border-2 border-dashed border-sky-500 bg-sky-50 flex items-center justify-center font-display font-extrabold text-2xl text-sky-700">
              ?
            </div>
          </div>
        )}

        {/* INTERACTION ZONE */}
        {/* 1. Multiple Choice / Count / Compare */}
        {(currentQuestion.kind === 'choice' ||
          currentQuestion.kind === 'count' ||
          currentQuestion.kind === 'compare') &&
          currentQuestion.options && (() => {
            const isTF = Boolean(currentQuestion.isTrueFalse);
            const hasLongOptions = currentQuestion.options.some(
              (o) => o.label.length > 26
            );
            const letterTags = ['A', 'B', 'C', 'D', 'E'];
            const mcCardPalettes = [
              'bg-sky-50/90 border-sky-300 hover:border-sky-500 hover:bg-sky-100 text-slate-900',
              'bg-amber-50/90 border-amber-300 hover:border-amber-500 hover:bg-amber-100 text-slate-900',
              'bg-violet-50/90 border-violet-300 hover:border-violet-500 hover:bg-violet-100 text-slate-900',
              'bg-teal-50/90 border-teal-300 hover:border-teal-500 hover:bg-teal-100 text-slate-900',
            ];
            const mcBadgePalettes = [
              'bg-sky-600 text-white',
              'bg-amber-500 text-slate-950',
              'bg-violet-600 text-white',
              'bg-teal-600 text-white',
            ];
            const tfCardPalettes = [
              'bg-indigo-50 border-indigo-300 hover:border-indigo-500 hover:bg-indigo-100 text-indigo-950',
              'bg-amber-50 border-amber-300 hover:border-amber-500 hover:bg-amber-100 text-amber-950',
            ];
            const tfBadgePalettes = [
              'bg-indigo-600 text-white',
              'bg-amber-500 text-slate-950',
            ];
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {currentQuestion.options.map((opt, optIdx) => {
                  const isCorrectOpt =
                    questionSolved && opt.id === currentQuestion.correctOptionId;
                  const isChosenWrong =
                    questionSolved &&
                    questionOutcome === 'wrong' &&
                    selectedWrongOptionId === opt.id;
                  const idleCardClass = isTF
                    ? tfCardPalettes[optIdx % tfCardPalettes.length]
                    : mcCardPalettes[optIdx % mcCardPalettes.length];
                  const idleBadgeClass = isTF
                    ? tfBadgePalettes[optIdx % tfBadgePalettes.length]
                    : mcBadgePalettes[optIdx % mcBadgePalettes.length];
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={questionSolved}
                      onClick={() => handleChoiceClick(opt.id)}
                      className={`min-h-[72px] p-4 rounded-2xl border-2 font-display font-bold flex items-center gap-3 transition-all cursor-pointer disabled:cursor-default ${
                        hasLongOptions
                          ? 'text-sm sm:text-base justify-between text-left leading-snug'
                          : 'text-lg sm:text-xl justify-between text-center'
                      } ${
                        isCorrectOpt
                          ? 'bg-emerald-100 border-emerald-500 text-emerald-950 scale-[1.01]'
                          : isChosenWrong
                          ? 'bg-rose-100 border-rose-500 text-rose-900'
                          : questionSolved
                          ? 'bg-slate-50 border-slate-200 text-slate-500'
                          : `${idleCardClass} active:scale-[0.98] shadow-xs`
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 ${
                          isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : isChosenWrong
                            ? 'bg-rose-600 text-white'
                            : questionSolved
                            ? 'bg-slate-200 text-slate-600'
                            : idleBadgeClass
                        }`}
                      >
                        {isTF ? (optIdx === 0 ? 'B' : 'S') : letterTags[optIdx] || optIdx + 1}
                      </span>

                      <div
                        className={`flex items-center gap-2.5 flex-1 ${
                          hasLongOptions ? 'justify-start' : 'justify-center'
                        }`}
                      >
                        {opt.bgColor && (
                          <span
                            className="w-7 h-7 rounded-full border border-slate-300 shrink-0"
                            style={{ backgroundColor: opt.bgColor }}
                            aria-hidden="true"
                          />
                        )}
                        {opt.visual && <VisualTokenView token={opt.visual} />}
                        <div className={hasLongOptions ? 'text-left' : 'text-center'}>
                          <span>{opt.label}</span>
                          {opt.sublabel && (
                            <span className="block text-xs font-semibold text-slate-500">
                              {opt.sublabel}
                            </span>
                          )}
                        </div>
                      </div>

                      <span className="w-6 flex items-center justify-center shrink-0">
                        {isCorrectOpt && (
                          <Check className="w-5 h-5 text-emerald-700" aria-label="Benar" />
                        )}
                        {isChosenWrong && (
                          <X className="w-5 h-5 text-rose-600" aria-label="Kurang tepat" />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })()}

        {/* 2. Word Builder */}
        {currentQuestion.kind === 'word_build' &&
          currentQuestion.targetWord &&
          currentQuestion.scrambledLetters && (
            <div className="space-y-6">
              {/* Target Letter Slots */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {Array.from({ length: currentQuestion.targetWord.length }).map(
                    (_, slotIdx) => {
                      const tileIdx = selectedTileIndices[slotIdx];
                      const letter =
                        tileIdx !== undefined
                          ? currentQuestion.scrambledLetters![tileIdx]
                          : '';
                      return (
                        <button
                          key={slotIdx}
                          type="button"
                          disabled={!letter || questionSolved}
                          onClick={() => handleRemoveLetterSlot(slotIdx)}
                          className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 font-display font-extrabold text-3xl flex items-center justify-center transition-all ${
                            questionSolved && questionOutcome === 'wrong'
                              ? 'bg-rose-50 border-rose-400 text-rose-900'
                              : questionSolved
                              ? 'bg-emerald-100 border-emerald-500 text-emerald-900'
                              : letter
                              ? 'bg-amber-100 border-amber-400 text-slate-900 cursor-pointer hover:bg-amber-200'
                              : 'bg-slate-50 border-dashed border-slate-300 text-slate-300'
                          }`}
                        >
                          {letter || '_'}
                        </button>
                      );
                    }
                  )}
                </div>
                {questionSolved && questionOutcome === 'wrong' && (
                  <p className="text-center text-sm font-extrabold text-emerald-700">
                    Jawaban yang benar: {currentQuestion.targetWord}
                  </p>
                )}
              </div>

              {/* Scrambled Tiles */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                {currentQuestion.scrambledLetters.map((letter, idx) => {
                  const used = selectedTileIndices.includes(idx);
                  const tilePalettes = [
                    'bg-sky-50 border-sky-300 hover:border-sky-600 hover:bg-sky-100 text-sky-900',
                    'bg-amber-50 border-amber-300 hover:border-amber-600 hover:bg-amber-100 text-amber-950',
                    'bg-violet-50 border-violet-300 hover:border-violet-600 hover:bg-violet-100 text-violet-950',
                    'bg-teal-50 border-teal-300 hover:border-teal-600 hover:bg-teal-100 text-teal-950',
                    'bg-cyan-50 border-cyan-300 hover:border-cyan-600 hover:bg-cyan-100 text-cyan-950',
                  ];
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={used || questionSolved}
                      onClick={() => handleLetterTileClick(idx)}
                      className={`w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 font-display font-extrabold text-3xl flex items-center justify-center transition-all ${
                        used
                          ? 'bg-slate-100 border-slate-200 text-slate-300 cursor-default'
                          : `${tilePalettes[idx % tilePalettes.length]} shadow-sm cursor-pointer active:scale-95`
                      }`}
                    >
                      {letter}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

        {/* 3. Match Pairs */}
        {currentQuestion.kind === 'match_pairs' && currentQuestion.pairs && (
          <div className="grid grid-cols-2 gap-4 sm:gap-6">
            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 text-center">
                1. Pilih Kiri
              </p>
              {currentQuestion.pairs.map((pair) => {
                const matched = matchedPairIds.includes(pair.id);
                const selected = selectedLeftId === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={matched || questionSolved}
                    onClick={() => handleLeftPairClick(pair.id)}
                    className={`w-full min-h-[68px] p-3 rounded-2xl border-2 font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                      matched
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900 cursor-default'
                        : selected
                        ? 'bg-sky-100 border-sky-600 text-sky-950 scale-[1.02]'
                        : 'bg-white border-slate-200 hover:border-sky-400 text-slate-900'
                    }`}
                  >
                    {pair.leftVisual && <VisualTokenView token={pair.leftVisual} />}
                    <span>{pair.leftLabel}</span>
                    {matched && <Check className="w-5 h-5 text-emerald-700" />}
                  </button>
                );
              })}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 text-center">
                2. Pilih Pasangan Kanan
              </p>
              {rightPairsShuffled.map((pair) => {
                const matched = matchedPairIds.includes(pair.id);
                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={matched || questionSolved || !selectedLeftId}
                    onClick={() => handleRightPairClick(pair.id)}
                    className={`w-full min-h-[68px] p-3 rounded-2xl border-2 font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 transition-all ${
                      matched
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-900 cursor-default'
                        : selectedLeftId
                        ? 'bg-amber-50 border-amber-300 hover:border-amber-500 hover:bg-amber-100 text-slate-900 cursor-pointer'
                        : 'bg-slate-50 border-slate-200 text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    {pair.rightVisual && <VisualTokenView token={pair.rightVisual} />}
                    <span>{pair.rightLabel}</span>
                    {matched && <Check className="w-5 h-5 text-emerald-700" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 4. Sequence Ordering */}
        {currentQuestion.kind === 'sequence' && currentQuestion.sequenceSteps && (
          <div className="space-y-4">
            <p className="text-sm font-bold text-center text-sky-800">
              Ketuk gambar secara berurutan dari langkah 1, 2, lalu 3!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {currentQuestion.sequenceSteps.map((step) => {
                const orderPickedIdx = pickedSequenceIds.indexOf(step.id);
                const isPicked = orderPickedIdx !== -1;
                const showCorrectSeq =
                  questionSolved && questionOutcome === 'wrong' && !isPicked;
                return (
                  <button
                    key={step.id}
                    type="button"
                    disabled={isPicked || questionSolved}
                    onClick={() => handleSequenceStepClick(step)}
                    className={`relative min-h-[120px] p-5 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all ${
                      isPicked
                        ? 'bg-emerald-100 border-emerald-500 text-emerald-950 cursor-default'
                        : showCorrectSeq
                        ? 'bg-amber-50 border-amber-400 text-slate-900 cursor-default'
                        : 'bg-white border-slate-200 hover:border-sky-500 hover:bg-sky-50 cursor-pointer active:scale-95'
                    }`}
                  >
                    {isPicked && (
                      <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center">
                        {orderPickedIdx + 1}
                      </span>
                    )}
                    {showCorrectSeq && (
                      <span
                        title={`Urutan benar ke-${step.correctOrder}`}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center"
                      >
                        {step.correctOrder}
                      </span>
                    )}
                    <VisualTokenView token={step.visual} />
                    <span className="font-display font-bold text-base text-slate-900">
                      {step.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Feedback Banner & Next Button */}
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : feedback.type === 'try_again'
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            {questionOutcome === 'correct' && (
              <div className="animate-coin-pop shrink-0">
                <VisualTokenView token={{ type: 'coin', size: 'sm' }} />
              </div>
            )}
            <p className="text-sm sm:text-base font-bold">{feedback.message}</p>
          </div>

          {questionSolved && (
            <button
              type="button"
              onClick={handleNextQuestion}
              className={`px-6 py-3 rounded-xl text-white font-extrabold text-base shadow-sm flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
                questionOutcome === 'correct'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-sky-600 hover:bg-sky-700'
              }`}
            >
              <span>
                {currentIndex + 1 < questions.length
                  ? 'Lanjut Soal'
                  : 'Lihat Hadiah'}
              </span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    </main>
  );
};
