import { GradeLevel } from '../types';
import {
  DistractorDomain,
  generateCloseThirdDistractor,
  selectSoloItems,
  shuffle5Times,
} from '../utils/questionUtils';

export interface RaceQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  isTrueFalse?: boolean;
  categoryTag?: string;
}

export interface OceanBonusQuestion {
  id: string;
  prompt: string;
  options: string[];
  correct: number;
  hint: string;
  isTrueFalse?: boolean;
}

export interface LockPuzzle {
  id: string;
  title: string;
  instruction: string;
  hint: string;
  starNote?: string;
  visualKind?: 'pancasila';
  chestLevel?: number;
  levelTag?: string;
  tokens: string[];
  answer: string[];
}

export interface CompassWaypoint {
  r: number;
  c: number;
  emoji: string;
  label: string;
}

export interface CompassMission {
  id: number;
  title: string;
  clue: string;
  gridSize: number;
  start: { r: number; c: number };
  waypoints: CompassWaypoint[];
  goal: { r: number; c: number; label?: string };
  obstacles: { r: number; c: number; emoji: string; label: string }[];
}

export interface CannonTargetItem {
  label: string;
  emoji: string;
  image?: string;
  isPortrait?: boolean;
}

export interface CannonWaveConfig {
  id: number;
  title: string;
  instruction: string;
  goodTargets: CannonTargetItem[];
  decoyTargets: CannonTargetItem[];
}

function makeRaceMC(
  id: string,
  prompt: string,
  correct: string,
  close: [string, string] | [string, string, string],
  hint: string,
  domain: DistractorDomain,
  categoryTag: string
): RaceQuestion {
  const third =
    close.length === 3
      ? close[2]
      : generateCloseThirdDistractor(correct, close, domain, id);
  return {
    id,
    prompt,
    options: [correct, close[0], close[1], third],
    correctIndex: 0,
    hint,
    categoryTag,
  };
}

function makeRaceTF(
  id: string,
  statement: string,
  isTrue: boolean,
  hint: string
): RaceQuestion {
  const prompt = statement.startsWith('Benar atau Salah:')
    ? statement
    : `Benar atau Salah: ${statement}`;
  return {
    id,
    prompt,
    options: ['Benar', 'Salah'],
    correctIndex: isTrue ? 0 : 1,
    hint,
    isTrueFalse: true,
    categoryTag: 'Benar / Salah',
  };
}

function shuffleRaceOptions(q: RaceQuestion): RaceQuestion {
  if (q.isTrueFalse) {
    return { ...q, options: ['Benar', 'Salah'] };
  }
  const tagged = q.options.map((label, idx) => ({
    label,
    isCorrect: idx === q.correctIndex,
  }));
  const mixed = shuffle5Times(tagged);
  return {
    ...q,
    options: mixed.map((m) => m.label),
    correctIndex: mixed.findIndex((m) => m.isCorrect),
  };
}

