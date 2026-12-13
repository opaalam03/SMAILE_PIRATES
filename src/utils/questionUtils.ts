import { CharacterId, ChoiceOption, GameQuestion } from '../types';

export type DistractorDomain =
  | 'math'
  | 'bahasa'
  | 'ipa'
  | 'geometri'
  | 'ips'
  | 'alam'
  | 'logika';

const DOMAIN_CLOSE_FALLBACKS: Record<DistractorDomain, string[]> = {
  math: [
    'Jawaban belum tepat, cek kembali langkah hitungannya',
    'Hasil operasi hitung berbeda satu langkah',
    'Perlu menyamakan satuan atau penyebut terlebih dahulu',
  ],
  bahasa: [
    'Penggunaan imbuhan dan ejaan belum sesuai kaidah KBBI',
    'Susunan kata dan tanda baca belum efektif',
    'Makna kata belum sesuai konteks kalimat',
  ],
  ipa: [
    'Proses perubahan energi atau wujud tidak sesuai urutan',
    'Fungsi bagian organ atau benda tersebut berbeda',
    'Sifat benda dan pengaruh gaya tidak sesuai pengamatan',
  ],
  geometri: [
    'Ukuran sudut, sisi, atau rumus bangun belum tepat',
    'Campuran warna atau sifat bangun datar berbeda',
    'Jumlah rusuk dan sumbu simetri bangun tidak sesuai',
  ],
  ips: [
    'Wilayah asal, tokoh, atau peristiwa sejarah berbeda',
    'Sikap yang ditunjukkan belum mencerminkan nilai Pancasila',
    'Peran kegiatan ekonomi atau lembaga tersebut berbeda',
  ],
  alam: [
    'Langkah tersebut belum menjaga kelestarian hutan dan laut',
    'Tindakan masih berisiko merusak ekosistem pesisir',
    'Cara penanganan sampah dan api belum aman bagi lingkungan',
  ],
  logika: [
    'Arah kompas atau pola urutan bergeser satu langkah',
    'Kesimpulan belum sesuai dengan syarat dan petunjuk soal',
    'Aturan sandi huruf atau angka diterapkan secara keliru',
  ],
};

/**
 * Performs 5 consecutive Fisher-Yates shuffle passes for thorough randomization.
 */
export function shuffle5Times<T>(items: T[]): T[] {
  const arr = [...items];
  for (let pass = 0; pass < 5; pass++) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }
  return arr;
}

