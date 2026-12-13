import {
  AppStorageState,
  AwardDefinition,
  AwardId,
  CharacterId,
  DifficultyLevel,
  GradeLevel,
  IslandId,
  LevelProgress,
  LevelTreasureReward,
  PlayerMode,
  StudentProfile,
} from '../types';

const STORAGE_KEY = 'smile_edugame_progress_v1';

export const ALL_ISLAND_IDS: IslandId[] = [
  'rimba',
  'huruf',
  'angka',
  'warna',
  'misteri',
];

export const ALL_LEVEL_NUMBERS = [1, 2, 3, 4, 5];

export const LEVEL_STAGE_LABELS: Record<number, string> = {
  1: 'Tahap 1 · Pengenalan',
  2: 'Tahap 2 · Latihan',
  3: 'Tahap 3 · Tantangan',
  4: 'Tahap 4 · Mahir',
  5: 'Tahap 5 · Misi Puncak',
};

export const LEVEL_REWARDS: Record<number, LevelTreasureReward> = {
  1: {
    name: 'Karung Koin Emas',
    emoji: '🪙',
    description: 'Karung penuh koin emas berkilau hadiah penjaga pulau!',
  },
  2: {
    name: 'Kalung Mutiara Laut',
    emoji: '📿',
    description: 'Mutiara laut asli pemberian Komandan Samudra Angkatan Laut!',
  },
  3: {
    name: 'Berlian Biru Nusantara',
    emoji: '💎',
    description: 'Berlian biru berkilau peninggalan penjaga rimba dan laut!',
  },
  4: {
    name: 'Mahkota Emas Suku Pribumi',
    emoji: '👑',
    description: 'Mahkota emas kehormatan dari Suku Penduduk Asli!',
  },
  5: {
    name: 'Peti Pusaka Berlian Suku Asli',
    emoji: '🏆',
    description: 'Peti harta karun emas & berlian pusaka milik suku pribumi!',
  },
};

export const GRADE_DESCRIPTIONS: Record<GradeLevel, string> = {
  1: 'Kelas 1 (Level 1–5 · 15–35 Soal): Jaga hutan, huruf A–Z, hitung 1–20, warna & bentuk.',
  2: 'Kelas 2 (Level 1–5 · 15–35 Soal): Cegah kebakaran hutan, kalimat, perkalian dasar & pola.',
  3: 'Kelas 3 (Level 1–5 · 15–35 Soal): Habitat satwa, sinonim-antonim, pembagian & kompas.',
  4: 'Kelas 4 (Level 1–5 · 15–35 Soal): Konservasi hutan, ide pokok bacaan, pecahan senilai, sudut & simetri.',
  5: 'Kelas 5 (Level 1–5 · 15–35 Soal): Reboisasi alam, kata baku, operasi campuran, persen & kecepatan.',
  6: 'Kelas 6 (Level 1–5 · 15–35 Soal): Hutan adat & laut bersih, bilangan bulat, rasio, volume & sandi logika.',
};

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; questionCount: number; coinPerCorrect: number; desc: string }
> = {
  mudah: {
    label: 'Mudah',
    questionCount: 15,
    coinPerCorrect: 10,
    desc: 'Kelas 1–6: Tingkat dasar · +10 koin/soal',
  },
  sedang: {
    label: 'Sedang',
    questionCount: 15,
    coinPerCorrect: 12,
    desc: 'Kelas 1–6: Tantangan menengah · +12 koin/soal',
  },
  sulit: {
    label: 'Sulit',
    questionCount: 15,
    coinPerCorrect: 15,
    desc: 'Kelas 1–6: Tantangan lanjut · +15 koin/soal',
  },
  lebih_sulit: {
    label: 'Lebih Sulit',
    questionCount: 15,
    coinPerCorrect: 20,
    desc: 'Kelas 1–6: Tantangan tinggi · +20 koin/soal',
  },
};

