import {
  CharacterId,
  DifficultyLevel,
  GameQuestion,
  GradeLevel,
  VisualToken,
} from '../types';
import {
  DistractorDomain,
  makeRuledChoice,
  makeTrueFalse,
  selectDualQuestions,
  selectSoloQuestions,
} from '../utils/questionUtils';

export const SD_QUIZ_META: Record<
  GradeLevel,
  { title: string; subtitle: string; badge: string }
> = {
  1: {
    title: 'Penjumlahan, Pengurangan, Huruf & Warna',
    subtitle: 'Khusus Kelas 1 SD (Kelas Rendah): Menambah, Mengurang, Kata & Bangun Dasar',
    badge: 'Kelas 1 SD · Dasar',
  },
  2: {
    title: 'Tambah Kurang Dua Angka, Perkalian Awal & Kata',
    subtitle: 'Khusus Kelas 2 SD (Kelas Rendah): Berhitung, Nilai Tempat & Kalimat',
    badge: 'Kelas 2 SD · Kelas Rendah',
  },
  3: {
    title: 'Perkalian, Pembagian, Pecahan & IPA Dasar',
    subtitle: 'Khusus Kelas 3 SD: Operasi Hitung, Satuan Panjang/Waktu & Bahasa',
    badge: 'Kelas 3 SD · Menengah Awal',
  },
  4: {
    title: 'Keliling, Luas, FPB/KPK, Energi & Gagasan Pokok',
    subtitle: 'Khusus Kelas 4 SD: Matematika Geometri, IPA & Bahasa Indonesia',
    badge: 'Kelas 4 SD · Menengah',
  },
  5: {
    title: 'Pecahan, Volume Bangun Ruang, Kecepatan & IPA',
    subtitle: 'Khusus Kelas 5 SD: Bangun Ruang, Skala, Sistem Organ & Teks',
    badge: 'Kelas 5 SD · Lanjut',
  },
  6: {
    title: 'Bilangan Bulat, Lingkaran, Rata-rata, Persen & IPA',
    subtitle: 'Khusus Kelas 6 SD: Analisis Data, Geometri Lingkaran & Sains',
    badge: 'Kelas 6 SD · Akhir',
  },
};

function makeTokens(
  count: number,
  type: VisualToken['type'],
  emoji?: string
): VisualToken[] {
  return Array.from({ length: count }, () => ({
    type,
    emoji,
    size: 'md',
  }));
}

function qChoice(
  id: string,
  guide: CharacterId,
  prompt: string,
  hint: string,
  correct: string,
  close: [string, string] | [string, string, string],
  domain: DistractorDomain,
  categoryTag: string,
  extra?: Partial<GameQuestion>
): GameQuestion {
  return makeRuledChoice(id, guide, prompt, hint, correct, close, domain, undefined, {
    categoryTag,
    ...extra,
  });
}

export const SD_LEVEL_NUMBERS = [1, 2, 3, 4, 5] as const;

export function getSdLevelQuestionCount(levelNumber: number): number {
  const lvl = Math.min(5, Math.max(1, Math.floor(levelNumber || 1)));
  return 15 + (lvl - 1) * 5;
}

export const SD_LEVEL_META: Record<
  number,
  { level: number; label: string; title: string; subtitle: string; questionCount: number }
> = {
  1: {
    level: 1,
    label: 'Level 1',
    title: 'Tahap Pengenalan',
    subtitle: '15 soal pilihan & cerita dasar yang seru',
    questionCount: 15,
  },
  2: {
    level: 2,
    label: 'Level 2',
    title: 'Tahap Latihan',
    subtitle: '20 soal terpadu dengan variasi materi baru',
    questionCount: 20,
  },
  3: {
    level: 3,
    label: 'Level 3',
    title: 'Tahap Tantangan',
    subtitle: '25 soal campuran hitung, bahasa, sains & logika',
    questionCount: 25,
  },
  4: {
    level: 4,
    label: 'Level 4',
    title: 'Tahap Mahir',
    subtitle: '30 soal pendalaman konsep & penalaran',
    questionCount: 30,
  },
  5: {
    level: 5,
    label: 'Level 5',
    title: 'Misi Puncak Juara',
    subtitle: '35 soal maraton paling lengkap & menantang',
    questionCount: 35,
  },
};

function diffTier(difficulty: DifficultyLevel): 0 | 1 | 2 | 3 {
  if (difficulty === 'mudah') return 0;
  if (difficulty === 'sedang') return 1;
  if (difficulty === 'sulit') return 2;
  return 3;
}

// =============================================================================
// KELAS 1 SD (KELAS RENDAH) — 82+ Soal Khusus SD Kelas 1
// =============================================================================
function buildGrade1SdQuestions(
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  const tier = diffTier(difficulty);
  const lvlBoost = Math.max(0, levelNumber - 1);
  const boost = tier * 2 + Math.floor(lvlBoost / 2);
  const qs: GameQuestion[] = [];

  // 14 soal Menambah (Penjumlahan Kelas 1, agak menantang dengan soal cerita & visual)
  const addVisuals: Array<{ item: string; token: VisualToken['type']; emoji?: string }> = [
    { item: 'apel', token: 'apple' },
    { item: 'bintang', token: 'star' },
    { item: 'pensil', token: 'emoji', emoji: '✏️' },
    { item: 'buku', token: 'emoji', emoji: '📘' },
    { item: 'kelereng', token: 'emoji', emoji: '⚪' },
  ];

  const addPairs: [number, number][] = [
    [3 + boost, 4], [5 + boost, 3], [6 + boost, 5], [4 + boost, 7],
    [7 + boost, 6], [8 + boost, 4], [9 + boost, 5], [6 + boost, 8],
    [7 + boost, 7], [8 + boost, 7], [9 + boost, 6], [5 + boost, 9],
    [10 + boost, 6], [8 + boost, 9],
  ];

  addPairs.forEach(([a, b], i) => {
    const sum = a + b;
    const vis = addVisuals[i % addVisuals.length];
    const isVisual = i < 6;
    const prompt = isVisual
      ? `Hitung hasil penjumlahan: ${a} ${vis.item} + ${b} ${vis.item} = ...`
      : i % 2 === 0
      ? `Di meja belajar ada ${a} ${vis.item}. Ibu meletakkan lagi ${b} ${vis.item}. Jumlah ${vis.item} sekarang adalah...`
      : `Berapakah hasil dari ${a} ditambah ${b}?`;
    qs.push(
      qChoice(
        `sd1_add_${i}`,
        'bimo',
        prompt,
        `Mulai dari bilangan ${a}, lalu hitung maju sebanyak ${b} langkah.`,
        `${sum}`,
        [`${sum + 1}`, `${Math.max(1, sum - 1)}`],
        'math',
        'Menambah',
        isVisual
          ? {
              kind: 'count',
              visualGroupA: makeTokens(Math.min(12, a), vis.token, vis.emoji),
              visualGroupB: makeTokens(Math.min(10, b), vis.token, vis.emoji),
              groupALabel: `${a} ${vis.item}`,
              groupBLabel: `+ ${b} ${vis.item}`,
            }
          : undefined
      )
    );
  });

  // 14 soal Mengurang (Pengurangan Kelas 1)
  const subPairs: [number, number][] = [
    [9 + boost, 4], [11 + boost, 5], [12 + boost, 4], [13 + boost, 6],
    [14 + boost, 5], [15 + boost, 7], [16 + boost, 8], [17 + boost, 9],
    [18 + boost, 7], [19 + boost, 8], [20 + boost, 6], [15 + boost, 9],
    [14 + boost, 7], [18 + boost, 9],
  ];

  const subTemplates = [
    (a: number, b: number) => `Ibu membeli ${a} jeruk, lalu dimakan keluarga ${b} jeruk. Sisa jeruk adalah...`,
    (a: number, b: number) => `Di kotak pensil ada ${a} pensil warna. Dipinjam teman ${b} pensil. Sisanya tinggal...`,
    (a: number, b: number) => `Hitung hasil pengurangan yang tepat: ${a} - ${b} = ...`,
    (a: number, b: number) => `Siti memiliki ${a} stiker bintang, lalu ${b} stiker ditempel di buku. Sisa stiker Siti adalah...`,
  ];

  subPairs.forEach(([a, b], i) => {
    const diff = a - b;
    qs.push(
      qChoice(
        `sd1_sub_${i}`,
        'bimo',
        subTemplates[i % subTemplates.length](a, b),
        `Hitung mundur dari ${a} sebanyak ${b} langkah.`,
        `${diff}`,
        [`${diff + 1}`, `${Math.max(0, diff - 1)}`],
        'math',
        'Mengurang'
      )
    );
  });

  // 12 soal Membaca, Huruf, Warna, Bilangan & Sekolah Kelas 1 (agak menantang)
  const lit1: GameQuestion[] = [
    qChoice('sd1_lit_1', 'luna', 'Manakah yang merupakan gabungan huruf VOKAL semua?', 'Huruf vokal terdiri atas A, I, U, E, O.', 'A, I, U', ['A, B, C', 'E, K, O', 'B, D, U'], 'bahasa', 'Huruf Vokal'),
    qChoice('sd1_lit_2', 'luna', 'Huruf KONSONAN pertama pada kata "SEKOLAH" adalah...', 'Huruf S bukan huruf vokal.', 'S', ['E', 'O', 'A'], 'bahasa', 'Konsonan'),
    qChoice('sd1_lit_3', 'luna', 'Berapa jumlah suku kata pada kata "ME-JA-KU"?', 'Tepuk tangan tiap suku kata: ME (1), JA (2), KU (3).', '3 suku kata', ['2 suku kata', '4 suku kata'], 'bahasa', 'Suku Kata'),
    qChoice('sd1_lit_4', 'luna', 'Kata yang berakhiran suku kata "-KU" seperti kata "BU-KU" adalah...', 'Cari kata yang bagian belakangnya berbunyi KU.', 'PA-KU', ['BO-LA', 'ME-JA', 'TO-PI'], 'bahasa', 'Membaca'),
    {
      id: 'sd1_lit_5',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "BUKU"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata BUKU!',
      hint: 'Dimulai huruf B - U - K - U.',
      mainVisual: { type: 'emoji', emoji: '📖', label: 'Buku', size: 'lg' },
      targetWord: 'BUKU',
      scrambledLetters: ['K', 'B', 'U', 'U'],
    },
    {
      id: 'sd1_lit_6',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "MEJA"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata MEJA!',
      hint: 'M - E - J - A.',
      mainVisual: { type: 'emoji', emoji: '🪑', label: 'Tempat Menulis', size: 'lg' },
      targetWord: 'MEJA',
      scrambledLetters: ['J', 'M', 'A', 'E'],
    },
    qChoice('sd1_geo_1', 'kapten', 'Bangun datar yang memiliki 3 sisi dan 3 titik sudut adalah...', 'Bentuknya lancip seperti atap rumah.', 'Segitiga', ['Persegi', 'Lingkaran', 'Persegi panjang'], 'geometri', 'Bangun Datar', {
      mainVisual: { type: 'shape', shape: 'triangle', color: '#F59E0B', size: 'lg' },
    }),
    qChoice('sd1_geo_2', 'kapten', 'Papan tulis kelas yang sisi atas dan bawahnya lebih panjang dari sisi kiri dan kanannya berbentuk...', 'Dua sisi panjang dan dua sisi pendek.', 'Persegi panjang', ['Persegi', 'Lingkaran', 'Segitiga'], 'geometri', 'Bangun Datar'),
    qChoice('sd1_cmp_1', 'sulo', 'Urutan bilangan berikut dari yang TERKECIL ke TERBESAR adalah: 14, 9, 17, 11', 'Cari angka paling kecil dulu (9), lalu 11, 14, 17.', '9, 11, 14, 17', ['9, 14, 11, 17', '17, 14, 11, 9', '11, 9, 14, 17'], 'math', 'Urutan Bilangan'),
    qChoice('sd1_cmp_2', 'bimo', 'Bilangan yang berada tepat di antara 15 dan 17 adalah...', 'Setelah 15 sebelum 17.', '16', ['14', '18'], 'math', 'Bilangan'),
    qChoice('sd1_clr_1', 'sulo', 'Jika warna MERAH dicampur warna KUNING akan menghasilkan warna...', 'Warnanya seperti kulit buah jeruk.', 'Oranye (Jingga)', ['Hijau', 'Ungu', 'Cokelat tua'], 'geometri', 'Warna'),
    qChoice('sd1_ppkn_1', 'kapten', 'Sebelum masuk ruang kelas saat bel berbunyi, siswa kelas 1 sebaiknya...', 'Menunjukkan sikap tertib dan disiplin di sekolah.', 'Berbaris rapi di depan kelas bersama teman', ['Berlarian saling mendorong di pintu', 'Berteriak keras di koridor sekolah', 'Tetap bermain di lapangan setelah bel berhenti'], 'ips', 'Tata Tertib'),
  ];
  qs.push(...lit1);

  // 10 soal Benar atau Salah (Interlude)
  const tf1: GameQuestion[] = [
    makeTrueFalse('sd1_tf_1', 'bimo', 'Hasil penjumlahan 7 + 6 sama dengan 13.', true, 'Hitung 7 + 3 = 10, lalu tambah 3 lagi menjadi 13.'),
    makeTrueFalse('sd1_tf_2', 'bimo', 'Hasil pengurangan 15 - 6 sama dengan 8.', false, '15 dikurangi 6 hasilnya 9, bukan 8.'),
    makeTrueFalse('sd1_tf_3', 'luna', 'Huruf U dan O termasuk dalam kelompok huruf vokal.', true, 'Huruf vokal ada lima yaitu A, I, U, E, O.'),
    makeTrueFalse('sd1_tf_4', 'kapten', 'Bangun datar lingkaran memiliki empat buah titik sudut.', false, 'Lingkaran hanya memiliki sisi lengkung dan tidak punya titik sudut.'),
    makeTrueFalse('sd1_tf_5', 'bimo', 'Bilangan 18 lebih besar daripada bilangan 15.', true, 'Saat berhitung, angka 18 muncul setelah angka 15.'),
    makeTrueFalse('sd1_tf_6', 'sulo', 'Warna bendera negara Indonesia adalah Merah di atas dan Putih di bawah.', true, 'Merah berarti berani dan Putih berarti suci.'),
    makeTrueFalse('sd1_tf_7', 'luna', 'Kata "BOLA" dimulai dengan huruf D.', false, 'Kata BOLA diawali huruf B, bukan D.'),
    makeTrueFalse('sd1_tf_8', 'bimo', 'Jika 9 kue dimakan 4 kue, maka sisa kue tinggal 5 kue.', true, '9 - 4 = 5.'),
    makeTrueFalse('sd1_tf_9', 'kapten', 'Membuang bungkus makanan di laci meja kelas adalah kebiasaan baik.', false, 'Sampah harus dibuang ke tempat sampah agar kelas bersih.'),
    makeTrueFalse('sd1_tf_10', 'bimo', 'Bilangan sebelum angka 12 saat menghitung mundur adalah 11.', true, '12 mundur 1 langkah adalah 11.'),
  ];
  qs.push(...tf1);

  // 32 soal tambahan Kelas 1 SD (Menghitung, Pola, Waktu, IPA, Bahasa, Urutan, Word Build, Benar/Salah)
  const extraMath1: GameQuestion[] = [
    qChoice('sd1_ext_m1', 'bimo', `Hitung hasil penjumlahan tiga bilangan: ${2 + tier} + ${3 + lvlBoost} + 4 = ...`, 'Jumlahkan dua bilangan depan dulu, lalu tambahkan 4.', `${2 + tier + 3 + lvlBoost + 4}`, [`${2 + tier + 3 + lvlBoost + 3}`, `${2 + tier + 3 + lvlBoost + 5}`], 'math', 'Penjumlahan 3 Bilangan'),
    qChoice('sd1_ext_m2', 'bimo', `Ada ${11 + boost} burung di ranting pohon, lalu ${4 + tier} burung terbang pergi. Burung yang tersisa adalah...`, 'Kurangkan burung yang terbang dari jumlah awal.', `${11 + boost - (4 + tier)} ekor`, [`${11 + boost - (4 + tier) + 1} ekor`, `${11 + boost - (4 + tier) - 1} ekor`], 'math', 'Mengurang'),
    qChoice('sd1_ext_m3', 'bimo', 'Bilangan genap yang berada tepat setelah angka 14 adalah...', 'Bilangan genap meloncat 2: 12, 14, 16...', '16', ['15', '18'], 'math', 'Bilangan Genap'),
    qChoice('sd1_ext_m4', 'bimo', 'Bilangan ganjil yang berada tepat sebelum angka 13 adalah...', 'Bilangan ganjil meloncat 2: 9, 11, 13...', '11', ['12', '9'], 'math', 'Bilangan Ganjil'),
    qChoice('sd1_ext_m5', 'bimo', `Ayah memetik ${6 + tier} mangga dan Kakak memetik ${7 + lvlBoost} mangga. Jika digabung lalu dimakan 3 mangga, sisanya adalah...`, 'Jumlahkan dulu semua mangga, lalu kurangi 3.', `${6 + tier + 7 + lvlBoost - 3} mangga`, [`${6 + tier + 7 + lvlBoost - 2} mangga`, `${6 + tier + 7 + lvlBoost} mangga`], 'math', 'Hitung Campuran'),
    qChoice('sd1_ext_m6', 'bimo', 'Puluhan dari bilangan 19 adalah...', 'Angka di depan pada 19 bernilai 1 puluhan (10).', '1 puluhan (10)', ['9 puluhan (90)', '10 puluhan (100)', '2 puluhan (20)'], 'math', 'Nilai Tempat'),
    qChoice('sd1_ext_m7', 'bimo', 'Manakah perbandingan yang BENAR antara dua bilangan ini?', 'Angka yang lebih kanan saat berhitung nilainya lebih besar.', '17 lebih besar dari 13', ['13 lebih besar dari 17', '15 lebih kecil dari 12', '19 sama dengan 16'], 'math', 'Perbandingan'),
    qChoice('sd1_ext_m8', 'bimo', 'Lanjutkan pola bilangan loncat 2 berikut: 4, 6, 8, 10, ...', 'Setiap langkah bertambah 2.', '12', ['11', '14'], 'math', 'Pola Bilangan'),
    qChoice('sd1_ext_m9', 'bimo', 'Lanjutkan pola bilangan hitung mundur: 18, 16, 14, 12, ...', 'Setiap langkah berkurang 2.', '10', ['11', '8'], 'math', 'Pola Bilangan'),
    qChoice('sd1_ext_m10', 'kapten', 'Benda di kelas yang berbentuk LINGKARAN adalah...', 'Memiliki sisi melengkung tanpa sudut.', 'Jam dinding bulat', ['Buku gambar', 'Papan tulis', 'Penggaris segitiga'], 'geometri', 'Bentuk Benda'),
    qChoice('sd1_ext_m11', 'sulo', 'Jika warna BIRU dicampur warna KUNING, maka akan menghasilkan warna...', 'Warnanya seperti daun pepohonan segar.', 'Hijau', ['Ungu', 'Oranye', 'Merah muda'], 'geometri', 'Warna'),
    qChoice('sd1_ext_m12', 'sulo', 'Jika warna MERAH dicampur warna BIRU, maka akan menghasilkan warna...', 'Warnanya seperti buah anggur ungu.', 'Ungu', ['Hijau', 'Jingga', 'Cokelat muda'], 'geometri', 'Warna'),
  ];
  qs.push(...extraMath1);

  const extraLitSci1: GameQuestion[] = [
    qChoice('sd1_ext_l1', 'luna', 'Huruf vokal yang ada pada kata "BUNGA" adalah...', 'Cek satu per satu huruf B-U-N-G-A.', 'U dan A', ['B dan N', 'U dan G', 'A dan N'], 'bahasa', 'Huruf Vokal'),
    qChoice('sd1_ext_l2', 'luna', 'Kata yang berima (bunyi akhir mirip) dengan kata "SAPI" adalah...', 'Akhirannya berbunyi -PI.', 'TOPI', ['KUDA', 'BAJU', 'MEJA'], 'bahasa', 'Rima Kata'),
    qChoice('sd1_ext_l3', 'luna', 'Kalimat sapaan yang sopan saat bertemu Ibu Guru di pagi hari adalah...', 'Ucapkan salam sesuai waktu pagi dengan ramah.', 'Selamat pagi, Bu Guru!', ['Selamat malam, Bu Guru!', 'Minggir saya mau lewat!', 'Diam saja dan langsung duduk'], 'bahasa', 'Sapaan Sopan'),
    qChoice('sd1_ext_l4', 'luna', 'Jumlah huruf pada kata "SEKOLAH" adalah...', 'Hitung: S-E-K-O-L-A-H.', '7 huruf', ['6 huruf', '8 huruf'], 'bahasa', 'Mengenal Huruf'),
    {
      id: 'sd1_ext_wb1',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "BOLA"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata BOLA!',
      hint: 'B - O - L - A.',
      mainVisual: { type: 'emoji', emoji: '⚽', label: 'Mainan Bundar', size: 'lg' },
      targetWord: 'BOLA',
      scrambledLetters: ['L', 'B', 'A', 'O'],
    },
    {
      id: 'sd1_ext_wb2',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "TOPI"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata TOPI!',
      hint: 'T - O - P - I.',
      mainVisual: { type: 'emoji', emoji: '🧢', label: 'Dipakai di Kepala', size: 'lg' },
      targetWord: 'TOPI',
      scrambledLetters: ['P', 'T', 'I', 'O'],
    },
    {
      id: 'sd1_ext_wb3',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "APEL"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata APEL!',
      hint: 'A - P - E - L.',
      mainVisual: { type: 'emoji', emoji: '🍎', label: 'Buah Segar', size: 'lg' },
      targetWord: 'APEL',
      scrambledLetters: ['E', 'A', 'L', 'P'],
    },
    {
      id: 'sd1_ext_seq1',
      kind: 'sequence',
      guideCharacter: 'bimo',
      categoryTag: 'Urutkan Bilangan',
      prompt: 'Urutkan bilangan berikut dari yang TERKECIL ke TERBESAR!',
      spokenPrompt: 'Urutkan bilangan dari yang terkecil ke terbesar!',
      hint: 'Mulai dari angka yang paling kecil.',
      sequenceSteps: [
        { id: 's1', label: 'Angka 8', visual: { type: 'star', label: '8' }, correctOrder: 1 },
        { id: 's2', label: 'Angka 13', visual: { type: 'star', label: '13' }, correctOrder: 2 },
        { id: 's3', label: 'Angka 19', visual: { type: 'star', label: '19' }, correctOrder: 3 },
      ],
    },
    {
      id: 'sd1_ext_seq2',
      kind: 'sequence',
      guideCharacter: 'kapten',
      categoryTag: 'Urutan Kegiatan',
      prompt: 'Urutkan kegiatan pagi sebelum berangkat ke sekolah dengan benar!',
      spokenPrompt: 'Urutkan kegiatan pagi sebelum berangkat sekolah!',
      hint: 'Bangun tidur dahulu, sarapan, lalu berangkat.',
      sequenceSteps: [
        { id: 'p1', label: 'Bangun & Mandi', visual: { type: 'emoji', emoji: '🌅' }, correctOrder: 1 },
        { id: 'p2', label: 'Sarapan Pagi', visual: { type: 'emoji', emoji: '🍽️' }, correctOrder: 2 },
        { id: 'p3', label: 'Berangkat Sekolah', visual: { type: 'emoji', emoji: '🎒' }, correctOrder: 3 },
      ],
    },
    qChoice('sd1_ext_s1', 'sulo', 'Bagian tubuh manusia yang digunakan untuk mendengar suara adalah...', 'Terletak di samping kiri dan kanan kepala.', 'Telinga', ['Mata', 'Hidung', 'Lidah'], 'ipa', 'Pancaindra'),
    qChoice('sd1_ext_s2', 'sulo', 'Kita merasakan manisnya buah mangga dan asinnya garam menggunakan indra...', 'Berada di dalam mulut.', 'Lidah', ['Kulit', 'Hidung', 'Telinga'], 'ipa', 'Pancaindra'),
    qChoice('sd1_ext_s3', 'sulo', 'Agar gigi tetap sehat dan tidak berlubang, kita rajin menggosok gigi setelah makan dan sebelum...', 'Dilakukan pada malam hari.', 'Tidur malam', ['Bermain bola', 'Minum air putih', 'Membaca buku'], 'ipa', 'Kebersihan Diri'),
    qChoice('sd1_ext_s4', 'sulo', 'Waktu saat matahari terbit di sebelah timur dan udara terasa sejuk adalah...', 'Waktunya siswa berangkat ke sekolah.', 'Pagi hari', ['Siang hari', 'Sore hari', 'Malam hari'], 'ipa', 'Waktu'),
    qChoice('sd1_ext_p1', 'kapten', 'Lambang negara Indonesia adalah Garuda Pancasila yang di dadanya terdapat perisai berisi...', 'Ada 5 lambang sila Pancasila.', 'Lima simbol sila Pancasila', ['Tiga warna pelangi', 'Peta benua Eropa', 'Gambar bendera asing'], 'ips', 'PPKn'),
    qChoice('sd1_ext_p2', 'kapten', 'Jika kita tidak sengaja menjatuhkan pensil milik teman, sebaiknya kita segera...', 'Sikap jujur dan bertanggung jawab.', 'Mengambilkannya dan meminta maaf', ['Menyembunyikannya di dalam tas', 'Membiarkannya jatuh di lantai', 'Menyalahkan teman di sebelah'], 'ips', 'Sikap Baik'),
    makeTrueFalse('sd1_ext_tf1', 'bimo', 'Angka 14 lebih kecil daripada angka 19.', true, '14 muncul lebih dahulu sebelum 19.'),
    makeTrueFalse('sd1_ext_tf2', 'luna', 'Kata "RUMAH" memiliki 2 huruf vokal, yaitu U dan A.', true, 'Huruf pada RUMAH adalah R-U-M-A-H, vokalnya U dan A.'),
    makeTrueFalse('sd1_ext_tf3', 'sulo', 'Matahari terbit di sebelah barat pada pagi hari.', false, 'Matahari terbit di sebelah timur dan terbenam di sebelah barat.'),
    makeTrueFalse('sd1_ext_tf4', 'bimo', 'Hasil penjumlahan 8 + 8 adalah 17.', false, '8 + 8 = 16, bukan 17.'),
    makeTrueFalse('sd1_ext_tf5', 'kapten', 'Bangun segitiga memiliki 3 sisi dan 3 titik sudut.', true, 'Kata "segi-tiga" berarti mempunyai 3 sisi dan 3 sudut.'),
  ];
  qs.push(...extraLitSci1);

  return qs;
}

