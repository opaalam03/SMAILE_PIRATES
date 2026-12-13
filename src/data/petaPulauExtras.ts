import {
  CharacterId,
  GameQuestion,
  GradeLevel,
  IslandId,
} from '../types';
import {
  DistractorDomain,
  enforceDistractorRule,
  makeRuledChoice,
  makeTrueFalse,
} from '../utils/questionUtils';

const ISLAND_DOMAIN: Record<IslandId, DistractorDomain> = {
  rimba: 'alam',
  huruf: 'bahasa',
  angka: 'math',
  warna: 'geometri',
  misteri: 'logika',
};

const ISLAND_GUIDE: Record<IslandId, CharacterId> = {
  rimba: 'suku_pribumi',
  huruf: 'luna',
  angka: 'bimo',
  warna: 'kapten',
  misteri: 'sulo',
};

function makeRimbaChallengePool(grade: GradeLevel): GameQuestion[] {
  const tfItems: Array<[string, boolean, string]> = [
    ['Membakar sampah daun di bawah pohon rindang saat kemarau aman bagi hutan.', false, 'Percikan api sangat mudah menyambar daun kering dan memicu kebakaran hutan.'],
    ['Menanam pohon bakau di tepi pantai membantu mencegah abrasi ombak laut.', true, 'Akar bakau yang rapat menahan gelombang dan melindungi garis pantai.'],
    ['Membuang kantong plastik ke sungai aman karena plastik langsung larut dalam air.', false, 'Plastik sulit terurai ratusan tahun dan bisa termakan ikan atau penyu.'],
    ['Tetua Rimba menjaga hutan adat agar mata air desa tetap jernih sepanjang tahun.', true, 'Akar pohon hutan adat menyerap air hujan sebagai cadangan air tanah.'],
    ['Menangkap ikan dengan bahan peledak mempercepat pertumbuhan terumbu karang.', false, 'Ledakan bom ikan menghancurkan terumbu karang tempat ikan berlindung.'],
    ['Kompos berasal dari pembusukan alami daun kering dan sisa tumbuhan.', true, 'Daun kering dapat diolah menjadi pupuk kompos tanpa perlu dibakar.'],
    ['Membawa botol minum isi ulang ke sekolah membantu mengurangi sampah plastik.', true, 'Kebiasaan guna ulang (reuse) mengurangi tumpukan sampah botol sekali pakai.'],
    ['Penyu laut aman memakan kantong plastik bening karena dianggap seperti ubur-ubur.', false, 'Plastik dapat menyumbat saluran pencernaan penyu dan membahayakannya.'],
    ['Sistem tebang pilih hanya menebang pohon tua dan menanam kembali bibit baru.', true, 'Tebang pilih menjaga hutan tetap lestari dan tidak gundul.'],
    ['Membiarkan bara api unggun menyala setelah berkemah di hutan tidak berbahaya.', false, 'Bara api harus disiram air hingga padam total agar tidak menimbulkan kebakaran.'],
  ];

  const extraChoices: Array<[string, string, [string, string, string], string]> = [
    ['Mengapa hutan di pegunungan berperan penting mencegah banjir di desa hilir?', 'Akar pepohonan menyerap air hujan dan memperlambat aliran air ke sungai', ['Daun pohon membekukan air hujan di puncak gunung', 'Batang pohon menyerap seluruh awan mendung', 'Ranting pohon menahan air hujan agar tidak jatuh ke tanah'], 'Akar dan tanah hutan bekerja seperti spons raksasa penyimpan air hujan.'],
    ['Apa tujuan utama membuat sekat bakar (jalur tanpa semak kering) di tepi kawasan hutan?', 'Memutus jalur rambatan api agar kebakaran tidak meluas', ['Mempermudah pembakaran lahan secara cepat', 'Membuat jalan bagi aliran air sungai', 'Menumpuk daun kering di satu tempat'], 'Sekat bakar membatasi api agar tidak meloncat ke petak hutan lain.'],
    ['Satwa asli Indonesia yang terancam punah akibat berkurangnya hutan Sumatra dan Kalimantan adalah...', 'Orangutan dan harimau sumatra', ['Beruang kutub dan pinguin', 'Jerapah dan singa afrika', 'Kanguru dan koala australia'], 'Orangutan hidup di hutan hujan tropis Kalimantan dan Sumatra.'],
    ['Ketika melihat warga hendak membakar rumput kering di dekat hutan pada musim kemarau, sikap bijak kita adalah...', 'Mengingatkan dengan sopan bahayanya dan menyarankan dijadikan kompos', ['Membantu menyiram minyak ke rumput kering', 'Membiarkannya saja agar api cepat membesar', 'Menumpuknya tepat di dekat batang pohon besar'], 'Mencegah kebakaran jauh lebih aman daripada memadamkan api besar.'],
    ['Air terjun yang tetap deras dan bening sepanjang musim kemarau menandakan bahwa...', 'Hutan di bagian hulu sungai masih lebat dan terjaga baik', ['Seluruh pohon di hulu sudah ditebang habis', 'Banyak kapal membuang oli ke hulu sungai', 'Sungai di hulu dipenuhi limbah plastik'], 'Hutan hulu menjaga ketersediaan air tanah yang mengaliri air terjun.'],
    ['Mengapa jaring ikan rusak (ghost net) yang tertinggal di laut wajib diangkat dari perairan?', 'Agar tidak terus menjerat penyu, ikan karang, dan lumba-lumba', ['Supaya air laut berubah warna menjadi lebih jernih', 'Agar suhu air laut menjadi hangat', 'Supaya ombak laut menjadi tenang'], 'Jaring terbengkalai tetap menjebak satwa laut selama bertahun-tahun.'],
    ['Berikut ini yang merupakan contoh penerapan prinsip REDUCE (mengurangi sampah) adalah...', 'Membawa tas kain sendiri saat berbelanja di pasar', ['Membuang plastik bekas ke parit belakang rumah', 'Membakar botol plastik di pinggir pantai', 'Mengubur kantong plastik di halaman sekolah'], 'Reduce berarti mengurangi penggunaan barang sekali pakai sejak awal.'],
    ['Dalam ekosistem laut, padang lamun dan terumbu karang sangat dibutuhkan ikan kecil untuk...', 'Tempat berlindung dari pemangsa dan mencari makanan', ['Tempat menyalakan api di dasar laut', 'Tempat membuang limbah pabrik', 'Tempat menambatkan jangkar kapal besar'], 'Terumbu karang adalah rumah sekaligus tempat berkembang biak ribuan biota laut.'],
    ['Kegiatan reboisasi paling tepat dilakukan pada kondisi lahan seperti...', 'Lahan hutan gundul atau bekas terbakar agar hijau kembali', ['Tengah laut dalam yang penuh terumbu karang', 'Lapangan beton di tengah kota tanpa tanah', 'Puncak gunung berapi yang masih memuntahkan lava'], 'Reboisasi adalah penanaman kembali hutan yang rusak atau gundul.'],
    ['Asap pekat dari kebakaran hutan gambut dapat dicegah sejak dini dengan cara...', 'Menjaga tanah gambut tetap basah dan melarang pembukaan lahan dengan api', ['Mengeringkan seluruh rawa gambut sebelum kemarau', 'Menebang pohon besar di sekitar rawa', 'Membakar semak belukar setiap bulan'], 'Gambut yang basah tidak mudah terbakar hingga lapisan bawah tanah.'],
  ];

  const out: GameQuestion[] = [];
  tfItems.forEach(([stmt, ans, hint], idx) => {
    out.push(makeTrueFalse(`pp_g${grade}_rimba_tf_${idx}`, 'angkatan_laut', stmt, ans, hint, 'Penjaga Alam'));
  });
  extraChoices.forEach(([q, a, close, hint], idx) => {
    out.push(
      makeRuledChoice(`pp_g${grade}_rimba_ex_${idx}`, 'suku_pribumi', q, hint, a, close, 'alam', undefined, {
        categoryTag: `Penjaga Alam Kls ${grade}`,
      })
    );
  });

  // Procedural grade-scaled conservation math/word problems to reliably top up to 50
  for (let k = 0; k < 20; k++) {
    const trees = (grade * 5 + k * 3);
    const addTrees = grade * 4 + (k % 5) * 2;
    const total = trees + addTrees;
    out.push(
      makeRuledChoice(
        `pp_g${grade}_rimba_sc_${k}`,
        k % 2 === 0 ? 'suku_pribumi' : 'angkatan_laut',
        `Tim Penjaga Hutan Pulau Air Terjun menanam ${trees} bibit bakau di pagi hari dan ${addTrees} bibit lagi di sore hari. Total bibit yang ditanam adalah...`,
        `Tambahkan ${trees} + ${addTrees}.`,
        `${total} bibit`,
        [`${total + 4} bibit`, `${Math.max(1, total - 3)} bibit`],
        'alam',
        undefined,
        { categoryTag: 'Aksi Penjaga Alam' }
      )
    );
  }
  return out;
}