export function getQuestionCountForSession(
  _grade: GradeLevel,
  _difficulty: DifficultyLevel,
  levelNumber = 1
): number {
  const lvl = Math.min(5, Math.max(1, Math.floor(levelNumber || 1)));
  return 15 + (lvl - 1) * 5;
}

export const AWARD_DEFINITIONS: AwardDefinition[] = [
  {
    id: 'bintang_penjelajah',
    title: 'Bintang Penjelajah',
    description: 'Menyelesaikan misi pertamamu di pulau petualangan.',
    unlockHint: 'Selesaikan 1 level di pulau mana saja',
    color: '#F59E0B',
  },
  {
    id: 'penjaga_rimba',
    title: 'Lencana Penjaga Rimba & Laut',
    description: 'Berhasil menjaga hutan dari kebakaran dan melindungi habitat bersama Suku Asli & Angkatan Laut di Pulau Air Terjun.',
    unlockHint: 'Selesaikan semua 5 level di Pulau Air Terjun',
    color: '#16A34A',
  },
  {
    id: 'pembaca_cilik',
    title: 'Lencana Pembaca Cilik',
    description: 'Berhasil menaklukkan tantangan membaca huruf & kata di Pulau Mercusuar.',
    unlockHint: 'Selesaikan semua 5 level di Pulau Mercusuar',
    color: '#0284C7',
  },
  {
    id: 'jago_berhitung',
    title: 'Lencana Jago Berhitung',
    description: 'Mahir menghitung koin emas, benda, dan operasi hitung di Pulau Harta Karun.',
    unlockHint: 'Selesaikan semua 5 level di Pulau Harta Karun',
    color: '#10B981',
  },
  {
    id: 'ahli_bentuk',
    title: 'Lencana Ahli Bentuk',
    description: 'Mengenal warna, bentuk, dan pola dengan tepat di Pulau Gunung Api.',
    unlockHint: 'Selesaikan semua 5 level di Pulau Gunung Api',
    color: '#8B5CF6',
  },
  {
    id: 'pemecah_misteri',
    title: 'Lencana Pemecah Misteri',
    description: 'Cermat mencari perbedaan, urutan, dan teka-teki logika di Pulau Rahasia.',
    unlockHint: 'Selesaikan semua 5 level di Pulau Rahasia',
    color: '#EC4899',
  },
  {
    id: 'piala_petualang',
    title: 'Piala Pusaka Suku Pribumi',
    description: 'Menyelesaikan seluruh 5 pulau dan membuka Peti Harta Karun Emas & Berlian Suku Asli!',
    unlockHint: 'Selesaikan kelima pulau petualangan',
    color: '#D97706',
  },
];

function createEmptyLevel(): LevelProgress {
  return {
    completed: false,
    stars: 0,
    bestScore: 0,
    attempts: 0,
    correctCount: 0,
    wrongCount: 0,
  };
}

function createEmptyIslandProgress(): Record<number, LevelProgress> {
  return {
    1: createEmptyLevel(),
    2: createEmptyLevel(),
    3: createEmptyLevel(),
    4: createEmptyLevel(),
    5: createEmptyLevel(),
  };
}

const ALL_GRADES: GradeLevel[] = [1, 2, 3, 4, 5, 6];

function createEmptySdProgress(): Record<GradeLevel, Record<number, LevelProgress>> {
  return {
    1: createEmptyIslandProgress(),
    2: createEmptyIslandProgress(),
    3: createEmptyIslandProgress(),
    4: createEmptyIslandProgress(),
    5: createEmptyIslandProgress(),
    6: createEmptyIslandProgress(),
  };
}

export function getSdLevelProgress(
  student: StudentProfile,
  grade: GradeLevel,
  levelNumber: number
): LevelProgress | undefined {
  return student.sdProgress?.[grade]?.[levelNumber];
}

