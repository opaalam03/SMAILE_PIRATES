import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Bell, X } from 'lucide-react';
import { AwardsPage } from './components/AwardsPage';
import { DualGamePlay } from './components/DualGamePlay';
import { GamePlay } from './components/GamePlay';
import { AboutPage, GuidePage } from './components/GuideAndAbout';
import { HomePage, KAPTEN_WELCOME_TEXT } from './components/HomePage';
import { MuridPetualangPage } from './components/MuridPetualangPage';
import { PlayerAudioBar } from './components/PlayerAudioBar';
import { SmileGamesHub } from './components/SmileGamesHub';
import { TeacherDashboard } from './components/TeacherDashboard';
import { TopBar } from './components/TopBar';
import { TopupLockModal } from './components/TopupLockModal';
import { WorldMap } from './components/WorldMap';
import {
  auth,
  consumeGoogleRedirectResult,
  isBootstrapAdminUser,
} from './firebase';
import {
  AccessLockReason,
  AppStorageState,
  CharacterId,
  DifficultyLevel,
  GradeLevel,
  IslandId,
  PageView,
  PlayerMode,
  TopupConfig,
  TopupReportRecord,
  UserEntitlement,
} from './types';
import {
  DEFAULT_TOPUP_CONFIG,
  DEMO_LIMIT_SECONDS,
  fetchTopupConfigOnce,
  flushPendingTopupReport,
  loadLocalAccessSnapshot,
  loadTopupRedirectDraft,
  LocalAccessSnapshot,
  saveLocalAccessSnapshot,
  subscribeAdminTopupReports,
  subscribeTopupConfig,
  subscribeUserEntitlement,
  subscribeUserTopupReports,
  syncDemoSecondsToFirestore,
} from './utils/accessControl';
import { soundEngine } from './utils/audio';
import {
  computeUnlockedAwards,
  createNewStudent,
  getInitialStorageState,
  getTodayDateKey,
  saveStorageState,
} from './utils/storage';