// =============================================================================
// KELAS 2 SD (KELAS RENDAH) — 82+ Soal Khusus SD Kelas 2
// =============================================================================
function buildGrade2SdQuestions(
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  const tier = diffTier(difficulty);
  const lvlBoost = Math.max(0, levelNumber - 1);
  const offset = tier * 5 + lvlBoost * 2;
  const qs: GameQuestion[] = [];

  // 10 soal Penjumlahan 2 angka
  const addCases: [number, number][] = [
    [14 + offset, 15], [18 + offset, 17], [23 + offset, 19], [27 + offset, 16],
    [34 + offset, 18], [29 + offset, 24], [36 + offset, 17], [42 + offset, 19],
    [25 + offset, 28], [38 + offset, 26],
  ];
  addCases.forEach(([a, b], i) => {
    const sum = a + b;
    qs.push(
      qChoice(
        `sd2_add_${i}`,
        'bimo',
        i % 3 === 0
          ? `Di ruang kelas 2A ada ${a} siswa dan kelas 2B ada ${b} siswa. Jumlah seluruh siswa kelas 2 adalah...`
          : `Hitung hasil penjumlahan bersusun: ${a} + ${b} = ...`,
        'Jumlahkan angka satuan terlebih dahulu; jika lebih dari 9, simpan 1 ke puluhan.',
        `${sum}`,
        [`${sum + 2}`, `${sum - 10}`],
        'math',
        'Penjumlahan'
      )
    );
  });

  // 10 soal Pengurangan 2 angka (dengan meminjam agar sedikit lebih menantang)
  const subCases: [number, number][] = [
    [32 + offset, 15], [41 + offset, 17], [53 + offset, 18], [60 + offset, 24],
    [45 + offset, 19], [52 + offset, 27], [64 + offset, 28], [71 + offset, 35],
    [50 + offset, 23], [63 + offset, 29],
  ];
  subCases.forEach(([a, b], i) => {
    const diff = a - b;
    qs.push(
      qChoice(
        `sd2_sub_${i}`,
        'bimo',
        i % 3 === 0
          ? `Perpustakaan SD memiliki ${a} buku cerita. Sebanyak ${b} buku sedang dipinjam siswa. Sisa buku di rak adalah...`
          : `Hitung hasil pengurangan: ${a} - ${b} = ...`,
        'Jika satuan atas lebih kecil dari satuan bawah, pinjam 1 puluhan (10) dari angka di depannya.',
        `${diff}`,
        [`${diff + 4}`, `${diff + 10}`],
        'math',
        'Pengurangan'
      )
    );
  });

  // 10 soal Nilai Tempat, Perkalian Awal & Pembagian Sederhana
  const num2: GameQuestion[] = [
    qChoice('sd2_np_1', 'bimo', 'Pada bilangan 74, angka 7 menempati nilai tempat...', 'Angka sebelah kiri pada bilangan 2 angka adalah puluhan.', 'Puluhan (70)', ['Satuan (7)', 'Ratusan (700)', 'Ribuan (7.000)'], 'math', 'Nilai Tempat'),
    qChoice('sd2_np_2', 'bimo', 'Bilangan yang tersusun dari 6 puluhan dan 9 satuan adalah...', '6 puluhan = 60, ditambah 9.', '69', ['96', '609', '79'], 'math', 'Nilai Tempat'),
    qChoice('sd2_mul_1', 'bimo', 'Bentuk perkalian dari penjumlahan berulang 6 + 6 + 6 + 6 adalah...', 'Ada 4 buah angka 6 yang dijumlahkan.', '4 × 6 = 24', ['6 × 6 = 36', '4 × 4 = 16', '3 × 6 = 18'], 'math', 'Perkalian Awal'),
    qChoice('sd2_mul_2', 'bimo', 'Ibu meletakkan 5 piring kue. Setiap piring berisi 4 potong kue. Jumlah kue seluruhnya adalah...', '5 × 4 = 4 + 4 + 4 + 4 + 4.', '20 potong kue', ['16 potong kue', '24 potong kue'], 'math', 'Perkalian Awal'),
    qChoice('sd2_mul_3', 'bimo', 'Hasil perkalian dari 3 × 7 adalah...', '7 + 7 + 7.', '21', ['18', '24'], 'math', 'Perkalian Awal'),
    qChoice('sd2_mul_4', 'bimo', 'Sebanyak 18 pensil dibagikan sama rata kepada 3 anak. Setiap anak mendapat...', '18 ÷ 3 sama dengan berapa?', '6 pensil', ['5 pensil', '9 pensil'], 'math', 'Pembagian Awal'),
    qChoice('sd2_time_1', 'kapten', 'Jarum pendek jam menunjuk angka 9 dan jarum panjang tepat di angka 12. Sekarang pukul...', 'Jarum panjang di angka 12 artinya tepat.', 'Pukul 09.00', ['Pukul 12.09', 'Pukul 08.30', 'Pukul 09.30'], 'math', 'Waktu & Jam'),
    qChoice('sd2_time_2', 'kapten', 'Jika hari ini hari Kamis, maka dua hari lagi adalah hari...', 'Hitung maju: Jumat (1), Sabtu (2).', 'Sabtu', ['Jumat', 'Minggu', 'Rabu'], 'math', 'Nama Hari'),
    qChoice('sd2_uang_1', 'bimo', 'Dua lembar uang Rp2.000 ditambah satu keping uang Rp1.000 nilainya adalah...', '2.000 + 2.000 + 1.000.', 'Rp5.000', ['Rp4.000', 'Rp6.000'], 'math', 'Uang Rupiah'),
    qChoice('sd2_ukur_1', 'sulo', 'Alat ukur yang paling tepat digunakan untuk mengukur panjang buku tulis adalah...', 'Panjangnya hanya sekitar 20 cm.', 'Penggaris', ['Timbangan beras', 'Jam dinding', 'Termometer'], 'math', 'Pengukuran'),
  ];
  qs.push(...num2);

  // 10 soal Bahasa Indonesia, Bangun Datar & PPKn Kelas 2
  const langGeo2: GameQuestion[] = [
    qChoice('sd2_b1', 'luna', 'Tanda baca yang tepat di akhir kalimat tanya "Kapan upacara dimulai..." adalah...', 'Kalimat tanya memakai tanda tanya.', 'Tanda tanya (?)', ['Tanda seru (!)', 'Tanda titik (.)', 'Tanda koma (,)'], 'bahasa', 'Tanda Baca'),
    qChoice('sd2_b2', 'luna', 'Penulisan huruf kapital yang benar pada kalimat berikut adalah...', 'Awal kalimat dan nama orang memakai huruf besar.', 'Edo dan Lani menyapu halaman sekolah.', ['edo dan lani menyapu halaman sekolah.', 'Edo dan Lani Menyapu Halaman sekolah.', 'Edo dan lani menyapu Halaman Sekolah.'], 'bahasa', 'Huruf Kapital'),
    qChoice('sd2_b3', 'luna', 'Lawan kata (antonim) dari kata "RAJIN" adalah...', 'Kebalikan dari sifat tekun.', 'Malas', ['Cerdas', 'Cepat', 'Tekun'], 'bahasa', 'Antonim'),
    qChoice('sd2_b4', 'luna', 'Persamaan arti (sinonim) dari kata "INDAH" adalah...', 'Contohnya pemandangan taman bunga.', 'Cantik / Elok', ['Buruk', 'Kotor', 'Kusam'], 'bahasa', 'Sinonim'),
    {
      id: 'sd2_b5',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf-huruf berikut menjadi kata "KELAS"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata KELAS!',
      hint: 'K - E - L - A - S.',
      mainVisual: { type: 'emoji', emoji: '🏫', label: 'Ruang Belajar', size: 'lg' },
      targetWord: 'KELAS',
      scrambledLetters: ['S', 'K', 'A', 'E', 'L'],
    },
    {
      id: 'sd2_b6',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf-huruf berikut menjadi kata "PENSIL"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata PENSIL!',
      hint: 'P - E - N - S - I - L.',
      mainVisual: { type: 'emoji', emoji: '✏️', label: 'Alat Menulis', size: 'lg' },
      targetWord: 'PENSIL',
      scrambledLetters: ['N', 'P', 'L', 'E', 'I', 'S'],
    },
    qChoice('sd2_g1', 'kapten', 'Bangun datar yang memiliki 4 sisi SAMA PANJANG dan 4 sudut siku-siku adalah...', 'Keempat sisinya berukuran sama persis.', 'Persegi', ['Persegi panjang', 'Segitiga', 'Trapesium'], 'geometri', 'Bangun Datar'),
    qChoice('sd2_g2', 'kapten', 'Banyak rusuk pada bangun ruang kubus kotak kapur adalah...', '4 di bawah, 4 di atas, dan 4 garis tegak.', '12 rusuk', ['6 rusuk', '8 rusuk'], 'geometri', 'Bangun Ruang'),
    qChoice('sd2_p1', 'kapten', 'Saat melihat teman terjatuh di halaman sekolah, sikap yang paling tepat adalah...', 'Menunjukkan kepedulian antarteman.', 'Segera menolong dan membantunya berdiri', ['Menertawakannya bersama teman lain', 'Pura-pura tidak melihat dan pergi', 'Memarahinya karena berlari'], 'ips', 'Kerukunan'),
    qChoice('sd2_p2', 'sulo', 'Bunyi sila pertama Pancasila yang berlambang Bintang adalah...', 'Berhubungan dengan keimanan kepada Tuhan.', 'Ketuhanan Yang Maha Esa', ['Kemanusiaan yang Adil dan Beradab', 'Persatuan Indonesia', 'Keadilan Sosial bagi Seluruh Rakyat Indonesia'], 'ips', 'Pancasila'),
  ];
  qs.push(...langGeo2);

  // 10 soal Benar / Salah Kelas 2
  const tf2: GameQuestion[] = [
    makeTrueFalse('sd2_tf_1', 'bimo', 'Pada bilangan 58, angka 8 memiliki nilai tempat satuan.', true, 'Angka di sebelah kanan pada bilangan dua angka adalah satuan.'),
    makeTrueFalse('sd2_tf_2', 'bimo', 'Hasil dari 4 × 5 sama dengan 5 + 5 + 5.', false, '4 × 5 artinya 5 + 5 + 5 + 5 = 20, bukan 15.'),
    makeTrueFalse('sd2_tf_3', 'bimo', '1 jam terdiri atas 60 menit.', true, 'Satu putaran jarum menit pada jam adalah 60 menit.'),
    makeTrueFalse('sd2_tf_4', 'luna', 'Kalimat perintah diakhiri dengan tanda seru (!).', true, 'Contoh: "Tutuplah pintu kelas itu!" memakai tanda seru.'),
    makeTrueFalse('sd2_tf_5', 'kapten', 'Bangun datar segitiga memiliki 4 buah sisi.', false, 'Segitiga hanya memiliki 3 sisi dan 3 sudut.'),
    makeTrueFalse('sd2_tf_6', 'bimo', 'Hasil pengurangan 40 - 16 adalah 24.', true, '40 - 10 = 30, lalu 30 - 6 = 24.'),
    makeTrueFalse('sd2_tf_7', 'luna', 'Nama hari dan bulan harus diawali dengan huruf kecil.', false, 'Nama hari (Senin) dan bulan (Januari) wajib diawali huruf kapital.'),
    makeTrueFalse('sd2_tf_8', 'sulo', 'Hewan kucing berkembang biak dengan cara melahirkan.', true, 'Kucing termasuk mamalia yang menyusui anaknya.'),
    makeTrueFalse('sd2_tf_9', 'bimo', 'Bilangan 84 lebih kecil daripada bilangan 79.', false, '8 puluhan lebih besar dari 7 puluhan, jadi 84 > 79.'),
    makeTrueFalse('sd2_tf_10', 'kapten', 'Piket membersihkan kelas bersama teman adalah contoh kerja sama yang baik.', true, 'Bekerja sama membuat pekerjaan cepat selesai dan kelas bersih.'),
  ];
  qs.push(...tf2);

  // 32 soal tambahan Kelas 2 SD
  const mulA = 4 + tier;
  const mulB = 6 + (lvlBoost % 3);
  const extra2: GameQuestion[] = [
    qChoice('sd2_ext_m1', 'bimo', `Hasil perkalian ${mulA} × ${mulB} adalah...`, `Hitung penjumlahan berulang ${mulB} sebanyak ${mulA} kali.`, `${mulA * mulB}`, [`${mulA * mulB + mulA}`, `${mulA * mulB - mulB}`], 'math', 'Perkalian'),
    qChoice('sd2_ext_m2', 'bimo', `Sebanyak ${6 * (3 + tier)} permen dibagikan rata kepada ${3 + tier} anak. Setiap anak menerima...`, `Bagi jumlah permen dengan banyaknya anak.`, '6 permen', ['5 permen', '8 permen'], 'math', 'Pembagian'),
    qChoice('sd2_ext_m3', 'bimo', `Hitung hasil operasi campuran: (18 + ${12 + tier * 2}) - 9 = ...`, 'Kerjakan penjumlahan di dalam kurung dulu, lalu kurangi 9.', `${18 + 12 + tier * 2 - 9}`, [`${18 + 12 + tier * 2}`, `${18 + 12 + tier * 2 - 11}`], 'math', 'Hitung Campuran'),
    qChoice('sd2_ext_m4', 'bimo', 'Bilangan 348 dibaca...', '3 ratusan, 4 puluhan, 8 satuan.', 'Tiga ratus empat puluh delapan', ['Tiga ratus delapan puluh empat', 'Empat ratus tiga puluh delapan', 'Tiga puluh empat delapan'], 'math', 'Bilangan Ratusan'),
    qChoice('sd2_ext_m5', 'bimo', 'Urutkan bilangan berikut dari yang TERBESAR: 145, 182, 139, 164', 'Bandingkan angka puluhannya: 8, 6, 4, 3.', '182, 164, 145, 139', ['139, 145, 164, 182', '182, 145, 164, 139', '164, 182, 145, 139'], 'math', 'Urutan Bilangan'),
    qChoice('sd2_ext_m6', 'bimo', 'Panjang pita Lani 2 meter. Dalam satuan sentimeter (cm), panjang pita Lani adalah...', '1 meter = 100 cm.', '200 cm', ['20 cm', '2.000 cm'], 'math', 'Satuan Panjang'),
    qChoice('sd2_ext_m7', 'bimo', 'Ibu membeli 1 kg telur dan 500 gram tepung. Berat total belanjaan Ibu dalam gram adalah...', '1 kg = 1.000 gram, lalu ditambah 500 gram.', '1.500 gram', ['600 gram', '1.050 gram'], 'math', 'Satuan Berat'),
    qChoice('sd2_ext_m8', 'bimo', 'Uang Rp10.000 jika ditukar dengan pecahan uang Rp2.000 akan mendapatkan...', '10.000 ÷ 2.000.', '5 lembar', ['4 lembar', '6 lembar'], 'math', 'Uang Rupiah'),
    qChoice('sd2_ext_m9', 'kapten', 'Jarum pendek jam menunjuk antara angka 3 dan 4, jarum panjang menunjuk angka 6. Sekarang pukul...', 'Jarum panjang di angka 6 berarti lewat 30 menit.', 'Pukul 03.30', ['Pukul 04.30', 'Pukul 03.06', 'Pukul 06.15'], 'math', 'Waktu & Jam'),
    qChoice('sd2_ext_m10', 'bimo', 'Dalam satu minggu terdapat 7 hari. Jumlah hari dalam 3 minggu adalah...', '3 × 7 hari.', '21 hari', ['14 hari', '24 hari'], 'math', 'Kalender'),
    qChoice('sd2_ext_m11', 'bimo', 'Sebuah bilangan jika dikalikan 5 hasilnya 35. Bilangan tersebut adalah...', '35 ÷ 5 = ...', '7', ['6', '8'], 'math', 'Perkalian & Pembagian'),
    qChoice('sd2_ext_m12', 'kapten', 'Banyak titik sudut pada bangun ruang balok adalah...', '4 sudut di bagian atas dan 4 sudut di bagian bawah.', '8 titik sudut', ['6 titik sudut', '12 titik sudut'], 'geometri', 'Bangun Ruang'),
    qChoice('sd2_ext_b1', 'luna', 'Kalimat ajakan yang santun di bawah ini adalah...', 'Biasanya memakai kata "Ayo" atau "Mari".', 'Ayo kita menjaga kebersihan taman sekolah bersama!', ['Siapa yang membuang sampah di taman sekolah?', 'Jangan pernah menginjak rumput taman sekolah!', 'Taman sekolah ini ditanami berbagai bunga.'], 'bahasa', 'Kalimat Ajakan'),
    qChoice('sd2_ext_b2', 'luna', 'Antonim (lawan kata) dari kata "BERAT" adalah...', 'Benda yang mudah diangkat tanpa tenaga besar.', 'Ringan', ['Kuat', 'Padat', 'Besar'], 'bahasa', 'Antonim'),
    qChoice('sd2_ext_b3', 'luna', 'Sinonim (persamaan kata) dari kata "GEMBIRA" adalah...', 'Perasaan hati yang senang sekali.', 'Bahagia / Senang', ['Sedih', 'Gelisah', 'Murung'], 'bahasa', 'Sinonim'),
    qChoice('sd2_ext_b4', 'luna', 'Kata tanya untuk menanyakan WAKTU terjadinya suatu peristiwa adalah...', 'Contoh: "... kita mulai kerja bakti?"', 'Kapan', ['Siapa', 'Di mana', 'Mengapa'], 'bahasa', 'Kata Tanya'),
    {
      id: 'sd2_ext_wb1',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "SEKOLAH"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata SEKOLAH!',
      hint: 'S - E - K - O - L - A - H.',
      mainVisual: { type: 'emoji', emoji: '🏫', label: 'Tempat Belajar', size: 'lg' },
      targetWord: 'SEKOLAH',
      scrambledLetters: ['K', 'S', 'O', 'E', 'H', 'L', 'A'],
    },
    {
      id: 'sd2_ext_wb2',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "BERSIH"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata BERSIH!',
      hint: 'B - E - R - S - I - H.',
      mainVisual: { type: 'emoji', emoji: '🧹', label: 'Bebas Kotoran', size: 'lg' },
      targetWord: 'BERSIH',
      scrambledLetters: ['R', 'B', 'I', 'E', 'H', 'S'],
    },
    {
      id: 'sd2_ext_seq1',
      kind: 'sequence',
      guideCharacter: 'bimo',
      categoryTag: 'Urutkan Nilai Uang',
      prompt: 'Urutkan pecahan uang berikut dari yang PALING KECIL ke PALING BESAR!',
      spokenPrompt: 'Urutkan nilai uang dari paling kecil ke paling besar!',
      hint: 'Rp1.000 paling kecil, lalu Rp2.000, lalu Rp5.000.',
      sequenceSteps: [
        { id: 'u1', label: 'Rp1.000', visual: { type: 'coin', label: '1rb' }, correctOrder: 1 },
        { id: 'u2', label: 'Rp2.000', visual: { type: 'coin', label: '2rb' }, correctOrder: 2 },
        { id: 'u3', label: 'Rp5.000', visual: { type: 'coin', label: '5rb' }, correctOrder: 3 },
      ],
    },
    {
      id: 'sd2_ext_seq2',
      kind: 'sequence',
      guideCharacter: 'sulo',
      categoryTag: 'Pertumbuhan Tanaman',
      prompt: 'Urutkan tahap tumbuhnya tanaman kacang dari awal!',
      spokenPrompt: 'Urutkan pertumbuhan tanaman dari biji hingga berdaun!',
      hint: 'Dimulai dari biji, kecambah bertunas, lalu tanaman berdaun.',
      sequenceSteps: [
        { id: 't1', label: 'Biji Ditanam', visual: { type: 'emoji', emoji: '🫘' }, correctOrder: 1 },
        { id: 't2', label: 'Tumbuh Tunas', visual: { type: 'emoji', emoji: '🌱' }, correctOrder: 2 },
        { id: 't3', label: 'Berdaun Lebat', visual: { type: 'emoji', emoji: '🌿' }, correctOrder: 3 },
      ],
    },
    qChoice('sd2_ext_i1', 'sulo', 'Benda cair seperti air apabila dituangkan ke dalam gelas maka bentuknya akan...', 'Sifat benda cair selalu mengikuti wadahnya.', 'Menyerupai bentuk gelas', ['Tetap seperti bentuk botol', 'Menjadi padat seperti es', 'Menghilang ke udara seketika'], 'ipa', 'Wujud Benda'),
    qChoice('sd2_ext_i2', 'sulo', 'Contoh benda padat yang bentuknya tetap meskipun dipindahkan ke tempat berbeda adalah...', 'Tidak berubah mengikuti wadah.', 'Penghapus dan penggaris', ['Air minum dan minyak goreng', 'Sirup dan kecap', 'Udara di dalam balon'], 'ipa', 'Wujud Benda'),
    qChoice('sd2_ext_i3', 'sulo', 'Hewan yang hidup di dua alam (darat dan air) serta melompat dengan kaki belakang panjang adalah...', 'Termasuk hewan amfibi.', 'Katak', ['Ikan mas', 'Burung merpati', 'Kambing'], 'ipa', 'Hewan'),
    qChoice('sd2_ext_p1', 'kapten', 'Lambang sila ke-2 Pancasila "Kemanusiaan yang Adil dan Beradab" adalah...', 'Melambangkan ikatan persaudaraan sesama manusia.', 'Rantai emas', ['Bintang emas', 'Pohon beringin', 'Kepala banteng'], 'ips', 'Pancasila'),
    qChoice('sd2_ext_p2', 'kapten', 'Aturan di rumah seperti merapikan tempat tidur dan membantu orang tua bertujuan agar suasana keluarga menjadi...', 'Semua anggota keluarga saling menghormati dan rukun.', 'Tertib, nyaman, dan harmonis', ['Selalu sepi dan terpisah', 'Berebut tugas setiap hari', 'Bebas tanpa jadwal apa pun'], 'ips', 'Aturan Rumah'),
    makeTrueFalse('sd2_ext_tf1', 'bimo', 'Nilai bilangan 6 × 4 sama dengan hasil dari 4 × 6.', true, 'Perkalian bersifat komutatif: 6 × 4 = 24 dan 4 × 6 = 24.'),
    makeTrueFalse('sd2_ext_tf2', 'bimo', '100 sentimeter sama panjangnya dengan 10 meter.', false, '100 sentimeter sama dengan 1 meter, bukan 10 meter.'),
    makeTrueFalse('sd2_ext_tf3', 'luna', 'Kalimat "Siapa nama adikmu!" sudah menggunakan tanda baca yang tepat.', false, 'Kalimat tanya dengan kata "Siapa" harus memakai tanda tanya (?), bukan tanda seru (!).'),
    makeTrueFalse('sd2_ext_tf4', 'sulo', 'Tumbuhan memerlukan air dan cahaya matahari untuk tumbuh subur.', true, 'Air dan sinar matahari membantu tumbuhan membuat makanan.'),
    makeTrueFalse('sd2_ext_tf5', 'kapten', 'Bangun persegi panjang memiliki 4 titik sudut dan semuanya berbentuk siku-siku.', true, 'Keempat sudut persegi panjang berukuran tepat 90°.'),
    makeTrueFalse('sd2_ext_tf6', 'bimo', 'Bilangan 215 memiliki angka 1 yang menempati nilai puluhan.', true, '2 = ratusan, 1 = puluhan, 5 = satuan.'),
    makeTrueFalse('sd2_ext_tf7', 'kapten', 'Pohon beringin merupakan lambang sila ke-3 Pancasila, Persatuan Indonesia.', true, 'Sila ke-3 Pancasila berlambang Pohon Beringin.'),
  ];
  qs.push(...extra2);

  return qs;
}