function buildRacePool50(grade: GradeLevel): RaceQuestion[] {
  const pool: RaceQuestion[] = [];

  if (grade <= 2) {
    // 18 penjumlahan & pengurangan menantang Kelas 1-2
    for (let i = 0; i < 18; i++) {
      if (i % 2 === 0) {
        const a = 7 + (i % 9);
        const b = 5 + ((i * 3) % 8);
        const ans = a + b;
        pool.push(
          makeRaceMC(
            `rc_12_add_${i}`,
            `${a} + ${b} = ?`,
            `${ans}`,
            [`${ans + 1}`, `${Math.max(1, ans - 2)}`],
            `Mulai dari ${a}, hitung maju ${b} langkah.`,
            'math',
            'Menambah'
          )
        );
      } else {
        const a = 14 + (i % 11);
        const b = 5 + (i % 7);
        const ans = a - b;
        pool.push(
          makeRaceMC(
            `rc_12_sub_${i}`,
            `${a} - ${b} = ?`,
            `${ans}`,
            [`${ans + 2}`, `${Math.max(0, ans - 1)}`],
            `Hitung mundur dari ${a} sebanyak ${b} langkah.`,
            'math',
            'Mengurang'
          )
        );
      }
    }

    // 22 soal huruf, kata, logika, alam & nilai tempat
    const curated12: RaceQuestion[] = [
      makeRaceMC('rc_12_c1', 'Pada bilangan 58, angka 5 menempati nilai tempat...', 'Puluhan (50)', ['Satuan (5)', 'Ratusan (500)', 'Ribuan (5.000)'], 'Angka depan pada bilangan dua angka adalah puluhan.', 'math', 'Nilai Tempat'),
      makeRaceMC('rc_12_c2', 'Perkalian 3 × 6 sama artinya dengan...', '6 + 6 + 6 = 18', ['3 + 6 = 9', '6 + 6 = 12', '3 + 3 + 3 = 9'], 'Ada 3 kelompok angka 6.', 'math', 'Perkalian Awal'),
      makeRaceMC('rc_12_c3', 'Huruf VOKAL yang ada pada kata "KAPAL" adalah...', 'Huruf A saja', ['Huruf K dan P', 'Huruf L dan A', 'Huruf A dan I'], 'Huruf vokal adalah A, I, U, E, O.', 'bahasa', 'Huruf'),
      makeRaceMC('rc_12_c4', 'Suku kata pertama dari kata "PERAHU" adalah...', 'PE', ['PER', 'RA', 'HU'], 'Pemenggalan: pe - ra - hu.', 'bahasa', 'Suku Kata'),
      makeRaceMC('rc_12_c5', 'Lawan kata (antonim) dari kata "DERAS" pada aliran sungai adalah...', 'Tenang / Pelan', ['Besar', 'Jernih', 'Kencang'], 'Kebalikan dari mengalir sangat kencang.', 'bahasa', 'Antonim'),
      makeRaceMC('rc_12_c6', 'Hewan laut yang bernapas ke permukaan dan sangat cerdas menolong pelaut adalah...', 'Lumba-lumba', ['Kepiting batu', 'Bintang laut', 'Bulu babi'], 'Ia mamalia laut yang ramah.', 'alam', 'Satwa Laut'),
      makeRaceMC('rc_12_c7', 'Setelah selesai menyalakan api unggun di tepi pantai, tindakan wajib adalah...', 'Menyiram air sampai padam total', ['Menutupnya dengan daun kering', 'Membiarkannya tertiup angin', 'Menambah ranting kayu'], 'Pastikan tidak ada bara api tersisa.', 'alam', 'Jaga Hutan'),
      makeRaceMC('rc_12_c8', 'Bangun datar yang tidak memiliki satu pun titik sudut adalah...', 'Lingkaran', ['Segitiga', 'Persegi', 'Persegi panjang'], 'Bentuknya bundar melengkung.', 'geometri', 'Bangun Datar'),
      makeRaceMC('rc_12_c9', 'Campuran warna Biru dan Kuning menghasilkan warna...', 'Hijau', ['Ungu', 'Oranye', 'Cokelat'], 'Warna daun pepohonan di hutan.', 'geometri', 'Warna'),
      makeRaceMC('rc_12_c10', 'Jika hari ini hari Rabu, maka 2 hari lagi adalah hari...', 'Jumat', ['Kamis', 'Sabtu', 'Selasa'], 'Rabu → Kamis (1) → Jumat (2).', 'ips', 'Hari'),
      makeRaceMC('rc_12_c11', 'Matahari terbit setiap pagi di sebelah...', 'Timur', ['Barat', 'Utara', 'Selatan'], 'Terbit di Timur, tenggelam di Barat.', 'logika', 'Kompas'),
      makeRaceMC('rc_12_c12', 'Bagian pohon yang berada di dalam tanah untuk menyerap air adalah...', 'Akar', ['Batang', 'Daun', 'Ranting'], 'Menyerap air hujan dan menguatkan pohon.', 'ipa', 'Tumbuhan'),
      makeRaceMC('rc_12_c13', 'Bilangan genap yang terletak di antara 13 dan 17 adalah...', '14 dan 16', ['14 dan 15', '15 dan 17', '12 dan 14'], 'Bilangan genap habis dibagi 2.', 'math', 'Bilangan'),
      makeRaceMC('rc_12_c14', 'Dua keping uang Rp500 ditambah satu lembar Rp2.000 berjumlah...', 'Rp3.000', ['Rp2.500', 'Rp4.000', 'Rp3.500'], '500 + 500 = 1.000, lalu + 2.000.', 'math', 'Uang'),
      makeRaceMC('rc_12_c15', 'Kalimat "Di mana kapal berlabuh..." diakhiri tanda baca...', 'Tanda tanya (?)', ['Tanda seru (!)', 'Tanda titik (.)', 'Tanda koma (,)'], 'Kalimat menanyakan tempat.', 'bahasa', 'Tanda Baca'),
      makeRaceMC('rc_12_c16', 'Sampah plastik di laut sangat berbahaya bagi penyu karena...', 'Bisa termakan dan melukai penyu', ['Membuat penyu cepat berenang', 'Menambah ikan kecil', 'Menjadi makanan sehat penyu'], 'Penyu mengira plastik bening sebagai ubur-ubur.', 'alam', 'Jaga Laut'),
      makeRaceMC('rc_12_c17', 'Pola bilangan loncat 3: 4, 7, 10, 13, ... Angka berikutnya adalah...', '16', ['15', '17', '18'], 'Setiap langkah ditambah 3.', 'math', 'Pola Angka'),
      makeRaceMC('rc_12_c18', '1 jam terdiri atas berapa menit?', '60 menit', ['30 menit', '100 menit', '45 menit'], 'Satu putaran jarum menit = 60 menit.', 'math', 'Waktu'),
      makeRaceMC('rc_12_c19', 'Lawan arah dari Utara pada kompas adalah...', 'Selatan', ['Timur', 'Barat', 'Tenggara'], 'Utara di atas, Selatan di bawah.', 'logika', 'Arah'),
      makeRaceMC('rc_12_c20', 'Urutan bilangan dari terbesar: 19, 12, 24, 16 adalah...', '24, 19, 16, 12', ['24, 16, 19, 12', '12, 16, 19, 24', '19, 24, 16, 12'], 'Mulai dari angka paling besar (24).', 'math', 'Urutan'),
      makeRaceMC('rc_12_c21', 'Kata baku penulisan huruf kapital nama kota adalah...', 'Pulau Jawa', ['pulau jawa', 'Pulau jawa', 'pulau Jawa'], 'Nama geografi diawali huruf besar.', 'bahasa', 'Huruf Kapital'),
      makeRaceMC('rc_12_c22', 'Jika 12 permen dibagi sama rata kepada 4 anak, tiap anak mendapat...', '3 permen', ['4 permen', '2 permen', '6 permen'], '12 ÷ 4 = 3.', 'math', 'Pembagian'),
    ];
    pool.push(...curated12);

    // 10 soal Benar / Salah
    pool.push(
      makeRaceTF('rc_12_tf1', 'Hasil dari 9 + 8 adalah 17.', true, '9 + 1 = 10, tambah 7 menjadi 17.'),
      makeRaceTF('rc_12_tf2', 'Hasil dari 16 - 7 adalah 8.', false, '16 - 7 sama dengan 9.'),
      makeRaceTF('rc_12_tf3', 'Huruf B dan K termasuk kelompok huruf vokal.', false, 'B dan K adalah konsonan; vokal adalah A, I, U, E, O.'),
      makeRaceTF('rc_12_tf4', 'Bangun segitiga memiliki 3 sisi dan 3 sudut.', true, 'Segi-tiga berarti bersisi tiga.'),
      makeRaceTF('rc_12_tf5', 'Membuang sampah ke sungai membuat air semakin jernih.', false, 'Sampah mencemari sungai dan menyumbat aliran.'),
      makeRaceTF('rc_12_tf6', 'Bilangan 34 lebih besar daripada bilangan 29.', true, '3 puluhan lebih besar dari 2 puluhan.'),
      makeRaceTF('rc_12_tf7', 'Satu minggu terdiri dari 7 hari.', true, 'Senin hingga Minggu ada 7 hari.'),
      makeRaceTF('rc_12_tf8', 'Matahari terbenam di arah Timur.', false, 'Matahari terbenam di arah Barat.'),
      makeRaceTF('rc_12_tf9', 'Daun kering bisa dijadikan pupuk kompos tanpa dibakar.', true, 'Kompos menyuburkan tanaman dan bebas asap.'),
      makeRaceTF('rc_12_tf10', 'Hasil perkalian 2 × 7 adalah 14.', true, '7 + 7 = 14.')
    );
    return pool;
  }

  if (grade <= 4) {
    // 18 math problems Kelas 3-4
    for (let i = 0; i < 18; i++) {
      if (i % 3 === 0) {
        const a = 6 + (i % 7);
        const b = 4 + ((i * 2) % 8);
        const prod = a * b;
        pool.push(makeRaceMC(`rc_34_mul_${i}`, `${a} × ${b} + 4 = ?`, `${prod + 4}`, [`${prod}`, `${prod + 8}`], `Kalikan ${a} × ${b} dulu, lalu tambah 4.`, 'math', 'Operasi Campuran'));
      } else if (i % 3 === 1) {
        const div = 4 + (i % 6);
        const quo = 6 + (i % 8);
        pool.push(makeRaceMC(`rc_34_div_${i}`, `${div * quo} ÷ ${div} = ?`, `${quo}`, [`${quo + 2}`, `${Math.max(1, quo - 1)}`], `Cari bilangan yang dikali ${div} hasilnya ${div * quo}.`, 'math', 'Pembagian'));
      } else {
        const a = 45 + i * 7;
        const b = 18 + i * 3;
        pool.push(makeRaceMC(`rc_34_sub_${i}`, `${a} - ${b} = ?`, `${a - b}`, [`${a - b + 10}`, `${a - b - 4}`], `Kurangkan satuan dan puluhan dengan teliti.`, 'math', 'Pengurangan'));
      }
    }

    const curated34: RaceQuestion[] = [
      makeRaceMC('rc_34_c1', 'KPK dari bilangan 6 dan 8 adalah...', '24', ['12', '48', '18'], 'Kelipatan 6: 6,12,18,24; kelipatan 8: 8,16,24.', 'math', 'KPK'),
      makeRaceMC('rc_34_c2', 'FPB dari bilangan 18 dan 24 adalah...', '6', ['3', '12', '9'], 'Pembagi terbesar yang membagi habis 18 dan 24.', 'math', 'FPB'),
      makeRaceMC('rc_34_c3', 'Pecahan yang senilai dengan 2/3 adalah...', '4/6', ['3/5', '4/9', '2/6'], 'Kalikan pembilang dan penyebut dengan 2.', 'math', 'Pecahan'),
      makeRaceMC('rc_34_c4', 'Keliling persegi yang memiliki luas 64 cm² adalah...', '32 cm', ['16 cm', '24 cm', '36 cm'], 'Sisi = √64 = 8 cm, keliling = 4 × 8.', 'geometri', 'Geometri'),
      makeRaceMC('rc_34_c5', 'Sudut yang besarnya tepat 90° disebut sudut...', 'Siku-siku', ['Lancip', 'Tumpul', 'Lurus'], 'Seperti pojok buku tulis.', 'geometri', 'Sudut'),
      makeRaceMC('rc_34_c6', 'Proses tumbuhan hijau membuat makanan dengan cahaya matahari disebut...', 'Fotosintesis', ['Respirasi', 'Kondensasi', 'Transpirasi'], 'Terjadi di klorofil daun.', 'ipa', 'IPA'),
      makeRaceMC('rc_34_c7', 'Perubahan wujud uap air menjadi titik-titik air di udara dingin disebut...', 'Mengembun (Kondensasi)', ['Menguap', 'Menyublim', 'Membeku'], 'Membentuk embun dan awan.', 'ipa', 'Wujud Benda'),
      makeRaceMC('rc_34_c8', 'Gaya yang menyebabkan benda selalu jatuh menuju permukaan bumi adalah...', 'Gaya gravitasi', ['Gaya gesek', 'Gaya magnet', 'Gaya pegas'], 'Gaya tarik bumi.', 'ipa', 'Gaya'),
      makeRaceMC('rc_34_c9', 'Kegiatan menanam kembali pohon di hutan yang gundul disebut...', 'Reboisasi', ['Abrasi', 'Erosi', 'Deforestasi'], 'Memulihkan hutan yang rusak.', 'alam', 'Lingkungan'),
      makeRaceMC('rc_34_c10', 'Hutan bakau (mangrove) di tepi pantai sangat penting untuk mencegah...', 'Abrasi pantai', ['Gempa bumi', 'Hujan es', 'Erupsi gunung'], 'Akar bakau menahan hantaman ombak.', 'alam', 'Pesisir'),
      makeRaceMC('rc_34_c11', 'Antonim (lawan kata) dari kata "HEMAT" adalah...', 'Boros', ['Cermat', 'Teliti', 'Irit'], 'Memakai secara berlebihan.', 'bahasa', 'Antonim'),
      makeRaceMC('rc_34_c12', 'Kata dasar "sapu" jika mendapat awalan "me-" menjadi...', 'Menyapu', ['Mensapu', 'Mesapu', 'Menyapi'], 'Huruf S luluh menjadi meny-.', 'bahasa', 'Imbuhan'),
      makeRaceMC('rc_34_c13', 'Penulisan kata baku yang benar sesuai KBBI adalah...', 'Apotek dan nasihat', ['Apotik dan nasehat', 'Apotek dan nasehat', 'Apotik dan nasihat'], 'Gunakan e dan i pada kata baku.', 'bahasa', 'Kata Baku'),
      makeRaceMC('rc_34_c14', 'Simbiosis saling menguntungkan antara lebah dan bunga adalah simbiosis...', 'Mutualisme', ['Parasitisme', 'Komensalisme', 'Kompetisi'], 'Keduanya memperoleh manfaat.', 'ipa', 'Simbiosis'),
      makeRaceMC('rc_34_c15', '3 meter 45 cm dalam satuan sentimeter seluruhnya adalah...', '345 cm', ['304,5 cm', '75 cm', '3.450 cm'], '1 m = 100 cm.', 'math', 'Satuan'),
      makeRaceMC('rc_34_c16', '2 jam 20 menit sama dengan berapa menit?', '140 menit', ['120 menit', '160 menit', '100 menit'], '2 × 60 + 20 = 140.', 'math', 'Waktu'),
      makeRaceMC('rc_34_c17', 'Rumah adat Tongkonan yang berbentuk seperti perahu berasal dari...', 'Sulawesi Selatan', ['Sumatra Barat', 'Kalimantan Timur', 'Nusa Tenggara Timur'], 'Rumah adat suku Toraja.', 'ips', 'Budaya'),
      makeRaceMC('rc_34_c18', 'Arah mata angin di antara Utara dan Timur adalah...', 'Timur Laut', ['Tenggara', 'Barat Laut', 'Barat Daya'], 'Pojok kanan atas kompas.', 'logika', 'Kompas'),
      makeRaceMC('rc_34_c19', 'Lampu A menyala tiap 3 detik dan B tiap 4 detik. Keduanya menyala bersama lagi tiap...', '12 detik', ['7 detik', '24 detik', '16 detik'], 'KPK dari 3 dan 4.', 'math', 'KPK'),
      makeRaceMC('rc_34_c20', 'Bagian mata yang mengatur banyak sedikitnya cahaya masuk adalah...', 'Pupil', ['Kornea', 'Retina', 'Lensa mata'], 'Membesar saat gelap, mengecil saat terang.', 'ipa', 'Indra'),
      makeRaceMC('rc_34_c21', 'Kalimat yang kalimat utamanya terletak di awal paragraf disebut...', 'Deduktif', ['Induktif', 'Deskriptif', 'Naratif'], 'De = depan.', 'bahasa', 'Paragraf'),
      makeRaceMC('rc_34_c22', 'Penangkapan ikan memakai bom sangat merusak laut karena...', 'Menghancurkan terumbu karang rumah ikan', ['Membuat ikan bertambah cepat', 'Membersihkan air dari minyak', 'Menyuburkan plankton pesisir'], 'Karang hancur butuh puluhan tahun pulih.', 'alam', 'Jaga Laut'),
    ];
    pool.push(...curated34);

    pool.push(
      makeRaceTF('rc_34_tf1', 'Pecahan 1/4 lebih besar daripada pecahan 1/2.', false, '1/2 = 2/4, jadi 1/2 lebih besar dari 1/4.'),
      makeRaceTF('rc_34_tf2', 'Pada metamorfosis sempurna, kupu-kupu melewati fase kepompong (pupa).', true, 'Telur → Ulat → Kepompong → Kupu-kupu.'),
      makeRaceTF('rc_34_tf3', 'Bunyi dapat merambat dengan cepat di ruang hampa luar angkasa.', false, 'Bunyi membutuhkan medium zat padat, cair, atau gas.'),
      makeRaceTF('rc_34_tf4', 'Semua segitiga memiliki jumlah ketiga sudut sebesar 180°.', true, 'Sifat universal segitiga.'),
      makeRaceTF('rc_34_tf5', 'Pembulatan 2.460 ke ratusan terdekat menjadi 2.500.', true, 'Puluhan 6 ≥ 5 sehingga dibulatkan ke atas.'),
      makeRaceTF('rc_34_tf6', 'Sumbu simetri lipat pada persegi panjang berjumlah 4.', false, 'Persegi panjang memiliki 2 sumbu simetri lipat.'),
      makeRaceTF('rc_34_tf7', 'Panel surya mengubah energi cahaya matahari menjadi energi listrik.', true, 'Sumber energi terbarukan ramah lingkungan.'),
      makeRaceTF('rc_34_tf8', 'Kata depan "di" pada kata "diperpustakaan" seharusnya ditulis terpisah.', true, 'Penunjuk tempat ditulis terpisah: di perpustakaan.'),
      makeRaceTF('rc_34_tf9', 'Hasil dari 9 × 7 - 3 adalah 60.', true, '63 - 3 = 60.'),
      makeRaceTF('rc_34_tf10', 'Minyak bumi dan batu bara termasuk sumber daya alam yang dapat diperbarui cepat.', false, 'Pembentukannya membutuhkan jutaan tahun sehingga tak terbarukan.')
    );
    return pool;
  }

  // Grades 5-6: 50 challenging questions
  for (let i = 0; i < 18; i++) {
    if (i % 3 === 0) {
      const a = -(6 + (i % 10));
      const b = 15 + ((i * 2) % 14);
      const ans = a + b;
      pool.push(makeRaceMC(`rc_56_int_${i}`, `(${a}) + ${b} - 3 = ?`, `${ans - 3}`, [`${ans + 3}`, `${-(Math.abs(a) + b)}`], `Hitung (${a} + ${b}) terlebih dahulu lalu kurangi 3.`, 'math', 'Bilangan Bulat'));
    } else if (i % 3 === 1) {
      const pct = [15, 20, 25, 30, 40][i % 5];
      const base = 120 + (i % 5) * 40;
      const ans = (pct / 100) * base;
      pool.push(makeRaceMC(`rc_56_pct_${i}`, `${pct}% dari ${base} adalah...`, `${ans}`, [`${ans + 12}`, `${Math.max(4, ans - 8)}`], `${pct}/100 × ${base}.`, 'math', 'Persen'));
    } else {
      const s = 4 + (i % 6);
      pool.push(makeRaceMC(`rc_56_vol_${i}`, `Volume kubus dengan rusuk ${s} cm adalah...`, `${s * s * s} cm³`, [`${6 * s * s} cm³`, `${s * s * (s + 1)} cm³`], `Volume kubus = s × s × s.`, 'geometri', 'Volume'));
    }
  }

  const curated56: RaceQuestion[] = [
    makeRaceMC('rc_56_c1', 'Hasil dari 3/4 + 2/5 adalah...', '23/20 (1 3/20)', ['5/9', '19/20', '21/20'], 'Samakan penyebut menjadi 20: 15/20 + 8/20.', 'math', 'Pecahan'),
    makeRaceMC('rc_56_c2', 'Skala peta 1 : 250.000. Jika jarak pada peta 4 cm, jarak sebenarnya adalah...', '10 km', ['1 km', '25 km', '100 km'], '4 × 250.000 cm = 1.000.000 cm = 10 km.', 'math', 'Skala'),
    makeRaceMC('rc_56_c3', 'Kecepatan kapal 48 km/jam selama 2,5 jam menempuh jarak...', '120 km', ['96 km', '144 km', '108 km'], 'Jarak = 48 × 2,5.', 'math', 'Kecepatan'),
    makeRaceMC('rc_56_c4', 'Keliling lingkaran dengan jari-jari 14 cm (π = 22/7) adalah...', '88 cm', ['44 cm', '616 cm', '176 cm'], 'K = 2 × 22/7 × 14.', 'geometri', 'Lingkaran'),
    makeRaceMC('rc_56_c5', 'Luas lingkaran dengan jari-jari 7 cm (π = 22/7) adalah...', '154 cm²', ['44 cm²', '308 cm²', '77 cm²'], 'L = 22/7 × 7 × 7.', 'geometri', 'Lingkaran'),
    makeRaceMC('rc_56_c6', 'Rata-rata (mean) dari data: 72, 80, 84, 88, 76 adalah...', '80', ['82', '78', '84'], 'Jumlah 400 dibagi 5.', 'math', 'Statistika'),
    makeRaceMC('rc_56_c7', 'Volume tabung berjari-jari 7 cm dan tinggi 10 cm (π = 22/7) adalah...', '1.540 cm³', ['440 cm³', '770 cm³', '1.400 cm³'], 'V = π × r² × t.', 'geometri', 'Tabung'),
    makeRaceMC('rc_56_c8', 'Harga buku Rp80.000 didiskon 25%. Harga yang harus dibayar adalah...', 'Rp60.000', ['Rp20.000', 'Rp65.000', 'Rp55.000'], 'Potongan 1/4 × 80.000 = Rp20.000.', 'math', 'Diskon'),
    makeRaceMC('rc_56_c9', 'Perpindahan kalor dari matahari sampai ke bumi melewati ruang hampa disebut...', 'Radiasi', ['Konduksi', 'Konveksi', 'Evaporasi'], 'Tanpa zat perantara.', 'ipa', 'Kalor'),
    makeRaceMC('rc_56_c10', 'Tempat pertukaran gas O₂ dan CO₂ di dalam paru-paru adalah...', 'Alveolus', ['Trakea', 'Bronkus', 'Faring'], 'Kantong udara tipis di paru-paru.', 'ipa', 'Pernapasan'),
    makeRaceMC('rc_56_c11', 'Kelebihan rangkaian listrik paralel dibanding rangkaian seri adalah...', 'Jika satu lampu padam, lampu lainnya tetap menyala', ['Memakai kabel jauh lebih sedikit', 'Semua lampu langsung padam bersamaan', 'Arus listrik hanya mengalir melalui satu jalur'], 'Tiap cabang mempunyai jalur arus sendiri.', 'ipa', 'Listrik'),
    makeRaceMC('rc_56_c12', 'Gerhana matahari terjadi ketika posisi...', 'Bulan berada tepat di antara Matahari dan Bumi', ['Bumi berada di antara Matahari dan Bulan', 'Matahari berada di antara Bumi dan Bulan', 'Bulan berada jauh di belakang Bumi'], 'Bayangan bulan jatuh ke permukaan bumi.', 'ipa', 'Tata Surya'),
    makeRaceMC('rc_56_c13', 'Kemampuan kelelawar mendeteksi arah dan mangsa di gelap dengan pantulan bunyi disebut...', 'Ekolokasi', ['Mimikri', 'Autotomi', 'Kamuflase'], 'Menggunakan gelombang ultrasonik.', 'ipa', 'Adaptasi'),
    makeRaceMC('rc_56_c14', 'Konsep Ekonomi Biru (Blue Economy) di wilayah maritim bertujuan...', 'Memanfaatkan laut berkelanjutan tanpa merusak ekosistem', ['Menangkap semua ikan dengan pukat harimau', 'Menimbun terumbu karang untuk bangunan', 'Membuang limbah kapal di zona laut dalam'], 'Keseimbangan ekonomi dan kelestarian laut.', 'alam', 'Ekonomi Biru'),
    makeRaceMC('rc_56_c15', 'Penyebab fenomena pemutihan terumbu karang (coral bleaching) adalah...', 'Kenaikan suhu air laut dan pencemaran', ['Ikan kecil berenang terlalu cepat', 'Pasang surut air laut normal', 'Aliran air sungai yang jernih'], 'Suhu hangat membuat alga simbiotik meninggalkan karang.', 'alam', 'Ekosistem Laut'),
    makeRaceMC('rc_56_c16', 'Deretan kata BAKU seluruhnya sesuai KBBI adalah...', 'Jadwal, izin, praktik, analisis', ['Jadual, ijin, praktek, analisa', 'Jadwal, ijin, praktik, analisa', 'Jadual, izin, praktek, analisis'], 'Periksa ejaan standar KBBI.', 'bahasa', 'Kata Baku'),
    makeRaceMC('rc_56_c17', 'Majas yang menggambarkan benda mati seolah hidup seperti manusia disebut...', 'Personifikasi', ['Hiperbola', 'Metafora', 'Asosiasi'], 'Contoh: ombak berkejaran di pantai.', 'bahasa', 'Majas'),
    makeRaceMC('rc_56_c18', 'Negara anggota ASEAN yang menjadi lokasi penandatanganan Deklarasi Bangkok 1967 adalah...', 'Thailand', ['Malaysia', 'Singapura', 'Filipina'], 'Bangkok adalah ibu kota Thailand.', 'ips', 'ASEAN'),
    makeRaceMC('rc_56_c19', 'Tokoh yang mengetik naskah Proklamasi Kemerdekaan Indonesia adalah...', 'Sayuti Melik', ['Ahmad Soebardjo', 'Bung Tomo', 'Sukarni'], 'Mengetik naskah dari tulisan tangan Soekarno.', 'ips', 'Sejarah'),
    makeRaceMC('rc_56_c20', 'Pada siklus air, proses penguapan air dari daun tumbuhan ke atmosfer disebut...', 'Transpirasi', ['Kondensasi', 'Presipitasi', 'Infiltrasi'], 'Penguapan dari jaringan tumbuhan.', 'ipa', 'Siklus Air'),
    makeRaceMC('rc_56_c21', 'Hasil dari (-9) × (-6) + (-14) adalah...', '40', ['68', '-40', '-68'], '(-9)×(-6) = +54, lalu 54 - 14 = 40.', 'math', 'Bilangan Bulat'),
    makeRaceMC('rc_56_c22', 'Jika 2/5 jumlah peserta adalah 16 orang, maka jumlah seluruh peserta adalah...', '40 orang', ['32 orang', '45 orang', '36 orang'], '16 × 5 ÷ 2 = 40.', 'math', 'Perbandingan'),
  ];
  pool.push(...curated56);

  pool.push(
    makeRaceTF('rc_56_tf1', 'Hasil operasi campuran 20 + 6 × 4 sama dengan 44.', true, 'Perkalian dikerjakan lebih dulu: 6 × 4 = 24, lalu 20 + 24 = 44.'),
    makeRaceTF('rc_56_tf2', 'Modus adalah nilai tengah setelah seluruh data diurutkan.', false, 'Modus adalah nilai paling sering muncul; nilai tengah disebut Median.'),
    makeRaceTF('rc_56_tf3', 'Rotasi Bumi pada porosnya mengakibatkan terjadinya siang dan malam.', true, 'Bumi berputar penuh setiap 24 jam.'),
    makeRaceTF('rc_56_tf4', 'Tumbuhan cocor bebek berkembang biak dengan tunas adventif pada daun.', true, 'Tunas tumbuh pada lekukan tepi daun.'),
    makeRaceTF('rc_56_tf5', 'Kata "kreatifitas" dan "analisa" merupakan kata baku KBBI.', false, 'Bentuk bakunya adalah "kreativitas" dan "analisis".'),
    makeRaceTF('rc_56_tf6', 'Pecahan 3/8 senilai dengan 37,5%.', true, '3 ÷ 8 × 100% = 37,5%.'),
    makeRaceTF('rc_56_tf7', 'Pada rangkaian listrik seri, jika satu lampu padam maka lampu lain tetap menyala terang.', false, 'Pada rangkaian seri semua arus melewati satu jalur sehingga semuanya padam.'),
    makeRaceTF('rc_56_tf8', 'Mikroplastik berasal dari plastik besar yang pecah menjadi partikel sangat kecil di laut.', true, 'Mikroplastik dapat masuk ke tubuh ikan dan rantai makanan.'),
    makeRaceTF('rc_56_tf9', 'Volume prisma segitiga dengan luas alas 24 cm² dan tinggi 10 cm adalah 240 cm³.', true, 'Volume prisma = luas alas × tinggi = 240 cm³.'),
    makeRaceTF('rc_56_tf10', 'Indonesia terletak di antara Samudra Atlantik dan Samudra Arktik.', false, 'Indonesia terletak di antara Samudra Hindia dan Samudra Pasifik.')
  );

  return pool;
}