export function createNewStudent(
  nickname: string,
  grade: GradeLevel = 1,
  difficulty: DifficultyLevel = 'mudah',
  playerMode: PlayerMode = 1,
  partnerNickname = 'Murid 2',
  preferredHelper: CharacterId = 'kapten'
): StudentProfile {
  const now = new Date().toISOString();
  return {
    id: `student_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    nickname: nickname.trim() || 'Murid 1',
    partnerNickname: partnerNickname.trim() || 'Murid 2',
    grade,
    difficulty,
    playerMode,
    preferredHelper,
    createdAt: now,
    lastActiveAt: now,
    coins: 0,
    totalCorrect: 0,
    totalWrong: 0,
    unlockedAwards: [],
    treasureUnlocked: false,
    islands: {
      rimba: createEmptyIslandProgress(),
      huruf: createEmptyIslandProgress(),
      angka: createEmptyIslandProgress(),
      warna: createEmptyIslandProgress(),
      misteri: createEmptyIslandProgress(),
    },
    sdProgress: createEmptySdProgress(),
  };
}

function migrateStudent(raw: Partial<StudentProfile>): StudentProfile {
  const base = createNewStudent(raw.nickname || 'Murid 1');
  const mergedIslands = { ...base.islands };
  const mergedSdProgress = createEmptySdProgress();

  for (const islandId of ALL_ISLAND_IDS) {
    const rawIsland = raw.islands?.[islandId];
    const emptyIsland = createEmptyIslandProgress();
    mergedIslands[islandId] = {
      1: { ...emptyIsland[1], ...(rawIsland?.[1] || {}) },
      2: { ...emptyIsland[2], ...(rawIsland?.[2] || {}) },
      3: { ...emptyIsland[3], ...(rawIsland?.[3] || {}) },
      4: { ...emptyIsland[4], ...(rawIsland?.[4] || {}) },
      5: { ...emptyIsland[5], ...(rawIsland?.[5] || {}) },
    };
  }

  for (const g of ALL_GRADES) {
    const rawGrade = raw.sdProgress?.[g];
    const emptyGrade = createEmptyIslandProgress();
    mergedSdProgress[g] = {
      1: { ...emptyGrade[1], ...(rawGrade?.[1] || {}) },
      2: { ...emptyGrade[2], ...(rawGrade?.[2] || {}) },
      3: { ...emptyGrade[3], ...(rawGrade?.[3] || {}) },
      4: { ...emptyGrade[4], ...(rawGrade?.[4] || {}) },
      5: { ...emptyGrade[5], ...(rawGrade?.[5] || {}) },
    };
  }

  return {
    ...base,
    ...raw,
    nickname: raw.nickname || 'Murid 1',
    partnerNickname: raw.partnerNickname || 'Murid 2',
    grade: (raw.grade && raw.grade >= 1 && raw.grade <= 6 ? raw.grade : 1) as GradeLevel,
    difficulty: raw.difficulty || 'mudah',
    playerMode: raw.playerMode === 2 ? 2 : 1,
    preferredHelper: raw.preferredHelper || 'kapten',
    islands: mergedIslands,
    sdProgress: mergedSdProgress,
    unlockedAwards: raw.unlockedAwards || [],
  };
}

export function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getInitialStorageState(): AppStorageState {
  if (typeof window === 'undefined') {
    const first = createNewStudent('Murid 1');
    return {
      activeStudentId: first.id,
      students: [first],
      teacherPin: '1234',
      dailyWinners: [],
      settings: {
        voiceEnabled: true,
        musicEnabled: true,
        musicVolume: 0.4,
        sfxEnabled: true,
        unlockAllLevels: false,
        pirateMusicDefaultApplied: true,
      },
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppStorageState;
      if (parsed && Array.isArray(parsed.students) && parsed.students.length > 0) {
        const alreadyApplied = Boolean(parsed.settings?.pirateMusicDefaultApplied);
        return {
          ...parsed,
          dailyWinners: Array.isArray(parsed.dailyWinners) ? parsed.dailyWinners : [],
          settings: {
            voiceEnabled: parsed.settings?.voiceEnabled ?? true,
            musicEnabled: alreadyApplied ? (parsed.settings?.musicEnabled ?? true) : true,
            musicVolume:
              typeof parsed.settings?.musicVolume === 'number'
                ? Math.min(1, Math.max(0, parsed.settings.musicVolume))
                : 0.4,
            sfxEnabled: parsed.settings?.sfxEnabled ?? true,
            unlockAllLevels: parsed.settings?.unlockAllLevels ?? false,
            pirateMusicDefaultApplied: true,
          },
          students: parsed.students.map(migrateStudent),
        };
      }
    }
  } catch {
    // Fallback to clean initial state
  }

  const defaultStudent = createNewStudent('Murid 1');
  const initial: AppStorageState = {
    activeStudentId: defaultStudent.id,
    students: [defaultStudent],
    teacherPin: '1234',
    dailyWinners: [],
    settings: {
      voiceEnabled: true,
      musicEnabled: true,
      musicVolume: 0.4,
      sfxEnabled: true,
      unlockAllLevels: false,
      pirateMusicDefaultApplied: true,
    },
  };
  saveStorageState(initial);
  return initial;
}

export function saveStorageState(state: AppStorageState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function isLevelUnlocked(
  student: StudentProfile,
  islandId: IslandId,
  levelNumber: number,
  unlockAllLevels = false
): boolean {
  if (unlockAllLevels || levelNumber <= 1) return true;
  const levels = student.islands[islandId];
  if (!levels) return levelNumber === 1;
  return Boolean(
    levels[levelNumber]?.completed || levels[levelNumber - 1]?.completed
  );
}

export function isIslandCompleted(student: StudentProfile, islandId: IslandId): boolean {
  const levels = student.islands[islandId];
  if (!levels) return false;
  return ALL_LEVEL_NUMBERS.every((lvl) => levels[lvl]?.completed);
}

export function getIslandStars(student: StudentProfile, islandId: IslandId): number {
  const levels = student.islands[islandId];
  if (!levels) return 0;
  return ALL_LEVEL_NUMBERS.reduce((sum, lvl) => sum + (levels[lvl]?.stars || 0), 0);
}

export function getTotalStars(student: StudentProfile): number {
  return ALL_ISLAND_IDS.reduce(
    (sum, id) => sum + getIslandStars(student, id),
    0
  );
}

export function computeUnlockedAwards(student: StudentProfile): {
  awards: AwardId[];
  treasureUnlocked: boolean;
} {
  const awards = new Set<AwardId>(student.unlockedAwards);

  const anyLevelDone = ALL_ISLAND_IDS.some((id) =>
    ALL_LEVEL_NUMBERS.some((lvl) => student.islands[id]?.[lvl]?.completed)
  );
  if (anyLevelDone) awards.add('bintang_penjelajah');

  const rimbaDone = isIslandCompleted(student, 'rimba');
  const hurufDone = isIslandCompleted(student, 'huruf');
  const angkaDone = isIslandCompleted(student, 'angka');
  const warnaDone = isIslandCompleted(student, 'warna');
  const misteriDone = isIslandCompleted(student, 'misteri');

  if (rimbaDone) awards.add('penjaga_rimba');
  if (hurufDone) awards.add('pembaca_cilik');
  if (angkaDone) awards.add('jago_berhitung');
  if (warnaDone) awards.add('ahli_bentuk');
  if (misteriDone) awards.add('pemecah_misteri');

  const allDone = rimbaDone && hurufDone && angkaDone && warnaDone && misteriDone;
  if (allDone) awards.add('piala_petualang');

  return {
    awards: Array.from(awards),
    treasureUnlocked: allDone,
  };
}