// =============================================================================
// KELAS 3 SD — 82+ Soal Khusus SD Kelas 3
// =============================================================================
function buildGrade3SdQuestions(
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  const tier = diffTier(difficulty);
  const lvlBoost = Math.max(0, levelNumber - 1);
  const b = tier + Math.floor(lvlBoost / 2);
  const qs: GameQuestion[] = [];

  // 16 soal Matematika Kelas 3 (Ratusan, Perkalian, Pembagian, Pecahan, Satuan, Keliling)
  for (let i = 0; i < 6; i++) {
    const x = 135 + i * 28 + b * 15;
    const y = 148 + i * 19 + b * 12;
    qs.push(
      qChoice(
        `sd3_add_${i}`,
        'bimo',
        `Hitung hasil penjumlahan: ${x} + ${y} = ...`,
        'Jumlahkan satuan, simpan jika perlu, lalu puluhan dan ratusan.',
        `${x + y}`,
        [`${x + y + 10}`, `${x + y - 2}`],
        'math',
        'Bilangan Ratusan'
      )
    );
  }
  for (let i = 0; i < 5; i++) {
    const a = 6 + (i % 4) + b;
    const c = 5 + ((i * 2) % 5);
    qs.push(
      qChoice(
        `sd3_mul_${i}`,
        'bimo',
        i % 2 === 0
          ? `Sebuah sekolah menata ${a} baris kursi. Setiap baris berisi ${c} kursi. Jumlah seluruh kursi adalah...`
          : `Hasil perkalian ${a} × ${c} adalah...`,
        `Hitung ${a} dikali ${c}.`,
        `${a * c}`,
        [`${a * c + a}`, `${a * c - 2}`],
        'math',
        'Perkalian'
      )
    );
  }
  qs.push(
    qChoice('sd3_div_1', 'bimo', `${(6 + b) * 8} buku dibagi rata ke ${6 + b} rak kelas. Tiap rak berisi...`, 'Gunakan pembagian kebalikan dari perkalian.', '8 buku', ['6 buku', '9 buku'], 'math', 'Pembagian'),
    qChoice('sd3_frac_1', 'bimo', 'Sebuah pizza dipotong menjadi 8 bagian sama besar. Siti makan 3 potong. Pecahan bagian yang dimakan Siti adalah...', 'Bagian dimakan di atas (pembilang), jumlah potongan di bawah (penyebut).', '3/8', ['5/8', '3/5'], 'math', 'Pecahan'),
    qChoice('sd3_unit_1', 'bimo', 'Panjang tali pramuka Udin adalah 4 meter 25 cm. Dalam satuan cm seluruhnya adalah...', '1 meter = 100 cm, jadi 400 + 25.', '425 cm', ['42,5 cm', '65 cm'], 'math', 'Satuan Panjang'),
    qChoice('sd3_time_1', 'bimo', 'Upacara dan pelajaran pagi berlangsung dari pukul 07.15 hingga pukul 09.45. Lama waktunya adalah...', 'Dari 07.15 ke 09.15 = 2 jam, tambah 30 menit.', '2 jam 30 menit', ['2 jam 15 menit', '3 jam 30 menit'], 'math', 'Satuan Waktu'),
    qChoice('sd3_kel_1', 'bimo', `Keliling persegi panjang dengan panjang ${12 + b} cm dan lebar 7 cm adalah...`, 'Keliling = 2 × (panjang + lebar).', `${2 * (12 + b + 7)} cm`, [`${(12 + b) * 7} cm`, `${12 + b + 7} cm`], 'geometri', 'Keliling')
  );

  // 12 soal IPA & IPS/PPKn Kelas 3
  qs.push(
    qChoice('sd3_i1', 'sulo', 'Urutan metamorfosis sempurna pada kupu-kupu yang benar adalah...', 'Telur menetas jadi ulat, lalu kepompong.', 'Telur → Ulat → Kepompong → Kupu-kupu', ['Telur → Kepompong → Ulat → Kupu-kupu', 'Ulat → Telur → Kepompong → Kupu-kupu', 'Telur → Nimfa → Kepompong → Kupu-kupu'], 'ipa', 'Daur Hidup'),
    qChoice('sd3_i2', 'sulo', 'Perubahan wujud benda cair menjadi gas saat air mendidih di kompor disebut...', 'Air berubah menjadi uap air.', 'Menguap', ['Mengembun', 'Mencair', 'Membeku'], 'ipa', 'Wujud Benda'),
    qChoice('sd3_i3', 'sulo', 'Titik-titik air di bagian luar gelas yang berisi es batu terjadi karena proses...', 'Uap air di udara dingin berubah menjadi titik air.', 'Mengembun (Kondensasi)', ['Membeku', 'Menyublim', 'Menguap'], 'ipa', 'Wujud Benda'),
    qChoice('sd3_i4', 'sulo', 'Kapur barus (kamper) di dalam lemari lama-kelamaan mengecil dan habis karena mengalami peristiwa...', 'Perubahan benda padat langsung menjadi gas.', 'Menyublim', ['Mencair', 'Menguap', 'Mengembun'], 'ipa', 'Wujud Benda'),
    qChoice('sd3_i5', 'sulo', 'Hewan pemakan tumbuhan saja seperti sapi, kambing, dan kelinci digolongkan sebagai...', 'Herbi = tumbuhan.', 'Herbivora', ['Karnivora', 'Omnivora', 'Insektivora'], 'ipa', 'Penggolongan Hewan'),
    qChoice('sd3_i6', 'sulo', 'Bagian tumbuhan yang berfungsi sebagai tempat berlangsungnya fotosintesis karena mengandung klorofil adalah...', 'Berwarna hijau pada tumbuhan.', 'Daun', ['Akar', 'Batang', 'Bunga'], 'ipa', 'Bagian Tumbuhan'),
    qChoice('sd3_i7', 'sulo', 'Makhluk hidup membutuhkan makanan dan minum untuk menghasilkan...', 'Tanpa makan kita menjadi lemas.', 'Energi untuk bergerak dan tumbuh', ['Gas nitrogen untuk bernapas', 'Cahaya dari dalam tubuh', 'Air garam di permukaan kulit'], 'ipa', 'Ciri Makhluk Hidup'),
    qChoice('sd3_p1', 'kapten', 'Semboyan negara Indonesia "Bhinneka Tunggal Ika" memiliki arti...', 'Meskipun berbeda suku, agama, dan budaya tetap satu.', 'Berbeda-beda tetapi tetap satu jua', ['Bersatu jika sama sukunya saja', 'Sama rata tanpa perbedaan', 'Berbeda pendapat berarti berpisah'], 'ips', 'PPKn'),
    qChoice('sd3_p2', 'kapten', 'Contoh pelaksanaan kewajiban siswa di lingkungan sekolah adalah...', 'Kewajiban adalah sesuatu yang harus dilakukan sebelum menuntut hak.', 'Mematuhi tata tertib dan belajar dengan tekun', ['Mendapatkan nilai rapor yang bagus', 'Menggunakan fasilitas perpustakaan', 'Menerima bimbingan belajar dari guru'], 'ips', 'Hak & Kewajiban'),
    qChoice('sd3_p3', 'kapten', 'Ketika teman berbeda pendapat saat musyawarah kelas, sikap yang mencerminkan sila ke-4 Pancasila adalah...', 'Menghormati keputusan bersama.', 'Menghargai pendapat teman dan bermusyawarah dengan tenang', ['Memaksakan kehendak agar dituruti', 'Keluar kelas sambil marah', 'Memutuskan sendiri tanpa diskusi'], 'ips', 'Pancasila'),
    qChoice('sd3_g1', 'kapten', 'Sudut yang besarnya kurang dari 90° (lebih runcing dari sudut siku-siku) disebut...', 'Ujungnya tajam.', 'Sudut lancip', ['Sudut tumpul', 'Sudut siku-siku', 'Sudut lurus'], 'geometri', 'Sudut'),
    qChoice('sd3_g2', 'kapten', 'Banyaknya sumbu simetri lipat pada bangun persegi panjang adalah...', 'Hanya dapat dilipat simetris mendatar dan tegak.', '2 sumbu simetri', ['4 sumbu simetri', '1 sumbu simetri'], 'geometri', 'Simetri')
  );

  // 12 soal Bahasa Indonesia Kelas 3
  qs.push(
    qChoice('sd3_b1', 'luna', 'Lawan kata (antonim) dari kata "HEMAT" adalah...', 'Kebalikan dari memakai secukupnya.', 'Boros', ['Cermat', 'Teliti', 'Irit'], 'bahasa', 'Antonim'),
    qChoice('sd3_b2', 'luna', 'Persamaan kata (sinonim) dari kata "CERMAT" adalah...', 'Mengerjakan soal dengan hati-hati.', 'Teliti', ['Ceroboh', 'Cepat', 'Lalai'], 'bahasa', 'Sinonim'),
    qChoice('sd3_b3', 'luna', 'Kata dasar "sapu" jika mendapat awalan "me-" menjadi...', 'Huruf S luluh menjadi meny-.', 'Menyapu', ['Mensapu', 'Mesapu', 'Menapu'], 'bahasa', 'Imbuhan'),
    qChoice('sd3_b4', 'luna', 'Penulisan kalimat yang sesuai aturan huruf kapital dan tanda baca adalah...', 'Awal kalimat, nama orang, dan nama kota memakai huruf besar.', 'Dayu berkunjung ke rumah nenek di Bandung.', ['dayu berkunjung ke rumah nenek di Bandung.', 'Dayu berkunjung ke rumah nenek di bandung.', 'Dayu Berkunjung ke Rumah nenek di Bandung.'], 'bahasa', 'EYD'),
    qChoice('sd3_b5', 'luna', 'Kata tanya yang digunakan untuk menanyakan CARA membuat suatu kerajinan adalah...', 'Menanyakan proses atau langkah.', 'Bagaimana', ['Mengapa', 'Kapan', 'Di mana'], 'bahasa', 'Kata Tanya'),
    qChoice('sd3_b6', 'luna', 'Kalimat "Para siswa-siswa berbaris di lapangan" menjadi efektif jika diubah menjadi...', 'Hindari pemakaian kata jamak ganda ("para" + kata ulang).', 'Para siswa berbaris di lapangan.', ['Semua para siswa-siswa berbaris.', 'Siswa-siswa para berbaris di lapangan.', 'Para banyak siswa-siswa berbaris di lapangan.'], 'bahasa', 'Kalimat Efektif'),
    qChoice('sd3_b7', 'luna', 'Penulisan tanda koma yang benar dalam perincian adalah...', 'Gunakan koma di antara setiap benda sebelum kata "dan".', 'Ibu membeli bayam, wortel, dan tomat.', ['Ibu membeli, bayam wortel dan tomat.', 'Ibu membeli bayam wortel, dan, tomat.', 'Ibu membeli bayam, wortel dan, tomat.'], 'bahasa', 'Tanda Baca'),
    qChoice('sd3_b8', 'luna', 'Makna ungkapan "buah tangan" adalah...', 'Barang yang dibawa setelah bepergian.', 'Oleh-oleh', ['Hasil kebun', 'Kerajinan tangan', 'Hadiah lomba'], 'bahasa', 'Ungkapan'),
    qChoice('sd3_b9', 'luna', 'Paragraf yang kalimat utamanya terletak di awal paragraf disebut paragraf...', 'De = Depan (awal).', 'Deduktif', ['Induktif', 'Naratif', 'Campuran'], 'bahasa', 'Paragraf'),
    qChoice('sd3_b10', 'luna', 'Kata depan "di" pada keterangan tempat berikut yang penulisannya tepat adalah...', '"di" sebagai kata depan dipisah dengan spasi.', 'di perpustakaan', ['diperpustakaan', 'di-perpustakaan', 'di Perpustakaan.'], 'bahasa', 'Kata Depan'),
    {
      id: 'sd3_b11',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "BELAJAR"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata BELAJAR!',
      hint: 'B - E - L - A - J - A - R.',
      mainVisual: { type: 'emoji', emoji: '📚', label: 'Kegiatan Siswa', size: 'lg' },
      targetWord: 'BELAJAR',
      scrambledLetters: ['L', 'B', 'A', 'E', 'R', 'J', 'A'],
    },
    qChoice('sd3_b12', 'luna', 'Pesan kebaikan yang ingin disampaikan pengarang dalam sebuah dongeng disebut...', 'Pelajaran moral dari cerita.', 'Amanat', ['Alur', 'Latar', 'Tokoh'], 'bahasa', 'Cerita')
  );

  // 10 soal Benar / Salah Kelas 3
  qs.push(
    makeTrueFalse('sd3_tf_1', 'bimo', 'Pecahan 1/2 nilainya lebih besar daripada pecahan 1/4.', true, 'Setengah bagian kue tentu lebih besar daripada seperempat kue.'),
    makeTrueFalse('sd3_tf_2', 'bimo', '2 kilogram sama dengan 200 gram.', false, '1 kilogram sama dengan 1.000 gram, jadi 2 kg = 2.000 gram.'),
    makeTrueFalse('sd3_tf_3', 'sulo', 'Kucing dan sapi mengalami metamorfosis sempurna seperti kupu-kupu.', false, 'Kucing dan sapi berkembang biak langsung melahirkan bentuk tubuh yang sama tanpa fase kepompong.'),
    makeTrueFalse('sd3_tf_4', 'sulo', 'Perubahan wujud es batu menjadi air disebut mencair.', true, 'Benda padat yang menyerap panas berubah menjadi cair.'),
    makeTrueFalse('sd3_tf_5', 'luna', 'Antonim dari kata "TERANG" adalah "GELAP".', true, 'Antonim berarti lawan kata.'),
    makeTrueFalse('sd3_tf_6', 'kapten', 'Semua sudut pada bangun persegi adalah sudut lancip.', false, 'Keempat sudut persegi berukuran tepat 90° atau sudut siku-siku.'),
    makeTrueFalse('sd3_tf_7', 'bimo', 'Hasil dari 8 × 7 adalah 54.', false, '8 × 7 sama dengan 56, bukan 54.'),
    makeTrueFalse('sd3_tf_8', 'kapten', 'Menghormati teman yang sedang beribadah sesuai agamanya sesuai dengan sila pertama Pancasila.', true, 'Toleransi beragama mencerminkan nilai Ketuhanan Yang Maha Esa.'),
    makeTrueFalse('sd3_tf_9', 'luna', 'Kata tanya "Siapa" dipakai untuk menanyakan pelaku atau nama orang.', true, 'Contoh: "Siapa nama guru kelas tiga?"'),
    makeTrueFalse('sd3_tf_10', 'bimo', 'Keliling segitiga sama sisi dengan panjang sisi 9 cm adalah 27 cm.', true, 'Keliling segitiga sama sisi = 9 + 9 + 9 = 27 cm.')
  );

  // 32 soal tambahan Kelas 3 SD
  const subX = 420 + b * 25;
  const subY = 165 + tier * 12 + lvlBoost * 5;
  const extra3: GameQuestion[] = [
    qChoice('sd3_ext_m1', 'bimo', `Hitung pengurangan bersusun: ${subX} - ${subY} = ...`, 'Kurangkan dari satuan lalu puluhan dan ratusan.', `${subX - subY}`, [`${subX - subY + 10}`, `${subX - subY - 4}`], 'math', 'Pengurangan Ratusan'),
    qChoice('sd3_ext_m2', 'bimo', `Seorang pedagang memiliki ${4 + tier} dus jeruk. Tiap dus berisi 12 buah jeruk. Jumlah seluruh jeruk adalah...`, `Kalikan jumlah dus dengan isi per dus.`, `${(4 + tier) * 12} jeruk`, [`${(4 + tier) * 10} jeruk`, `${(4 + tier) * 12 + 6} jeruk`], 'math', 'Perkalian Cerita'),
    qChoice('sd3_ext_m3', 'bimo', 'Bilangan pecahan yang senilai dengan 2/4 adalah...', 'Sederhanakan dengan membagi pembilang dan penyebut dengan 2.', '1/2', ['2/3', '3/4'], 'math', 'Pecahan Senilai'),
    qChoice('sd3_ext_m4', 'bimo', 'Hasil penjumlahan pecahan berpenyebut sama: 3/7 + 2/7 = ...', 'Jumlahkan pembilangnya, penyebut tetap 7.', '5/7', ['5/14', '6/7'], 'math', 'Penjumlahan Pecahan'),
    qChoice('sd3_ext_m5', 'bimo', 'Hasil pengurangan pecahan: 7/9 - 4/9 = ...', 'Kurangkan pembilangnya, penyebut tetap 9.', '3/9 (atau 1/3)', ['3/0', '4/9'], 'math', 'Pengurangan Pecahan'),
    qChoice('sd3_ext_m6', 'bimo', '3 jam + 45 menit sama dengan berapa menit seluruhnya?', '1 jam = 60 menit, jadi 3 × 60 + 45.', '225 menit', ['185 menit', '245 menit'], 'math', 'Satuan Waktu'),
    qChoice('sd3_ext_m7', 'bimo', '2 kg + 350 gram sama dengan berapa gram?', '1 kg = 1.000 gram.', '2.350 gram', ['235 gram', '550 gram'], 'math', 'Satuan Berat'),
    qChoice('sd3_ext_m8', 'bimo', `Keliling persegi dengan panjang sisi ${11 + b} cm adalah...`, 'Keliling persegi = 4 × sisi.', `${4 * (11 + b)} cm`, [`${(11 + b) * (11 + b)} cm`, `${2 * (11 + b)} cm`], 'geometri', 'Keliling Persegi'),
    qChoice('sd3_ext_m9', 'bimo', 'Sebuah segitiga memiliki sisi 8 cm, 10 cm, dan 12 cm. Keliling segitiga tersebut adalah...', 'Keliling = jumlah seluruh panjang sisinya.', '30 cm', ['28 cm', '40 cm'], 'geometri', 'Keliling Segitiga'),
    qChoice('sd3_ext_m10', 'bimo', 'Nilai tempat angka 6 pada bilangan 4.625 adalah...', '4 ribuan, 6 ratusan, 2 puluhan, 5 satuan.', 'Ratusan (600)', ['Puluhan (60)', 'Ribuan (6.000)', 'Satuan (6)'], 'math', 'Nilai Tempat'),
    qChoice('sd3_ext_m11', 'kapten', 'Bangun datar yang memiliki 2 pasang sisi berhadapan sama panjang, 4 sudut siku-siku, namun panjang dan lebarnya berbeda adalah...', 'Dua sisi panjang, dua sisi lebar.', 'Persegi panjang', ['Persegi', 'Belah ketupat', 'Trapesium'], 'geometri', 'Bangun Datar'),
    qChoice('sd3_ext_m12', 'kapten', 'Sudut yang besarnya lebih dari 90° dan kurang dari 180° disebut...', 'Bentuknya melebar melebihi sudut siku-siku.', 'Sudut tumpul', ['Sudut lancip', 'Sudut siku-siku', 'Sudut refleks'], 'geometri', 'Sudut'),
    qChoice('sd3_ext_i1', 'sulo', 'Perubahan wujud benda cair menjadi padat seperti air dimasukkan ke freezer menjadi es disebut...', 'Melepaskan kalor hingga menjadi es padat.', 'Membeku', ['Mencair', 'Menguap', 'Mengembun'], 'ipa', 'Wujud Benda'),
    qChoice('sd3_ext_i2', 'sulo', 'Hewan pemakan daging dan tumbuhan sekaligus seperti ayam, bebek, dan beruang digolongkan sebagai...', 'Omni = semua.', 'Omnivora', ['Herbivora', 'Karnivora', 'Insektivora'], 'ipa', 'Penggolongan Hewan'),
    qChoice('sd3_ext_i3', 'sulo', 'Bagian tumbuhan yang berfungsi menyerap air dan zat hara mineral dari dalam tanah adalah...', 'Berada di dalam tanah dan menguatkan berdirinya batang.', 'Akar', ['Batang', 'Daun', 'Bunga'], 'ipa', 'Bagian Tumbuhan'),
    qChoice('sd3_ext_i4', 'sulo', 'Hewan ikan bernapas di dalam air menggunakan...', 'Terletak di sisi kiri dan kanan kepala ikan.', 'Insang', ['Paru-paru', 'Trakea', 'Kulit basah'], 'ipa', 'Pernapasan Hewan'),
    qChoice('sd3_ext_i5', 'sulo', 'Sumber energi panas dan cahaya terbesar yang sangat dibutuhkan tumbuhan untuk fotosintesis di Bumi adalah...', 'Terbit setiap pagi di sebelah timur.', 'Matahari', ['Bulan', 'Api unggun', 'Baterai'], 'ipa', 'Energi'),
    qChoice('sd3_ext_i6', 'sulo', 'Cuaca ketika langit dipenuhi awan gelap, angin bertiup kencang, dan turun titik-titik air ke bumi adalah cuaca...', 'Perlu memakai payung atau jas hujan.', 'Hujan', ['Cerah', 'Berawan tipis', 'Panas terik'], 'ipa', 'Cuaca'),
    qChoice('sd3_ext_p1', 'kapten', 'Hak yang diperoleh seorang anak di rumah antara lain adalah...', 'Sesuatu yang patut diterima anak setelah menjalankan kewajiban.', 'Mendapat kasih sayang, perlindungan, dan pendidikan', ['Membersihkan kamar tidur sendiri setiap pagi', 'Menghormati orang tua dengan tutur kata santun', 'Membantu menyapu halaman rumah'], 'ips', 'Hak & Kewajiban'),
    qChoice('sd3_ext_p2', 'kapten', 'Sila ke-5 Pancasila "Keadilan Sosial bagi Seluruh Rakyat Indonesia" dilambangkan dengan gambar...', 'Melambangkan pangan dan sandang.', 'Padi dan kapas', ['Rantai emas', 'Kepala banteng', 'Pohon beringin'], 'ips', 'Pancasila'),
    qChoice('sd3_ext_p3', 'kapten', 'Jika matahari pagi berada tepat di sebelah timur (arah depan kita), maka arah belakang kita adalah arah...', 'Berlawanan dengan arah timur.', 'Barat', ['Utara', 'Selatan', 'Timur laut'], 'ips', 'Arah Mata Angin'),
    qChoice('sd3_ext_b1', 'luna', 'Sinonim (persamaan makna) dari kata "BERANI" adalah...', 'Tidak takut menghadapi tantangan.', 'Pemberani / Gagah', ['Penakut', 'Ragu-ragu', 'Lemah'], 'bahasa', 'Sinonim'),
    qChoice('sd3_ext_b2', 'luna', 'Kata dasar "potong" jika mendapat awalan "me-" menjadi...', 'Huruf P luluh menjadi mem-.', 'Memotong', ['Mempotong', 'Mepotong', 'Menpotong'], 'bahasa', 'Imbuhan'),
    qChoice('sd3_ext_b3', 'luna', 'Kalimat anjuran atau saran yang baik untuk teman yang sering lupa waktu belajar adalah...', 'Sampaikan alasan baik tanpa memaksa.', 'Sebaiknya kamu membuat jadwal belajar agar tugas cepat selesai.', ['Kamu memang selalu malas belajar di rumah!', 'Jangan pernah bermain sama sekali seumur hidup!', 'Kenapa nilai ulanganmu selalu rendah?'], 'bahasa', 'Kalimat Saran'),
    {
      id: 'sd3_ext_wb1',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "PUSTAKA"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata PUSTAKA!',
      hint: 'P - U - S - T - A - K - A.',
      mainVisual: { type: 'emoji', emoji: '📚', label: 'Koleksi Buku', size: 'lg' },
      targetWord: 'PUSTAKA',
      scrambledLetters: ['S', 'P', 'A', 'U', 'K', 'T', 'A'],
    },
    {
      id: 'sd3_ext_seq1',
      kind: 'sequence',
      guideCharacter: 'sulo',
      categoryTag: 'Daur Hidup',
      prompt: 'Urutkan 3 tahap awal metamorfosis kupu-kupu secara berurutan!',
      spokenPrompt: 'Urutkan 3 tahap awal metamorfosis kupu-kupu!',
      hint: 'Telur menetas jadi ulat, lalu membentuk kepompong.',
      sequenceSteps: [
        { id: 'd1', label: 'Telur', visual: { type: 'emoji', emoji: '🥚' }, correctOrder: 1 },
        { id: 'd2', label: 'Ulat (Larva)', visual: { type: 'emoji', emoji: '🐛' }, correctOrder: 2 },
        { id: 'd3', label: 'Kepompong', visual: { type: 'emoji', emoji: '🫛' }, correctOrder: 3 },
      ],
    },
    {
      id: 'sd3_ext_seq2',
      kind: 'sequence',
      guideCharacter: 'bimo',
      categoryTag: 'Urutkan Pecahan',
      prompt: 'Urutkan pecahan berikut dari yang TERKECIL ke TERBESAR!',
      spokenPrompt: 'Urutkan pecahan dari yang terkecil ke terbesar!',
      hint: 'Penyebut sama (8): bandingkan pembilang 1, 3, dan 6.',
      sequenceSteps: [
        { id: 'f1', label: '1/8', visual: { type: 'star', label: '1/8' }, correctOrder: 1 },
        { id: 'f2', label: '3/8', visual: { type: 'star', label: '3/8' }, correctOrder: 2 },
        { id: 'f3', label: '6/8', visual: { type: 'star', label: '6/8' }, correctOrder: 3 },
      ],
    },
    makeTrueFalse('sd3_ext_tf1', 'bimo', 'Hasil pembagian 48 ÷ 6 adalah 8.', true, 'Karena 6 × 8 = 48.'),
    makeTrueFalse('sd3_ext_tf2', 'sulo', 'Kambing dan kelinci termasuk kelompok hewan karnivora pemakan daging.', false, 'Kambing dan kelinci memakan rumput/tumbuhan sehingga disebut herbivora.'),
    makeTrueFalse('sd3_ext_tf3', 'luna', 'Penulisan kata depan "di" pada kata "di sekolah" harus ditulis terpisah.', true, '"di" sebagai penunjuk tempat selalu dipisah dengan kata berikutnya.'),
    makeTrueFalse('sd3_ext_tf4', 'kapten', 'Besar sudut siku-siku adalah tepat 90 derajat.', true, 'Sudut siku-siku berukuran tepat 90°.'),
    makeTrueFalse('sd3_ext_tf5', 'bimo', '1 meter sama dengan 100 milimeter.', false, '1 meter = 100 sentimeter = 1.000 milimeter.'),
  ];
  qs.push(...extra3);

  return qs;
}