export function getRaceQuestions(grade: GradeLevel): RaceQuestion[] {
  const tier = grade <= 2 ? 'low' : grade <= 4 ? 'mid' : 'high';
  const pool = buildRacePool50(grade);
  const picked = selectSoloItems(`race_${tier}`, pool, (q) => q.id, 20);
  return picked.map(shuffleRaceOptions);
}

export function getRaceQuestionsDual(grade: GradeLevel): {
  p1: RaceQuestion[];
  p2: RaceQuestion[];
} {
  const pool = buildRacePool50(grade);
  const picked = shuffle5Times(pool).slice(0, 20);
  return {
    p1: shuffle5Times(picked).map(shuffleRaceOptions),
    p2: shuffle5Times(picked).map(shuffleRaceOptions),
  };
}

// =============================================================================
// JARING BERSIH SAMUDRA — 50 Bonus Quiz Questions (3 close distractors + T/F)
// =============================================================================
function makeOceanQ(
  id: string,
  prompt: string,
  correct: string,
  close: [string, string] | [string, string, string],
  hint: string
): OceanBonusQuestion {
  const third =
    close.length === 3
      ? close[2]
      : generateCloseThirdDistractor(correct, close, 'alam', id);
  return {
    id,
    prompt,
    options: [correct, close[0], close[1], third],
    correct: 0,
    hint,
  };
}