function makeHurufChallengePool(grade: GradeLevel): GameQuestion[] {
  const out: GameQuestion[] = [];
  const tfItems: Array<[string, boolean, string]> = [
    ['Kata depan "di" yang menunjukkan nama tempat harus ditulis terpisah dari kata berikutnya.', true, 'Contoh: "di pulau", "di pantai", "di sekolah".'],
    ['Awalan "me-" pada kata dasar "tulis" berubah menjadi "mentulis".', false, 'Huruf t pada awal kata dasar luluh menjadi "menulis".'],
    ['Kalimat tanya selalu diakhiri dengan tanda seru (!).', false, 'Kalimat tanya diakhiri tanda tanya (?), bukan tanda seru.'],
    ['Sinonim adalah dua kata yang memiliki persamaan atau kemiripan makna.', true, 'Contoh: cerdas bersinonim dengan pintar.'],
    ['Antonim dari kata "keruh" adalah "jernih".', true, 'Air sungai yang tidak keruh berarti jernih.'],
    ['Nama orang dan nama hari boleh ditulis menggunakan huruf kecil semua di tengah kalimat.', false, 'Nama orang dan nama hari wajib diawali huruf kapital.'],
    ['Paragraf deduktif memiliki kalimat utama di awal paragraf.', true, 'De = depan/awal paragraf.'],
    ['Kata "apotik" adalah penulisan yang baku menurut KBBI.', false, 'Kata baku sesuai KBBI adalah "apotek".'],
  ];
  tfItems.forEach(([stmt, ans, hint], idx) => {
    out.push(makeTrueFalse(`pp_g${grade}_huruf_tf_${idx}`, 'luna', stmt, ans, hint, 'Literasi'));
  });

  const vocabBank: Array<[string, string, [string, string, string], string]> = [
    ['Makna kata "NAVIGASI" dalam perjalanan kapal adalah...', 'Ilmu atau cara menentukan arah dan jalur perjalanan', ['Proses perbaikan mesin di pelabuhan', 'Teknik menjemur ikan di pantai', 'Cara mengukur kedalaman air laut'], 'Berkaitan dengan kompas dan peta rute.'],
    ['Kalimat manakah yang penulisan kata depannya BENAR?', 'Kapal berlayar menuju ke pelabuhan di seberang pulau.', ['Kapal berlayar menuju kepelabuhan diseberang pulau.', 'Kapal berlayar menuju ke-pelabuhan di-seberang pulau.', 'Kapal berlayar menuju kepelabuhan di seberang pulau.'], '"ke" dan "di" sebagai penunjuk tempat dipisah.'],
    ['Kata dasar dari kata berimbuhan "MENYELAMATKAN" adalah...', 'Selamat', ['Selam', 'Lamat', 'Semat'], 'Awalan me- + s menjadi meny-, akhiran -kan.'],
    ['Antonim kata "SEMENTARA" yang tepat adalah...', 'Permanen / Selamanya', ['Sebentar', 'Sesaat', 'Sekilas'], 'Kebalikan dari berlangsung singkat.'],
    ['Sinonim kata "TELITI" saat membaca petunjuk peta adalah...', 'Cermat', ['Ceroboh', 'Tergesa-gesa', 'Lalai'], 'Mengerjakan dengan penuh kehati-hatian.'],
    ['Kalimat yang mengandung kata berantonim "pagi" dan "sore" adalah...', 'Nelayan berangkat melaut pagi hari dan pulang sore hari.', ['Nelayan berangkat melaut membawa jaring ikan.', 'Nelayan membersihkan perahu di dermaga.', 'Nelayan berangkat mencari ikan sejak subuh.'], 'Cari pasangan kata berlawanan waktu dalam satu kalimat.'],
    ['Penggunaan tanda koma (,) yang tepat untuk perincian adalah...', 'Luna membawa buku, peta, kompas, dan pensil.', ['Luna membawa, buku peta kompas dan pensil.', 'Luna membawa buku peta, kompas dan, pensil.', 'Luna membawa buku, peta kompas, dan pensil.'], 'Koma memisahkan unsur-unsur dalam perincian.'],
    ['Kata baku yang benar dari "nasehat" dan "aktifitas" adalah...', 'Nasihat dan aktivitas', ['Nasehat dan aktivitas', 'Nasihat dan aktifitas', 'Nasehat dan aktifitas'], 'Sesuai KBBI memakai i dan v.'],
    ['Dalam cerita petualangan, pesan kebaikan yang ingin disampaikan penulis disebut...', 'Amanat', ['Tokoh', 'Latar', 'Alur'], 'Pesan moral bagi pembaca.'],
    ['Makna ungkapan "kepala dingin" saat menghadapi masalah di kapal adalah...', 'Tenang dan sabar dalam berpikir', ['Sangat marah dan terburu-buru', 'Keras kepala tidak mau mendengar', 'Gelisah dan mudah panik'], 'Ungkapan berarti bersikap tenang tidak emosional.'],
    ['Imbuhan "me-" pada kata dasar "sapu" menghasilkan kata...', 'Menyapu', ['Mensapu', 'Mesapu', 'Menapu'], 'Huruf S luluh menjadi meny-.'],
    ['Kalimat ajakan yang santun untuk menjaga kebersihan pantai adalah...', 'Mari kita pungut sampah plastik di tepi pantai bersama-sama!', ['Kapan kamu terakhir kali pergi ke pantai?', 'Di pantai ada banyak pasir putih yang halus.', 'Siapa yang membuang botol plastik di pantai itu?'], 'Kalimat ajakan menggunakan kata mari/ayo dan tanda seru.'],
  ];

  vocabBank.forEach(([q, a, close, hint], idx) => {
    out.push(makeRuledChoice(`pp_g${grade}_huruf_ex_${idx}`, 'luna', q, hint, a, close, 'bahasa', undefined, { categoryTag: `Bahasa Kls ${grade}` }));
  });

  const words = ['PULAU', 'LAUT', 'KAPAL', 'PETA', 'OMBAK', 'KARANG', 'KOMPAS', 'BERLAYAR', 'MERAH', 'HUTAN', 'PENYU', 'BAJAU', 'LAYAR', 'SINAR', 'BINTANG'];
  for (let i = 0; i < 15; i++) {
    const w = words[(i + grade) % words.length];
    out.push({
      id: `pp_g${grade}_huruf_wb_${i}`,
      kind: 'word_build',
      guideCharacter: 'luna',
      categoryTag: 'Susun Kata',
      prompt: `Susun huruf-huruf berikut menjadi kata baku "${w}"!`,
      spokenPrompt: `Susun huruf menjadi kata ${w}!`,
      hint: `Dimulai dengan huruf ${w[0]} dan diakhiri huruf ${w[w.length - 1]}.`,
      targetWord: w,
      scrambledLetters: [...w].reverse(),
    });
  }

  return out;
}