// =============================================================================
// KELAS 4 SD — 82+ Soal Khusus SD Kelas 4
// =============================================================================
function buildGrade4SdQuestions(
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  const tier = diffTier(difficulty);
  const lvlBoost = Math.max(0, levelNumber - 1);
  const step = tier * 2 + Math.floor(lvlBoost / 2);
  const qs: GameQuestion[] = [];

  // 16 soal Matematika Kelas 4
  qs.push(
    qChoice('sd4_m1', 'bimo', `Taman sekolah berbentuk persegi memiliki keliling ${4 * (14 + step)} m. Panjang sisi taman tersebut adalah...`, 'Sisi persegi = Keliling ÷ 4.', `${14 + step} m`, [`${12 + step} m`, `${16 + step} m`], 'math', 'Keliling Persegi'),
    qChoice('sd4_m2', 'bimo', `Luas papan tulis persegi panjang dengan panjang ${15 + step} cm dan lebar 9 cm adalah...`, 'Luas = panjang × lebar.', `${(15 + step) * 9} cm²`, [`${2 * (15 + step + 9)} cm²`, `${(15 + step) * 8} cm²`], 'math', 'Luas'),
    qChoice('sd4_m3', 'bimo', 'Sebuah segitiga memiliki alas 14 cm dan tinggi 10 cm. Luas segitiga tersebut adalah...', 'Luas segitiga = 1/2 × alas × tinggi.', '70 cm²', ['140 cm²', '48 cm²'], 'geometri', 'Luas Segitiga'),
    qChoice('sd4_m4', 'bimo', 'Pecahan yang paling sederhana dari 12/18 adalah...', 'Bagi pembilang dan penyebut dengan FPB-nya (6).', '2/3', ['4/6', '3/4'], 'math', 'Pecahan'),
    qChoice('sd4_m5', 'bimo', 'Bentuk pecahan campuran dari pecahan biasa 11/4 adalah...', '11 ÷ 4 = 2 sisa 3.', '2 3/4', ['2 1/4', '3 1/4'], 'math', 'Pecahan'),
    qChoice('sd4_m6', 'bimo', 'Kelipatan Persekutuan Terkecil (KPK) dari 6 dan 8 adalah...', 'Kelipatan 6: 6,12,18,24... Kelipatan 8: 8,16,24...', '24', ['12', '48'], 'math', 'KPK'),
    qChoice('sd4_m7', 'bimo', 'Faktor Persekutuan Terbesar (FPB) dari 18 dan 24 adalah...', 'Pembagi terbesar yang membagi habis 18 dan 24.', '6', ['3', '12'], 'math', 'FPB'),
    qChoice('sd4_m8', 'bimo', 'Lampu A menyala setiap 4 detik dan lampu B setiap 6 detik. Jika menyala bersamaan sekarang, keduanya akan menyala bersama lagi setelah...', 'Gunakan KPK dari 4 dan 6.', '12 detik', ['10 detik', '24 detik'], 'math', 'KPK Soal Cerita'),
    qChoice('sd4_m9', 'bimo', 'Bentuk desimal dari pecahan 3/5 adalah...', 'Ubah penyebut menjadi 10: 6/10.', '0,6', ['0,35', '0,5'], 'math', 'Desimal'),
    qChoice('sd4_m10', 'bimo', 'Pembulatan bilangan 4.680 ke ratusan terdekat menjadi...', 'Angka puluhan 8 (≥ 5), sehingga dibulatkan ke atas.', '4.700', ['4.600', '5.000'], 'math', 'Pembulatan'),
    qChoice('sd4_m11', 'bimo', `Hasil operasi hitung campuran: 120 - 15 × 4 = ...`, 'Kerjakan perkalian terlebih dahulu sebelum pengurangan.', '60', ['420', '75'], 'math', 'Operasi Campuran'),
    qChoice('sd4_m12', 'bimo', 'Jumlah seluruh besar sudut pada bangun segitiga apa pun selalu sebesar...', 'Sifat dasar sudut segitiga.', '180°', ['90°', '360°'], 'geometri', 'Sudut'),
    qChoice('sd4_m13', 'bimo', 'Dua garis yang tidak akan pernah berpotongan walaupun diperpanjang terus disebut garis...', 'Contohnya dua rel kereta api.', 'Sejajar', ['Tegak lurus', 'Berpotongan', 'Berhimpit'], 'geometri', 'Garis'),
    qChoice('sd4_m14', 'bimo', 'Alat yang digunakan untuk mengukur besar sudut adalah...', 'Berbentuk setengah lingkaran berskala derajat.', 'Busur derajat', ['Penggaris segitiga', 'Jangka', 'Meteran pita'], 'geometri', 'Pengukuran Sudut'),
    qChoice('sd4_m15', 'bimo', 'Bilangan prima yang berada di antara angka 10 dan 16 adalah...', 'Bilangan yang hanya habis dibagi 1 dan dirinya sendiri.', '11 dan 13', ['11, 13, 15', '12 dan 14', '13 dan 15'], 'math', 'Bilangan Prima'),
    qChoice('sd4_m16', 'bimo', '3 ton + 5 kuintal sama dengan berapa kilogram?', '1 ton = 1.000 kg dan 1 kuintal = 100 kg.', '3.500 kg', ['350 kg', '800 kg'], 'math', 'Satuan Berat')
  );

  // 14 soal IPA Kelas 4
  qs.push(
    qChoice('sd4_i1', 'sulo', 'Perubahan energi yang terjadi pada panel surya (pembangkit tenaga matahari) adalah...', 'Cahaya matahari diubah menjadi listrik.', 'Energi cahaya menjadi energi listrik', ['Energi listrik menjadi energi panas', 'Energi gerak menjadi energi cahaya', 'Energi kimia menjadi energi bunyi'], 'ipa', 'Energi'),
    qChoice('sd4_i2', 'sulo', 'Benda yang dapat ditarik kuat oleh magnet (feromagnetik) adalah...', 'Logam besi dan baja.', 'Paku besi dan penjepit kertas logam', ['Penggaris plastik dan penghapus karet', 'Sendok kayu dan kertas karton', 'Gelas kaca dan tali kain'], 'ipa', 'Gaya Magnet'),
    qChoice('sd4_i3', 'sulo', 'Gaya yang muncul saat dua permukaan benda saling bersentuhan sehingga menghambat gerak adalah...', 'Membuat ban sepeda bisa berhenti saat direm.', 'Gaya gesek', ['Gaya gravitasi', 'Gaya pegas', 'Gaya otot'], 'ipa', 'Gaya'),
    qChoice('sd4_i4', 'sulo', 'Sifat cahaya yang menyebabkan pensil tampak patah saat dimasukkan ke gelas berisi air jernih adalah...', 'Cahaya berbelok saat melewati dua medium berbeda kerapatan.', 'Cahaya dapat dibiaskan', ['Cahaya dapat dipantulkan', 'Cahaya merambat lurus', 'Cahaya menembus benda bening'], 'ipa', 'Sifat Cahaya'),
    qChoice('sd4_i5', 'sulo', 'Bagian telinga manusia yang berfungsi menangkap gelombang bunyi dari luar adalah...', 'Bagian terluar telinga.', 'Daun telinga', ['Rumah siput (koklea)', 'Tulang sanggurdi', 'Gendang telinga'], 'ipa', 'Indra Pendengar'),
    qChoice('sd4_i6', 'sulo', 'Sumber daya alam yang TIDAK dapat diperbarui dan berasal dari fosil jutaan tahun lalu adalah...', 'Jumlahnya terbatas dan bisa habis.', 'Minyak bumi dan batu bara', ['Air sungai dan sinar matahari', 'Tumbuhan padi dan angin', 'Kayu hutan dan ternak'], 'ipa', 'SDA'),
    qChoice('sd4_i7', 'sulo', 'Proses pembuatan makanan oleh tumbuhan hijau di daun menghasilkan zat makanan dan gas...', 'Gas segar yang dilepaskan ke udara untuk pernapasan.', 'Oksigen', ['Karbon dioksida', 'Nitrogen', 'Uap belerang'], 'ipa', 'Fotosintesis'),
    qChoice('sd4_i8', 'sulo', 'Contoh simbiosis mutualisme (sama-sama untung) di alam adalah...', 'Kedua makhluk hidup saling membantu.', 'Kupu-kupu mengisap nektar dan membantu penyerbukan bunga', ['Benalu menempel menyerap makanan pohon mangga', 'Kutu hidup mengisap darah di kulit anjing', 'Anggrek menempel pada batang pohon tanpa merugikan'], 'ipa', 'Simbiosis'),
    qChoice('sd4_i9', 'sulo', 'Pelapukan batuan yang disebabkan oleh lumut yang tumbuh di permukaan batu termasuk pelapukan...', 'Melibatkan makhluk hidup.', 'Pelapukan biologis', ['Pelapukan fisika', 'Pelapukan kimia', 'Pelapukan mekanik'], 'ipa', 'Batuan'),
    qChoice('sd4_i10', 'sulo', 'Bagian mata yang berfungsi mengatur banyak sedikitnya cahaya yang masuk ke mata adalah...', 'Membesar di gelap, mengecil di terang.', 'Pupil', ['Kornea', 'Retina', 'Lensa mata'], 'ipa', 'Indra Penglihatan'),
    qChoice('sd4_i11', 'sulo', 'Bunyi tidak dapat merambat melalui ruang hampa udara karena bunyi membutuhkan...', 'Di luar angkasa tidak ada udara.', 'Medium perantara (padat, cair, atau gas)', ['Cahaya matahari terang', 'Medan magnet bumi', 'Suhu udara yang dingin'], 'ipa', 'Bunyi'),
    qChoice('sd4_i12', 'sulo', 'Alat optik yang dipakai untuk melihat benda-benda sangat kecil seperti bakteri adalah...', 'Mikro = sangat kecil.', 'Mikroskop', ['Teleskop', 'Periskop', 'Lup (kaca pembesar)'], 'ipa', 'Alat Optik'),
    qChoice('sd4_i13', 'sulo', 'Hewan yang mengalami metamorfosis TIDAK sempurna (tidak melalui fase kepompong) adalah...', 'Telur → nimfa → dewasa.', 'Belalang dan kecoa', ['Kupu-kupu dan nyamuk', 'Katak dan lalat', 'Kumbang dan lebah'], 'ipa', 'Metamorfosis'),
    qChoice('sd4_i14', 'sulo', 'Cara menghemat energi listrik di rumah yang paling tepat adalah...', 'Matikan peralatan elektronik yang tidak digunakan.', 'Mematikan lampu dan kipas saat keluar ruangan', ['Menyalakan televisi sepanjang malam saat tidur', 'Membuka pintu kulkas terus-menerus', 'Membiarkan pengisi daya menancap sepanjang hari'], 'ipa', 'Hemat Energi')
  );

  // 10 soal Bahasa Indonesia & IPS Kelas 4
  qs.push(
    qChoice('sd4_b1', 'luna', 'Kalimat utama dalam sebuah paragraf berfungsi sebagai...', 'Menjadi inti gagasan pokok paragraf.', 'Pembawa gagasan pokok atau ide utama paragraf', ['Kalimat penjelas yang paling panjang', 'Contoh pendukung di akhir paragraf', 'Kalimat perincian setelah ide pokok'], 'bahasa', 'Gagasan Pokok'),
    qChoice('sd4_b2', 'luna', 'Penulisan kalimat langsung yang tepat di bawah ini adalah...', 'Gunakan koma sebelum tanda petik pembuka.', 'Ibu guru berkata, "Kerjakan tugas dengan teliti!"', ['Ibu guru berkata "Kerjakan tugas dengan teliti!"', '"Ibu guru berkata", Kerjakan tugas dengan teliti!', 'Ibu guru berkata: "Kerjakan tugas dengan teliti"!'], 'bahasa', 'Kalimat Langsung'),
    qChoice('sd4_b3', 'luna', 'Kata dasar "tulis" jika diberi imbuhan me-kan yang benar menjadi...', 'Huruf t luluh menjadi men-.', 'Menuliskan', ['Mentuliskan', 'Metuliskan', 'Menulisi'], 'bahasa', 'Imbuhan'),
    qChoice('sd4_b4', 'luna', 'Manakah kalimat yang merupakan FAKTA (bukan pendapat/opini)?', 'Dapat dibuktikan kebenarannya oleh semua orang.', 'Indonesia merayakan Hari Kemerdekaan setiap tanggal 17 Agustus.', ['Matematika adalah pelajaran paling mudah di sekolah.', 'Pemandangan pantai itu terlihat paling indah sedunia.', 'Menurutku buah mangga jauh lebih enak daripada jeruk.'], 'bahasa', 'Fakta & Opini'),
    qChoice('sd4_b5', 'luna', 'Arti peribahasa "Berakit-rakit ke hulu, berenang-renang ke tepian" adalah...', 'Bersusah payah dulu agar sukses kemudian.', 'Bersusah payah terlebih dahulu untuk meraih keberhasilan', ['Selalu berlatih berenang sejak usia dini', 'Menghindari pekerjaan yang terlalu berat', 'Bekerja santai tanpa perlu rencana'], 'bahasa', 'Peribahasa'),
    qChoice('sd4_b6', 'luna', 'Teks yang berisi urutan langkah-langkah membuat sesuatu secara urut disebut teks...', 'Berisi langkah 1, 2, 3 secara runtut.', 'Teks prosedur', ['Teks narasi', 'Teks deskripsi', 'Teks eksplanasi'], 'bahasa', 'Jenis Teks'),
    qChoice('sd4_ips1', 'kapten', 'Rumah adat Tongkonan dengan atap melengkung menyerupai perahu berasal dari...', 'Suku Toraja.', 'Sulawesi Selatan', ['Sumatra Barat', 'Kalimantan Barat', 'Nusa Tenggara Timur'], 'ips', 'Budaya Daerah'),
    qChoice('sd4_ips2', 'kapten', 'Kerajaan Hindu tertua di Indonesia yang terletak di Kalimantan Timur dengan raja terkenal Mulawarman adalah...', 'Berdiri sekitar abad ke-4 Masehi.', 'Kerajaan Kutai', ['Kerajaan Majapahit', 'Kerajaan Tarumanegara', 'Kerajaan Singasari'], 'ips', 'Sejarah'),
    qChoice('sd4_ips3', 'kapten', 'Alat musik tradisional Angklung yang terbuat dari bambu dan dimainkan dengan cara digoyang berasal dari...', 'Diakui UNESCO sebagai warisan budaya.', 'Jawa Barat', ['Jawa Tengah', 'Bali', 'Sumatra Utara'], 'ips', 'Budaya Daerah'),
    qChoice('sd4_ips4', 'kapten', 'Kegiatan menyalurkan barang hasil produksi dari pabrik ke konsumen disebut kegiatan...', 'Pelakunya disebut distributor.', 'Distribusi', ['Produksi', 'Konsumsi', 'Koperasi'], 'ips', 'Ekonomi')
  );

  // 10 soal Benar / Salah Kelas 4
  qs.push(
    makeTrueFalse('sd4_tf_1', 'bimo', 'FPB dari bilangan 16 dan 24 adalah 8.', true, '8 adalah pembagi terbesar yang membagi habis 16 dan 24.'),
    makeTrueFalse('sd4_tf_2', 'bimo', 'Sudut tumpul adalah sudut yang besarnya antara 0° dan 90°.', false, 'Sudut antara 0° dan 90° adalah sudut lancip; sudut tumpul antara 90° dan 180°.'),
    makeTrueFalse('sd4_tf_3', 'bimo', 'Pecahan 2/5 senilai dengan pecahan 4/10.', true, 'Pembilang dan penyebut sama-sama dikali 2 menghasilkan 4/10.'),
    makeTrueFalse('sd4_tf_4', 'sulo', 'Kaca spion motor memanfaatkan sifat cahaya yaitu pemantulan cahaya.', true, 'Cermin memantulkan cahaya sehingga pengendara bisa melihat ke belakang.'),
    makeTrueFalse('sd4_tf_5', 'sulo', 'Gaya gravitasi bumi mendorong benda melayang menjauh ke angkasa.', false, 'Gravitasi bumi menarik benda menuju pusat bumi (ke bawah).'),
    makeTrueFalse('sd4_tf_6', 'luna', 'Penulisan kata baku yang benar adalah "apotik", bukan "apotek".', false, 'Kata baku sesuai KBBI adalah "apotek".'),
    makeTrueFalse('sd4_tf_7', 'luna', 'Kalimat majemuk yang menyatakan pertentangan menggunakan kata hubung "tetapi".', true, 'Contoh: "Adik suka menggambar, tetapi kakak suka membaca."'),
    makeTrueFalse('sd4_tf_8', 'kapten', 'Tari Kecak yang terkenal dengan seruan "cak" beramai-ramai berasal dari Pulau Bali.', true, 'Tari Kecak adalah tarian tradisional khas Bali.'),
    makeTrueFalse('sd4_tf_9', 'bimo', 'Keliling persegi dengan luas 49 cm² adalah 28 cm.', true, 'Sisi persegi = √49 = 7 cm, sehingga keliling = 4 × 7 = 28 cm.'),
    makeTrueFalse('sd4_tf_10', 'sulo', 'Energi panas matahari termasuk sumber energi alternatif yang tidak akan cepat habis.', true, 'Energi surya dapat diperbarui dan ramah lingkungan.')
  );

  // 32 soal tambahan Kelas 4 SD
  const pLen = 14 + step;
  const pWid = 8 + tier;
  const extra4: GameQuestion[] = [
    qChoice('sd4_ext_m1', 'bimo', `Keliling persegi panjang dengan panjang ${pLen} cm dan lebar ${pWid} cm adalah...`, 'Keliling = 2 × (p + l).', `${2 * (pLen + pWid)} cm`, [`${pLen * pWid} cm`, `${pLen + pWid} cm`], 'geometri', 'Keliling'),
    qChoice('sd4_ext_m2', 'bimo', 'Pecahan 3/4 jika diubah ke bentuk persen menjadi...', '3/4 × 100%.', '75%', ['60%', '80%'], 'math', 'Persen'),
    qChoice('sd4_ext_m3', 'bimo', 'Bentuk desimal dari 1/4 adalah...', '1 ÷ 4 = 25/100.', '0,25', ['0,4', '0,5'], 'math', 'Desimal'),
    qChoice('sd4_ext_m4', 'bimo', 'FPB dari bilangan 20 dan 30 adalah...', 'Pembagi terbesar yang membagi habis 20 dan 30.', '10', ['5', '20'], 'math', 'FPB'),
    qChoice('sd4_ext_m5', 'bimo', 'KPK dari bilangan 9 dan 12 adalah...', 'Kelipatan 9: 9,18,27,36... Kelipatan 12: 12,24,36...', '36', ['18', '72'], 'math', 'KPK'),
    qChoice('sd4_ext_m6', 'bimo', 'Taksiran terbaik dari hasil perkalian 28 × 19 ke puluhan terdekat adalah...', '28 dibulatkan jadi 30, 19 dibulatkan jadi 20.', '600', ['400', '500'], 'math', 'Taksiran'),
    qChoice('sd4_ext_m7', 'bimo', 'Semua faktor dari bilangan 12 adalah...', 'Cari seluruh pasangan bilangan bulat yang dikalikan hasilnya 12.', '1, 2, 3, 4, 6, 12', ['1, 2, 3, 6, 12', '2, 3, 4, 6, 12', '1, 2, 4, 6, 12'], 'math', 'Faktor Bilangan'),
    qChoice('sd4_ext_m8', 'bimo', 'Luas sebuah persegi yang panjang sisinya 13 cm adalah...', 'Luas persegi = sisi × sisi.', '169 cm²', ['52 cm²', '144 cm²'], 'geometri', 'Luas Persegi'),
    qChoice('sd4_ext_m9', 'bimo', 'Besar sudut lurus (membentuk garis lurus) adalah tepat sebesar...', 'Dua kali sudut siku-siku.', '180°', ['90°', '360°'], 'geometri', 'Sudut'),
    qChoice('sd4_ext_m10', 'bimo', '2 jam 25 menit + 1 jam 40 menit = ...', '3 jam + 65 menit = 4 jam 5 menit.', '4 jam 5 menit', ['3 jam 65 menit', '3 jam 55 menit'], 'math', 'Satuan Waktu'),
    qChoice('sd4_ext_i1', 'sulo', 'Perubahan energi yang terjadi pada setrika listrik saat dinyalakan adalah...', 'Menggunakan arus listrik untuk melicinkan pakaian.', 'Energi listrik menjadi energi panas', ['Energi listrik menjadi energi gerak', 'Energi panas menjadi energi listrik', 'Energi kimia menjadi energi bunyi'], 'ipa', 'Energi'),
    qChoice('sd4_ext_i2', 'sulo', 'Kipas angin mengubah energi listrik menjadi...', 'Baling-baling berputar menghasilkan angin.', 'Energi gerak', ['Energi panas', 'Energi cahaya', 'Energi kimia'], 'ipa', 'Perubahan Energi'),
    qChoice('sd4_ext_i3', 'sulo', 'Contoh simbiosis komensalisme (satu untung, satu tidak dirugikan) adalah...', 'Anggrek menumpang tempat tumbuh tanpa menyerap makanan inang.', 'Tanaman anggrek yang menempel di batang pohon mangga', ['Tali putri yang menempel pada pagar tanaman', 'Kupu-kupu dan bunga sepatu', 'Cacing pita di usus hewan'], 'ipa', 'Simbiosis'),
    qChoice('sd4_ext_i4', 'sulo', 'Pelangi yang muncul di langit setelah hujan membuktikan sifat cahaya, yaitu...', 'Cahaya putih terurai menjadi spektrum warna.', 'Cahaya dapat diuraikan (dispersi)', ['Cahaya merambat lurus', 'Cahaya menembus benda gelap', 'Cahaya tidak dapat dipantulkan'], 'ipa', 'Sifat Cahaya'),
    qChoice('sd4_ext_i5', 'sulo', 'Cermin datar seperti kaca rias di rumah memantulkan bayangan yang sifatnya...', 'Ukuran bayangan tidak mengecil atau membesar.', 'Tegak, maya, dan sama besar dengan benda aslinya', ['Terbalik dan jauh lebih kecil', 'Nyata dan selalu diperbesar', 'Miring dan berwarna gelap'], 'ipa', 'Cahaya & Cermin'),
    qChoice('sd4_ext_i6', 'sulo', 'Contoh gaya pegas dalam kehidupan sehari-hari dapat ditemukan pada...', 'Memanfaatkan benda elastis yang melenting.', 'Anak panah yang dilepaskan dari busur dan ketapel', ['Buah apel jatuh dari pohon ke tanah', 'Sepeda berhenti saat direm di aspal', 'Paku besi menempel pada batang magnet'], 'ipa', 'Gaya'),
    qChoice('sd4_ext_b1', 'luna', 'Penulisan kata depan dan imbuhan "di-" yang benar di bawah ini adalah...', 'Kata depan tempat dipisah, imbuhan kata kerja digabung.', 'di rumah dan ditulis', ['dirumah dan di tulis', 'dirumah dan ditulis', 'di rumah dan di tulis'], 'bahasa', 'EYD'),
    qChoice('sd4_ext_b2', 'luna', 'Bagian daftar pertanyaan yang disiapkan sebelum bertemu narasumber untuk wawancara disebut...', 'Memakai kata tanya ADIKSIMBA (Apa, Di mana, Kapan, Siapa, Mengapa, Bagaimana).', 'Pedoman / daftar pertanyaan wawancara', ['Daftar riwayat hidup narasumber', 'Kesimpulan akhir laporan', 'Kata pengantar laporan'], 'bahasa', 'Wawancara'),
    qChoice('sd4_ext_b3', 'luna', 'Makna ungkapan "ringan tangan" dalam kalimat positif untuk siswa yang suka menolong adalah...', 'Suka membantu pekerjaan orang lain.', 'Suka menolong / rajin membantu', ['Mudah marah saat bermain', 'Sering mengambil barang orang', 'Malas mengangkat beban'], 'bahasa', 'Ungkapan'),
    qChoice('sd4_ext_b4', 'luna', 'Sinonim dari kata "TELADAN" adalah...', 'Sesuatu yang baik untuk diikuti orang lain.', 'Panutan / Contoh baik', ['Peringatan', 'Hukuman', 'Larangan'], 'bahasa', 'Sinonim'),
    {
      id: 'sd4_ext_wb1',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "ENERGI"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata ENERGI!',
      hint: 'E - N - E - R - G - I.',
      mainVisual: { type: 'emoji', emoji: '⚡', label: 'Tenaga Penggerak', size: 'lg' },
      targetWord: 'ENERGI',
      scrambledLetters: ['N', 'E', 'R', 'E', 'I', 'G'],
    },
    {
      id: 'sd4_ext_seq1',
      kind: 'sequence',
      guideCharacter: 'sulo',
      categoryTag: 'Perubahan Energi',
      prompt: 'Urutkan aliran energi dari Pembangkit Tenaga Air (PLTA) hingga lampu menyala!',
      spokenPrompt: 'Urutkan tahapan energi pada pembangkit listrik tenaga air!',
      hint: 'Aliran air memutar turbin, menghasilkan listrik, lalu menyalakan lampu.',
      sequenceSteps: [
        { id: 'e1', label: 'Air Mengalir Deras', visual: { type: 'emoji', emoji: '💧' }, correctOrder: 1 },
        { id: 'e2', label: 'Turbin Menghasilkan Listrik', visual: { type: 'emoji', emoji: '⚡' }, correctOrder: 2 },
        { id: 'e3', label: 'Lampu Menjadi Terang', visual: { type: 'emoji', emoji: '💡' }, correctOrder: 3 },
      ],
    },
    {
      id: 'sd4_ext_seq2',
      kind: 'sequence',
      guideCharacter: 'bimo',
      categoryTag: 'Urutan Pecahan',
      prompt: 'Urutkan bilangan pecahan dan desimal berikut dari TERKECIL ke TERBESAR!',
      spokenPrompt: 'Urutkan bilangan dari yang terkecil ke terbesar!',
      hint: '0,25 = 25%, 1/2 = 50%, 3/4 = 75%.',
      sequenceSteps: [
        { id: 'n1', label: '0,25', visual: { type: 'star', label: '0,25' }, correctOrder: 1 },
        { id: 'n2', label: '1/2', visual: { type: 'star', label: '1/2' }, correctOrder: 2 },
        { id: 'n3', label: '3/4', visual: { type: 'star', label: '3/4' }, correctOrder: 3 },
      ],
    },
    qChoice('sd4_ext_ips1', 'kapten', 'Tari Saman yang terkenal dengan gerakan tangan serempak sangat cepat berasal dari daerah...', 'Provinsi paling barat di Indonesia.', 'Aceh', ['Sumatra Utara', 'Riau', 'Lampung'], 'ips', 'Budaya Daerah'),
    qChoice('sd4_ext_ips2', 'kapten', 'Kegiatan memakai atau menghabiskan nilai guna suatu barang dan jasa disebut...', 'Pelakunya disebut konsumen.', 'Konsumsi', ['Produksi', 'Distribusi', 'Investasi'], 'ips', 'Ekonomi'),
    qChoice('sd4_ext_ips3', 'kapten', 'Pekerjaan penduduk yang paling banyak ditemukan di wilayah dataran tinggi pegunungan berhawa sejuk adalah...', 'Memanfaatkan tanah subur bersuhu sejuk.', 'Petani teh, kopi, dan sayuran', ['Nelayan penangkap ikan laut dalam', 'Petambak garam pesisir', 'Pengusaha transportasi feri'], 'ips', 'Kenampakan Alam'),
    qChoice('sd4_ext_ips4', 'kapten', 'Raja terkenal dari Kerajaan Majapahit yang didampingi Mahapatih Gajah Mada dengan Sumpah Palapa adalah...', 'Majapahit mencapai puncak kejayaan.', 'Hayam Wuruk', ['Mulawarman', 'Purnawarman', 'Balaputradewa'], 'ips', 'Sejarah'),
    makeTrueFalse('sd4_ext_tf1', 'bimo', 'Bilangan 1 bukan termasuk bilangan prima.', true, 'Bilangan prima harus memiliki tepat dua faktor (1 dan dirinya sendiri), sedangkan 1 hanya punya satu faktor.'),
    makeTrueFalse('sd4_ext_tf2', 'bimo', 'Luas segitiga dengan alas 10 cm dan tinggi 8 cm adalah 80 cm².', false, 'Luas segitiga = 1/2 × 10 × 8 = 40 cm², bukan 80 cm².'),
    makeTrueFalse('sd4_ext_tf3', 'sulo', 'Karet penghapus dan penggaris kayu termasuk benda nonmagnetis karena tidak dapat ditarik magnet.', true, 'Hanya logam seperti besi, baja, nikel, dan kobalt yang ditarik kuat magnet.'),
    makeTrueFalse('sd4_ext_tf4', 'luna', 'Kalimat opini adalah kalimat yang berisi pendapat atau penilaian pribadi seseorang.', true, 'Opini belum tentu disetujui semua orang dan bukan fakta terukur.'),
    makeTrueFalse('sd4_ext_tf5', 'kapten', 'Pakaian adat Ulos merupakan kain tenun tradisional khas suku Batak di Sumatra Utara.', true, 'Kain Ulos adalah warisan budaya khas Sumatra Utara.'),
  ];
  qs.push(...extra4);

  return qs;
}