function makeOceanTF(
  id: string,
  stmt: string,
  isTrue: boolean,
  hint: string
): OceanBonusQuestion {
  return {
    id,
    prompt: `Benar atau Salah: ${stmt}`,
    options: ['Benar', 'Salah'],
    correct: isTrue ? 0 : 1,
    hint,
    isTrueFalse: true,
  };
}

function buildOceanBonusPool50(grade: GradeLevel): OceanBonusQuestion[] {
  const base: OceanBonusQuestion[] = [
    makeOceanQ('oc_1', 'Mengapa plastik bening di laut berbahaya bagi penyu?', 'Penyu mengiranya ubur-ubur sehingga dapat menyumbat pencernaannya', ['Membuat tempurung penyu mengeras terlalu cepat', 'Mengubah warna air laut menjadi hijau terang', 'Menghalangi penyu berenang menuju terumbu karang'], 'Penyu makan ubur-ubur yang mirip kantong plastik terapung.'),
    makeOceanQ('oc_2', 'Apa istilah jaring ikan bekas yang dibuang ke laut dan terus menjebak satwa laut?', 'Ghost net (jaring hantu)', ['Reboisasi laut', 'Erosi pantai', 'Abrasi karang'], 'Jaring terbengkalai menjerat ikan dan penyu tanpa ada nelayan.'),
    makeOceanQ('oc_3', 'Manfaat utama hutan bakau (mangrove) di muara pantai adalah...', 'Menahan ombak pencegah abrasi dan menjadi tempat anak ikan berlindung', ['Mengeringkan air laut menjadi garam cepat', 'Menghalangi seluruh cahaya matahari ke pantai', 'Membuat gelombang pasang semakin tinggi'], 'Akar bakau yang kuat menahan gelombang laut.'),
    makeOceanQ('oc_4', 'Cara menangkap ikan yang ramah lingkungan dan menjaga terumbu karang adalah...', 'Menggunakan pancing atau jaring bermata besar selektif', ['Menggunakan bom ikan di sekitar karang', 'Menggunakan racun sianida di dasar laut', 'Menggunakan pukat penyapu dasar karang'], 'Ikan kecil tidak ikut tertangkap dan karang tidak pecah.'),
    makeOceanQ('oc_5', 'Plastik di lautan yang pecah menjadi butiran sangat kecil berbahaya karena...', 'Menjadi mikroplastik yang termakan ikan dan masuk rantai makanan', ['Larut sempurna menjadi oksigen murni', 'Berubah menjadi batu karang baru', 'Menyuburkan tumbuhan lamun dasar laut'], 'Mikroplastik sulit hilang ratusan tahun.'),
    makeOceanQ('oc_6', 'Saat menemukan sampah botol di pasir pantai, tindakan pelestari laut adalah...', 'Memungutnya dan memasukkannya ke tempat sampah terpilah', ['Menguburnya di bawah pasir pantai', 'Melemparnya kembali ke ombak laut', 'Membiarkannya terbawa pasang surut'], 'Jangan tinggalkan sampah di pesisir.'),
    makeOceanQ('oc_7', 'Tumpahan oli atau solar dari kapal laut merusak ekosistem karena...', 'Menutupi permukaan air sehingga oksigen berkurang dan melapisi bulu burung laut', ['Membuat terumbu karang tumbuh dua kali lebih cepat', 'Mengubah air asin menjadi air tawar', 'Menambah kadar oksigen di dasar samudra'], 'Minyak menghalangi pertukaran oksigen di permukaan laut.'),
    makeOceanQ('oc_8', 'Padang lamun (seagrass) di laut dangkal sangat penting bagi hewan langka...', 'Dugong dan penyu hijau', ['Hiu putih dan pari manta', 'Gurita raksasa dan cumi-cumi', 'Kepiting kenari dan lobster karang'], 'Lamun adalah sumber makanan utama penyu hijau dan dugong.'),
    makeOceanQ('oc_9', 'Prinsip 3R dalam mengurangi sampah plastik laut adalah Reduce, Reuse, dan...', 'Recycle (mendaur ulang)', ['Remove to sea (buang ke laut)', 'Reburn (membakar plastik)', 'Replace with foam (ganti gabus)'], 'Daur ulang mengubah botol bekas menjadi barang baru.'),
    makeOceanQ('oc_10', 'Zona inti pada kawasan konservasi perairan laut bertujuan agar...', 'Ikan induk aman bertelur sehingga populasi ikan di luar zona ikut melimpah', ['Seluruh nelayan berhenti melaut selamanya', 'Air laut di zona tersebut dipanaskan', 'Terumbu karang dipindahkan ke daratan'], 'Efek limpahan (spillover) menguntungkan nelayan.'),
    makeOceanTF('oc_tf1', 'Membuang sampah kaleng ke laut aman karena kaleng akan menjadi rumah ikan selamanya.', false, 'Kaleng berkarat melepaskan zat berbahaya dan mencemari habitat dasar laut.'),
    makeOceanTF('oc_tf2', 'Terumbu karang adalah makhluk hidup laut yang menjadi rumah bagi ribuan jenis ikan.', true, 'Polip karang adalah hewan koloni pembangun terumbu.'),
    makeOceanTF('oc_tf3', 'Membawa botol minum isi ulang membantu mengurangi sampah plastik sekali pakai di pantai.', true, 'Mengurangi ketergantungan pada botol plastik sekali buang.'),
    makeOceanTF('oc_tf4', 'Pukat harimau yang menyapu dasar laut aman bagi kelestarian terumbu karang.', false, 'Pukat dasar menyeret dan mematahkan terumbu karang.'),
    makeOceanTF('oc_tf5', 'Air limbah detergen dan pupuk kimia berlebihan dapat memicu ledakan alga berbahaya di muara.', true, 'Peristiwa ini disebut eutrofikasi dan menurunkan oksigen air.'),
    makeOceanTF('oc_tf6', 'Paus dan lumba-lumba bernapas menggunakan insang seperti ikan hiu.', false, 'Paus dan lumba-lumba adalah mamalia laut yang bernapas dengan paru-paru.'),
  ];

  // Expand cleanly to 50 with grade-appropriate ocean & math-ecology challenges
  const extras: OceanBonusQuestion[] = [];
  for (let i = 0; i < 34; i++) {
    if (i % 4 === 0) {
      const bottles = (grade * 4 + i * 2);
      const cans = (grade * 3 + (i % 5) * 3);
      const tot = bottles + cans;
      extras.push(
        makeOceanQ(
          `oc_ex_${i}`,
          `Patroli laut mengangkat ${bottles} botol plastik dan ${cans} kaleng bekas. Total sampah yang berhasil diangkat adalah...`,
          `${tot} sampah`,
          [`${tot + 3} sampah`, `${Math.max(1, tot - 2)} sampah`],
          `Jumlahkan ${bottles} + ${cans}.`
        )
      );
    } else if (i % 4 === 1) {
      const totalFish = (grade * 10 + i * 2);
      const saved = Math.round(totalFish * 0.5);
      extras.push(
        makeOceanQ(
          `oc_ex_${i}`,
          `Dari ${totalFish} penyu dan ikan yang terancam jaring rusak, setengahnya berada di sisi karang timur. Banyak satwa di sisi timur adalah...`,
          `${saved} satwa`,
          [`${saved + 4} satwa`, `${Math.max(1, saved - 3)} satwa`],
          `Setengah dari ${totalFish} adalah ${totalFish} ÷ 2.`
        )
      );
    } else if (i % 4 === 2) {
      const statements: Array<[string, boolean, string]> = [
        ['Menjaga sungai di darat tetap bersih ikut melindungi kebersihan laut.', true, 'Sungai bermuara langsung ke laut.'],
        ['Membakar sampah plastik di pantai menghasilkan asap beracun yang berbahaya.', true, 'Asap pembakaran plastik mengandung zat kimia beracun.'],
        ['Bintang laut dan terumbu karang termasuk sampah anorganik.', false, 'Keduanya adalah biota laut hidup yang harus dilindungi.'],
        ['Menanam terumbu karang buatan membantu memulihkan habitat ikan yang rusak.', true, 'Transplantasi karang memulihkan ekosistem pesisir.'],
      ];
      const st = statements[i % statements.length];
      extras.push(makeOceanTF(`oc_ex_${i}`, st[0], st[1], st[2]));
    } else {
      const facts: Array<[string, string, [string, string, string], string]> = [
        ['Alat apa yang paling aman digunakan relawan saat membersihkan pecahan kaca di pantai?', 'Sarung tangan tebal dan penjepit sampah', ['Tangan kosong tanpa alas', 'Menendangnya ke arah air laut', 'Menguburnya di pasir dangkal'], 'Lindungi tangan dari luka benda tajam.'],
        ['Jika jangkar kapal dijatuhkan sembarangan di atas terumbu karang, akibatnya adalah...', 'Terumbu karang patah dan ikan kehilangan tempat berlindung', ['Terumbu karang langsung bertambah tinggi', 'Air laut menjadi lebih asin', 'Populasi ikan karang langsung meningkat'], 'Berlabuhlah di area berpasir atau gunakan pelampung tambat.'],
        ['Mengapa konsep "Blue Carbon" menyebut mangrove dan lamun sangat berharga?', 'Mampu menyerap karbon dioksida jauh lebih banyak dan menjaga iklim bumi', ['Karena daunnya berwarna biru tua', 'Karena menghasilkan minyak bumi dalam sehari', 'Karena mempercepat erosi tepi pantai'], 'Ekosistem pesisir menyimpan karbon dalam sedimen laut.'],
      ];
      const f = facts[i % facts.length];
      extras.push(makeOceanQ(`oc_ex_${i}`, f[0], f[1], f[2], f[3]));
    }
  }

  return [...base, ...extras].slice(0, 50);
}