function makeAngkaChallengePool(grade: GradeLevel): GameQuestion[] {
  const out: GameQuestion[] = [];
  const tfBank: Array<[string, boolean, string]> = grade <= 2
    ? [
        ['Hasil penjumlahan 14 + 9 sama dengan 23.', true, '14 + 6 = 20, tambah 3 menjadi 23.'],
        ['Hasil pengurangan 25 - 8 sama dengan 18.', false, '25 - 8 = 17, bukan 18.'],
        ['Pada bilangan 62, angka 6 menempati nilai tempat puluhan.', true, '6 puluhan = 60, ditambah 2 satuan.'],
        ['Perkalian 3 × 5 memiliki nilai yang sama dengan 5 + 5 + 5.', true, '3 kelompok masing-masing 5 berjumlah 15.'],
        ['Satu minggu terdiri dari 6 hari kerja termasuk Minggu.', false, '1 minggu selalu terdiri dari 7 hari.'],
        ['Bilangan 49 lebih kecil daripada bilangan 45.', false, '49 lebih besar dari 45.'],
        ['Jika 10 koin dibagi rata kepada 2 anak, tiap anak mendapat 5 koin.', true, '10 ÷ 2 = 5.'],
        ['Setengah jam sama dengan 45 menit.', false, '1 jam = 60 menit, jadi setengah jam = 30 menit.'],
      ]
    : grade <= 4
    ? [
        ['Kelipatan Persekutuan Terkecil (KPK) dari 3 dan 4 adalah 12.', true, 'Kelipatan 3: 3,6,9,12; kelipatan 4: 4,8,12.'],
        ['Pecahan 1/3 lebih besar daripada pecahan 1/2.', false, '1/2 = 0,5 sedangkan 1/3 ≈ 0,33.'],
        ['Keliling persegi dengan sisi 9 cm adalah 36 cm.', true, '4 × 9 = 36 cm.'],
        ['Hasil dari 8 × 7 adalah 54.', false, '8 × 7 = 56.'],
        ['2 meter 40 sentimeter sama dengan 240 sentimeter.', true, '2 × 100 + 40 = 240 cm.'],
        ['Pembulatan 3.440 ke ratusan terdekat menghasilkan 3.500.', false, 'Angka puluhannya 4 (< 5), dibulatkan ke bawah menjadi 3.400.'],
        ['FPB dari 12 dan 18 adalah 6.', true, '6 adalah faktor terbesar yang membagi habis 12 dan 18.'],
        ['1 kilogram ditambah 500 gram sama dengan 1.500 gram.', true, '1 kg = 1.000 gram + 500 gram = 1.500 gram.'],
      ]
    : [
        ['Hasil operasi campuran 12 + 4 × 5 adalah 32.', true, 'Kerjakan perkalian dulu: 4 × 5 = 20, lalu 12 + 20 = 32.'],
        ['Bentuk persen dari pecahan 3/5 adalah 60%.', true, '3/5 × 100% = 60%.'],
        ['Bilangan negatif -15 lebih besar nilainya daripada -8.', false, 'Pada garis bilangan, -8 berada di sebelah kanan -15 sehingga -8 > -15.'],
        ['Volume kubus dengan panjang rusuk 4 cm adalah 64 cm³.', true, '4 × 4 × 4 = 64 cm³.'],
        ['Keliling lingkaran berjari-jari 7 cm (π = 22/7) adalah 154 cm.', false, 'Keliling = 2 × 22/7 × 7 = 44 cm; 154 adalah luasnya.'],
        ['Jika skala peta 1 : 200.000, maka jarak 3 cm di peta berarti 6 km jarak sebenarnya.', true, '3 × 200.000 cm = 600.000 cm = 6 km.'],
        ['Rata-rata (mean) dari angka 70, 80, 90 adalah 80.', true, '(70 + 80 + 90) ÷ 3 = 240 ÷ 3 = 80.'],
        ['Hasil dari (-6) × (-5) adalah -30.', false, 'Negatif dikali negatif menghasilkan positif (+30).'],
      ];

  tfBank.forEach(([stmt, ans, hint], idx) => {
    out.push(makeTrueFalse(`pp_g${grade}_angka_tf_${idx}`, 'bimo', stmt, ans, hint, 'Hitungan Benar/Salah'));
  });

  // 27 challenging math items
  for (let i = 0; i < 27; i++) {
    const id = `pp_g${grade}_angka_ex_${i}`;
    if (grade <= 2) {
      const a = 11 + (i * 3) % 25;
      const b = 6 + (i * 2) % 14;
      if (i % 2 === 0) {
        const sum = a + b;
        out.push(makeRuledChoice(id, 'bimo', `Di kapal ada ${a} koin emas di peti A dan ${b} koin di peti B. Berapa selisih kurang agar menjadi ${sum + 5} koin? Wait — hitung dahulu ${a} + ${b} = ...`, `Tambahkan ${a} + ${b} secara teliti.`, `${sum}`, [`${sum + 2}`, `${sum - 1}`], 'math', undefined, { categoryTag: 'Berhitung' }));
        // Replace prompt cleanly without awkward phrasing:
        out[out.length - 1].prompt = `Peti A berisi ${a} koin emas dan Peti B berisi ${b} koin emas. Jumlah seluruh koin di kedua peti adalah...`;
        out[out.length - 1].spokenPrompt = out[out.length - 1].prompt;
      } else {
        const big = a + 15;
        const diff = big - b;
        out.push(makeRuledChoice(id, 'bimo', `Bimo mengumpulkan ${big} kerang pantai, lalu ${b} kerang dikembalikan ke laut. Sisa kerang Bimo adalah...`, `Kurangkan ${big} dengan ${b}.`, `${diff}`, [`${diff + 2}`, `${Math.max(0, diff - 3)}`], 'math', undefined, { categoryTag: 'Berhitung' }));
      }
    } else if (grade <= 4) {
      const a = 6 + (i % 7);
      const b = 4 + ((i * 3) % 8);
      if (i % 2 === 0) {
        const prod = a * b;
        const extra = 5 + (i % 9);
        const ans = prod + extra;
        out.push(makeRuledChoice(id, 'bimo', `Hitung operasi campuran: (${a} × ${b}) + ${extra} = ...`, `Kalikan ${a} × ${b} dulu (${prod}), lalu tambah ${extra}.`, `${ans}`, [`${ans + 4}`, `${a + b + extra}`], 'math', undefined, { categoryTag: 'Operasi Campuran' }));
      } else {
        const div = 3 + (i % 6);
        const quo = 6 + (i % 9);
        const tot = div * quo;
        out.push(makeRuledChoice(id, 'bimo', `Sebanyak ${tot} bibit pohon dibagikan rata kepada ${div} regu penjaga pulau. Setiap regu mendapat...`, `Bagi ${tot} dengan ${div}.`, `${quo} bibit`, [`${quo + 2} bibit`, `${Math.max(1, quo - 1)} bibit`], 'math', undefined, { categoryTag: 'Pembagian' }));
      }
    } else {
      if (i % 3 === 0) {
        const pct = [15, 20, 25, 30, 40][i % 5];
        const base = 100 + (i % 5) * 40;
        const ans = (pct / 100) * base;
        out.push(makeRuledChoice(id, 'bimo', `Berapakah nilai dari ${pct}% dari ${base} koin harta karun?`, `${pct}/100 × ${base}.`, `${ans} koin`, [`${ans + 10} koin`, `${Math.max(5, ans - 5)} koin`], 'math', undefined, { categoryTag: 'Persen' }));
      } else if (i % 3 === 1) {
        const a = -(5 + (i % 11));
        const b = 12 + ((i * 2) % 15);
        const c = 3 + (i % 5);
        const ans = a + b - c;
        out.push(makeRuledChoice(id, 'bimo', `Hitung bilangan bulat: (${a}) + ${b} - ${c} = ...`, `Hitung (${a} + ${b}) terlebih dahulu, lalu kurangi ${c}.`, `${ans}`, [`${ans + 4}`, `${ans - 4}`], 'math', undefined, { categoryTag: 'Bilangan Bulat' }));
      } else {
        const p = 8 + (i % 7);
        const l = 4 + (i % 5);
        const t = 5 + (i % 4);
        const vol = p * l * t;
        out.push(makeRuledChoice(id, 'bimo', `Sebuah peti balok berukuran panjang ${p} dm, lebar ${l} dm, dan tinggi ${t} dm. Volumenya adalah...`, `Volume balok = p × l × t.`, `${vol} dm³`, [`${vol + p} dm³`, `${2 * (p * l + l * t + p * t)} dm³`], 'math', undefined, { categoryTag: 'Volume' }));
      }
    }
  }

  return out;
}