// =============================================================================
// KELAS 5 SD — 82+ Soal Khusus SD Kelas 5
// =============================================================================
function buildGrade5SdQuestions(
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  const tier = diffTier(difficulty);
  const lvlBoost = Math.max(0, levelNumber - 1);
  const s = 4 + tier + (lvlBoost % 3);
  const spd = 40 + tier * 15 + (lvlBoost % 2) * 10;
  const qs: GameQuestion[] = [];

  // 16 soal Matematika Kelas 5
  qs.push(
    qChoice('sd5_m1', 'bimo', 'Hasil dari 2/3 + 1/4 adalah...', 'Samakan penyebut menjadi 12: 8/12 + 3/12.', '11/12', ['3/7', '9/12'], 'math', 'Pecahan'),
    qChoice('sd5_m2', 'bimo', 'Hasil dari 5/6 - 1/2 adalah...', 'Samakan penyebut menjadi 6: 5/6 - 3/6 = 2/6.', '1/3', ['4/4', '1/2'], 'math', 'Pecahan'),
    qChoice('sd5_m3', 'bimo', 'Hasil perkalian pecahan 3/4 × 2/5 dalam bentuk paling sederhana adalah...', 'Pembilang × pembilang, penyebut × penyebut = 6/20.', '3/10', ['5/9', '6/10'], 'math', 'Perkalian Pecahan'),
    qChoice('sd5_m4', 'bimo', 'Hasil pembagian pecahan 3/4 ÷ 1/2 adalah...', 'Kalikan dengan kebalikan pecahan kedua: 3/4 × 2/1.', '1 1/2 (atau 3/2)', ['3/8', '2/3'], 'math', 'Pembagian Pecahan'),
    qChoice('sd5_m5', 'bimo', `Sebuah akuarium kubus memiliki rusuk ${s} dm. Volume air maksimal jika terisi penuh adalah...`, 'Volume kubus = s × s × s.', `${s * s * s} liter`, [`${6 * s * s} liter`, `${s * s * (s + 2)} liter`], 'geometri', 'Volume Kubus'),
    qChoice('sd5_m6', 'bimo', 'Sebuah balok memiliki panjang 12 cm, lebar 6 cm, dan tinggi 5 cm. Volume balok tersebut adalah...', 'Volume balok = p × l × t.', '360 cm³', ['180 cm³', '420 cm³'], 'geometri', 'Volume Balok'),
    qChoice('sd5_m7', 'bimo', 'Volume sebuah kubus adalah 125 cm³. Panjang rusuk kubus tersebut adalah...', 'Cari bilangan yang dipangkatkan 3 hasilnya 125.', '5 cm', ['25 cm', '15 cm'], 'geometri', 'Akar Pangkat 3'),
    qChoice('sd5_m8', 'bimo', `Sebuah bus melaju dengan kecepatan ${spd} km/jam selama 2,5 jam. Jarak yang ditempuh adalah...`, 'Jarak = Kecepatan × Waktu.', `${spd * 2.5} km`, [`${spd * 2} km`, `${spd * 3} km`], 'math', 'Kecepatan & Jarak'),
    qChoice('sd5_m9', 'bimo', 'Jarak dua kota 180 km ditempuh mobil dalam waktu 3 jam. Kecepatan rata-rata mobil adalah...', 'Kecepatan = Jarak ÷ Waktu.', '60 km/jam', ['50 km/jam', '90 km/jam'], 'math', 'Kecepatan'),
    qChoice('sd5_m10', 'bimo', 'Skala peta adalah 1 : 500.000. Jika jarak dua kota pada peta 4 cm, jarak sebenarnya adalah...', '4 × 500.000 cm = 2.000.000 cm = 20 km.', '20 km', ['2 km', '200 km'], 'math', 'Skala Peta'),
    qChoice('sd5_m11', 'bimo', 'Perbandingan uang Ani dan Budi adalah 3 : 5. Jika jumlah uang mereka Rp64.000, uang Ani adalah...', '3/(3+5) × 64.000 = 3/8 × 64.000.', 'Rp24.000', ['Rp40.000', 'Rp32.000'], 'math', 'Perbandingan'),
    qChoice('sd5_m12', 'bimo', 'Sebuah keran mengalirkan air dengan debit 4 liter/menit selama 15 menit. Volume air yang tertampung adalah...', 'Volume = Debit × Waktu.', '60 liter', ['45 liter', '75 liter'], 'math', 'Debit'),
    qChoice('sd5_m13', 'bimo', 'Hasil dari 15% × 200 adalah...', '15/100 × 200.', '30', ['15', '40'], 'math', 'Persen'),
    qChoice('sd5_m14', 'bimo', 'Jaring-jaring bangun ruang yang terdiri dari 2 lingkaran dan 1 persegi panjang adalah...', 'Alas & tutup lingkaran, selimut persegi panjang.', 'Tabung', ['Kerucut', 'Prisma segitiga', 'Bola'], 'geometri', 'Jaring-jaring'),
    qChoice('sd5_m15', 'bimo', 'Jumlah sisi datar pada bangun ruang prisma segitiga seluruhnya ada...', 'Alas, tutup, dan 3 sisi tegak.', '5 sisi', ['4 sisi', '6 sisi'], 'geometri', 'Bangun Ruang'),
    qChoice('sd5_m16', 'bimo', 'Nilai dari ³√512 (akar pangkat tiga dari 512) adalah...', '8 × 8 × 8 = 512.', '8', ['6', '9'], 'math', 'Pangkat Tiga')
  );

  // 14 soal IPA Kelas 5
  qs.push(
    qChoice('sd5_i1', 'sulo', 'Tempat terjadinya pertukaran gas oksigen dan karbon dioksida di dalam paru-paru adalah...', 'Gelembung udara halus di ujung bronkiolus.', 'Alveolus', ['Trakea', 'Bronkus', 'Faring'], 'ipa', 'Pernapasan'),
    qChoice('sd5_i2', 'sulo', 'Alat pernapasan pada serangga seperti belalang dan kupu-kupu adalah berupa pembuluh halus yang disebut...', 'Bukan insang maupun paru-paru.', 'Trakea', ['Insang', 'Kulit', 'Paru-paru buku'], 'ipa', 'Pernapasan Hewan'),
    qChoice('sd5_i3', 'sulo', 'Urutan organ pencernaan manusia yang dilalui makanan setelah kerongkongan adalah...', 'Menghancurkan makanan dengan asam lambung dan enzim.', 'Lambung → Usus halus → Usus besar', ['Usus besar → Lambung → Usus halus', 'Usus halus → Lambung → Usus besar', 'Lambung → Usus besar → Usus halus'], 'ipa', 'Pencernaan'),
    qChoice('sd5_i4', 'sulo', 'Pembuluh darah yang berfungsi membawa darah kaya oksigen keluar dari jantung ke seluruh tubuh adalah...', 'Disebut juga pembuluh nadi.', 'Arteri (pembuluh nadi)', ['Vena (pembuluh balik)', 'Kapiler limfa', 'Serambi kanan'], 'ipa', 'Peredaran Darah'),
    qChoice('sd5_i5', 'sulo', 'Bagian darah manusia yang bertugas membekukan darah saat tubuh terluka adalah...', 'Keping darah.', 'Trombosit (keping darah)', ['Eritrosit (sel darah merah)', 'Leukosit (sel darah putih)', 'Plasma darah'], 'ipa', 'Peredaran Darah'),
    qChoice('sd5_i6', 'sulo', 'Perpindahan panas melalui aliran zat perantara yang ikut berpindah (seperti air mendidih dalam panci) disebut...', 'Terjadi pada zat cair dan gas.', 'Konveksi', ['Konduksi', 'Radiasi', 'Isolasi'], 'ipa', 'Perpindahan Kalor'),
    qChoice('sd5_i7', 'sulo', 'Sendok logam yang terasa panas di ujungnya saat mengaduk teh panas merupakan contoh perpindahan kalor secara...', 'Merambat melalui zat padat tanpa perpindahan partikelnya.', 'Konduksi', ['Radiasi', 'Konveksi', 'Evaporasi'], 'ipa', 'Perpindahan Kalor'),
    qChoice('sd5_i8', 'sulo', 'Pada siklus air, proses turunnya titik-titik air hujan dari awan ke permukaan bumi disebut...', 'Setelah kondensasi awan jenuh.', 'Presipitasi', ['Evaporasi', 'Transpirasi', 'Kondensasi'], 'ipa', 'Siklus Air'),
    qChoice('sd5_i9', 'sulo', 'Pemasangan kabel listrik di tiang jalan dibuat agak kendur dengan tujuan...', 'Mengantisipasi penyusutan pada suhu malam yang dingin.', 'Agar kabel tidak putus saat menyusut pada malam hari', ['Agar kabel cepat memuai pada siang hari', 'Agar aliran listrik mengalir lebih cepat', 'Agar tiang listrik tidak miring ke samping'], 'ipa', 'Pemuaian & Penyusutan'),
    qChoice('sd5_i10', 'sulo', 'Dalam rantai makanan sawah: Padi → Tikus → Ular → Elang. Jika populasi ular menurun drastis, maka...', 'Pemangsa tikus berkurang, pemakan ular kehilangan makanan.', 'Populasi tikus meningkat dan padi banyak rusak', ['Populasi padi langsung meningkat pesat', 'Populasi tikus ikut menurun drastis', 'Elang menjadi semakin mudah menangkap ular'], 'ipa', 'Ekosistem'),
    qChoice('sd5_i11', 'sulo', 'Penyakit gangguan pernapasan berupa penyempitan saluran napas yang sering dipicu alergi debu atau udara dingin adalah...', 'Menyebabkan sesak napas dan bunyi mengi.', 'Asma', ['Maag', 'Anemia', 'Hipertensi'], 'ipa', 'Kesehatan'),
    qChoice('sd5_i12', 'sulo', 'Campuran air dan pasir termasuk campuran heterogen karena...', 'Butiran pasir mengendap dan tidak larut merata.', 'Zat penyusunnya tidak tercampur sempurna dan masih terlihat terpisah', ['Pasir larut sempurna membentuk larutan bening', 'Pasir berubah wujud menjadi gas saat diaduk', 'Air dan pasir menyatu membentuk senyawa baru'], 'ipa', 'Zat Campuran'),
    qChoice('sd5_i13', 'sulo', 'Sifat benda yang digunakan sebagai bahan pegangan panci atau setrika adalah...', 'Menghambat perpindahan panas (isolator).', 'Isolator panas seperti plastik atau kayu', ['Konduktor panas seperti tembaga', 'Logam besi penghantar panas cepat', 'Aluminium tipis pengantar kalor'], 'ipa', 'Kalor'),
    qChoice('sd5_i14', 'sulo', 'Bentuk adaptasi tumbuhan kaktus untuk mengurangi penguapan air di daerah gurun kering adalah...', 'Daunnya berubah bentuk menjadi kecil dan tajam.', 'Memiliki daun berbentuk duri dan batang tebal penyimpan air', ['Memiliki daun sangat lebar dan tipis', 'Menggugurkan akarnya saat hujan turun', 'Memiliki banyak cabang berdaun rimbun'], 'ipa', 'Adaptasi')
  );

  // 10 soal Bahasa Indonesia & IPS Kelas 5
  qs.push(
    qChoice('sd5_b1', 'luna', 'Manakah kelompok kata BAKU seluruhnya sesuai KBBI?', 'Periksa: sistem, teknologi, nasihat, kualitas.', 'Sistem, teknologi, nasihat', ['Sistim, tehnologi, nasehat', 'Sistem, tehnologi, kwalitas', 'Sistim, teknologi, nasihat'], 'bahasa', 'Kata Baku'),
    qChoice('sd5_b2', 'luna', 'Dalam pantun bersajak a-b-a-b, bagian yang menyampaikan pesan atau maksud pantun terdapat pada...', 'Baris 1-2 adalah sampiran.', 'Baris ke-3 dan ke-4 (isi)', ['Baris ke-1 dan ke-2 (sampiran)', 'Baris ke-1 dan ke-3 saja', 'Baris ke-2 dan ke-4 saja'], 'bahasa', 'Pantun'),
    qChoice('sd5_b3', 'luna', 'Kalimat yang menggunakan majas PERSONIFIKASI adalah...', 'Benda mati seolah melakukan aktivitas manusia.', 'Angin sore berbisik lembut menggoyangkan dedaunan.', ['Wajah adik secerah bulan purnama.', 'Suaranya menggelegar membelah angkasa.', 'Ia adalah bintang kelas yang membanggakan.'], 'bahasa', 'Majas'),
    qChoice('sd5_b4', 'luna', 'Paragraf yang kalimat utamanya terletak di akhir paragraf disebut paragraf...', 'In = akhir (menyimpulkan bukti sebelumnya).', 'Induktif', ['Deduktif', 'Deskriptif', 'Campuran'], 'bahasa', 'Paragraf'),
    qChoice('sd5_b5', 'luna', 'Teks yang menjelaskan proses sebab-akibat terjadinya fenomena alam seperti pelangi atau gerhana disebut...', 'Menjelaskan "mengapa" dan "bagaimana" suatu gejala terjadi.', 'Teks eksplanasi', ['Teks narasi fiksi', 'Teks prosedur', 'Teks persuasif'], 'bahasa', 'Jenis Teks'),
    qChoice('sd5_b6', 'luna', 'Makna ungkapan "tinggi hati" adalah...', 'Sifat merasa paling hebat dibanding orang lain.', 'Sombong / Angkuh', ['Pemberani', 'Bersemangat tinggi', 'Rendah hati'], 'bahasa', 'Ungkapan'),
    qChoice('sd5_ips1', 'kapten', 'Secara geografis, wilayah Indonesia terletak di antara dua benua dan dua samudra, yaitu...', 'Benua Asia & Australia; Samudra Hindia & Pasifik.', 'Benua Asia & Australia serta Samudra Hindia & Pasifik', ['Benua Asia & Eropa serta Samudra Atlantik & Pasifik', 'Benua Amerika & Australia serta Samudra Hindia & Arktik', 'Benua Asia & Afrika serta Samudra Atlantik & Hindia'], 'ips', 'Letak Geografis'),
    qChoice('sd5_ips2', 'kapten', 'Peristiwa pembacaan Sumpah Pemuda yang mempersatukan pemuda Nusantara terjadi pada tanggal...', 'Setiap tahun diperingati pada bulan Oktober.', '28 Oktober 1928', ['20 Mei 1908', '17 Agustus 1945', '10 November 1945'], 'ips', 'Sejarah Nasional'),
    qChoice('sd5_ips3', 'kapten', 'Organisasi pergerakan nasional pertama di Indonesia yang berdiri pada 20 Mei 1908 dan diperingati sebagai Hari Kebangkitan Nasional adalah...', 'Didirikan oleh dr. Soetomo dan mahasiswa STOVIA.', 'Budi Utomo', ['Sarekat Islam', 'Indische Partij', 'Perhimpunan Indonesia'], 'ips', 'Sejarah Nasional'),
    qChoice('sd5_ips4', 'kapten', 'Usaha ekonomi yang dikelola bersama oleh sekelompok orang berdasarkan asas kekeluargaan adalah...', 'Sesuai UUD 1945 Pasal 33.', 'Koperasi', ['Firma dagang', 'Perusahaan perseorangan', 'Perseroan terbatas'], 'ips', 'Ekonomi')
  );

  // 10 soal Benar / Salah Kelas 5
  qs.push(
    makeTrueFalse('sd5_tf_1', 'bimo', 'Volume balok dengan ukuran 8 cm × 5 cm × 4 cm adalah 160 cm³.', true, '8 × 5 = 40, lalu 40 × 4 = 160 cm³.'),
    makeTrueFalse('sd5_tf_2', 'bimo', 'Pecahan 3/4 jika diubah ke bentuk persen menjadi 65%.', false, '3/4 × 100% = 75%, bukan 65%.'),
    makeTrueFalse('sd5_tf_3', 'sulo', 'Panas matahari sampai ke permukaan bumi melalui peristiwa konduksi.', false, 'Panas matahari merambat melewati ruang hampa secara radiasi, bukan konduksi.'),
    makeTrueFalse('sd5_tf_4', 'sulo', 'Sel darah putih (leukosit) berfungsi melawan kuman penyakit yang masuk ke tubuh.', true, 'Leukosit berperan sebagai sistem pertahanan tubuh.'),
    makeTrueFalse('sd5_tf_5', 'luna', 'Pantun selalu memiliki rima akhir a-a-b-b di setiap baitnya.', false, 'Pantun bersajak silang a-b-a-b, sedangkan syair bersajak a-a-a-a.'),
    makeTrueFalse('sd5_tf_6', 'kapten', 'Indonesia disebut negara agraris karena sebagian besar penduduknya bermata pencaharian di bidang pertanian.', true, 'Tanah subur mendukung sektor pertanian Indonesia.'),
    makeTrueFalse('sd5_tf_7', 'bimo', 'Jika skala peta 1 : 100.000, maka 5 cm pada peta sama dengan 5 km jarak sebenarnya.', true, '5 × 100.000 cm = 500.000 cm = 5 km.'),
    makeTrueFalse('sd5_tf_8', 'sulo', 'Ulat dan belalang sama-sama mengalami fase pupa (kepompong) dalam daur hidupnya.', false, 'Hanya serangga bermetamorfosis sempurna seperti kupu-kupu yang melalui fase pupa.'),
    makeTrueFalse('sd5_tf_9', 'luna', 'Penulisan kata "kreativitas" lebih baku daripada "kreatifitas".', true, 'Akhiran serapan yang baku menggunakan -tas dari kata dasar kreatif → kreativitas.'),
    makeTrueFalse('sd5_tf_10', 'bimo', 'Sebuah kubus memiliki 6 sisi berbentuk persegi yang seluruhnya sama luas.', true, 'Keenam sisi kubus berbentuk persegi kongruen.')
  );

  // 32 soal tambahan Kelas 5 SD
  const volP = 10 + tier * 2;
  const volL = 5 + (lvlBoost % 3);
  const volT = 4 + tier;
  const extra5: GameQuestion[] = [
    qChoice('sd5_ext_m1', 'bimo', `Volume balok dengan ukuran panjang ${volP} cm, lebar ${volL} cm, dan tinggi ${volT} cm adalah...`, 'Volume balok = panjang × lebar × tinggi.', `${volP * volL * volT} cm³`, [`${volP * volL * (volT + 1)} cm³`, `${2 * (volP * volL + volP * volT + volL * volT)} cm³`], 'geometri', 'Volume Balok'),
    qChoice('sd5_ext_m2', 'bimo', 'Hasil penjumlahan pecahan campuran 1 1/2 + 2 1/4 adalah...', '1 + 2 = 3, lalu 2/4 + 1/4 = 3/4.', '3 3/4', ['3 2/6', '4 1/4'], 'math', 'Pecahan Campuran'),
    qChoice('sd5_ext_m3', 'bimo', 'Hasil dari 2,4 + 1,75 - 0,5 adalah...', 'Sejajarkan tanda koma desimal saat menjumlah dan mengurang.', '3,65', ['3,45', '4,15'], 'math', 'Desimal'),
    qChoice('sd5_ext_m4', 'bimo', 'Debit air selang adalah 12 liter/menit. Untuk mengisi bak 180 liter dibutuhkan waktu...', 'Waktu = Volume ÷ Debit.', '15 menit', ['12 menit', '20 menit'], 'math', 'Debit & Waktu'),
    qChoice('sd5_ext_m5', 'bimo', 'Jarak kota P dan Q pada peta 6 cm. Jika jarak sebenarnya 90 km, skala peta tersebut adalah...', '90 km = 9.000.000 cm; 6 : 9.000.000 = 1 : 1.500.000.', '1 : 1.500.000', ['1 : 150.000', '1 : 540.000'], 'math', 'Skala Peta'),
    qChoice('sd5_ext_m6', 'bimo', 'Nilai dari 7³ - 5³ adalah...', '7³ = 343 dan 5³ = 125.', '218', ['8', '228'], 'math', 'Bilangan Kubik'),
    qChoice('sd5_ext_m7', 'bimo', 'Sebuah mobil menempuh jarak 210 km dengan kecepatan rata-rata 70 km/jam. Waktu tempuhnya adalah...', 'Waktu = Jarak ÷ Kecepatan.', '3 jam', ['2,5 jam', '4 jam'], 'math', 'Kecepatan & Waktu'),
    qChoice('sd5_ext_m8', 'bimo', 'Umur kakak dan adik berbanding 5 : 3. Jika selisih umur mereka 6 tahun, maka umur kakak adalah...', '5/(5-3) × 6 = 5/2 × 6.', '15 tahun', ['9 tahun', '18 tahun'], 'math', 'Perbandingan'),
    qChoice('sd5_ext_m9', 'bimo', 'Sebuah kotak kubus tanpa tutup memiliki luas alas 64 cm². Volume kotak kubus tersebut adalah...', 'Rusuk = √64 = 8 cm, lalu volume = 8³.', '512 cm³', ['256 cm³', '384 cm³'], 'geometri', 'Volume Kubus'),
    qChoice('sd5_ext_m10', 'bimo', 'Bentuk persen dari pecahan 7/20 adalah...', 'Kalikan pembilang dan penyebut dengan 5 agar menjadi per 100.', '35%', ['25%', '70%'], 'math', 'Persen'),
    qChoice('sd5_ext_i1', 'sulo', 'Sendi yang memungkinkan gerakan ke segala arah seperti antara tulang lengan atas dan tulang bahu disebut...', 'Memiliki bonggol seperti peluru dalam mangkuk.', 'Sendi peluru', ['Sendi engsel', 'Sendi putar', 'Sendi pelana'], 'ipa', 'Rangka Manusia'),
    qChoice('sd5_ext_i2', 'sulo', 'Gerakan tulang siku dan lutut yang hanya bisa bergerak satu arah merupakan kerja dari...', 'Seperti engsel pintu rumah.', 'Sendi engsel', ['Sendi peluru', 'Sendi geser', 'Sendi putar'], 'ipa', 'Rangka Manusia'),
    qChoice('sd5_ext_i3', 'sulo', 'Organ tubuh manusia yang berfungsi memompa darah ke seluruh tubuh dan paru-paru adalah...', 'Terdiri dari 4 ruang (2 serambi, 2 bilik).', 'Jantung', ['Paru-paru', 'Hati', 'Ginjal'], 'ipa', 'Peredaran Darah'),
    qChoice('sd5_ext_i4', 'sulo', 'Proses penguapan air dari permukaan daun tumbuhan ke atmosfer dalam siklus air disebut...', 'Penguapan dari makhluk hidup tumbuhan.', 'Transpirasi', ['Evaporasi', 'Kondensasi', 'Infiltrasi'], 'ipa', 'Siklus Air'),
    qChoice('sd5_ext_i5', 'sulo', 'Celah sambungan rel kereta api dibuat agak renggang agar saat siang hari terik...', 'Logam besi bertambah panjang saat terkena panas.', 'Rel tidak bengkok saat mengalami pemuaian panjang', ['Kereta api melaju lebih pelan saat belok', 'Air hujan mudah mengalir ke bawah rel', 'Suara roda kereta terdengar lebih keras'], 'ipa', 'Pemuaian'),
    qChoice('sd5_ext_i6', 'sulo', 'Larutan garam dapur di dalam air jernih termasuk contoh campuran...', 'Zat terlarut menyatu merata sempurna.', 'Campuran homogen', ['Campuran heterogen', 'Zat tunggal unsur', 'Endapan kasar'], 'ipa', 'Zat Campuran'),
    qChoice('sd5_ext_b1', 'luna', 'Manakah penulisan kata BAKU yang tepat untuk kata "antri", "ijin", dan "apotik"?', 'Sesuai KBBI: antre, izin, apotek.', 'Antre, izin, apotek', ['Antri, ijin, apotek', 'Antre, ijin, apotik', 'Antri, izin, apotik'], 'bahasa', 'Kata Baku'),
    qChoice('sd5_ext_b2', 'luna', 'Kalimat yang menggunakan majas HIPERBOLA adalah...', 'Mengungkapkan sesuatu secara sangat berlebih-lebihan.', 'Tangisannya menggetarkan seluruh isi bumi dan langit.', ['Matahari tersenyum ramah menyapa pagi.', 'Ia dikenal sebagai kutu buku di kelas.', 'Wajahnya bersinar bagaikan rembulan.'], 'bahasa', 'Majas'),
    qChoice('sd5_ext_b3', 'luna', 'Ciri utama surat undangan resmi dibandingkan surat pribadi adalah penggunaan...', 'Surat resmi dikeluarkan oleh lembaga/sekolah.', 'Kop surat, nomor surat, dan bahasa baku', ['Bahasa santai penuh singkatan gaul', 'Tanpa tanggal dan tanpa tanda tangan', 'Hiasan gambar bebas di seluruh halaman'], 'bahasa', 'Surat Resmi'),
    qChoice('sd5_ext_b4', 'luna', 'Antonim kata "PRODUKTIF" adalah...', 'Tidak menghasilkan karya atau hasil.', 'Konsumtif / Pasif', ['Kreatif', 'Aktif', 'Inovatif'], 'bahasa', 'Antonim'),
    {
      id: 'sd5_ext_wb1',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "PANTUN"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata PANTUN!',
      hint: 'P - A - N - T - U - N.',
      mainVisual: { type: 'emoji', emoji: '📜', label: 'Puisi Lama', size: 'lg' },
      targetWord: 'PANTUN',
      scrambledLetters: ['N', 'P', 'T', 'A', 'N', 'U'],
    },
    {
      id: 'sd5_ext_seq1',
      kind: 'sequence',
      guideCharacter: 'sulo',
      categoryTag: 'Siklus Air',
      prompt: 'Urutkan 3 tahap utama siklus air dari penguapan hingga hujan turun!',
      spokenPrompt: 'Urutkan tahapan siklus air dari penguapan hingga hujan!',
      hint: 'Air menguap (evaporasi), mengembun jadi awan (kondensasi), lalu hujan (presipitasi).',
      sequenceSteps: [
        { id: 'sa1', label: 'Evaporasi (Menguap)', visual: { type: 'emoji', emoji: '☀️' }, correctOrder: 1 },
        { id: 'sa2', label: 'Kondensasi (Jadi Awan)', visual: { type: 'emoji', emoji: '☁️' }, correctOrder: 2 },
        { id: 'sa3', label: 'Presipitasi (Hujan)', visual: { type: 'emoji', emoji: '🌧️' }, correctOrder: 3 },
      ],
    },
    {
      id: 'sd5_ext_seq2',
      kind: 'sequence',
      guideCharacter: 'sulo',
      categoryTag: 'Rantai Makanan',
      prompt: 'Urutkan rantai makanan di ekosistem sawah mulai dari produsen!',
      spokenPrompt: 'Urutkan rantai makanan sawah mulai dari produsen!',
      hint: 'Padi dimakan tikus, lalu tikus dimakan ular.',
      sequenceSteps: [
        { id: 'rm1', label: 'Padi (Produsen)', visual: { type: 'emoji', emoji: '🌾' }, correctOrder: 1 },
        { id: 'rm2', label: 'Tikus (Konsumen I)', visual: { type: 'emoji', emoji: '🐭' }, correctOrder: 2 },
        { id: 'rm3', label: 'Ular (Konsumen II)', visual: { type: 'emoji', emoji: '🐍' }, correctOrder: 3 },
      ],
    },
    qChoice('sd5_ext_ips1', 'kapten', 'Indonesia disebut negara MARITIM karena sebagian besar wilayahnya berupa...', 'Dua pertiga wilayah Indonesia berupa perairan laut.', 'Lautan luas yang menghubungkan ribuan pulau', ['Pegunungan es di kutub utara', 'Gurun pasir kering yang sangat luas', 'Daratan tunggal tanpa batas pantai'], 'ips', 'Geografi'),
    qChoice('sd5_ext_ips2', 'kapten', 'Proklamasi Kemerdekaan Republik Indonesia dibacakan oleh Ir. Soekarno didampingi Drs. Mohammad Hatta pada tanggal...', 'Menandai lahirnya negara Indonesia merdeka.', '17 Agustus 1945', ['28 Oktober 1928', '10 November 1945', '1 Juni 1945'], 'ips', 'Sejarah'),
    qChoice('sd5_ext_ips3', 'kapten', 'Batas wilayah Indonesia di sebelah selatan berbatasan langsung dengan Samudra Hindia dan benua...', 'Terletak di selatan Nusa Tenggara dan Papua.', 'Benua Australia', ['Benua Eropa', 'Benua Afrika', 'Benua Amerika'], 'ips', 'Letak Geografis'),
    qChoice('sd5_ext_ips4', 'kapten', 'Kegiatan menjual barang produksi dalam negeri ke luar negeri disebut kegiatan...', 'Ek = keluar.', 'Ekspor', ['Impor', 'Distribusi lokal', 'Konsumsi'], 'ips', 'Ekonomi'),
    makeTrueFalse('sd5_ext_tf1', 'bimo', 'Hasil dari 2/5 × 3/4 adalah 3/10.', true, '6/20 disederhanakan bagi 2 menjadi 3/10.'),
    makeTrueFalse('sd5_ext_tf2', 'sulo', 'Logam tembaga dan aluminium termasuk bahan isolator panas.', false, 'Tembaga dan aluminium menghantarkan panas dengan baik sehingga disebut konduktor.'),
    makeTrueFalse('sd5_ext_tf3', 'luna', 'Satu bait pantun terdiri atas 4 baris, dengan baris 1–2 sebagai sampiran dan baris 3–4 sebagai isi.', true, 'Itulah ciri khas struktur pantun Indonesia.'),
    makeTrueFalse('sd5_ext_tf4', 'kapten', 'Bapak Koperasi Indonesia yang turut memperjuangkan ekonomi kerakyatan adalah Drs. Mohammad Hatta.', true, 'Mohammad Hatta mendapat julukan Bapak Koperasi Indonesia.'),
    makeTrueFalse('sd5_ext_tf5', 'bimo', 'Bilangan 1.000 merupakan hasil dari 10 pangkat 3 (10³).', true, '10 × 10 × 10 = 1.000.'),
  ];
  qs.push(...extra5);

  return qs;
}