export default function App() {
  const [storage, setStorage] = useState<AppStorageState>(() =>
    getInitialStorageState()
  );
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [playModeSource, setPlayModeSource] = useState<'sd_quiz' | 'island'>('sd_quiz');
  const [selectedIslandId, setSelectedIslandId] = useState<IslandId>('rimba');
  const [activeLevel, setActiveLevel] = useState<number>(1);

  // Firebase Auth & Freemium Access Control State
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [localAccess, setLocalAccess] = useState<LocalAccessSnapshot>(() =>
    loadLocalAccessSnapshot()
  );
  const [entitlement, setEntitlement] = useState<UserEntitlement | null>(null);
  const [topupConfig, setTopupConfig] = useState<TopupConfig>(DEFAULT_TOPUP_CONFIG);
  const [userReports, setUserReports] = useState<TopupReportRecord[]>([]);
  const [adminReports, setAdminReports] = useState<TopupReportRecord[]>([]);
  const [newAdminReportAlert, setNewAdminReportAlert] =
    useState<TopupReportRecord | null>(null);
  const [topupModalOpen, setTopupModalOpen] = useState(false);
  const [lockReason, setLockReason] = useState<AccessLockReason>('manual_topup');
  const [masterAdminToken, setMasterAdminToken] = useState<string | null>(null);

  const isAdminSession = isBootstrapAdminUser(firebaseUser);
  const adminPendingCount = isAdminSession
    ? adminReports.filter(
        (r) => r.status === 'pending' || (r.status === 'approved' && !r.waSentAtIso)
      ).length
    : 0;

  const activeStudent =
    storage.students.find((s) => s.id === storage.activeStudentId) ||
    storage.students[0];

  const effectiveDemoUsed = Math.min(
    DEMO_LIMIT_SECONDS,
    Math.max(localAccess.demoSecondsUsed, entitlement?.demoSecondsUsed || 0)
  );
  const isPermanentlyUnlocked = Boolean(
    entitlement?.unlockedPermanent || localAccess.unlockedPermanent
  );
  const demoSecondsRemaining = Math.max(0, DEMO_LIMIT_SECONDS - effectiveDemoUsed);
  const isDemoExpired = !isPermanentlyUnlocked && demoSecondsRemaining <= 0;

  const lastSyncedSecondsRef = useRef<number>(effectiveDemoUsed);
  const prevAuthUidRef = useRef<string | null>(null);
  const adminSnapshotLoadedRef = useRef(false);
  const knownPendingReportIdsRef = useRef<Set<string>>(new Set());
  const topupModalOpenRef = useRef(topupModalOpen);
  topupModalOpenRef.current = topupModalOpen;

  useEffect(() => {
    soundEngine.syncSettings(storage.settings);
    saveStorageState(storage);
  }, [storage]);

  useEffect(() => {
    void consumeGoogleRedirectResult().then((redirectUser) => {
      const pendingDraft = loadTopupRedirectDraft();
      if (redirectUser || pendingDraft) {
        if (pendingDraft) {
          setLockReason(pendingDraft.reason);
        }
        setTopupModalOpen(true);
      }
    });

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      const prevUid = prevAuthUidRef.current;
      prevAuthUidRef.current = user?.uid || null;
      setFirebaseUser(user);
      if (!user) {
        setEntitlement(null);
        setUserReports([]);
        if (prevUid) {
          const currentLocal = loadLocalAccessSnapshot();
          const cleared = saveLocalAccessSnapshot(
            {
              demoSecondsUsed: currentLocal.demoSecondsUsed,
              unlockedPermanent: false,
              redeemedCode: '',
              ownerUid: '',
            },
            true
          );
          setLocalAccess(cleared);
        }
      }
    });
    void fetchTopupConfigOnce(setTopupConfig);
    return () => {
      unsubAuth();
      soundEngine.stopSpeech();
      soundEngine.stopMusic();
    };
  }, []);

  // Keep live appConfig/topup listener active only while Topup modal or Admin/Guru portal is open
  useEffect(() => {
    if (!topupModalOpen && currentView !== 'teacher') return;
    return subscribeTopupConfig(setTopupConfig);
  }, [topupModalOpen, currentView]);

  useEffect(() => {
    if (!firebaseUser) return;
    const localSnapshot = loadLocalAccessSnapshot();
    const unsubEnt = subscribeUserEntitlement(
      firebaseUser,
      localSnapshot.demoSecondsUsed,
      (remote) => {
        setEntitlement(remote);
        const currentLocal = loadLocalAccessSnapshot();
        const isDifferentAccount =
          Boolean(currentLocal.ownerUid) && currentLocal.ownerUid !== remote.uid;
        const wasRevoked =
          currentLocal.unlockedPermanent && !remote.unlockedPermanent;
        const shouldResetFromRemote = isDifferentAccount || wasRevoked;
        const merged = saveLocalAccessSnapshot(
          {
            demoSecondsUsed: shouldResetFromRemote
              ? remote.demoSecondsUsed
              : Math.max(currentLocal.demoSecondsUsed, remote.demoSecondsUsed),
            unlockedPermanent: remote.unlockedPermanent,
            redeemedCode: remote.redeemedCode,
            ownerUid: remote.uid,
          },
          shouldResetFromRemote ||
            currentLocal.unlockedPermanent !== remote.unlockedPermanent
        );
        setLocalAccess(merged);
        if (shouldResetFromRemote) {
          lastSyncedSecondsRef.current = merged.demoSecondsUsed;
        }
        if (merged.demoSecondsUsed > remote.demoSecondsUsed) {
          void syncDemoSecondsToFirestore(firebaseUser, merged.demoSecondsUsed).catch(
            () => {}
          );
        }
      }
    );
    const unsubReps = subscribeUserTopupReports(firebaseUser, setUserReports);

    // Flush any queued pending report in background when modal is closed
    if (!topupModalOpenRef.current) {
      void flushPendingTopupReport(firebaseUser);
    }
    const handleVisibilityFlush = () => {
      if (document.visibilityState === 'visible' && !topupModalOpenRef.current) {
        void flushPendingTopupReport(firebaseUser);
      }
    };
    window.addEventListener('focus', handleVisibilityFlush);
    document.addEventListener('visibilitychange', handleVisibilityFlush);

    return () => {
      unsubEnt();
      unsubReps();
      window.removeEventListener('focus', handleVisibilityFlush);
      document.removeEventListener('visibilitychange', handleVisibilityFlush);
    };
  }, [firebaseUser]);

  // Real-time Admin notification listener when official Admin Google account is signed in
  useEffect(() => {
    if (!firebaseUser || !isBootstrapAdminUser(firebaseUser)) {
      setAdminReports([]);
      setNewAdminReportAlert(null);
      adminSnapshotLoadedRef.current = false;
      knownPendingReportIdsRef.current = new Set();
      return;
    }

    const unsubAdminReports = subscribeAdminTopupReports(firebaseUser, (items) => {
      setAdminReports(items);
      const pendingItems = items.filter((r) => r.status === 'pending');

      if (!adminSnapshotLoadedRef.current) {
        adminSnapshotLoadedRef.current = true;
        knownPendingReportIdsRef.current = new Set(pendingItems.map((r) => r.id));
        return;
      }

      const newlyArrived = pendingItems.find(
        (r) => !knownPendingReportIdsRef.current.has(r.id)
      );
      knownPendingReportIdsRef.current = new Set(pendingItems.map((r) => r.id));

      if (newlyArrived) {
        soundEngine.playCorrect();
        setNewAdminReportAlert(newlyArrived);
      }
    });

    return () => {
      unsubAdminReports();
    };
  }, [firebaseUser]);

  // Combined 10-minute (600s) active play timer for Peta Pulau + Game Smile only
  const isTimedModeActive =
    currentView === 'map' ||
    currentView === 'games' ||
    (currentView === 'play' && playModeSource === 'island');

  useEffect(() => {
    if (isPermanentlyUnlocked || !isTimedModeActive) return;

    if (isDemoExpired) {
      soundEngine.stopSpeech();
      setCurrentView('home');
      setLockReason('demo_expired');
      setTopupModalOpen(true);
      return;
    }

    const timerId = window.setInterval(() => {
      setLocalAccess((prev) => {
        if (prev.unlockedPermanent) return prev;
        const current = Math.max(prev.demoSecondsUsed, entitlement?.demoSecondsUsed || 0);
        const nextUsed = Math.min(DEMO_LIMIT_SECONDS, current + 1);
        return saveLocalAccessSnapshot({
          demoSecondsUsed: nextUsed,
          unlockedPermanent: prev.unlockedPermanent,
          redeemedCode: prev.redeemedCode,
        });
      });
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [
    isPermanentlyUnlocked,
    isTimedModeActive,
    isDemoExpired,
    entitlement?.demoSecondsUsed,
  ]);

  useEffect(() => {
    if (!firebaseUser || isPermanentlyUnlocked) return;
    if (
      effectiveDemoUsed >= DEMO_LIMIT_SECONDS ||
      effectiveDemoUsed - lastSyncedSecondsRef.current >= 15
    ) {
      lastSyncedSecondsRef.current = effectiveDemoUsed;
      void syncDemoSecondsToFirestore(firebaseUser, effectiveDemoUsed).catch(
        () => {}
      );
    }
  }, [firebaseUser, isPermanentlyUnlocked, effectiveDemoUsed]);

  const openLockModal = (reason: AccessLockReason) => {
    setLockReason(reason);
    setTopupModalOpen(true);
  };

  const handleNavigate = (view: PageView) => {
    soundEngine.playClick();
    if ((view === 'map' || view === 'games') && isDemoExpired) {
      openLockModal('demo_expired');
      return;
    }
    if (view !== 'play') {
      soundEngine.stopSpeech();
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleVoice = () => {
    setStorage((prev) => {
      const nextVoice = !prev.settings.voiceEnabled;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          voiceEnabled: nextVoice,
          sfxEnabled: nextVoice || prev.settings.sfxEnabled,
        },
      };
    });
  };

  const handleToggleMusic = () => {
    setStorage((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        musicEnabled: !prev.settings.musicEnabled,
        musicVolume:
          !prev.settings.musicEnabled && (prev.settings.musicVolume ?? 0) === 0
            ? 0.4
            : prev.settings.musicVolume ?? 0.4,
      },
    }));
  };

  const handleChangeMusicVolume = (volume: number) => {
    const clamped = Math.min(1, Math.max(0, volume));
    soundEngine.setMusicVolume(clamped);
    setStorage((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        musicVolume: clamped,
        musicEnabled: clamped > 0,
      },
    }));
  };

  const handleUpdateLoginConfig = (config: {
    nickname: string;
    partnerNickname: string;
    grade: GradeLevel;
    difficulty: DifficultyLevel;
    playerMode: PlayerMode;
    preferredHelper: CharacterId;
  }) => {
    setStorage((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === activeStudent.id
          ? {
              ...s,
              nickname: config.nickname || 'Murid 1',
              partnerNickname: config.partnerNickname || 'Murid 2',
              grade: config.grade,
              difficulty: config.difficulty,
              playerMode: config.playerMode,
              preferredHelper: config.preferredHelper,
            }
          : s
      ),
    }));
  };

  const handleSwitchPlayerMode = (mode: PlayerMode) => {
    setStorage((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === activeStudent.id ? { ...s, playerMode: mode } : s
      ),
    }));
  };

  const handleSwitchDifficulty = (difficulty: DifficultyLevel) => {
    setStorage((prev) => ({
      ...prev,
      students: prev.students.map((s) =>
        s.id === activeStudent.id ? { ...s, difficulty } : s
      ),
    }));
  };

  const handleStartAdventure = (overrideGrade?: GradeLevel, levelNumber = 1) => {
    const safeLevel = Math.min(5, Math.max(1, levelNumber));
    if (safeLevel === 5 && !isPermanentlyUnlocked) {
      soundEngine.playClick();
      openLockModal('level5_locked');
      return;
    }
    soundEngine.playSail();
    if (overrideGrade && overrideGrade !== activeStudent.grade) {
      setStorage((prev) => ({
        ...prev,
        students: prev.students.map((s) =>
          s.id === activeStudent.id ? { ...s, grade: overrideGrade } : s
        ),
      }));
    }
    setPlayModeSource('sd_quiz');
    setActiveLevel(safeLevel);
    setCurrentView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMap = (islandId?: IslandId) => {
    if (isDemoExpired) {
      soundEngine.playClick();
      openLockModal('demo_expired');
      return;
    }
    soundEngine.playSail();
    if (islandId) {
      setSelectedIslandId(islandId);
    }
    setCurrentView('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartLevel = (islandId: IslandId, levelNumber: number) => {
    if (isDemoExpired) {
      soundEngine.playClick();
      openLockModal('demo_expired');
      return;
    }
    soundEngine.playSail();
    setPlayModeSource('island');
    setSelectedIslandId(islandId);
    setActiveLevel(levelNumber);
    setCurrentView('play');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteSdQuiz = (result: {
    levelNumber: number;
    stars: number;
    coinsEarned: number;
    correctCount: number;
    wrongCount: number;
  }): string[] => {
    setStorage((prev) => ({
      ...prev,
      students: prev.students.map((st) => {
        if (st.id !== activeStudent.id) return st;
        const gradeKey = st.grade;
        const prevGradeLevels = st.sdProgress?.[gradeKey] || {};
        const prevLvl = prevGradeLevels[result.levelNumber];
        return {
          ...st,
          lastActiveAt: new Date().toISOString(),
          coins: st.coins + result.coinsEarned,
          totalCorrect: st.totalCorrect + result.correctCount,
          totalWrong: st.totalWrong + result.wrongCount,
          sdProgress: {
            ...(st.sdProgress || {}),
            [gradeKey]: {
              ...prevGradeLevels,
              [result.levelNumber]: {
                completed: true,
                stars: Math.max(prevLvl?.stars || 0, result.stars),
                bestScore: Math.max(prevLvl?.bestScore || 0, result.coinsEarned),
                attempts: (prevLvl?.attempts || 0) + 1,
                correctCount: (prevLvl?.correctCount || 0) + result.correctCount,
                wrongCount: (prevLvl?.wrongCount || 0) + result.wrongCount,
              },
            },
          },
        };
      }),
    }));
    return [];
  };

  const handleCompleteLevel = (result: {
    islandId: IslandId;
    levelNumber: number;
    stars: number;
    coinsEarned: number;
    correctCount: number;
    wrongCount: number;
  }): string[] => {
    let newlyUnlocked: string[] = [];

    setStorage((prev) => {
      const updatedStudents = prev.students.map((st) => {
        if (st.id !== activeStudent.id) return st;

        const prevLvl = st.islands[result.islandId][result.levelNumber];
        const nextIslandLevels = {
          ...st.islands[result.islandId],
          [result.levelNumber]: {
            completed: true,
            stars: Math.max(prevLvl?.stars || 0, result.stars),
            bestScore: Math.max(prevLvl?.bestScore || 0, result.coinsEarned),
            attempts: (prevLvl?.attempts || 0) + 1,
            correctCount: (prevLvl?.correctCount || 0) + result.correctCount,
            wrongCount: (prevLvl?.wrongCount || 0) + result.wrongCount,
          },
        };

        const draftStudent = {
          ...st,
          lastActiveAt: new Date().toISOString(),
          coins: st.coins + result.coinsEarned,
          totalCorrect: st.totalCorrect + result.correctCount,
          totalWrong: st.totalWrong + result.wrongCount,
          islands: {
            ...st.islands,
            [result.islandId]: nextIslandLevels,
          },
        };

        const { awards, treasureUnlocked } =
          computeUnlockedAwards(draftStudent);
        newlyUnlocked = awards.filter(
          (id) => !st.unlockedAwards.includes(id)
        );

        return {
          ...draftStudent,
          unlockedAwards: awards,
          treasureUnlocked,
        };
      });

      return {
        ...prev,
        students: updatedStudents,
      };
    });

    return newlyUnlocked;
  };

  const handleRewardGameCoins = (coins: number, correctDelta: number) => {
    setStorage((prev) => ({
      ...prev,
      students: prev.students.map((st) =>
        st.id === activeStudent.id
          ? {
              ...st,
              lastActiveAt: new Date().toISOString(),
              coins: st.coins + coins,
              totalCorrect: st.totalCorrect + correctDelta,
            }
          : st
      ),
    }));
  };

  const handleRecordDailyWinner = (
    winnerName: string,
    runnerUpName: string,
    gameTitle: string,
    scoreLabel: string
  ) => {
    const todayKey = getTodayDateKey();
    setStorage((prev) => {
      const existing = (prev.dailyWinners || []).filter(
        (w) => w.dateKey === todayKey
      );
      return {
        ...prev,
        dailyWinners: [
          {
            id: `win_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            dateKey: todayKey,
            winnerName,
            runnerUpName: runnerUpName || undefined,
            gameTitle,
            scoreLabel,
          },
          ...existing,
        ].slice(0, 30),
      };
    });
  };

  const handleToggleUnlockAllLevels = () => {
    setStorage((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        unlockAllLevels: !(prev.settings.unlockAllLevels ?? false),
      },
    }));
  };

  const handleAddStudent = (nickname: string) => {
    const newStudent = createNewStudent(nickname);
    setStorage((prev) => ({
      ...prev,
      activeStudentId: newStudent.id,
      students: [...prev.students, newStudent],
    }));
  };

  const handleResetStudent = (id: string) => {
    setStorage((prev) => ({
      ...prev,
      students: prev.students.map((st) => {
        if (st.id !== id) return st;
        const fresh = createNewStudent(
          st.nickname,
          st.grade,
          st.difficulty,
          st.playerMode,
          st.partnerNickname,
          st.preferredHelper
        );
        return {
          ...fresh,
          id: st.id,
          createdAt: st.createdAt,
        };
      }),
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-sky-50 text-slate-900">
      <TopBar
        currentView={currentView}
        playModeSource={playModeSource}
        adminPendingCount={adminPendingCount}
        onNavigate={handleNavigate}
      />

      {newAdminReportAlert && isAdminSession && (
        <div className="bg-amber-400 border-b border-amber-500 text-slate-950 px-3 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-bold">
            <button
              type="button"
              onClick={() => {
                setNewAdminReportAlert(null);
                handleNavigate('teacher');
              }}
              className="flex items-center gap-2 text-left cursor-pointer hover:underline"
            >
              <Bell className="w-4 h-4 shrink-0 animate-bounce" />
              <span>
                Laporan Top-Up Baru Masuk dari{' '}
                <strong>{newAdminReportAlert.senderName}</strong> (Rp{' '}
                {newAdminReportAlert.amountRp.toLocaleString('id-ID')}) — Klik untuk
                buka Panel Admin
              </span>
            </button>
            <button
              type="button"
              onClick={() => setNewAdminReportAlert(null)}
              className="p-1 rounded-lg hover:bg-amber-500/40 cursor-pointer shrink-0"
              aria-label="Tutup pemberitahuan laporan baru"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <PlayerAudioBar
        student={activeStudent}
        voiceEnabled={storage.settings.voiceEnabled}
        musicEnabled={storage.settings.musicEnabled}
        musicVolume={storage.settings.musicVolume ?? 0.4}
        demoSecondsRemaining={demoSecondsRemaining}
        isPermanentlyUnlocked={isPermanentlyUnlocked}
        onToggleVoice={handleToggleVoice}
        onToggleMusic={handleToggleMusic}
        onChangeMusicVolume={handleChangeMusicVolume}
        onOpenAwards={() => handleNavigate('awards')}
        onOpenTopup={() => openLockModal(isDemoExpired ? 'demo_expired' : 'manual_topup')}
      />

      <div className="flex-1">
        {currentView === 'home' && (
          <HomePage
            student={activeStudent}
            onStartAdventure={handleStartAdventure}
            onStartFavorite={() => handleStartLevel('rimba', 1)}
            onOpenMap={handleOpenMap}
            onNavigate={handleNavigate}
            onSpeakGreeting={() =>
              soundEngine.speak(KAPTEN_WELCOME_TEXT, true, 'kapten')
            }
            onUpdateLoginConfig={handleUpdateLoginConfig}
          />
        )}

        {currentView === 'student_adventure' && (
          <MuridPetualangPage
            student={activeStudent}
            isPermanentlyUnlocked={isPermanentlyUnlocked}
            onStartGradeQuiz={(g, lvl) => handleStartAdventure(g, lvl)}
            onRequestUnlockLevel5={() => openLockModal('level5_locked')}
            onSwitchPlayerMode={handleSwitchPlayerMode}
            onSwitchDifficulty={handleSwitchDifficulty}
          />
        )}

        {currentView === 'map' && (
          <WorldMap
            student={activeStudent}
            selectedIslandId={selectedIslandId}
            unlockAllLevels={Boolean(storage.settings.unlockAllLevels)}
            onSelectIsland={(id) => {
              soundEngine.playSail();
              setSelectedIslandId(id);
            }}
            onStartLevel={handleStartLevel}
            onSwitchPlayerMode={handleSwitchPlayerMode}
            onSpeakText={(txt, char) => soundEngine.speak(txt, true, char)}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {currentView === 'games' && (
          <SmileGamesHub
            student={activeStudent}
            dailyWinners={storage.dailyWinners || []}
            onSwitchPlayerMode={handleSwitchPlayerMode}
            onRewardCoins={handleRewardGameCoins}
            onRecordDailyWinner={handleRecordDailyWinner}
          />
        )}

        {currentView === 'play' && activeStudent.playerMode === 1 && (
          <GamePlay
            key={`solo_${playModeSource}_${selectedIslandId}_${activeStudent.grade}_${activeLevel}_${activeStudent.difficulty}`}
            islandId={selectedIslandId}
            levelNumber={activeLevel}
            grade={activeStudent.grade}
            difficulty={activeStudent.difficulty}
            preferredHelper={activeStudent.preferredHelper}
            quizMode={playModeSource}
            onCompleteLevel={
              playModeSource === 'sd_quiz'
                ? handleCompleteSdQuiz
                : handleCompleteLevel
            }
            onExitToMap={() =>
              handleNavigate(
                playModeSource === 'sd_quiz' ? 'student_adventure' : 'map'
              )
            }
            onExitToHome={() => handleNavigate('home')}
            onPlayNextLevel={(nextLvl) =>
              playModeSource === 'sd_quiz'
                ? handleStartAdventure(activeStudent.grade, nextLvl)
                : handleStartLevel(selectedIslandId, nextLvl)
            }
            onGoAwards={() => handleNavigate('awards')}
          />
        )}

        {currentView === 'play' && activeStudent.playerMode === 2 && (
          <DualGamePlay
            key={`dual_${playModeSource}_${selectedIslandId}_${activeStudent.grade}_${activeLevel}_${activeStudent.difficulty}`}
            islandId={selectedIslandId}
            levelNumber={activeLevel}
            player1Name={activeStudent.nickname}
            player2Name={activeStudent.partnerNickname}
            grade={activeStudent.grade}
            difficulty={activeStudent.difficulty}
            preferredHelper={activeStudent.preferredHelper}
            quizMode={playModeSource}
            onCompleteDualLevel={(res) => {
              if (playModeSource === 'sd_quiz') {
                handleCompleteSdQuiz(res);
              } else {
                handleCompleteLevel(res);
              }
            }}
            onRecordDailyWinner={handleRecordDailyWinner}
            onExitToMap={() =>
              handleNavigate(
                playModeSource === 'sd_quiz' ? 'student_adventure' : 'map'
              )
            }
            onExitToHome={() => handleNavigate('home')}
            onPlayNextLevel={(nextLvl) =>
              playModeSource === 'sd_quiz'
                ? handleStartAdventure(activeStudent.grade, nextLvl)
                : handleStartLevel(selectedIslandId, nextLvl)
            }
          />
        )}

        {currentView === 'awards' && (
          <AwardsPage
            student={activeStudent}
            onGoMap={() => handleNavigate('map')}
            onGoHome={() => handleNavigate('home')}
          />
        )}

        {currentView === 'guide' && (
          <GuidePage
            onBackHome={() => handleNavigate('home')}
            onStartMap={() => handleOpenMap()}
            onSpeakText={(txt) => soundEngine.speak(txt, true, 'kapten')}
          />
        )}

        {currentView === 'about' && (
          <AboutPage onBackHome={() => handleNavigate('home')} />
        )}

        {currentView === 'teacher' && (
          <TeacherDashboard
            students={storage.students}
            activeStudentId={activeStudent.id}
            teacherPin={storage.teacherPin}
            unlockAllLevels={Boolean(storage.settings.unlockAllLevels)}
            firebaseUser={firebaseUser}
            topupConfig={topupConfig}
            adminReports={isAdminSession ? adminReports : undefined}
            adminPendingCount={adminPendingCount}
            masterAdminToken={masterAdminToken}
            onChangeMasterAdminToken={setMasterAdminToken}
            onSelectStudent={(id) =>
              setStorage((prev) => ({ ...prev, activeStudentId: id }))
            }
            onAddStudent={handleAddStudent}
            onResetStudent={handleResetStudent}
            onUpdatePin={(newPin) =>
              setStorage((prev) => ({ ...prev, teacherPin: newPin }))
            }
            onToggleUnlockAllLevels={handleToggleUnlockAllLevels}
            onBackHome={() => handleNavigate('home')}
          />
        )}
      </div>

      <TopupLockModal
        isOpen={topupModalOpen}
        reason={lockReason}
        firebaseUser={firebaseUser}
        studentNickname={activeStudent.nickname}
        demoSecondsUsed={effectiveDemoUsed}
        isPermanentlyUnlocked={isPermanentlyUnlocked}
        redeemedCode={entitlement?.redeemedCode || localAccess.redeemedCode}
        topupConfig={topupConfig}
        userReports={userReports}
        onClose={() => setTopupModalOpen(false)}
        onUnlockedSuccess={(code, unlockedUid) => {
          const saved = saveLocalAccessSnapshot({
            demoSecondsUsed: effectiveDemoUsed,
            unlockedPermanent: true,
            redeemedCode: code,
            ownerUid: unlockedUid || firebaseUser?.uid || '',
          });
          setLocalAccess(saved);
        }}
      />

      <footer className="border-t border-sky-200/80 bg-white/80 py-4 px-4 sm:px-6 text-center text-xs sm:text-sm font-medium text-slate-600">
        SMILE – Smart Media Interaktif Layar Edukasi · Bersama Kapten Daeng Opa · Belajar, Bermain, Raih Prestasi!
      </footer>
    </div>
  );
}