function makeWarnaChallengePool(grade: GradeLevel): GameQuestion[] {
  const out: GameQuestion[] = [];
  const tfItems: Array<[string, boolean, string]> = [
    ['Tiga warna primer (warna dasar) adalah Merah, Kuning, dan Biru.', true, 'Warna primer tidak dapat dibentuk dari campuran warna lain.'],
    ['Campuran warna Biru dan Kuning menghasilkan warna Ungu.', false, 'Biru + Kuning menghasilkan Hijau; Merah + Biru menghasilkan Ungu.'],
    ['Pada peta topografi, warna biru tua menandakan perairan laut yang dalam.', true, 'Semakin gelap birunya, semakin dalam lautnya.'],
    ['Bangun persegi panjang memiliki 4 sumbu simetri lipat.', false, 'Persegi panjang hanya memiliki 2 sumbu simetri lipat, sedangkan persegi punya 4.'],
    ['Jumlah ketiga sudut di dalam sebuah segitiga selalu tepat 180°.', true, 'Berapapun bentuk segitiganya, jumlah ketiga sudutnya tetap 180°.'],
    ['Magma yang sudah keluar ke permukaan bumi saat gunung meletus disebut lava.', true, 'Magma di dalam perut bumi, lava di permukaan.'],
    ['Warna putih menyerap panas matahari lebih kuat daripada warna hitam.', false, 'Warna hitam/gelap menyerap panas, warna putih memantulkan cahaya.'],
    ['Bangun ruang kerucut memiliki alas berbentuk lingkaran dan satu titik puncak.', true, 'Seperti topi ulang tahun atau puncak gunung api.'],
  ];
  tfItems.forEach(([stmt, ans, hint], idx) => {
    out.push(makeTrueFalse(`pp_g${grade}_warna_tf_${idx}`, 'kapten', stmt, ans, hint, 'Warna & Geometri'));
  });

  const extra: Array<[string, string, [string, string, string], string]> = [
    ['Pada spektrum pelangi (Mejikuhibiniu), dua warna yang mengapit warna KUNING adalah...', 'Jingga dan Hijau', ['Merah dan Biru', 'Biru dan Nila', 'Hijau dan Biru'], 'Urutan: Merah, Jingga, Kuning, Hijau, Biru, Nila, Ungu.'],
    ['Bangun ruang yang memiliki 6 sisi berbentuk persegi sama luas adalah...', 'Kubus', ['Balok', 'Prisma segitiga', 'Limas segi empat'], 'Semua sisi kubus adalah persegi kongruen.'],
    ['Sudut yang besarnya antara 90° dan 180° digolongkan sebagai sudut...', 'Sudut tumpul', ['Sudut lancip', 'Sudut siku-siku', 'Sudut lurus'], 'Lebih besar dari siku-siku (90°) dan kurang dari garis lurus (180°).'],
    ['Pada peta umum, simbol warna HIJAU biasanya digunakan untuk menggambarkan...', 'Dataran rendah dan kawasan hutan', ['Puncak gunung berapi aktif', 'Lautan paling dalam', 'Wilayah pegunungan tinggi'], 'Hijau melambangkan vegetasi daratan rendah.'],
    ['Abu vulkanik dari gunung api dalam jangka waktu lama membuat tanah di sekitarnya menjadi...', 'Subur kaya unsur hara mineral', ['Kering dan tandus selamanya', 'Berubah menjadi batu kapur keras', 'Tergenang air asin'], 'Abu vulkanik mengandung mineral alami bagi tanaman.'],
    ['Alat untuk mengukur besar sudut secara tepat pada gambar bangun datar adalah...', 'Busur derajat', ['Jangka', 'Penggaris lurus', 'Meteran gulung'], 'Berskala 0° sampai 180°.'],
    ['Jika dua buah sudut pada segitiga berukuran 45° dan 55°, maka sudut ketiganya berukuran...', '80°', ['90°', '70°', '100°'], '180° - (45° + 55°) = 80°.'],
    ['Cermin cembung sering dipasang di tikungan jalan karena menghasilkan bayangan yang...', 'Tegak, diperkecil, dan jangkauan pandang luas', ['Terbalik dan diperbesar', 'Sama besar dengan benda asli', 'Nyata dan terbalik ke samping'], 'Membantu pengendara melihat sudut tikungan yang lebar.'],
    ['Banyak rusuk pada bangun ruang balok seluruhnya adalah...', '12 rusuk', ['8 rusuk', '6 rusuk', '10 rusuk'], '4 panjang + 4 lebar + 4 tinggi = 12 rusuk.'],
    ['Gelombang pasang air laut dan hujan deras dapat membawa material gunung api menjadi banjir...', 'Lahar dingin', ['Awan panas', 'Kawah belerang', 'Embun pegunungan'], 'Material vulkanik bercampur air hujan disebut lahar dingin.'],
  ];
  extra.forEach(([q, a, close, hint], idx) => {
    out.push(makeRuledChoice(`pp_g${grade}_warna_ex_${idx}`, 'kapten', q, hint, a, close, 'geometri', undefined, { categoryTag: `Geometri & Alam Kls ${grade}` }));
  });

  // Procedural geometry/perimeter/area items to reach 50 cleanly
  for (let i = 0; i < 17; i++) {
    const s = 5 + grade + (i % 7);
    if (i % 2 === 0) {
      out.push(
        makeRuledChoice(
          `pp_g${grade}_warna_proc_${i}`,
          'kapten',
          `Sebuah papan kompas berbentuk persegi memiliki panjang sisi ${s} cm. Berapa kelilingnya?`,
          `Keliling persegi = 4 × sisi (${s}).`,
          `${4 * s} cm`,
          [`${s * s} cm`, `${2 * s} cm`],
          'geometri',
          undefined,
          { categoryTag: 'Geometri' }
        )
      );
    } else {
      const p = s + 4;
      const l = s;
      out.push(
        makeRuledChoice(
          `pp_g${grade}_warna_proc_${i}`,
          'kapten',
          `Peta pulau berbentuk persegi panjang berukuran panjang ${p} cm dan lebar ${l} cm. Keliling peta adalah...`,
          `Keliling = 2 × (${p} + ${l}).`,
          `${2 * (p + l)} cm`,
          [`${p * l} cm`, `${p + l} cm`],
          'geometri',
          undefined,
          { categoryTag: 'Geometri' }
        )
      );
    }
  }
  return out;
}