function formatIndoInteger(n: number): string {
  const sign = n < 0 ? '-' : '';
  const absStr = Math.abs(Math.round(n)).toString();
  if (absStr.length <= 3) return `${sign}${absStr}`;
  return `${sign}${absStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

function parseIndoInteger(raw: string): number | null {
  const cleaned = raw.replace(/\./g, '');
  if (!/^-?\d+$/.test(cleaned)) return null;
  const val = parseInt(cleaned, 10);
  return Number.isNaN(val) ? null : val;
}

/**
 * Generates a realistic, closely related 3rd distractor matching the format,
 * unit, and magnitude of the correct answer and existing close distractors.
 */
export function generateCloseThirdDistractor(
  correctLabel: string,
  existingDistractors: string[],
  domain: DistractorDomain,
  seedKey: string
): string {
  const trimmed = correctLabel.trim();
  const usedLower = new Set(
    [trimmed, ...existingDistractors].map((s) => s.trim().toLowerCase())
  );
  const pickUnused = (candidates: string[]): string | null => {
    for (const c of candidates) {
      const clean = c.trim();
      if (clean && !usedLower.has(clean.toLowerCase())) {
        return clean;
      }
    }
    return null;
  };

  // 1. Rupiah currency: e.g. "Rp5.000", "Rp120.000"
  const rpMatch = trimmed.match(/^Rp\s*([\d.]+)$/i);
  if (rpMatch) {
    const val = parseIndoInteger(rpMatch[1]);
    if (val !== null) {
      const step = val >= 50000 ? 5000 : val >= 5000 ? 500 : 100;
      const deltas = [step, -step, step * 2, -step * 2, step * 3, -step * 3];
      const hit = pickUnused(
        deltas
          .map((d) => val + d)
          .filter((v) => v > 0)
          .map((v) => `Rp${formatIndoInteger(v)}`)
      );
      if (hit) return hit;
    }
  }

  // 2. Clock formats: "Pukul 09.00" or "11.05"
  const clockMatch = trimmed.match(/^(Pukul\s+)?(\d{2})\.(\d{2})$/i);
  if (clockMatch) {
    const prefix = clockMatch[1] || '';
    const hh = parseInt(clockMatch[2], 10);
    const mm = parseInt(clockMatch[3], 10);
    if (hh <= 23 && mm <= 59) {
      const totalMin = hh * 60 + mm;
      const shifts = [15, -15, 30, -30, 45, 60, -60];
      const hit = pickUnused(
        shifts.map((s) => {
          const m2 = ((totalMin + s) % 1440 + 1440) % 1440;
          const hStr = String(Math.floor(m2 / 60)).padStart(2, '0');
          const mStr = String(m2 % 60).padStart(2, '0');
          return `${prefix}${hStr}.${mStr}`;
        })
      );
      if (hit) return hit;
    }
  }

  // 3. Duration: "2 jam 30 menit"
  const durMatch = trimmed.match(/^(\d+)\s+jam\s+(\d+)\s+menit$/i);
  if (durMatch) {
    const j = parseInt(durMatch[1], 10);
    const m = parseInt(durMatch[2], 10);
    const candidates = [
      `${j} jam ${Math.max(5, (m + 15) % 60)} menit`,
      `${Math.max(1, j - 1)} jam ${(m + 30) % 60 || 45} menit`,
      `${j + 1} jam ${m} menit`,
      `${j} jam ${Math.max(5, m - 15)} menit`,
    ];
    const hit = pickUnused(candidates);
    if (hit) return hit;
  }

  // 4. Percentages: "15%", "37,5%"
  const pctMatch = trimmed.match(/^(\d+(?:,\d+)?)\s*%$/);
  if (pctMatch) {
    const num = parseFloat(pctMatch[1].replace(',', '.'));
    if (!Number.isNaN(num)) {
      const isHalf = pctMatch[1].includes(',');
      const deltas = isHalf ? [5, -5, 10, -10, 2.5, -2.5] : [5, -5, 10, -10, 15, -15];
      const hit = pickUnused(
        deltas
          .map((d) => num + d)
          .filter((v) => v > 0 && v <= 100)
          .map((v) => `${String(v).replace('.', ',')}%`)
      );
      if (hit) return hit;
    }
  }

  // 5. Decimals: "0,6"
  const decMatch = trimmed.match(/^(\d+),(\d+)$/);
  if (decMatch) {
    const num = parseFloat(`${decMatch[1]}.${decMatch[2]}`);
    if (!Number.isNaN(num)) {
      const decimals = decMatch[2].length;
      const step = decimals >= 2 ? 0.05 : 0.1;
      const hit = pickUnused(
        [step, -step, step * 2, -step * 2, step * 3, -step * 3]
          .map((d) => Number((num + d).toFixed(decimals)))
          .filter((v) => v >= 0)
          .map((v) => v.toFixed(decimals).replace('.', ','))
      );
      if (hit) return hit;
    }
  }

  // 6. Fractions & mixed fractions: "3/8", "2 3/4", "1 1/2 (atau 3/2)"
  const fracMatch = trimmed.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)(?:\s*\(.*\))?$/);
  if (fracMatch) {
    const whole = fracMatch[1] ? parseInt(fracMatch[1], 10) : 0;
    const num = parseInt(fracMatch[2], 10);
    const den = parseInt(fracMatch[3], 10);
    const targetVal = whole + num / den;
    const candidates: string[] = [];
    for (const dn of [1, -1, 2, -2, 3]) {
      const n2 = num + dn;
      if (n2 > 0 && n2 < den * 2 && Math.abs(whole + n2 / den - targetVal) > 1e-6) {
        candidates.push(whole > 0 ? `${whole} ${n2}/${den}` : `${n2}/${den}`);
      }
    }
    for (const dd of [1, -1, 2, -2]) {
      const d2 = den + dd;
      if (d2 >= 2 && Math.abs(whole + num / d2 - targetVal) > 1e-6) {
        candidates.push(whole > 0 ? `${whole} ${num}/${d2}` : `${num}/${d2}`);
      }
    }
    const hit = pickUnused(candidates);
    if (hit) return hit;
  }

  // 7. Number with optional unit/prefix: "23", "-42", "425 cm", "1.848 cm³", "80°", "20 km"
  const numUnitMatch = trimmed.match(/^(-?[\d.]+)(.*)$/);
  if (numUnitMatch) {
    const val = parseIndoInteger(numUnitMatch[1]);
    const suffix = numUnitMatch[2] || '';
    const usesDots = numUnitMatch[1].includes('.');
    if (val !== null) {
      const hasNeg = [trimmed, ...existingDistractors].some((s) => /^-\d/.test(s.trim()));
      const mag = Math.abs(val);
      const baseStep = mag >= 500 ? 20 : mag >= 100 ? 10 : mag >= 30 ? 4 : 1;
      const offsets =
        baseStep === 1
          ? [2, -2, 3, -3, 4, -4, 1, -1, 5, -5, 6]
          : [
              baseStep,
              -baseStep,
              baseStep * 2,
              -baseStep * 2,
              Math.max(1, Math.floor(baseStep / 2)),
              -Math.max(1, Math.floor(baseStep / 2)),
              baseStep * 3,
            ];

      const hit = pickUnused(
        offsets
          .map((d) => val + d)
          .filter((v) => (hasNeg ? true : v > 0 || (val === 0 && v >= 0)))
          .map((v) => {
            const numText = usesDots || mag >= 1000 ? formatIndoInteger(v) : String(v);
            return `${numText}${suffix}`;
          })
      );
      if (hit) return hit;
    }
  }

  // 8. Number lists / comparisons: "9, 11, 14, 17", "14 dan 16", "3/4 ; 0,7 ; 0,65 ; 60%"
  if (/\d/.test(trimmed) && (trimmed.includes(',') || trimmed.includes('dan') || trimmed.includes(';'))) {
    const hit = pickUnused([
      trimmed.replace(/(\d+)/, (m) => String(Math.max(1, parseInt(m, 10) + 1))),
      trimmed.replace(/(\d+)(?!.*\d)/, (m) => String(Math.max(1, parseInt(m, 10) - 1))),
    ]);
    if (hit) return hit;
  }

  // 9. Topic-coherent fallback (never unrelated objects)
  const pool = DOMAIN_CLOSE_FALLBACKS[domain] || DOMAIN_CLOSE_FALLBACKS.logika;
  let hash = 0;
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0;
  }
  const hit = pickUnused([
    pool[hash % pool.length],
    pool[(hash + 1) % pool.length],
    pool[(hash + 2) % pool.length],
  ]);
  return hit || `${trimmed} (kurang tepat)`;
}

/**
 * Creates a 4-choice question where ALL 3 distractors are plausible and
 * closely related to the question domain and correct answer.
 */
export function makeRuledChoice(
  id: string,
  guideCharacter: CharacterId,
  prompt: string,
  hint: string,
  correctLabel: string,
  closeDistractors: [string, string] | [string, string, string],
  domain: DistractorDomain,
  closeOverride?: string,
  extra?: Partial<GameQuestion>
): GameQuestion {
  const d1 = closeDistractors[0].trim();
  let d2 = closeDistractors[1].trim();
  if (
    d2.toLowerCase() === correctLabel.trim().toLowerCase() ||
    d2.toLowerCase() === d1.toLowerCase()
  ) {
    d2 = generateCloseThirdDistractor(correctLabel, [d1], domain, `${id}_d2`);
  }

  let d3 =
    closeDistractors.length === 3
      ? closeDistractors[2].trim()
      : closeOverride?.trim() || '';

  if (
    !d3 ||
    d3.toLowerCase() === correctLabel.trim().toLowerCase() ||
    d3.toLowerCase() === d1.toLowerCase() ||
    d3.toLowerCase() === d2.toLowerCase()
  ) {
    d3 = generateCloseThirdDistractor(correctLabel, [d1, d2], domain, id);
  }

  const options: ChoiceOption[] = [
    { id: 'ans', label: correctLabel },
    { id: 'd1', label: d1 },
    { id: 'd2', label: d2 },
    { id: 'd3', label: d3 },
  ];

  return {
    id,
    kind: 'choice',
    guideCharacter,
    prompt,
    spokenPrompt: prompt,
    hint,
    options,
    correctOptionId: 'ans',
    ...extra,
  };
}

/**
 * Creates a Benar / Salah interlude question.
 */
export function makeTrueFalse(
  id: string,
  guideCharacter: CharacterId,
  statementPrompt: string,
  isTrue: boolean,
  hint: string,
  categoryTag = 'Benar / Salah',
  extra?: Partial<GameQuestion>
): GameQuestion {
  const fullPrompt = statementPrompt.startsWith('Benar atau Salah:')
    ? statementPrompt
    : `Benar atau Salah: ${statementPrompt}`;
  return {
    id,
    kind: 'choice',
    guideCharacter,
    prompt: fullPrompt,
    spokenPrompt: fullPrompt,
    hint,
    isTrueFalse: true,
    categoryTag,
    options: [
      { id: 'benar', label: 'Benar' },
      { id: 'salah', label: 'Salah' },
    ],
    correctOptionId: isTrue ? 'benar' : 'salah',
    ...extra,
  };
}

export function inferDomainFromQuestion(q: GameQuestion): DistractorDomain {
  const txt = `${q.id} ${q.prompt}`.toLowerCase();
  if (
    txt.includes('sudut') ||
    txt.includes('segitiga') ||
    txt.includes('persegi') ||
    txt.includes('lingkaran') ||
    txt.includes('kubus') ||
    txt.includes('balok') ||
    txt.includes('warna') ||
    txt.includes('pelangi') ||
    txt.includes('simetri')
  ) {
    return 'geometri';
  }
  if (
    txt.includes('kata') ||
    txt.includes('huruf') ||
    txt.includes('kalimat') ||
    txt.includes('sinonim') ||
    txt.includes('antonim') ||
    txt.includes('paragraf') ||
    txt.includes('baku') ||
    txt.includes('imbuhan') ||
    txt.includes('pantun') ||
    txt.includes('tanda baca')
  ) {
    return 'bahasa';
  }
  if (
    txt.includes('hutan') ||
    txt.includes('laut') ||
    txt.includes('bakau') ||
    txt.includes('terumbu') ||
    txt.includes('kebakaran') ||
    txt.includes('sampah') ||
    txt.includes('reboisasi') ||
    txt.includes('satwa')
  ) {
    return 'alam';
  }
  if (
    txt.includes('fotosintesis') ||
    txt.includes('organ') ||
    txt.includes('gravitasi') ||
    txt.includes('energi') ||
    txt.includes('planet') ||
    txt.includes('daur hidup') ||
    txt.includes('rangkaian') ||
    txt.includes('gerhana')
  ) {
    return 'ipa';
  }
  if (
    txt.includes('asean') ||
    txt.includes('proklamasi') ||
    txt.includes('pancasila') ||
    txt.includes('rumah adat') ||
    txt.includes('maritim')
  ) {
    return 'ips';
  }
  if (/\d/.test(txt) || txt.includes('hitung') || txt.includes('pecahan') || txt.includes('kpk') || txt.includes('fpb')) {
    return 'math';
  }
  return 'logika';
}

/**
 * Preserves all existing plausible distractors on 4-option questions and only
 * synthesizes close distractors if fewer than 4 unique options exist.
 */
export function enforceDistractorRule(
  q: GameQuestion,
  domainOverride?: DistractorDomain
): GameQuestion {
  if (q.isTrueFalse || !q.options || q.options.length === 0 || !q.correctOptionId) {
    return q;
  }

  const domain = domainOverride || inferDomainFromQuestion(q);
  const correctOpt = q.options.find((o) => o.id === q.correctOptionId);
  if (!correctOpt) return q;

  const seenLabels = new Set<string>([correctOpt.label.trim().toLowerCase()]);
  const uniqueDistractors: ChoiceOption[] = [];

  for (const opt of q.options) {
    if (opt.id === q.correctOptionId) continue;
    const key = opt.label.trim().toLowerCase();
    if (!seenLabels.has(key)) {
      seenLabels.add(key);
      uniqueDistractors.push(opt);
    }
  }

  while (uniqueDistractors.length < 3) {
    const newLabel = generateCloseThirdDistractor(
      correctOpt.label,
      uniqueDistractors.map((d) => d.label),
      domain,
      `${q.id}_fill_${uniqueDistractors.length}`
    );
    seenLabels.add(newLabel.trim().toLowerCase());
    uniqueDistractors.push({
      id: `d_fill_${uniqueDistractors.length + 1}`,
      label: newLabel,
    });
  }

  return {
    ...q,
    options: [correctOpt, ...uniqueDistractors.slice(0, 3)],
  };
}

// =============================================================================
// SOLO NO-REPEAT HISTORY TRACKING + 5-PASS SHUFFLE SESSION BUILDER
// =============================================================================
const STORAGE_KEY = 'smile_solo_history_v1';
const soloHistoryMap = new Map<string, Set<string>>();

function loadHistoryFromSession(poolKey: string): Set<string> {
  if (soloHistoryMap.has(poolKey)) {
    return soloHistoryMap.get(poolKey)!;
  }
  const set = new Set<string>();
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string[]>;
      if (Array.isArray(parsed[poolKey])) {
        parsed[poolKey].forEach((id) => set.add(id));
      }
    }
  } catch {
    // Ignore storage quota or SSR errors
  }
  soloHistoryMap.set(poolKey, set);
  return set;
}

function saveHistoryToSession(poolKey: string, set: Set<string>): void {
  soloHistoryMap.set(poolKey, set);
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    const parsed: Record<string, string[]> = raw ? JSON.parse(raw) : {};
    parsed[poolKey] = Array.from(set);
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // Ignore storage errors
  }
}

export function cloneAndShuffleQuestion(q: GameQuestion): GameQuestion {
  return {
    ...q,
    options: q.options
      ? q.isTrueFalse
        ? [...q.options]
        : shuffle5Times(q.options)
      : undefined,
    scrambledLetters: q.scrambledLetters
      ? shuffle5Times(q.scrambledLetters)
      : undefined,
    sequenceSteps: q.sequenceSteps
      ? shuffle5Times(q.sequenceSteps)
      : undefined,
  };
}

export function selectSoloQuestions(
  poolKey: string,
  fullPool: GameQuestion[],
  count: number = 15
): GameQuestion[] {
  if (fullPool.length === 0) return [];
  const history = loadHistoryFromSession(poolKey);
  const shuffledPool = shuffle5Times(fullPool);

  const unseen = shuffledPool.filter((q) => !history.has(q.id));
  const selected: GameQuestion[] = [];
  const usedIds = new Set<string>();

  for (const q of unseen) {
    if (selected.length >= count) break;
    selected.push(q);
    usedIds.add(q.id);
  }

  if (selected.length < count) {
    history.clear();
    const freshPool = shuffle5Times(fullPool);
    for (const q of freshPool) {
      if (selected.length >= count) break;
      if (!usedIds.has(q.id)) {
        selected.push(q);
        usedIds.add(q.id);
      }
    }
  }

  usedIds.forEach((id) => history.add(id));
  if (history.size >= fullPool.length) {
    const keepLatest = new Set(usedIds);
    saveHistoryToSession(poolKey, keepLatest);
  } else {
    saveHistoryToSession(poolKey, history);
  }

  return shuffle5Times(selected).map(cloneAndShuffleQuestion);
}

export function selectDualQuestions(
  fullPool: GameQuestion[],
  count: number = 15
): { p1: GameQuestion[]; p2: GameQuestion[] } {
  const compatible = fullPool.filter((q) => q.kind !== 'match_pairs');
  const picked = shuffle5Times(compatible).slice(0, count);
  const p1 = shuffle5Times(picked).map(cloneAndShuffleQuestion);
  const p2 = shuffle5Times(picked).map(cloneAndShuffleQuestion);
  return { p1, p2 };
}

export function selectSoloItems<T>(
  poolKey: string,
  items: T[],
  getId: (item: T, index: number) => string,
  count: number
): T[] {
  if (items.length === 0) return [];
  const indexed = items.map((item, idx) => ({ item, id: getId(item, idx) }));
  const history = loadHistoryFromSession(poolKey);
  const shuffled = shuffle5Times(indexed);

  const selected: { item: T; id: string }[] = [];
  const usedIds = new Set<string>();

  for (const entry of shuffled) {
    if (history.has(entry.id)) continue;
    if (selected.length >= count) break;
    selected.push(entry);
    usedIds.add(entry.id);
  }

  if (selected.length < count) {
    history.clear();
    const fresh = shuffle5Times(indexed);
    for (const entry of fresh) {
      if (selected.length >= count) break;
      if (!usedIds.has(entry.id)) {
        selected.push(entry);
        usedIds.add(entry.id);
      }
    }
  }

  usedIds.forEach((id) => history.add(id));
  saveHistoryToSession(poolKey, history.size >= items.length ? usedIds : history);

  return shuffle5Times(selected).map((e) => e.item);
}