// =============================================================================
// KELAS 6 SD — 82+ Soal Khusus SD Kelas 6
// =============================================================================
function buildGrade6SdQuestions(
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  const tier = diffTier(difficulty);
  const lvlBoost = Math.max(0, levelNumber - 1);
  const rCircle = tier === 0 ? 7 : tier === 1 ? 14 : tier === 2 ? 21 : 28;
  const kelCircle = 2 * (22 / 7) * rCircle;
  const areaCircle = (22 / 7) * rCircle * rCircle;
  const qs: GameQuestion[] = [];

  // 16 soal Matematika Kelas 6
  qs.push(
    qChoice('sd6_m1', 'bimo', 'Hasil dari (-18) + 27 - (-9) adalah...', 'Ingat: dikurangi negatif sama dengan ditambah positif (-18 + 27 + 9).', '18', ['0', '20'], 'math', 'Bilangan Bulat'),
    qChoice('sd6_m2', 'bimo', 'Hasil dari (-8) × 6 + (-24) ÷ (-4) adalah...', 'Kerjakan perkalian (-48) dan pembagian (+6) terlebih dahulu.', '-42', ['-54', '42'], 'math', 'Bilangan Bulat'),
    qChoice('sd6_m3', 'bimo', `Keliling lingkaran yang berjari-jari ${rCircle} cm (π = 22/7) adalah...`, 'Keliling = 2 × π × r.', `${kelCircle} cm`, [`${kelCircle / 2} cm`, `${areaCircle} cm`], 'geometri', 'Lingkaran'),
    qChoice('sd6_m4', 'bimo', `Luas lingkaran yang berdiameter ${rCircle * 2} cm (π = 22/7) adalah...`, 'Jari-jari = diameter ÷ 2. Luas = π × r².', `${areaCircle} cm²`, [`${kelCircle} cm²`, `${areaCircle / 2} cm²`], 'geometri', 'Lingkaran'),
    qChoice('sd6_m5', 'bimo', 'Sebuah bangun berbentuk setengah lingkaran memiliki jari-jari 14 cm (π = 22/7). Luas setengah lingkaran itu adalah...', '½ × (22/7 × 14 × 14).', '308 cm²', ['616 cm²', '154 cm²'], 'geometri', 'Lingkaran'),
    qChoice('sd6_m6', 'bimo', 'Data nilai ulangan 6 siswa: 75, 80, 85, 80, 90, 70. Rata-rata (mean) nilai tersebut adalah...', 'Jumlahkan semua data (480) lalu bagi 6.', '80', ['82', '78'], 'math', 'Statistika'),
    qChoice('sd6_m7', 'bimo', 'Data berat badan (kg): 34, 36, 35, 36, 38, 36, 37. Modus dan median data tersebut berturut-turut adalah...', 'Modus nilai terbanyak muncul; median nilai tengah setelah diurutkan.', '36 dan 36', ['35 dan 36', '36 dan 37'], 'math', 'Statistika'),
    qChoice('sd6_m8', 'bimo', 'Volume tabung dengan jari-jari alas 7 cm dan tinggi 12 cm (π = 22/7) adalah...', 'Volume = π × r² × t = 154 × 12.', '1.848 cm³', ['1.540 cm³', '924 cm³'], 'geometri', 'Volume Tabung'),
    qChoice('sd6_m9', 'bimo', 'Volume kerucut dengan luas alas 60 cm² dan tinggi 12 cm adalah...', 'Volume kerucut = 1/3 × luas alas × tinggi.', '240 cm³', ['720 cm³', '360 cm³'], 'geometri', 'Volume Kerucut'),
    qChoice('sd6_m10', 'bimo', 'Harga sebuah jaket Rp160.000 mendapat diskon 25%. Harga yang harus dibayar adalah...', 'Potongan 25% = 1/4 × 160.000 = Rp40.000.', 'Rp120.000', ['Rp135.000', 'Rp40.000'], 'math', 'Aritmatika Sosial'),
    qChoice('sd6_m11', 'bimo', 'Luas permukaan kubus dengan panjang rusuk 8 cm adalah...', '6 × sisi × sisi.', '384 cm²', ['512 cm²', '256 cm²'], 'geometri', 'Luas Permukaan'),
    qChoice('sd6_m12', 'bimo', 'Sebuah prisma segitiga memiliki jumlah titik sudut, rusuk, dan sisi berturut-turut sebanyak...', '2n titik sudut, 3n rusuk, n+2 sisi (n=3).', '6 titik sudut, 9 rusuk, 5 sisi', ['6 titik sudut, 8 rusuk, 5 sisi', '5 titik sudut, 9 rusuk, 6 sisi', '8 titik sudut, 12 rusuk, 6 sisi'], 'geometri', 'Bangun Ruang'),
    qChoice('sd6_m13', 'bimo', 'Urutan bilangan dari terbesar ke terkecil: 0,65 ; 3/4 ; 60% ; 0,7 adalah...', 'Ubah ke desimal: 0,75 ; 0,70 ; 0,65 ; 0,60.', '3/4 ; 0,7 ; 0,65 ; 60%', ['0,7 ; 3/4 ; 0,65 ; 60%', '60% ; 0,65 ; 0,7 ; 3/4', '3/4 ; 0,65 ; 0,7 ; 60%'], 'math', 'Bilangan Pecahan'),
    qChoice('sd6_m14', 'bimo', 'KPK dan FPB dari bilangan 24 dan 36 berturut-turut adalah...', 'Faktorisasi 24=2³×3, 36=2²×3².', 'KPK = 72 dan FPB = 12', ['KPK = 36 dan FPB = 6', 'KPK = 144 dan FPB = 12', 'KPK = 48 dan FPB = 6'], 'math', 'KPK & FPB'),
    qChoice('sd6_m15', 'bimo', 'Pada bidang koordinat Kartesius, titik P(-4, 5) terletak di sebelah...', 'X negatif ke kiri, Y positif ke atas.', '4 satuan ke kiri dan 5 satuan ke atas dari titik asal', ['4 satuan ke kanan dan 5 satuan ke bawah', '5 satuan ke kiri dan 4 satuan ke atas', '4 satuan ke kiri dan 5 satuan ke bawah'], 'math', 'Koordinat'),
    qChoice('sd6_m16', 'bimo', 'Jika 3/5 dari jumlah siswa kelas 6 adalah 24 anak, maka jumlah seluruh siswa kelas 6 adalah...', '24 × 5 ÷ 3.', '40 anak', ['36 anak', '45 anak'], 'math', 'Perbandingan')
  );

  // 14 soal IPA Kelas 6
  qs.push(
    qChoice('sd6_i1', 'sulo', 'Kelebihan rangkaian listrik PARALEL pada instalasi rumah dibandingkan rangkaian seri adalah...', 'Masing-masing cabang memiliki arus tersendiri.', 'Nyala lampu sama terang dan bila satu mati yang lain tetap menyala', ['Membutuhkan kabel lebih sedikit dan hemat sakelar', 'Jika satu lampu padam maka seluruh lampu ikut mati', 'Arus listrik hanya mengalir melalui satu jalur tunggal'], 'ipa', 'Listrik'),
    qChoice('sd6_i2', 'sulo', 'Komponen listrik pada senter atau rumah yang berfungsi memutus arus otomatis saat terjadi korsleting adalah...', 'Pengaman arus berlebih.', 'Sekering (MCB)', ['Generator', 'Transformator', 'Sakelar'], 'ipa', 'Listrik'),
    qChoice('sd6_i3', 'sulo', 'Magnet dapat dibuat secara buatan dengan tiga cara utama, yaitu...', 'Gosokan searah, dialiri arus DC, dan didekatkan magnet.', 'Menggosok, induksi, dan elektromagnetik', ['Memanaskan, memukul, dan menjatuhkan', 'Mendinginkan, merendam, dan menjemur', 'Memotong, membakar, dan membengkokkan'], 'ipa', 'Magnet'),
    qChoice('sd6_i4', 'sulo', 'Gerhana bulan total terjadi ketika posisi...', 'Bulan masuk ke dalam bayangan inti (umbra) bumi.', 'Bumi berada di antara Matahari dan Bulan pada satu garis lurus', ['Bulan berada di antara Matahari dan Bumi', 'Matahari berada di antara Bumi dan Bulan', 'Bumi berada di atas garis edar bulan dan matahari'], 'ipa', 'Tata Surya'),
    qChoice('sd6_i5', 'sulo', 'Akibat pergerakan Bumi berputar pada porosnya (rotasi bumi) adalah...', 'Berlangsung setiap 24 jam sekali.', 'Terjadinya siang dan malam serta gerak semu harian matahari', ['Terjadinya pergantian empat musim di belahan bumi', 'Perubahan lamanya siang dan malam sepanjang tahun', 'Terjadinya tahun kabisat setiap empat tahun'], 'ipa', 'Tata Surya'),
    qChoice('sd6_i6', 'sulo', 'Planet terbesar dalam tata surya kita yang memiliki cincin tipis dan bintik merah raksasa adalah...', 'Planet ke-5 dari matahari.', 'Jupiter', ['Saturnus', 'Uranus', 'Neptunus'], 'ipa', 'Tata Surya'),
    qChoice('sd6_i7', 'sulo', 'Tumbuhan cocor bebek berkembang biak secara vegetatif alami dengan menggunakan...', 'Tunas muncul pada lekukan tepi daun.', 'Tunas adventif pada daun', ['Umbi batang', 'Geragih (stolon)', 'Akar tinggal (rizoma)'], 'ipa', 'Perkembangbiakan'),
    qChoice('sd6_i8', 'sulo', 'Ciri khusus kelelawar untuk mengetahui arah terbang dan mencari mangsa di malam gelap adalah...', 'Memancarkan bunyi ultrasonik dan menangkap pantulannya.', 'Kemampuan ekolokasi dengan bunyi ultrasonik', ['Autotomi memutuskan ekornya', 'Mimikri mengubah warna tubuh', 'Kamuflase menyerupai daun kering'], 'ipa', 'Adaptasi Hewan'),
    qChoice('sd6_i9', 'sulo', 'Hewan paus, lumba-lumba, dan kelelawar berkembang biak dengan cara...', 'Semuanya termasuk kelompok mamalia.', 'Vivipar (melahirkan)', ['Ovipar (bertelur)', 'Ovovivipar (bertelur dan melahirkan)', 'Membelah diri'], 'ipa', 'Perkembangbiakan'),
    qChoice('sd6_i10', 'sulo', 'Tumbuhan kantong semar dan venus menangkap serangga bertujuan untuk memenuhi kebutuhan zat...', 'Tanahnya miskin unsur hara nitrogen.', 'Nitrogen', ['Kalsium', 'Fosfor', 'Magnesium'], 'ipa', 'Adaptasi Tumbuhan'),
    qChoice('sd6_i11', 'sulo', 'Ciri perubahan sekunder masa pubertas pada anak laki-laki antara lain adalah...', 'Dipengaruhi hormon testosteron.', 'Suara membesar menjadi lebih berat dan tumbuh jakun', ['Pinggul membesar', 'Suara menjadi lebih melengking', 'Tinggi badan berhenti bertumbuh'], 'ipa', 'Pertumbuhan'),
    qChoice('sd6_i12', 'sulo', 'Bagian bunga yang berfungsi sebagai alat kelamin jantan penghasil serbuk sari adalah...', 'Putik adalah alat kelamin betina.', 'Benang sari', ['Putik', 'Mahkota bunga', 'Kelopak bunga'], 'ipa', 'Tumbuhan'),
    qChoice('sd6_i13', 'sulo', 'Pembangkit listrik yang memanfaatkan energi kinetik aliran air terjun atau bendungan untuk memutar turbin adalah...', 'Air → Gerak → Listrik.', 'PLTA (Pembangkit Listrik Tenaga Air)', ['PLTU', 'PLTS', 'PLTB'], 'ipa', 'Energi Listrik'),
    qChoice('sd6_i14', 'sulo', 'Sistem penanggalan Tahun Masehi dihitung berdasarkan lamanya waktu...', '365 ¼ hari.', 'Revolusi Bumi mengelilingi Matahari', ['Rotasi Bumi pada porosnya', 'Revolusi Bulan mengelilingi Bumi', 'Rotasi Matahari pada porosnya'], 'ipa', 'Kalender')
  );

  // 10 soal Bahasa Indonesia & IPS Kelas 6
  qs.push(
    qChoice('sd6_b1', 'luna', 'Manakah kelompok kata BAKU seluruhnya yang sesuai dengan EYD V dan KBBI?', 'Cek: jadwal, izin, praktik, analisis.', 'Jadwal, izin, praktik, analisis', ['Jadual, ijin, praktek, analisa', 'Jadwal, ijin, praktik, analisa', 'Jadual, izin, praktek, analisis'], 'bahasa', 'Kata Baku'),
    qChoice('sd6_b2', 'luna', 'Bagian isi dalam struktur teks pidato persuasif memuat...', 'Setelah salam pembuka dan pendahuluan.', 'Uraian materi, argumen, serta ajakan kepada pendengar', ['Ucapan terima kasih dan salam penutup', 'Sapaan penghormatan kepada para tamu', 'Salam pembuka dan ucapan puji syukur'], 'bahasa', 'Pidato'),
    qChoice('sd6_b3', 'luna', 'Kalimat efektif yang benar (tanpa kata mubazir) di bawah ini adalah...', 'Hindari pengulangan kata bermakna sama seperti "agar supaya".', 'Siswa belajar dengan tekun agar meraih prestasi.', ['Siswa belajar tekun agar supaya bisa meraih prestasi.', 'Para seluruh siswa-siswa belajar bersama di kelas.', 'Semua banyak siswa belajar agar supaya pintar.'], 'bahasa', 'Kalimat Efektif'),
    qChoice('sd6_b4', 'luna', 'Formulir pendaftaran anggota perpustakaan sekolah wajib diisi dengan data yang...', 'Data harus jujur sesuai identitas resmi.', 'Benar, lengkap, dan sesuai kenyataan', ['Disingkat agar cepat selesai', 'Diisi sebagian saja tanpa alamat', 'Menggunakan nama samaran yang menarik'], 'bahasa', 'Formulir'),
    qChoice('sd6_b5', 'luna', 'Majas yang melebih-lebihkan suatu keadaan seperti "Suaranya menggelegar membelah langit" disebut...', 'Hiper = berlebih-lebihan.', 'Hiperbola', ['Personifikasi', 'Metafora', 'Simile'], 'bahasa', 'Majas'),
    qChoice('sd6_ips1', 'kapten', 'ASEAN didirikan pada tanggal 8 Agustus 1967 melalui penandatanganan...', 'Ditandatangani di ibu kota Thailand.', 'Deklarasi Bangkok', ['Deklarasi Djuanda', 'Konferensi Meja Bundar', 'Perjanjian Linggarjati'], 'ips', 'ASEAN'),
    qChoice('sd6_ips2', 'kapten', 'Wakil Indonesia yang ikut menandatangani pendirian ASEAN pada tahun 1967 adalah...', 'Menteri Luar Negeri Indonesia saat itu.', 'Adam Malik', ['Mohammad Hatta', 'Ali Sastroamidjojo', 'Agus Salim'], 'ips', 'ASEAN'),
    qChoice('sd6_ips3', 'kapten', 'Naskah Proklamasi Kemerdekaan Indonesia diketik rapi oleh...', 'Mengetik dari tulisan tangan Soekarno.', 'Sayuti Melik', ['Ahmad Soebardjo', 'Laksamana Maeda', 'Wikana'], 'ips', 'Proklamasi'),
    qChoice('sd6_ips4', 'kapten', 'Pertempuran heroik 10 November 1945 di Surabaya yang diperingati sebagai Hari Pahlawan digelorakan oleh...', 'Berpidato membakar semangat arek-arek Suroboyo.', 'Bung Tomo', ['Jenderal Ahmad Yani', 'Pangeran Diponegoro', 'Jenderal Sudirman'], 'ips', 'Sejarah'),
    qChoice('sd6_ips5', 'kapten', 'Satu-satunya negara di kawasan Asia Tenggara yang tidak pernah dijajah oleh bangsa Eropa adalah...', 'Dijuluki Negeri Gajah Putih.', 'Thailand', ['Vietnam', 'Filipina', 'Malaysia'], 'ips', 'ASEAN')
  );

  // 10 soal Benar / Salah Kelas 6
  qs.push(
    makeTrueFalse('sd6_tf_1', 'bimo', 'Hasil perkalian dua bilangan bulat negatif selalu menghasilkan bilangan positif.', true, 'Negatif × Negatif = Positif, contoh (-5) × (-4) = +20.'),
    makeTrueFalse('sd6_tf_2', 'bimo', 'Luas lingkaran berjari-jari 7 cm dengan π = 22/7 adalah 44 cm².', false, '44 cm adalah kelilingnya; luas lingkaran = 22/7 × 7 × 7 = 154 cm².'),
    makeTrueFalse('sd6_tf_3', 'bimo', 'Median adalah nilai yang paling sering muncul dalam sekumpulan data.', false, 'Nilai yang paling sering muncul disebut Modus; Median adalah nilai tengah data terurut.'),
    makeTrueFalse('sd6_tf_4', 'sulo', 'Planet Saturnus dikenal luas karena memiliki sistem cincin es dan debu yang paling jelas.', true, 'Cincin Saturnus adalah yang paling besar dan mencolok di tata surya.'),
    makeTrueFalse('sd6_tf_5', 'sulo', 'Pada rangkaian listrik seri, jika salah satu lampu putus maka lampu lainnya tetap menyala.', false, 'Pada rangkaian seri hanya ada satu jalur arus, sehingga semua lampu ikut padam.'),
    makeTrueFalse('sd6_tf_6', 'sulo', 'Bawang merah berkembang biak secara vegetatif alami menggunakan umbi lapis.', true, 'Umbi lapis terdiri dari lapisan daun tebal bertumpuk.'),
    makeTrueFalse('sd6_tf_7', 'luna', 'Kata "analisa" merupakan kata baku menurut Kamus Besar Bahasa Indonesia.', false, 'Kata bakunya adalah "analisis", bukan "analisa".'),
    makeTrueFalse('sd6_tf_8', 'kapten', 'Revolusi Bumi mengelilingi Matahari memakan waktu sekitar 365 ¼ hari dan menyebabkan pergantian musim.', true, 'Gerak revolusi dengan kemiringan sumbu bumi menimbulkan pergantian musim.'),
    makeTrueFalse('sd6_tf_9', 'bimo', 'Sebuah barang seharga Rp200.000 dengan diskon 15% mendapat potongan sebesar Rp30.000.', true, '15% × 200.000 = 30.000.'),
    makeTrueFalse('sd6_tf_10', 'kapten', 'Singapura adalah negara anggota ASEAN yang wilayah daratannya terluas di Asia Tenggara.', false, 'Indonesia adalah negara terluas di Asia Tenggara, sedangkan Singapura adalah yang terkecil.')
  );

  // 32 soal tambahan Kelas 6 SD
  const negA = -(12 + tier * 4 + lvlBoost);
  const posB = 19 + tier * 3;
  const extra6: GameQuestion[] = [
    qChoice('sd6_ext_m1', 'bimo', `Hasil dari (${negA}) + ${posB} - (-6) adalah...`, 'Ubah -(-6) menjadi +6 lalu hitung berurutan.', `${negA + posB + 6}`, [`${negA + posB - 6}`, `${negA - posB + 6}`], 'math', 'Bilangan Bulat'),
    qChoice('sd6_ext_m2', 'bimo', 'Suhu ruang pendingin mula-mula -4°C. Setelah listrik padam suhu naik 9°C. Suhu sekarang adalah...', '-4 + 9 = 5°C.', '5°C', ['-13°C', '13°C'], 'math', 'Bilangan Bulat'),
    qChoice('sd6_ext_m3', 'bimo', 'Sebuah lingkaran mempunyai diameter 20 cm (π = 3,14). Keliling lingkaran tersebut adalah...', 'Keliling = π × d = 3,14 × 20.', '62,8 cm', ['31,4 cm', '314 cm'], 'geometri', 'Lingkaran'),
    qChoice('sd6_ext_m4', 'bimo', 'Luas lingkaran dengan jari-jari 10 cm (π = 3,14) adalah...', 'Luas = π × r² = 3,14 × 10 × 10.', '314 cm²', ['62,8 cm²', '157 cm²'], 'geometri', 'Lingkaran'),
    qChoice('sd6_ext_m5', 'bimo', 'Volume prisma segitiga dengan luas alas 24 cm² dan tinggi prisma 15 cm adalah...', 'Volume prisma = luas alas × tinggi.', '360 cm³', ['180 cm³', '120 cm³'], 'geometri', 'Volume Prisma'),
    qChoice('sd6_ext_m6', 'bimo', 'Volume limas segiempat dengan sisi alas 6 cm (persegi) dan tinggi 10 cm adalah...', 'Volume limas = 1/3 × luas alas × tinggi = 1/3 × 36 × 10.', '120 cm³', ['360 cm³', '180 cm³'], 'geometri', 'Volume Limas'),
    qChoice('sd6_ext_m7', 'bimo', 'Rata-rata nilai 4 ulangan Dina adalah 80. Jika nilai ke-5 adalah 90, rata-rata 5 ulangan Dina menjadi...', 'Total 4 ulangan = 320, tambah 90 = 410, lalu 410 ÷ 5.', '82', ['85', '84'], 'math', 'Statistika'),
    qChoice('sd6_ext_m8', 'bimo', 'Median dari data nilai: 70, 90, 80, 60, 100, 85, 75 adalah...', 'Urutkan dulu: 60, 70, 75, 80, 85, 90, 100, lalu ambil nilai tengah.', '80', ['75', '85'], 'math', 'Statistika'),
    qChoice('sd6_ext_m9', 'bimo', 'Sebuah toko memberi diskon 20% untuk tas seharga Rp250.000. Besar potongan harganya adalah...', '20% × 250.000.', 'Rp50.000', ['Rp200.000', 'Rp40.000'], 'math', 'Aritmatika Sosial'),
    qChoice('sd6_ext_m10', 'bimo', 'Perbandingan kelereng Andi, Budi, dan Ciko adalah 2 : 3 : 5. Jika jumlah totalnya 60 butir, kelereng Ciko adalah...', '5/(2+3+5) × 60 = 5/10 × 60.', '30 butir', ['18 butir', '12 butir'], 'math', 'Rasio'),
    qChoice('sd6_ext_m11', 'bimo', 'Hasil dari 2,5 × 0,4 + 1,5 adalah...', '2,5 × 0,4 = 1,0 lalu ditambah 1,5.', '2,5', ['1,9', '3,0'], 'math', 'Operasi Desimal'),
    qChoice('sd6_ext_i1', 'sulo', 'Planet dalam tata surya yang memiliki ukuran paling kecil dan jarak paling dekat dengan Matahari adalah...', 'Planet urutan ke-1 dari Matahari.', 'Merkurius', ['Venus', 'Mars', 'Pluto'], 'ipa', 'Tata Surya'),
    qChoice('sd6_ext_i2', 'sulo', 'Planet yang dijuluki "Bintang Fajar" atau "Bintang Kejora" dan bersuhu paling panas akibat efek rumah kaca adalah...', 'Planet ke-2 dari Matahari.', 'Venus', ['Merkurius', 'Mars', 'Jupiter'], 'ipa', 'Tata Surya'),
    qChoice('sd6_ext_i3', 'sulo', 'Gerhana matahari terjadi pada siang hari apabila posisi...', 'Bayangan bulan jatuh ke permukaan bumi.', 'Bulan berada di antara Matahari dan Bumi dalam satu garis lurus', ['Bumi berada di antara Matahari dan Bulan', 'Matahari berada di antara Bumi dan Bulan', 'Bulan berada tepat di balik bayangan umbra bumi'], 'ipa', 'Tata Surya'),
    qChoice('sd6_ext_i4', 'sulo', 'Kutub magnet yang sejenis (misalnya Kutub Utara didekatkan dengan Kutub Utara) apabila didekatkan akan...', 'Sifat dasar kutub magnet.', 'Tolak-menolak', ['Tarik-menarik kuat', 'Diam tidak bergerak', 'Menghilang daya magnetnya'], 'ipa', 'Magnet'),
    qChoice('sd6_ext_i5', 'sulo', 'Tanaman stroberi dan pegagan berkembang biak secara vegetatif alami menggunakan batang menjalar di atas tanah yang disebut...', 'Disebut juga stolon.', 'Geragih (stolon)', ['Umbi lapis', 'Umbi akar', 'Spora'], 'ipa', 'Perkembangbiakan'),
    qChoice('sd6_ext_i6', 'sulo', 'Kemampuan cicak memutuskan ekornya secara tiba-tiba untuk mengelabui pemangsa disebut...', 'Auto = diri sendiri, tomi = memotong.', 'Autotomi', ['Mimikri', 'Ekolokasi', 'Hibernasi'], 'ipa', 'Adaptasi Hewan'),
    qChoice('sd6_ext_i7', 'sulo', 'Sumber energi listrik terbarukan yang memanfaatkan kekuatan angin untuk memutar kincir raksasa adalah...', 'B = Bayu (angin).', 'PLTB (Pembangkit Listrik Tenaga Bayu)', ['PLTA', 'PLTS', 'PLTU'], 'ipa', 'Energi Terbarukan'),
    qChoice('sd6_ext_b1', 'luna', 'Manakah deretan kata BAKU yang benar seluruhnya?', 'Periksa: aktif, apotek, nasihat, risiko.', 'Aktif, apotek, nasihat, risiko', ['Aktip, apotik, nasehat, resiko', 'Aktif, apotik, nasihat, resiko', 'Aktif, apotek, nasehat, risiko'], 'bahasa', 'Kata Baku'),
    qChoice('sd6_ext_b2', 'luna', 'Bagian awal teks pidato yang berisi salam sapaan kepada hadirin dan ucapan syukur disebut bagian...', 'Terletak sebelum bagian isi pidato.', 'Pembukaan / Pendahuluan', ['Isi pidato', 'Penutup pidato', 'Lampiran'], 'bahasa', 'Pidato'),
    qChoice('sd6_ext_b3', 'luna', 'Kalimat yang memiliki makna yang sama dalam bentuk teks prosedur atau laporan pengamatan harus bersifat...', 'Jelas dan sesuai fakta yang diamati.', 'Objektif, runtut, dan mudah dipahami', ['Berbelit-belit dan penuh khayalan', 'Menggunakan istilah rahasia pribadi', 'Ditulis tanpa tanda titik maupun koma'], 'bahasa', 'Laporan Pengamatan'),
    qChoice('sd6_ext_b4', 'luna', 'Majas yang membandingkan sesuatu secara langsung tanpa kata pembanding seperti "Ia adalah bintang kelas" disebut...', 'Metafora membandingkan langsung.', 'Metafora', ['Simile', 'Hiperbola', 'Personifikasi'], 'bahasa', 'Majas'),
    {
      id: 'sd6_ext_wb1',
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: 'Susun huruf menjadi kata "REVOLUSI"!',
      spokenPrompt: 'Susun huruf-huruf ini menjadi kata REVOLUSI!',
      hint: 'R - E - V - O - L - U - S - I.',
      mainVisual: { type: 'emoji', emoji: '🌍', label: 'Gerak Bumi Mengitari Matahari', size: 'lg' },
      targetWord: 'REVOLUSI',
      scrambledLetters: ['V', 'R', 'O', 'E', 'U', 'L', 'I', 'S'],
    },
    {
      id: 'sd6_ext_seq1',
      kind: 'sequence',
      guideCharacter: 'sulo',
      categoryTag: 'Tata Surya',
      prompt: 'Urutkan 3 planet terdalam dalam Tata Surya dari yang paling dekat dengan Matahari!',
      spokenPrompt: 'Urutkan 3 planet terdalam dari yang paling dekat dengan Matahari!',
      hint: 'Merkurius, lalu Venus, lalu Bumi.',
      sequenceSteps: [
        { id: 'pl1', label: 'Merkurius', visual: { type: 'emoji', emoji: '🪨' }, correctOrder: 1 },
        { id: 'pl2', label: 'Venus', visual: { type: 'emoji', emoji: '🟠' }, correctOrder: 2 },
        { id: 'pl3', label: 'Bumi', visual: { type: 'emoji', emoji: '🌍' }, correctOrder: 3 },
      ],
    },
    {
      id: 'sd6_ext_seq2',
      kind: 'sequence',
      guideCharacter: 'bimo',
      categoryTag: 'Bilangan Bulat',
      prompt: 'Urutkan bilangan bulat berikut dari yang TERKECIL ke TERBESAR!',
      spokenPrompt: 'Urutkan bilangan bulat dari yang terkecil ke terbesar!',
      hint: 'Bilangan negatif bernilai lebih kecil daripada nol dan bilangan positif.',
      sequenceSteps: [
        { id: 'bb1', label: '-12', visual: { type: 'star', label: '-12' }, correctOrder: 1 },
        { id: 'bb2', label: '-3', visual: { type: 'star', label: '-3' }, correctOrder: 2 },
        { id: 'bb3', label: '5', visual: { type: 'star', label: '5' }, correctOrder: 3 },
      ],
    },
    qChoice('sd6_ext_ips1', 'kapten', 'Kota tempat ditandatanganinya Deklarasi Pendirian ASEAN pada 8 Agustus 1967 adalah...', 'Ibu kota negara Thailand.', 'Bangkok, Thailand', ['Jakarta, Indonesia', 'Manila, Filipina', 'Kuala Lumpur, Malaysia'], 'ips', 'ASEAN'),
    qChoice('sd6_ext_ips2', 'kapten', 'Peningkatan kerja sama perdagangan bebas dan ekonomi di kawasan Asia Tenggara bertujuan untuk...', 'Membantu negara anggota tumbuh bersama.', 'Memajukan kesejahteraan dan perekonomian masyarakat ASEAN', ['Mengisolasi perdagangan dengan benua lain', 'Menghapus penggunaan mata uang di semua negara', 'Membatasi pertukaran pelajar antarnegara'], 'ips', 'ASEAN'),
    qChoice('sd6_ext_ips3', 'kapten', 'Tokoh yang menjahit bendera pusaka Merah Putih untuk dikibarkan saat Proklamasi 17 Agustus 1945 adalah...', 'Istri Presiden pertama RI.', 'Ibu Fatmawati', ['R.A. Kartini', 'Cut Nyak Dien', 'Dewi Sartika'], 'ips', 'Proklamasi'),
    makeTrueFalse('sd6_ext_tf1', 'bimo', 'Bilangan -15 lebih besar daripada bilangan -6.', false, 'Pada garis bilangan, -15 berada di sebelah kiri -6 sehingga -15 < -6.'),
    makeTrueFalse('sd6_ext_tf2', 'sulo', 'Tumbuhan paku dan lumut berkembang biak secara vegetatif alami menggunakan spora.', true, 'Kotak spora pada daun paku menyebarkan spora untuk tumbuh menjadi individu baru.'),
    makeTrueFalse('sd6_ext_tf3', 'luna', 'Kata baku yang tepat menurut KBBI adalah "risiko", bukan "resiko".', true, 'Bentuk bakunya memakai huruf i di suku kata pertama: risiko.'),
    makeTrueFalse('sd6_ext_tf4', 'kapten', 'Lima negara pendiri ASEAN adalah Indonesia, Malaysia, Singapura, Thailand, dan Filipina.', true, 'Kelima negara tersebut menandatangani Deklarasi Bangkok pada tahun 1967.'),
  ];
  qs.push(...extra6);

  return qs;
}