export function getOceanBonusQuestion(grade: GradeLevel): OceanBonusQuestion {
  const tier = grade <= 2 ? 'low' : grade <= 4 ? 'mid' : 'high';
  const pool = buildOceanBonusPool50(grade);
  const [picked] = selectSoloItems(`ocean_${tier}`, pool, (q) => q.id, 1);
  if (!picked || picked.isTrueFalse) return picked;
  const tagged = picked.options.map((opt, idx) => ({
    opt,
    ok: idx === picked.correct,
  }));
  const mixed = shuffle5Times(tagged);
  return {
    ...picked,
    options: mixed.map((m) => m.opt),
    correct: mixed.findIndex((m) => m.ok),
  };
}

// =============================================================================
// BUKA GEMBOK PETI KODE — 5 Level Peti Berbeda, Variasi Soal Kaya & Anti-Berulang
// =============================================================================
function makeLockWord(
  id: string,
  title: string,
  word: string,
  starIndex: number,
  starKind: 'Vokal' | 'Konsonan',
  chestLevel: number,
  levelTag: string
): LockPuzzle {
  const letters = word.split('');
  const hiddenChar = letters[starIndex];
  const answer = letters.map((ch, idx) => (idx === starIndex ? '★' : ch));
  return {
    id,
    title,
    chestLevel,
    levelTag,
    instruction: `Susun ${letters.length} huruf menjadi kata "${word}" (huruf ${starKind.toLowerCase()} ${hiddenChar} diganti ★)!`,
    hint: `${answer.join(' - ')} (★ menggantikan 1 huruf ${starKind.toLowerCase()}: ${hiddenChar}).`,
    starNote: `★ = 1 Huruf ${starKind} (${hiddenChar})`,
    tokens: shuffle5Times([...answer]),
    answer,
  };
}

function makeLockSeq(
  id: string,
  title: string,
  instruction: string,
  hint: string,
  answer: string[],
  chestLevel: number,
  levelTag: string,
  visualKind?: 'pancasila'
): LockPuzzle {
  return {
    id,
    title,
    chestLevel,
    levelTag,
    instruction,
    hint,
    visualKind,
    tokens: shuffle5Times([...answer]),
    answer,
  };
}

