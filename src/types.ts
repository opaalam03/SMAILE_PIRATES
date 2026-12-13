export type IslandId = 'rimba' | 'huruf' | 'angka' | 'warna' | 'misteri';

export type GradeLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit' | 'lebih_sulit';

export type PlayerMode = 1 | 2;

export type CharacterId =
  | 'kapten'
  | 'luna'
  | 'bimo'
  | 'sulo'
  | 'angkatan_laut'
  | 'suku_pribumi';

export type PageView =
  | 'home'
  | 'student_adventure'
  | 'map'
  | 'games'
  | 'play'
  | 'awards'
  | 'guide'
  | 'about'
  | 'teacher';

export type QuestionKind =
  | 'choice'
  | 'count'
  | 'compare'
  | 'word_build'
  | 'match_pairs'
  | 'sequence';

export interface VisualToken {
  type:
    | 'coin'
    | 'fish'
    | 'apple'
    | 'star'
    | 'coconut'
    | 'shell'
    | 'shape'
    | 'emoji';
  color?: string;
  shape?: 'circle' | 'square' | 'triangle' | 'rectangle';
  label?: string;
  emoji?: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface ChoiceOption {
  id: string;
  label: string;
  sublabel?: string;
  visual?: VisualToken;
  bgColor?: string;
}

export interface MatchPair {
  id: string;
  leftLabel: string;
  leftVisual?: VisualToken;
  rightLabel: string;
  rightVisual?: VisualToken;
}

export interface SequenceStep {
  id: string;
  label: string;
  visual: VisualToken;
  correctOrder: number;
}

export interface GameQuestion {
  id: string;
  kind: QuestionKind;
  prompt: string;
  spokenPrompt: string;
  hint: string;
  guideCharacter: CharacterId;
  visualGroupA?: VisualToken[];
  visualGroupB?: VisualToken[];
  groupALabel?: string;
  groupBLabel?: string;
  mainVisual?: VisualToken;
  patternItems?: VisualToken[];
  options?: ChoiceOption[];
  correctOptionId?: string;
  targetWord?: string;
  scrambledLetters?: string[];
  pairs?: MatchPair[];
  sequenceSteps?: SequenceStep[];
  isTrueFalse?: boolean;
  categoryTag?: string;
}

export interface LevelTreasureReward {
  name: string;
  emoji: string;
  description: string;
}

export interface IslandLevel {
  levelNumber: number;
  title: string;
  subtitle: string;
  levelReward?: LevelTreasureReward;
  questions: GameQuestion[];
}

export interface IslandConfig {
  id: IslandId;
  isFavorite?: boolean;
  title: string;
  shortTitle: string;
  description: string;
  badgeId: AwardId;
  badgeTitle: string;
  guideCharacter: CharacterId;
  guideLine: string;
  accentHex: string;
  bgHex: string;
  mapPosition: { x: number; y: number };
  levels: IslandLevel[];
}

export type AwardId =
  | 'bintang_penjelajah'
  | 'penjaga_rimba'
  | 'pembaca_cilik'
  | 'jago_berhitung'
  | 'ahli_bentuk'
  | 'pemecah_misteri'
  | 'piala_petualang';

export interface AwardDefinition {
  id: AwardId;
  title: string;
  description: string;
  unlockHint: string;
  color: string;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestScore: number;
  attempts: number;
  correctCount: number;
  wrongCount: number;
}

export interface StudentProfile {
  id: string;
  nickname: string;
  partnerNickname: string;
  grade: GradeLevel;
  difficulty: DifficultyLevel;
  playerMode: PlayerMode;
  preferredHelper: CharacterId;
  createdAt: string;
  lastActiveAt: string;
  coins: number;
  totalCorrect: number;
  totalWrong: number;
  unlockedAwards: AwardId[];
  treasureUnlocked: boolean;
  islands: Record<IslandId, Record<number, LevelProgress>>;
  sdProgress?: Partial<Record<GradeLevel, Record<number, LevelProgress>>>;
}

export interface DailyWinnerEntry {
  id: string;
  dateKey: string;
  winnerName: string;
  runnerUpName?: string;
  gameTitle: string;
  scoreLabel: string;
}

export interface AppStorageState {
  activeStudentId: string;
  students: StudentProfile[];
  teacherPin: string;
  dailyWinners?: DailyWinnerEntry[];
  settings: {
    voiceEnabled: boolean;
    musicEnabled: boolean;
    musicVolume?: number;
    sfxEnabled: boolean;
    unlockAllLevels?: boolean;
    pirateMusicDefaultApplied?: boolean;
  };
}

export type AccessLockReason = 'demo_expired' | 'level5_locked' | 'manual_topup';

export interface TopupConfig {
  danaQrContent: string;
  danaQrImageUrl: string;
  danaAccountName: string;
  danaNumber: string;
  packagePriceLabel: string;
  adminWhatsapp: string;
  updatedByUid: string;
  updatedAt?: string;
}

export interface UserEntitlement {
  uid: string;
  email: string;
  displayName: string;
  demoSecondsUsed: number;
  unlockedPermanent: boolean;
  redeemedCode: string;
  unlockedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface UnlockCodeRecord {
  id: string;
  code: string;
  status: 'unused' | 'used';
  batchLabel: string;
  amountRp: number;
  createdByUid: string;
  createdAtIso?: string;
  usedByUid: string;
  usedAtIso?: string | null;
  dispatchedToWa?: boolean;
  dispatchedAtIso?: string | null;
  dispatchedNote?: string;
}

export interface TopupReportRecord {
  id: string;
  uid: string;
  userEmail: string;
  senderName: string;
  studentNickname: string;
  amountRp: number;
  paymentMethod: 'DANA_QR' | 'KODE_LANGSUNG';
  referenceNote: string;
  status: 'pending' | 'approved' | 'redeemed';
  issuedCode: string;
  adminNote: string;
  createdAtIso?: string;
  updatedAtIso?: string;
  waSentAtIso?: string | null;
}