export function getSdQuestionPool(
  grade: GradeLevel,
  difficulty: DifficultyLevel,
  levelNumber = 1
): GameQuestion[] {
  if (grade === 1) return buildGrade1SdQuestions(difficulty, levelNumber);
  if (grade === 2) return buildGrade2SdQuestions(difficulty, levelNumber);
  if (grade === 3) return buildGrade3SdQuestions(difficulty, levelNumber);
  if (grade === 4) return buildGrade4SdQuestions(difficulty, levelNumber);
  if (grade === 5) return buildGrade5SdQuestions(difficulty, levelNumber);
  return buildGrade6SdQuestions(difficulty, levelNumber);
}

export function getSdCurriculumQuestions(
  grade: GradeLevel,
  difficulty: DifficultyLevel,
  dualMode: boolean,
  _shuffleFn?: <T>(items: T[]) => T[],
  levelNumber = 1
): GameQuestion[] {
  const count = getSdLevelQuestionCount(levelNumber);
  const pool = getSdQuestionPool(grade, difficulty, levelNumber);
  if (dualMode) {
    return selectDualQuestions(pool, count).p1;
  }
  return selectSoloQuestions(`sd_g${grade}_L${levelNumber}_${difficulty}`, pool, count);
}

export function getSdCurriculumDualSession(
  grade: GradeLevel,
  difficulty: DifficultyLevel,
  levelNumber = 1
): { p1: GameQuestion[]; p2: GameQuestion[] } {
  const count = getSdLevelQuestionCount(levelNumber);
  const pool = getSdQuestionPool(grade, difficulty, levelNumber);
  return selectDualQuestions(pool, count);
}