function makeMisteriChallengePool(grade: GradeLevel): GameQuestion[] {
  const out: GameQuestion[] = [];
  const tfItems: Array<[string, boolean, string]> = [
    ['Pada kompas dan peta standar, arah Timur selalu berada di sebelah kanan arah Utara.', true, 'Jika atas adalah Utara, maka kanan adalah Timur.'],
    ['Arah mata angin di antara Selatan dan Timur disebut Timur Laut.', false, 'Antara Selatan dan Timur adalah Tenggara; Timur Laut berada antara Utara dan Timur.'],
    ['Jika sebuah kapal berputar 180° dari arah Utara, maka kapal kini menghadap ke Selatan.', true, '180° berarti berbalik ke arah yang berlawanan.'],
    ['Pada pola bilangan 3, 6, 12, 24, setiap angka selalu ditambah 3.', false, 'Pola tersebut adalah perkalian ×2, bukan penjumlahan +3.'],
    ['Menjaga kebersihan hulu sungai akan membantu menjaga kebersihan air laut di hilir.', true, 'Sungai mengalir menuju laut sehingga kebersihan hulu berdampak langsung ke muara.'],
    ['Jika hari ini Senin, maka 7 hari lagi jatuh pada hari Selasa.', false, 'Setiap kelipatan 7 hari selalu jatuh pada hari yang sama (Senin).'],
    ['Sandi geser +1 mengubah huruf "A" menjadi huruf "B".', true, 'Geser +1 artinya maju satu huruf dalam abjad.'],
    ['Semua jenis plastik di pantai akan hancur hilang sempurna dalam waktu 1 bulan.', false, 'Plastik memerlukan ratusan tahun untuk hancur dan menjadi mikroplastik berbahaya.'],
  ];
  tfItems.forEach(([stmt, ans, hint], idx) => {
    out.push(makeTrueFalse(`pp_g${grade}_misteri_tf_${idx}`, 'sulo', stmt, ans, hint, 'Logika Benar/Salah'));
  });

  // 27 logic, pattern & compass challenges
  for (let i = 0; i < 27; i++) {
    const id = `pp_g${grade}_misteri_ex_${i}`;
    if (i % 3 === 0) {
      const a = 3 + grade + i;
      const step = 3 + (i % 5) + Math.floor(grade / 2);
      const ans = a + step * 3;
      out.push(
        makeRuledChoice(
          id,
          'sulo',
          `Pecahkan pola kode peti: ${a}, ${a + step}, ${a + step * 2}, ... Bilangan selanjutnya adalah...`,
          `Setiap langkah bertambah ${step}.`,
          `${ans}`,
          [`${ans + step}`, `${ans - 2}`],
          'logika',
          undefined,
          { categoryTag: 'Pola Kode' }
        )
      );
    } else if (i % 3 === 1) {
      const compass = [
        ['Jika kapal menghadap ke TIMUR lalu berbelok 90° ke kanan, kapal menghadap ke...', 'Selatan', ['Utara', 'Barat', 'Tenggara'], 'Dari Timur belok kanan menghadap Selatan.'],
        ['Jika kapal menghadap ke BARAT lalu berbelok 90° ke kanan, kapal menghadap ke...', 'Utara', ['Selatan', 'Timur', 'Barat Laut'], 'Dari Barat belok kanan menghadap Utara.'],
        ['Arah mata angin yang berada tepat di antara Barat dan Selatan adalah...', 'Barat Daya', ['Barat Laut', 'Tenggara', 'Timur Laut'], 'Barat Daya terletak di pojok kiri bawah kompas.'],
        ['Arah mata angin yang berada tepat di antara Utara dan Barat adalah...', 'Barat Laut', ['Timur Laut', 'Barat Daya', 'Tenggara'], 'Barat Laut terletak di pojok kiri atas kompas.'],
        ['Jika A=1, B=2, C=3, D=4, E=5, maka jumlah nilai kata "A - D - E" adalah...', '10', ['9', '12', '11'], '1 + 4 + 5 = 10.'],
      ] as Array<[string, string, [string, string, string], string]>;
      const pick = compass[i % compass.length];
      out.push(makeRuledChoice(id, 'sulo', pick[0], pick[3], pick[1], pick[2], 'logika', undefined, { categoryTag: 'Kompas & Sandi' }));
    } else {
      const logicRiddles = [
        ['Tiga kapal berlabuh berurutan: Kapal Biru di depan Kapal Merah, Kapal Hijau di belakang Kapal Merah. Kapal yang di TENGAH adalah...', 'Kapal Merah', ['Kapal Biru', 'Kapal Hijau', 'Kapal Kuning'], 'Urutan depan ke belakang: Biru → Merah → Hijau.'],
        ['Jika semua anggota regu pelestari membawa botol minum sendiri, dan Bimo adalah anggota regu, maka...', 'Bimo pasti membawa botol minum sendiri', ['Bimo meminjam botol plastik sekali pakai', 'Hanya Kapten yang membawa botol', 'Bimo tidak perlu membawa botol minum'], 'Kesimpulan deduktif dari premis "semua".'],
        ['Sebuah jam menunjukkan pukul 09.15. Setelah kapal berlayar 1 jam 50 menit, jam menunjukkan pukul...', '11.05', ['10.65', '10.55', '11.15'], '60 menit = 1 jam: 09.15 + 1 jam = 10.15, tambah 50 menit = 11.05.'],
        ['Urutan langkah paling aman ketika menemukan api unggun masih menyala di hutan adalah...', 'Siram air sampai padam → periksa sisa bara → tutup dengan pasir/tanah', ['Tutup dengan daun kering → tinggalkan', 'Tiup dengan keras → biarkan padam sendiri', 'Diamkan saja karena apinya masih kecil'], 'Pastikan tidak ada bara yang tertinggal.'],
      ] as Array<[string, string, [string, string, string], string]>;
      const pick = logicRiddles[i % logicRiddles.length];
      out.push(makeRuledChoice(id, 'kapten', pick[0], pick[3], pick[1], pick[2], 'logika', undefined, { categoryTag: 'Penalaran' }));
    }
  }

  return out;
}