export function getLockPuzzles(grade: GradeLevel): LockPuzzle[] {
  const tier = grade <= 2 ? 'low' : grade <= 4 ? 'mid' : 'high';

  const level1Bank: LockPuzzle[] =
    grade <= 2
      ? [
          makeLockWord('l1_g1_kapal', 'Gembok Kata Bahari', 'KAPAL', 2, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g1_hutan', 'Gembok Pelindung Rimba', 'HUTAN', 1, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g1_penyu', 'Gembok Sahabat Laut', 'PENYU', 4, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g1_ombak', 'Gembok Gelombang Biru', 'OMBAK', 0, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g1_pulau', 'Gembok Pulau Indah', 'PULAU', 2, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g1_badai', 'Gembok Cuaca Laut', 'CERAH', 3, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
        ]
      : grade <= 4
      ? [
          makeLockWord('l1_g3_bakau', 'Gembok Hutan Pesisir', 'BAKAU', 2, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g3_kompas', 'Gembok Penunjuk Arah', 'KOMPAS', 3, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g3_karang', 'Gembok Terumbu Laut', 'KARANG', 3, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g3_pelaut', 'Gembok Pelaut Tangguh', 'PELAUT', 2, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g3_sungai', 'Gembok Aliran Air', 'SUNGAI', 1, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g3_layar', 'Gembok Perahu Layar', 'PERAHU', 2, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
        ]
      : [
          makeLockWord('l1_g5_planet', 'Gembok Tata Surya', 'PLANET', 1, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g5_surya', 'Gembok Energi Bintang', 'SURYA', 1, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g5_energi', 'Gembok Sumber Daya', 'ENERGI', 2, 'Vokal', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g5_prisma', 'Gembok Geometri Ruang', 'PRISMA', 3, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g5_magnet', 'Gembok Kutub Medan', 'MAGNET', 3, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
          makeLockWord('l1_g5_komet', 'Gembok Benda Langit', 'ORBIT', 2, 'Konsonan', 1, 'Level 1 · Kata & Kode ★'),
        ];

  const level2Bank: LockPuzzle[] =
    grade <= 2
      ? [
          makeLockSeq(
            'l2_g1_mp1',
            'Gembok Minus & Plus',
            'Urutkan 6 bilangan minus dan plus berikut dari TERKECIL ke TERBESAR!',
            'Bilangan bertanda minus (-) lebih kecil dari 0: -4 < -2 < 0 < 4 < 6 < 7.',
            ['-4', '-2', '0', '4', '6', '7'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g1_mp2',
            'Gembok Garis Bilangan',
            'Urutkan 6 bilangan bulat berikut dari TERKECIL ke TERBESAR!',
            'Mulai dari minus paling jauh di kiri: -5 < -1 < 0 < 2 < 5 < 8.',
            ['-5', '-1', '0', '2', '5', '8'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g1_k3',
            'Gembok Loncat 3',
            'Urutkan 5 bilangan kelipatan 3 dari PALING KECIL ke PALING BESAR!',
            'Mulai dari 3 lalu bertambah +3 setiap langkah.',
            ['3', '6', '9', '12', '15'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g1_genap',
            'Gembok Bilangan Genap',
            'Urutkan 6 bilangan genap berikut dari PALING BESAR ke PALING KECIL!',
            'Turun dari 20 ke 10 dengan langkah -2.',
            ['20', '18', '16', '14', '12', '10'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g1_puluh',
            'Gembok Loncat 5',
            'Urutkan 6 bilangan loncat 5 dari TERKECIL ke TERBESAR!',
            'Mulai dari 5 lalu +5 hingga 30.',
            ['5', '10', '15', '20', '25', '30'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
        ]
      : grade <= 4
      ? [
          makeLockSeq(
            'l2_g3_mp1',
            'Gembok Suhu Dingin & Hangat',
            'Urutkan 6 bilangan minus & plus berikut dari TERKECIL ke TERBESAR!',
            'Semakin besar angka minus, semakin kecil nilainya: -6 < -4 < -2 < 0 < 4 < 7.',
            ['-6', '-4', '-2', '0', '4', '7'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g3_mp2',
            'Gembok Kedalaman Laut',
            'Urutkan 6 bilangan dari TERBESAR ke TERKECIL!',
            'Mulai dari bilangan plus tertinggi turun ke minus: 9 > 5 > 1 > -2 > -5 > -8.',
            ['9', '5', '1', '-2', '-5', '-8'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g3_k6',
            'Gembok Kelipatan 6',
            'Urutkan 6 bilangan kelipatan 6 dari TERKECIL ke TERBESAR!',
            '6, 12, 18, 24, 30, 36.',
            ['6', '12', '18', '24', '30', '36'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g3_k7',
            'Gembok Kelipatan 7',
            'Urutkan 6 bilangan kelipatan 7 dari TERKECIL ke TERBESAR!',
            '7, 14, 21, 28, 35, 42.',
            ['7', '14', '21', '28', '35', '42'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g3_mp3',
            'Gembok Kompas Bilangan',
            'Urutkan 6 bilangan berikut dari TERKECIL ke TERBESAR!',
            '-9 lebih kecil daripada -3; 0 berada di tengah.',
            ['-9', '-3', '0', '3', '6', '12'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
        ]
      : [
          makeLockSeq(
            'l2_g5_mp1',
            'Gembok Bilangan Bulat Turun',
            'Urutkan 6 bilangan minus & plus berikut dari TERBESAR ke TERKECIL!',
            'Mulai dari +7 hingga -4: 7 > 6 > 4 > 0 > -2 > -4.',
            ['7', '6', '4', '0', '-2', '-4'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g5_mp2',
            'Gembok Selisih Suhu Kutub',
            'Urutkan 6 bilangan bulat dari TERKECIL ke TERBESAR!',
            '-12 < -7 < -3 < 0 < 5 < 11.',
            ['-12', '-7', '-3', '0', '5', '11'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g5_prima',
            'Gembok Bilangan Prima',
            'Urutkan 6 bilangan prima pertama dari TERKECIL ke TERBESAR!',
            'Bilangan prima hanya habis dibagi 1 dan dirinya sendiri: 2, 3, 5, 7, 11, 13.',
            ['2', '3', '5', '7', '11', '13'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g5_kuadrat',
            'Gembok Bilangan Kuadrat',
            'Urutkan 6 bilangan kuadrat (1² sampai 6²) dari TERKECIL ke TERBESAR!',
            '1, 4, 9, 16, 25, 36.',
            ['1', '4', '9', '16', '25', '36'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
          makeLockSeq(
            'l2_g5_desimal',
            'Gembok Bilangan Desimal',
            'Urutkan 6 bilangan desimal dari TERKECIL ke TERBESAR!',
            '0,15 < 0,3 < 0,45 < 0,7 < 0,9 < 1,05.',
            ['0,15', '0,3', '0,45', '0,7', '0,9', '1,05'],
            2,
            'Level 2 · Bilangan Minus & Plus'
          ),
        ];

  const level3Bank: LockPuzzle[] = [
    makeLockSeq(
      `l3_pancasila_img_${tier}`,
      'Gembok Gambar Pancasila',
      'Ketuk gambar lambang Pancasila secara berurutan dari Sila 1 sampai Sila 5!',
      '1. Bintang → 2. Rantai → 3. Pohon Beringin → 4. Kepala Banteng → 5. Padi & Kapas.',
      ['Bintang', 'Rantai', 'Pohon Beringin', 'Kepala Banteng', 'Padi & Kapas'],
      3,
      'Level 3 · Pancasila & Siklus Alam',
      'pancasila'
    ),
    makeLockSeq(
      `l3_pancasila_kata_${tier}`,
      'Gembok Nilai Pancasila',
      'Susun 5 nilai pokok Pancasila secara berurutan dari Sila 1 hingga Sila 5!',
      'Ketuhanan → Kemanusiaan → Persatuan → Kerakyatan → Keadilan.',
      ['Ketuhanan', 'Kemanusiaan', 'Persatuan', 'Kerakyatan', 'Keadilan'],
      3,
      'Level 3 · Pancasila & Siklus Alam'
    ),
    makeLockSeq(
      `l3_siklus_air_${tier}`,
      'Gembok Siklus Air',
      'Urutkan 5 tahapan perjalanan air dari laut menjadi hujan lalu kembali ke laut!',
      'Air laut Menguap → membentuk Awan → turun Hujan → mengalir di Sungai → kembali ke Laut.',
      ['Menguap', 'Awan', 'Hujan', 'Sungai', 'Laut'],
      3,
      'Level 3 · Pancasila & Siklus Alam'
    ),
    makeLockSeq(
      `l3_tumbuh_${tier}`,
      'Gembok Pertumbuhan Pohon',
      'Urutkan 5 tahap tumbuhnya pohon kelapa dari awal hingga berbuah!',
      'Biji → Kecambah → Tunas → Pohon → Berbuah.',
      ['Biji', 'Kecambah', 'Tunas', 'Pohon', 'Berbuah'],
      3,
      'Level 3 · Pancasila & Siklus Alam'
    ),
    makeLockSeq(
      `l3_pilah_${tier}`,
      'Gembok Daur Ulang Sampah',
      'Urutkan 5 langkah mengolah sampah botol plastik secara berurutan!',
      'Pungut → Pilah → Cuci → Olah → Pakai Lagi.',
      ['Pungut', 'Pilah', 'Cuci', 'Olah', 'Pakai Lagi'],
      3,
      'Level 3 · Pancasila & Siklus Alam'
    ),
  ];

  const level4Bank: LockPuzzle[] =
    grade <= 2
      ? [
          makeLockSeq(
            'l4_g1_hari',
            'Gembok Nama Hari',
            'Urutkan 5 nama hari berikut secara berurutan mulai dari Senin!',
            'Senin → Selasa → Rabu → Kamis → Jumat.',
            ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
            4,
            'Level 4 · Waktu, Urutan & Logika'
          ),
          makeLockSeq(
            'l4_g1_waktu',
            'Gembok Waktu Sehari',
            'Urutkan 5 waktu dalam sehari dari matahari terbit hingga malam!',
            'Subuh → Pagi → Siang → Sore → Malam.',
            ['Subuh', 'Pagi', 'Siang', 'Sore', 'Malam'],
            4,
            'Level 4 · Waktu, Urutan & Logika'
          ),
          makeLockSeq(
            'l4_g1_ukuran',
            'Gembok Ukuran Hewan Laut',
            'Urutkan 5 hewan laut dari yang PALING KECIL hingga PALING BESAR!',
            'Udang → Ikan Badut → Penyu → Lumba-lumba → Paus Biru.',
            ['Udang', 'Ikan Badut', 'Penyu', 'Lumba-lumba', 'Paus Biru'],
            4,
            'Level 4 · Waktu, Urutan & Logika'
          ),
          makeLockSeq(
            'l4_g1_bulan',
            'Gembok Awal Tahun',
            'Urutkan 5 bulan pertama dalam kalender secara berurutan!',
            'Januari → Februari → Maret → April → Mei.',
            ['Januari', 'Februari', 'Maret', 'April', 'Mei'],
            4,
            'Level 4 · Waktu, Urutan & Logika'
          ),
          makeLockSeq(
            'l4_g1_kalimat',
            'Gembok Susun Kalimat',
            'Susun 5 kata ini menjadi kalimat ajakan menjaga laut yang benar!',
            'Ayo jaga laut tetap bersih.',
            ['Ayo', 'jaga', 'laut', 'tetap', 'bersih'],
            4,
            'Level 4 · Waktu, Urutan & Logika'
          ),
        ]
      : grade <= 4
      ? [
          makeLockSeq(
            'l4_g3_pec1',
            'Gembok Pecahan Unit',
            'Urutkan 5 pecahan berikut dari nilai TERKECIL ke TERBESAR!',
            'Semakin besar penyebut pada pembilang 1, nilainya semakin kecil: 1/6 < 1/4 < 1/3 < 1/2 < 1.',
            ['1/6', '1/4', '1/3', '1/2', '1'],
            4,
            'Level 4 · Pecahan, Satuan & Logika'
          ),
          makeLockSeq(
            'l4_g3_pec2',
            'Gembok Pecahan Seperdelapan',
            'Urutkan 5 pecahan berikut dari nilai TERKECIL ke TERBESAR!',
            '1/8 < 1/4 (2/8) < 3/8 < 1/2 (4/8) < 3/4 (6/8).',
            ['1/8', '1/4', '3/8', '1/2', '3/4'],
            4,
            'Level 4 · Pecahan, Satuan & Logika'
          ),
          makeLockSeq(
            'l4_g3_panjang',
            'Gembok Tangga Panjang',
            'Urutkan 5 satuan panjang dari yang PALING KECIL hingga PALING BESAR!',
            'mm → cm → dm → m → km.',
            ['mm', 'cm', 'dm', 'm', 'km'],
            4,
            'Level 4 · Pecahan, Satuan & Logika'
          ),
          makeLockSeq(
            'l4_g3_waktu',
            'Gembok Satuan Waktu',
            'Urutkan 5 satuan waktu dari yang PALING SINGKAT hingga PALING LAMA!',
            'Detik → Menit → Jam → Hari → Minggu.',
            ['Detik', 'Menit', 'Jam', 'Hari', 'Minggu'],
            4,
            'Level 4 · Pecahan, Satuan & Logika'
          ),
          makeLockSeq(
            'l4_g3_kalimat',
            'Gembok Susun Kalimat Hijau',
            'Susun 5 kata ini menjadi kalimat ajakan pelestarian hutan yang tepat!',
            'Tanam pohon agar hutan lestari.',
            ['Tanam', 'pohon', 'agar', 'hutan', 'lestari'],
            4,
            'Level 4 · Pecahan, Satuan & Logika'
          ),
        ]
      : [
          makeLockSeq(
            'l4_g5_camp1',
            'Gembok Campuran Nilai',
            'Urutkan 5 nilai pecahan, desimal & persen dari TERKECIL ke TERBESAR!',
            '15% (0,15) < 1/4 (0,25) < 0,4 < 3/5 (0,6) < 75% (0,75).',
            ['15%', '1/4', '0,4', '3/5', '75%'],
            4,
            'Level 4 · Pecahan, Persen & Planet'
          ),
          makeLockSeq(
            'l4_g5_camp2',
            'Gembok Skala Persen',
            'Urutkan 5 bilangan berikut dari TERBESAR ke TERKECIL!',
            '85% (0,85) > 3/4 (0,75) > 0,5 > 1/5 (0,2) > 10% (0,1).',
            ['85%', '3/4', '0,5', '1/5', '10%'],
            4,
            'Level 4 · Pecahan, Persen & Planet'
          ),
          makeLockSeq(
            'l4_g5_planet',
            'Gembok Urutan Planet',
            'Urutkan 6 planet mulai dari yang PALING DEKAT dengan Matahari!',
            'Merkurius → Venus → Bumi → Mars → Jupiter → Saturnus.',
            ['Merkurius', 'Venus', 'Bumi', 'Mars', 'Jupiter', 'Saturnus'],
            4,
            'Level 4 · Pecahan, Persen & Planet'
          ),
          makeLockSeq(
            'l4_g5_berat',
            'Gembok Tangga Massa',
            'Urutkan 5 satuan berat dari PALING RINGAN hingga PALING BERAT!',
            'mg → gram → ons → kg → ton.',
            ['mg', 'gram', 'ons', 'kg', 'ton'],
            4,
            'Level 4 · Pecahan, Persen & Planet'
          ),
          makeLockSeq(
            'l4_g5_atmosfer',
            'Gembok Lapisan Bumi',
            'Urutkan 5 lapisan Bumi dari PUSAT BUMI ke LUAR ANGKASA!',
            'Inti Bumi → Mantel → Kerak Bumi → Atmosfer → Luar Angkasa.',
            ['Inti Bumi', 'Mantel', 'Kerak Bumi', 'Atmosfer', 'Luar Angkasa'],
            4,
            'Level 4 · Pecahan, Persen & Planet'
          ),
        ];

  const level5Bank: LockPuzzle[] =
    grade <= 2
      ? [
          makeLockWord('l5_g1_perahu', 'Peti Pusaka Perahu', 'PERAHU', 2, 'Konsonan', 5, 'Level 5 · Tantangan Akhir 6 Keping'),
          makeLockWord('l5_g1_pantai', 'Peti Pusaka Pantai', 'PANTAI', 3, 'Konsonan', 5, 'Level 5 · Tantangan Akhir 6 Keping'),
          makeLockWord('l5_g1_kelapa', 'Peti Pusaka Kelapa', 'KELAPA', 1, 'Vokal', 5, 'Level 5 · Tantangan Akhir 6 Keping'),
          makeLockSeq(
            'l5_g1_plusminus',
            'Peti Pusaka Bilangan Campur',
            'Urutkan 6 bilangan minus & plus berikut dari TERBESAR ke TERKECIL!',
            'Mulai dari bilangan plus terbesar (9) hingga minus terdalam (-6).',
            ['9', '6', '2', '0', '-3', '-6'],
            5,
            'Level 5 · Tantangan Akhir 6 Keping'
          ),
          makeLockSeq(
            'l5_g1_tangga',
            'Peti Pusaka Kali 2',
            'Urutkan 6 operasi perkalian ini dari hasil TERKECIL ke TERBESAR!',
            '2×1 (2) < 2×2 (4) < 2×3 (6) < 2×4 (8) < 2×5 (10) < 2×6 (12).',
            ['2×1', '2×2', '2×3', '2×4', '2×5', '2×6'],
            5,
            'Level 5 · Tantangan Akhir 6 Keping'
          ),
        ]
      : grade <= 4
      ? [
          makeLockWord('l5_g3_terumbu', 'Peti Pusaka Terumbu', 'TERUMBU', 2, 'Konsonan', 5, 'Level 5 · Tantangan Akhir'),
          makeLockWord('l5_g3_samudra', 'Peti Pusaka Samudra', 'SAMUDRA', 3, 'Vokal', 5, 'Level 5 · Tantangan Akhir'),
          makeLockSeq(
            'l5_g3_rantai',
            'Peti Pusaka Rantai Makanan',
            'Urutkan 6 urutan rantai makanan laut dari sumber energi hingga pengurai!',
            'Matahari → Plankton → Ikan Kecil → Tuna → Hiu → Pengurai.',
            ['Matahari', 'Plankton', 'Ikan Kecil', 'Tuna', 'Hiu', 'Pengurai'],
            5,
            'Level 5 · Tantangan Akhir'
          ),
          makeLockSeq(
            'l5_g3_campur',
            'Peti Pusaka Hitung Tangga',
            'Urutkan 6 operasi hitung berikut dari hasil TERKECIL ke TERBESAR!',
            '3+2 (5) < 4×2 (8) < 3×4 (12) < 5×3 (15) < 4×5 (20) < 6×4 (24).',
            ['3+2', '4×2', '3×4', '5×3', '4×5', '6×4'],
            5,
            'Level 5 · Tantangan Akhir'
          ),
          makeLockSeq(
            'l5_g3_int6',
            'Peti Pusaka Minus-Plus Ahli',
            'Urutkan 6 bilangan bulat berikut dari TERKECIL ke TERBESAR!',
            '-15 < -8 < -2 < 1 < 7 < 14.',
            ['-15', '-8', '-2', '1', '7', '14'],
            5,
            'Level 5 · Tantangan Akhir'
          ),
        ]
      : [
          makeLockWord('l5_g5_mineral', 'Peti Pusaka Mineral', 'MINERAL', 4, 'Konsonan', 5, 'Level 5 · Tantangan Akhir'),
          makeLockWord('l5_g5_cahaya', 'Peti Pusaka Cahaya', 'CAHAYA', 2, 'Konsonan', 5, 'Level 5 · Tantangan Akhir'),
          makeLockSeq(
            'l5_g5_sejarah',
            'Peti Pusaka Sejarah Bangsa',
            'Urutkan 5 tonggak sejarah perjuangan bangsa Indonesia secara kronologis!',
            'Budi Utomo (1908) → Sumpah Pemuda (1928) → Proklamasi (1945) → KAA Bandung (1955) → Reformasi (1998).',
            ['Budi Utomo', 'Sumpah Pemuda', 'Proklamasi', 'KAA 1955', 'Reformasi'],
            5,
            'Level 5 · Tantangan Akhir'
          ),
          makeLockSeq(
            'l5_g5_hitung6',
            'Peti Pusaka Evaluasi Nilai',
            'Urutkan 6 ekspresi berikut dari hasil TERKECIL ke TERBESAR!',
            '-4+1 (-3) < 2-2 (0) < 1/2×8 (4) < 3² (9) < 25%×60 (15) < 4×6 (24).',
            ['-4+1', '2-2', '1/2×8', '3²', '25%×60', '4×6'],
            5,
            'Level 5 · Tantangan Akhir'
          ),
          makeLockSeq(
            'l5_g5_int6',
            'Peti Pusaka Garis Bulat',
            'Urutkan 6 bilangan berikut dari TERBESAR ke TERKECIL!',
            '20 > 8 > 0 > -5 > -11 > -19.',
            ['20', '8', '0', '-5', '-11', '-19'],
            5,
            'Level 5 · Tantangan Akhir'
          ),
        ];

  const [p1] = selectSoloItems(`lock_l1_${tier}`, level1Bank, (p) => p.id, 1);
  const [p2] = selectSoloItems(`lock_l2_${tier}`, level2Bank, (p) => p.id, 1);
  const [p3] = selectSoloItems(`lock_l3_${tier}`, level3Bank, (p) => p.id, 1);
  const [p4] = selectSoloItems(`lock_l4_${tier}`, level4Bank, (p) => p.id, 1);
  const [p5] = selectSoloItems(`lock_l5_${tier}`, level5Bank, (p) => p.id, 1);

  return [p1, p2, p3, p4, p5];
}

// =============================================================================
// NAVIGASI KOMPAS KAPTEN — 7 Misi 3 Tujuan (2 Pulau Singgah + Peti Harta Karun)
// =============================================================================
export function getCompassMissions(gridSize: 6 | 7 | 8 = 7): CompassMission[] {
  const missions8: CompassMission[] = [
    {
      id: 1,
      title: 'Misi 1: Peti Harta Pulau Buah & Kelapa',
      clue: 'Singgah di Pulau Buah (🍍) dan Pulau Kelapa (🌴), lalu buka Peti Harta Karun!',
      gridSize: 8,
      start: { r: 7, c: 0 },
      waypoints: [
        { r: 4, c: 2, emoji: '🍍', label: 'Pulau Buah' },
        { r: 1, c: 3, emoji: '🌴', label: 'Pulau Kelapa' },
      ],
      goal: { r: 0, c: 7, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 6, c: 1, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 2, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 5, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 5, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 6, c: 6, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 2, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 2,
      title: 'Misi 2: Mengitari Pulau Ular & Mercusuar',
      clue: 'Kunjungi Pulau Mercusuar (🗼) dan Pulau Ular (🐍), lalu raih Peti Harta Karun!',
      gridSize: 8,
      start: { r: 0, c: 1 },
      waypoints: [
        { r: 4, c: 0, emoji: '🗼', label: 'Pulau Mercusuar' },
        { r: 6, c: 2, emoji: '🐍', label: 'Pulau Ular' },
      ],
      goal: { r: 6, c: 7, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 3, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 3, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 5, c: 5, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 6, emoji: '🌀', label: 'Pusaran Air' },
        { r: 6, c: 4, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 5, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 3,
      title: 'Misi 3: Ekspedisi Pulau Tengkorak',
      clue: 'Lewati Pulau Tengkorak (💀) dan Pulau Burung (🦜), lalu buka Peti Harta Karun!',
      gridSize: 8,
      start: { r: 7, c: 7 },
      waypoints: [
        { r: 4, c: 5, emoji: '💀', label: 'Pulau Tengkorak' },
        { r: 1, c: 5, emoji: '🦜', label: 'Pulau Burung' },
      ],
      goal: { r: 0, c: 0, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 6, c: 6, emoji: '🌀', label: 'Pusaran Air' },
        { r: 5, c: 4, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 3, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 5, emoji: '🌀', label: 'Pusaran Air' },
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 6, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 3, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 4,
      title: 'Misi 4: Laguna Pulau Duyung',
      clue: 'Singgah di Pulau Duyung (🧜‍♀️) dan Pulau Kerang (🐚), lalu buka Peti Harta Karun!',
      gridSize: 8,
      start: { r: 2, c: 0 },
      waypoints: [
        { r: 0, c: 5, emoji: '🧜‍♀️', label: 'Pulau Duyung' },
        { r: 5, c: 5, emoji: '🐚', label: 'Pulau Kerang' },
      ],
      goal: { r: 7, c: 7, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 5, emoji: '🪨', label: 'Batu Karang' },
        { r: 6, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 6, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 6, c: 6, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 2, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 5,
      title: 'Misi 5: Harta Pulau Rimbun & Buah',
      clue: 'Kunjungi Pulau Rimbun (🌳) dan Pulau Buah (🍍), lalu buka Peti Harta Karun!',
      gridSize: 8,
      start: { r: 7, c: 4 },
      waypoints: [
        { r: 3, c: 0, emoji: '🌳', label: 'Pulau Rimbun' },
        { r: 1, c: 1, emoji: '🍍', label: 'Pulau Buah' },
      ],
      goal: { r: 0, c: 4, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 6, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 4, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 2, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 6, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 5, c: 6, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 3, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 6,
      title: 'Misi 6: Teluk Ular & Pulau Penyu',
      clue: 'Singgah di Pulau Ular (🐍) dan Pulau Penyu (🐢), lalu raih Peti Harta Karun!',
      gridSize: 8,
      start: { r: 7, c: 0 },
      waypoints: [
        { r: 4, c: 4, emoji: '🐍', label: 'Pulau Ular' },
        { r: 5, c: 6, emoji: '🐢', label: 'Pulau Penyu' },
      ],
      goal: { r: 0, c: 7, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 6, c: 0, emoji: '🌀', label: 'Pusaran Air' },
        { r: 5, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 3, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 6, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 6, c: 5, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 2, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 7,
      title: 'Misi 7: Misteri Tengkorak & Duyung',
      clue: 'Lewati Pulau Tengkorak (💀) dan Pulau Duyung (🧜‍♀️), lalu buka Peti Harta Karun!',
      gridSize: 8,
      start: { r: 0, c: 7 },
      waypoints: [
        { r: 3, c: 2, emoji: '💀', label: 'Pulau Tengkorak' },
        { r: 6, c: 2, emoji: '🧜‍♀️', label: 'Pulau Duyung' },
      ],
      goal: { r: 7, c: 0, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 7, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 5, emoji: '🌀', label: 'Pusaran Air' },
        { r: 1, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 5, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 6, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 6, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 0, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 5, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
  ];

  const missions7: CompassMission[] = [
    {
      id: 1,
      title: 'Misi 1: Peti Harta Pulau Buah & Kelapa',
      clue: 'Singgah di Pulau Buah (🍍) dan Pulau Kelapa (🌴), lalu buka Peti Harta Karun!',
      gridSize: 7,
      start: { r: 6, c: 0 },
      waypoints: [
        { r: 3, c: 2, emoji: '🍍', label: 'Pulau Buah' },
        { r: 0, c: 3, emoji: '🌴', label: 'Pulau Kelapa' },
      ],
      goal: { r: 0, c: 6, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 5, c: 1, emoji: '🪨', label: 'Batu Karang' },
        { r: 4, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 2, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 5, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 5, c: 5, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 2,
      title: 'Misi 2: Mengitari Pulau Ular & Mercusuar',
      clue: 'Kunjungi Pulau Mercusuar (🗼) dan Pulau Ular (🐍), lalu raih Peti Harta Karun!',
      gridSize: 7,
      start: { r: 0, c: 1 },
      waypoints: [
        { r: 3, c: 0, emoji: '🗼', label: 'Pulau Mercusuar' },
        { r: 5, c: 1, emoji: '🐍', label: 'Pulau Ular' },
      ],
      goal: { r: 5, c: 6, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 3, c: 3, emoji: '🪨', label: 'Batu Karang' },
        { r: 4, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 5, emoji: '🌀', label: 'Pusaran Air' },
        { r: 5, c: 3, emoji: '🌋', label: 'Pulau Berapi' },
      ],
    },
    {
      id: 3,
      title: 'Misi 3: Ekspedisi Pulau Tengkorak',
      clue: 'Lewati Pulau Tengkorak (💀) dan Pulau Burung (🦜), lalu buka Peti Harta Karun!',
      gridSize: 7,
      start: { r: 6, c: 6 },
      waypoints: [
        { r: 3, c: 4, emoji: '💀', label: 'Pulau Tengkorak' },
        { r: 0, c: 3, emoji: '🦜', label: 'Pulau Burung' },
      ],
      goal: { r: 0, c: 0, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 5, c: 5, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 3, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 2, c: 3, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 1, c: 1, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 5, c: 2, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 4,
      title: 'Misi 4: Laguna Pulau Duyung',
      clue: 'Singgah di Pulau Duyung (🧜‍♀️) dan Pulau Kerang (🐚), lalu buka Peti Harta Karun!',
      gridSize: 7,
      start: { r: 2, c: 0 },
      waypoints: [
        { r: 0, c: 4, emoji: '🧜‍♀️', label: 'Pulau Duyung' },
        { r: 4, c: 5, emoji: '🐚', label: 'Pulau Kerang' },
      ],
      goal: { r: 6, c: 6, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 5, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 5, c: 5, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 5,
      title: 'Misi 5: Harta Pulau Rimbun & Buah',
      clue: 'Kunjungi Pulau Rimbun (🌳) dan Pulau Buah (🍍), lalu buka Peti Harta Karun!',
      gridSize: 7,
      start: { r: 6, c: 3 },
      waypoints: [
        { r: 3, c: 0, emoji: '🌳', label: 'Pulau Rimbun' },
        { r: 1, c: 1, emoji: '🍍', label: 'Pulau Buah' },
      ],
      goal: { r: 0, c: 3, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 5, c: 3, emoji: '🪨', label: 'Batu Karang' },
        { r: 4, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 3, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 2, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 5, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 5, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 6,
      title: 'Misi 6: Teluk Ular & Pulau Penyu',
      clue: 'Singgah di Pulau Ular (🐍) dan Pulau Penyu (🐢), lalu raih Peti Harta Karun!',
      gridSize: 7,
      start: { r: 6, c: 0 },
      waypoints: [
        { r: 4, c: 3, emoji: '🐍', label: 'Pulau Ular' },
        { r: 4, c: 5, emoji: '🐢', label: 'Pulau Penyu' },
      ],
      goal: { r: 0, c: 6, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 5, c: 0, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 3, c: 3, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 5, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 5, c: 4, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 7,
      title: 'Misi 7: Misteri Tengkorak & Duyung',
      clue: 'Lewati Pulau Tengkorak (💀) dan Pulau Duyung (🧜‍♀️), lalu buka Peti Harta Karun!',
      gridSize: 7,
      start: { r: 0, c: 6 },
      waypoints: [
        { r: 3, c: 2, emoji: '💀', label: 'Pulau Tengkorak' },
        { r: 5, c: 1, emoji: '🧜‍♀️', label: 'Pulau Duyung' },
      ],
      goal: { r: 6, c: 0, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 6, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 1, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 5, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 3, c: 0, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
  ];

  const missions6: CompassMission[] = [
    {
      id: 1,
      title: 'Misi 1: Peti Harta Pulau Buah & Kelapa',
      clue: 'Singgah di Pulau Buah (🍍) dan Pulau Kelapa (🌴), lalu buka Peti Harta Karun!',
      gridSize: 6,
      start: { r: 5, c: 0 },
      waypoints: [
        { r: 2, c: 1, emoji: '🍍', label: 'Pulau Buah' },
        { r: 0, c: 2, emoji: '🌴', label: 'Pulau Kelapa' },
      ],
      goal: { r: 0, c: 5, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 4, c: 1, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 1, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 2, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 4, c: 4, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 2,
      title: 'Misi 2: Mengitari Pulau Ular & Mercusuar',
      clue: 'Kunjungi Pulau Mercusuar (🗼) dan Pulau Ular (🐍), lalu raih Peti Harta Karun!',
      gridSize: 6,
      start: { r: 0, c: 1 },
      waypoints: [
        { r: 3, c: 0, emoji: '🗼', label: 'Pulau Mercusuar' },
        { r: 4, c: 2, emoji: '🐍', label: 'Pulau Ular' },
      ],
      goal: { r: 4, c: 5, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 3, c: 3, emoji: '🪨', label: 'Batu Karang' },
        { r: 5, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 4, emoji: '🌀', label: 'Pusaran Air' },
      ],
    },
    {
      id: 3,
      title: 'Misi 3: Ekspedisi Pulau Tengkorak',
      clue: 'Lewati Pulau Tengkorak (💀) dan Pulau Burung (🦜), lalu buka Peti Harta Karun!',
      gridSize: 6,
      start: { r: 5, c: 5 },
      waypoints: [
        { r: 3, c: 3, emoji: '💀', label: 'Pulau Tengkorak' },
        { r: 0, c: 3, emoji: '🦜', label: 'Pulau Burung' },
      ],
      goal: { r: 0, c: 0, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 4, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 1, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 4, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
      ],
    },
    {
      id: 4,
      title: 'Misi 4: Laguna Pulau Duyung',
      clue: 'Singgah di Pulau Duyung (🧜‍♀️) dan Pulau Kerang (🐚), lalu buka Peti Harta Karun!',
      gridSize: 6,
      start: { r: 1, c: 0 },
      waypoints: [
        { r: 0, c: 4, emoji: '🧜‍♀️', label: 'Pulau Duyung' },
        { r: 3, c: 5, emoji: '🐚', label: 'Pulau Kerang' },
      ],
      goal: { r: 5, c: 5, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 1, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 4, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 4, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 5, c: 3, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 5,
      title: 'Misi 5: Harta Pulau Rimbun & Buah',
      clue: 'Kunjungi Pulau Rimbun (🌳) dan Pulau Buah (🍍), lalu buka Peti Harta Karun!',
      gridSize: 6,
      start: { r: 5, c: 2 },
      waypoints: [
        { r: 2, c: 0, emoji: '🌳', label: 'Pulau Rimbun' },
        { r: 1, c: 1, emoji: '🍍', label: 'Pulau Buah' },
      ],
      goal: { r: 0, c: 2, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 4, c: 2, emoji: '🪨', label: 'Batu Karang' },
        { r: 3, c: 1, emoji: '🌀', label: 'Pusaran Air' },
        { r: 2, c: 3, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 4, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 6,
      title: 'Misi 6: Teluk Ular & Pulau Penyu',
      clue: 'Singgah di Pulau Ular (🐍) dan Pulau Penyu (🐢), lalu raih Peti Harta Karun!',
      gridSize: 6,
      start: { r: 5, c: 0 },
      waypoints: [
        { r: 4, c: 3, emoji: '🐍', label: 'Pulau Ular' },
        { r: 4, c: 4, emoji: '🐢', label: 'Pulau Penyu' },
      ],
      goal: { r: 0, c: 5, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 4, c: 0, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 2, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 4, emoji: '🪨', label: 'Batu Karang' },
        { r: 1, c: 2, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 5, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
    {
      id: 7,
      title: 'Misi 7: Misteri Tengkorak & Duyung',
      clue: 'Lewati Pulau Tengkorak (💀) dan Pulau Duyung (🧜‍♀️), lalu buka Peti Harta Karun!',
      gridSize: 6,
      start: { r: 0, c: 5 },
      waypoints: [
        { r: 2, c: 1, emoji: '💀', label: 'Pulau Tengkorak' },
        { r: 4, c: 1, emoji: '🧜‍♀️', label: 'Pulau Duyung' },
      ],
      goal: { r: 5, c: 0, label: 'Peti Harta Karun' },
      obstacles: [
        { r: 1, c: 5, emoji: '🪨', label: 'Batu Karang' },
        { r: 2, c: 3, emoji: '🌀', label: 'Pusaran Air' },
        { r: 3, c: 1, emoji: '🌋', label: 'Pulau Berapi' },
        { r: 1, c: 1, emoji: '🌀', label: 'Pusaran Air' },
        { r: 4, c: 4, emoji: '🪨', label: 'Batu Karang' },
      ],
    },
  ];

  const source = gridSize === 8 ? missions8 : gridSize === 7 ? missions7 : missions6;
  return shuffle5Times(source).slice(0, 5);
}

// =============================================================================
// MERIAM AIR PELINDUNG HUTAN — Plausible Close Decoys
// =============================================================================
export function getWaterCannonWaves(grade: GradeLevel): CannonWaveConfig[] {
  const mathGood =
    grade <= 2
      ? [
          { label: '7 + 6 = 13', emoji: '🫧' },
          { label: '15 - 6 = 9', emoji: '🫧' },
          { label: '8 + 7 = 15', emoji: '🫧' },
        ]
      : grade <= 4
      ? [
          { label: '6 × 7 = 42', emoji: '🫧' },
          { label: '48 ÷ 6 = 8', emoji: '🫧' },
          { label: '9 × 5 = 45', emoji: '🫧' },
        ]
      : [
          { label: '12 × 6 = 72', emoji: '🫧' },
          { label: '25% = 1/4', emoji: '🫧' },
          { label: '(-4)×(-5)=20', emoji: '🫧' },
        ];

  const mathDecoy =
    grade <= 2
      ? [
          { label: '7 + 6 = 12', emoji: '🫧' },
          { label: '15 - 6 = 8', emoji: '🫧' },
          { label: '8 + 7 = 14', emoji: '🫧' },
        ]
      : grade <= 4
      ? [
          { label: '6 × 7 = 44', emoji: '🫧' },
          { label: '48 ÷ 6 = 7', emoji: '🫧' },
          { label: '9 × 5 = 40', emoji: '🫧' },
        ]
      : [
          { label: '12 × 6 = 64', emoji: '🫧' },
          { label: '25% = 1/5', emoji: '🫧' },
          { label: '(-4)×(-5)=-20', emoji: '🫧' },
        ];

  const waves: CannonWaveConfig[] = [
    {
      id: 1,
      title: 'Gelombang 1: Padamkan Api & Asap Hutan!',
      instruction:
        'Semprot API & ASAP untuk memadamkan kebakaran hutan! Jangan semprot satwa hutan yang harus dilindungi!',
      goodTargets: [
        { label: 'Api Merah', emoji: '🔥', image: '/assets/forest/fire_02.png' },
        { label: 'Api Kuning', emoji: '🔥', image: '/assets/forest/fire_yellow_01.png' },
        { label: 'Api Biru', emoji: '🔥', image: '/assets/forest/fire_04.png' },
        { label: 'Asap Hitam', emoji: '💨', image: '/assets/forest/smoke_black_01.png' },
        { label: 'Asap Kelabu', emoji: '💨', image: '/assets/forest/smoke_01.png' },
        { label: 'Asap Abu Pekat', emoji: '💨', image: '/assets/forest/smoke_ash_01.png' },
      ],
      decoyTargets: [
        { label: 'Rusa Hutan', emoji: '🦌', image: '/assets/forest/animal_deer.jpg', isPortrait: true },
        { label: 'Rubah Merah', emoji: '🦊', image: '/assets/forest/animal_fox.jpg', isPortrait: true },
        { label: 'Kelinci Hutan', emoji: '🐇', image: '/assets/forest/animal_rabbit.jpg', isPortrait: true },
        { label: 'Burung Elang', emoji: '🦅', image: '/assets/forest/animal_eagle.jpg', isPortrait: true },
      ],
    },
    {
      id: 2,
      title: 'Gelombang 2: Ketuk Hitungan Benar!',
      instruction:
        'Tembak gelembung hitungan yang BENAR! Hindari hitungan pengecoh yang mirip angkanya!',
      goodTargets: mathGood,
      decoyTargets: mathDecoy,
    },
    {
      id: 3,
      title: 'Gelombang 3: Selamatkan Satwa & Padamkan Api!',
      instruction:
        'Semprot semua titik API (merah, kuning, biru) & ASAP (hitam & kelabu)! Lindungi satwa hutan!',
      goodTargets: [
        { label: 'Titik Api Merah', emoji: '🔥', image: '/assets/forest/fire_01.png' },
        { label: 'Api Kuning Emas', emoji: '🔥', image: '/assets/forest/fire_yellow_02.png' },
        { label: 'Api Biru', emoji: '🔥', image: '/assets/forest/fire_blue_02.png' },
        { label: 'Asap Hitam Pekat', emoji: '💨', image: '/assets/forest/smoke_black_02.png' },
        { label: 'Kabut Asap Gelap', emoji: '💨', image: '/assets/forest/smoke_brown_01.png' },
        { label: 'Api Terang', emoji: '🔥', image: '/assets/forest/fire_03.png' },
      ],
      decoyTargets: [
        { label: 'Gajah Hutan', emoji: '🐘', image: '/assets/forest/animal_elephant.jpg', isPortrait: true },
        { label: 'Tupai Rimba', emoji: '🐿️', image: '/assets/forest/animal_squirrel.jpg', isPortrait: true },
        { label: 'Burung Hantu', emoji: '🦉', image: '/assets/forest/animal_owl.jpg', isPortrait: true },
        { label: 'Babi Hutan', emoji: '🐗', image: '/assets/forest/animal_boar.jpg', isPortrait: true },
        { label: 'Ular Hijau', emoji: '🐍', image: '/assets/forest/animal_snake.jpg', isPortrait: true },
      ],
    },
  ];

  // Keep wave order logical (1 -> 2 -> 3) while shuffling target pools 5x inside each wave
  return waves.map((w) => ({
    ...w,
    goodTargets: shuffle5Times(w.goodTargets),
    decoyTargets: shuffle5Times(w.decoyTargets),
  }));
}