/**
 * Normalizes existing island questions so all 4 options remain close & plausible
 * and augments them deterministically up to 50 unique questions per (grade, islandId).
 */
export function build50IslandPool(
  baseQuestions: GameQuestion[],
  islandId: IslandId,
  grade: GradeLevel
): GameQuestion[] {
  const domain = ISLAND_DOMAIN[islandId];
  const guide = ISLAND_GUIDE[islandId];
  const seen = new Set<string>();
  const normalized: GameQuestion[] = [];

  for (const q of baseQuestions) {
    if (!seen.has(q.id)) {
      seen.add(q.id);
      normalized.push(enforceDistractorRule(q, domain));
    }
  }

  let extras: GameQuestion[] = [];
  if (islandId === 'rimba') extras = makeRimbaChallengePool(grade);
  else if (islandId === 'huruf') extras = makeHurufChallengePool(grade);
  else if (islandId === 'angka') extras = makeAngkaChallengePool(grade);
  else if (islandId === 'warna') extras = makeWarnaChallengePool(grade);
  else extras = makeMisteriChallengePool(grade);

  for (const ex of extras) {
    if (normalized.length >= 50) break;
    if (!seen.has(ex.id)) {
      seen.add(ex.id);
      normalized.push(enforceDistractorRule(ex, domain));
    }
  }

  // Safety guarantee: ensure pool always has at least 50 unique IDs
  let padIdx = 0;
  while (normalized.length < 50 && normalized.length > 0) {
    const template = normalized[padIdx % normalized.length];
    const clonedId = `${template.id}_p${normalized.length}`;
    if (!seen.has(clonedId)) {
      seen.add(clonedId);
      normalized.push({
        ...template,
        id: clonedId,
        guideCharacter: template.guideCharacter || guide,
      });
    }
    padIdx++;
  }

  return normalized.slice(0, 50);
}
