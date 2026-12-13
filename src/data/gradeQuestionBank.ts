import {
  CharacterId,
  ChoiceOption,
  DifficultyLevel,
  GameQuestion,
  GradeLevel,
  IslandId,
} from '../types';

function uniqueDistractors(
  correctLabel: string,
  candidates: string[],
  fallbackStep = 1
): [string, string, string] {
  const seen = new Set<string>([correctLabel.trim()]);
  const out: string[] = [];
  for (const c of candidates) {
    const trimmed = c.trim();
    if (!seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
    if (out.length === 3) break;
  }
  const numMatch = correctLabel.match(/^(-?\d+)$/);
  let offset = fallbackStep;
  while (out.length < 3) {
    const cand = numMatch
      ? `${parseInt(numMatch[1], 10) + offset}`
      : `${correctLabel} (${out.length + 1})`;
    if (!seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
    offset = offset > 0 ? -offset : -offset + 1;
  }
  return [out[0], out[1], out[2]];
}

function makeChoice(
  id: string,
  guideCharacter: CharacterId,
  prompt: string,
  hint: string,
  correctLabel: string,
  distractors: [string, string, string]
): GameQuestion {
  const cleanPrompt = prompt.replace(/^Kelas\s+\d:\s+/i, '');
  const safeDistractors = uniqueDistractors(correctLabel, distractors);
  const options: ChoiceOption[] = [
    { id: 'ans', label: correctLabel },
    { id: 'd1', label: safeDistractors[0] },
    { id: 'd2', label: safeDistractors[1] },
    { id: 'd3', label: safeDistractors[2] },
  ];
  return {
    id,
    kind: 'choice',
    guideCharacter,
    prompt: cleanPrompt,
    spokenPrompt: cleanPrompt,
    hint,
    options,
    correctOptionId: 'ans',
  };
}

// =============================================================================
// 1. PULAU AIR TERJUN (rimba) - Grade 2..6 Level-Specific Environmental & Science
// =============================================================================
function buildRimbaLevelQuestions(
  grade: Exclude<GradeLevel, 1>,
  level: number
): GameQuestion[] {
  const itemsByGrade: Record<Exclude<GradeLevel, 1>, GameQuestion[]> = {
    2: [
      makeChoice('g2r_1', 'suku_pribumi', 'Kelas 2: Mengapa membakar sampah di dekat hutan sangat berbahaya?', 'Api kecil bisa menjalar ke daun kering di hutan.', 'Api bisa menyebar dan membakar pohon hutan', ['Membuat pohon cepat berbuah', 'Membuat hujan turun deras', 'Mengundang kupu-kupu datang']),
      makeChoice('g2r_2', 'angkatan_laut', 'Jika melihat puntung api masih menyala di tempat berkemah, kita harus...', 'Pastikan api benar-benar padam sebelum pulang.', 'Menyiramnya dengan air sampai padam total', ['Menutupinya dengan daun kering', 'Meniupnya agar lebih terang', 'Membiarkannya tertiup angin']),
      makeChoice('g2r_3', 'suku_pribumi', 'Hewan asli hutan Kalimantan yang suka memanjat pohon tinggi adalah...', 'Ia berbulu kemerahan dan sangat pintar.', 'Orangutan', ['Penguin', 'Beruang kutub', 'Unta']),
      makeChoice('g2r_4', 'kapten', 'Air terjun yang jernih harus dijaga agar...', 'Ikan dan warga tetap punya air bersih.', 'Ikan hidup sehat dan air minum tetap bersih', ['Sungai penuh sampah plastik', 'Batu sungai menjadi panas', 'Kapal tenggelam di laut']),
      makeChoice('g2r_5', 'suku_pribumi', 'Bagian pohon yang menyerap air hujan ke dalam tanah adalah...', 'Bagian ini tumbuh di bawah tanah.', 'Akar pohon', ['Daun kering', 'Bunga mawar', 'Kulit buah']),
      makeChoice('g2r_6', 'angkatan_laut', 'Sampah botol plastik yang dibuang ke sungai akan berakhir di...', 'Aliran sungai bermuara ke lautan luas.', 'Laut dan membahayakan penyu', ['Puncak awan putih', 'Dalam kawah gunung', 'Bulan purnama']),
      makeChoice('g2r_7', 'kapten', 'Tindakan merawat hutan di sekitar sekolah disebut...', 'Menanam dan menyiram pohon setiap hari.', 'Menanam pohon dan menyiram tanaman', ['Mematahkan dahan muda', 'Membuang plastik di taman', 'Membakar rumput kering']),
      makeChoice('g2r_8', 'suku_pribumi', 'Jika hutan gundul dan tidak ada pohon, saat hujan deras dapat terjadi...', 'Tanah tidak bisa menahan air hujan.', 'Banjir dan tanah longsor', ['Pelangi sepanjang malam', 'Salju tebal turun', 'Air sungai membeku']),
      makeChoice('g2r_9', 'angkatan_laut', 'Jaring ikan bekas yang hanyut di laut berbahaya bagi penyu karena...', 'Penyu bisa tersangkut dan sulit berenang.', 'Dapat menjerat sirip penyu dan lumba-lumba', ['Membuat penyu berlari cepat', 'Menjadi mainan karang', 'Mengubah air laut jadi tawar']),
      makeChoice('g2r_10', 'suku_pribumi', 'Burung cenderawasih dan rangkong tinggal dengan nyaman di...', 'Mereka butuh pohon besar untuk bersarang.', 'Hutan yang rindang dan asri', ['Asap pabrik yang pekat', 'Lahan bekas terbakar', 'Tumpukan kaleng bekas']),
      makeChoice('g2r_11', 'kapten', 'Asap tebal kebakaran hutan mengganggu kesehatan karena membuat kita sulit...', 'Udara bersih penuh oksigen dibutuhkan paru-paru.', 'Bernapas dengan lega dan segar', ['Mendengar lagu kapal', 'Menghitung koin emas', 'Melihat warna pelangi']),
      makeChoice('g2r_12', 'suku_pribumi', 'Saat berkemah di alam, sampah makanan sebaiknya...', 'Jangan tinggalkan sampah di hutan.', 'Dibawa pulang dan dibuang ke tempat sampah', ['Dilempar ke semak belukar', 'Dihanyutkan di sungai jernih', 'Dibakar di bawah pohon besar']),
      makeChoice('g2r_13', 'angkatan_laut', 'Ikan badut di laut hidup berlindung di antara...', 'Hewan laut berwarna indah di dasar laut dangkal.', 'Anemon dan terumbu karang sehat', ['Botol plastik bekas', 'Kaleng berkarat', 'Minyak tumpahan kapal']),
      makeChoice('g2r_14', 'suku_pribumi', 'Pohon di hutan sangat berguna bagi manusia karena menghasilkan gas...', 'Gas segar yang kita hirup setiap detik.', 'Oksigen untuk bernapas', ['Asap hitam tebal', 'Gas beracun', 'Uap belerang']),
      makeChoice('g2r_15', 'kapten', 'Komandan Samudra mengajak kru kapal memilah sampah menjadi organik dan...', 'Plastik, kaleng, dan kaca masuk kelompok ini.', 'Anorganik (plastik dan kaleng)', ['Api unggun', 'Batu karang', 'Pasir pantai']),
    ],
    3: [
      makeChoice('g3r_1', 'suku_pribumi', 'Kelas 3: Salah satu penyebab utama kebakaran hutan pada musim kemarau adalah...', 'Kelalaian manusia membakar lahan atau membuang api.', 'Pembukaan lahan dengan cara membakar dan puntung api', ['Hujan deras sepanjang hari', 'Tumbuhnya tunas bambu muda', 'Angin laut yang sejuk']),
      makeChoice('g3r_2', 'angkatan_laut', 'Fungsi utama terumbu karang bagi ekosistem laut adalah sebagai...', 'Ikan kecil berlindung dan mencari makan di sana.', 'Rumah ikan serta pemecah ombak alami', ['Sumber sampah plastik laut', 'Penghalang sinar matahari total', 'Tempat membuang oli kapal']),
      makeChoice('g3r_3', 'suku_pribumi', 'Kegiatan menanam kembali pohon di hutan yang gundul disebut...', 'Kata ini diawali huruf R.', 'Reboisasi', ['Abrasi', 'Erosi', 'Evaporasi']),
      makeChoice('g3r_4', 'kapten', 'Mengapa penebangan pohon secara liar merusak sumber mata air desa?', 'Tanpa akar pohon, air hujan langsung mengalir tanpa meresap.', 'Tanah kehilangan daya serap air sehingga mata air mengering', ['Pohon meminum seluruh air sungai', 'Daun menutupi jalan air terjun', 'Akar pohon membuat tanah menjadi batu']),
      makeChoice('g3r_5', 'suku_pribumi', 'Satwa langka badak bercula satu di Indonesia dilindungi di kawasan...', 'Taman nasional di ujung barat Pulau Jawa.', 'Taman Nasional Ujung Kulon', ['Tengah jalan raya kota', 'Pelabuhan peti kemas', 'Pasar hewan bebas']),
      makeChoice('g3r_6', 'angkatan_laut', 'Cara mencegah abrasi atau pengikisan pantai oleh ombak adalah menanam...', 'Pohon berakar kuat di pesisir pantai berair payau.', 'Hutan bakau (mangrove)', ['Kaktus gurun pasir', 'Bunga melati di pot', 'Rumput kering']),
      makeChoice('g3r_7', 'suku_pribumi', 'Jika terjadi kabut asap akibat kebakaran hutan, langkah perlindungan diri yang tepat adalah...', 'Lindungi saluran pernapasan saat keluar rumah.', 'Memakai masker dan mengurangi aktivitas di luar ruangan', ['Membuka semua jendela rumah lebar-lebar', 'Membakar lebih banyak daun kering', 'Berlari kencang di tengah asap']),
      makeChoice('g3r_8', 'kapten', 'Prinsip 3R dalam menjaga kebersihan lingkungan adalah Reduce, Reuse, dan...', 'Mengolah kembali barang bekas menjadi produk baru.', 'Recycle (mendaur ulang)', ['Remove (membuang ke sungai)', 'Rebuild fire (membakar sampah)', 'Run away']),
      makeChoice('g3r_9', 'angkatan_laut', 'Penangkapan ikan menggunakan bom atau racun merusak laut karena...', 'Ledakan menghancurkan karang dan membunuh ikan kecil.', 'Menghancurkan terumbu karang dan bibit ikan', ['Membuat ikan bertambah banyak', 'Membuat air laut lebih jernih', 'Menumbuhkan rumput laut baru']),
      makeChoice('g3r_10', 'suku_pribumi', 'Suku penduduk asli menjaga hutan adat dengan aturan larangan menebang pohon secara...', 'Menjaga keseimbangan hutan agar tetap lestari.', 'Sembarangan tanpa menanam pengganti', ['Terencana dan ramah lingkungan', 'Saat merawat pohon tua', 'Dengan izin pelestarian']),
      makeChoice('g3r_11', 'kapten', 'Air limbah rumah tangga yang mengandung banyak sabun jika masuk sungai akan...', 'Merusak kualitas air dan mengganggu ikan.', 'Mencemari sungai dan membahayakan biota air', ['Membuat ikan menjadi wangi', 'Mengubah air sungai menjadi es', 'Menyuburkan terumbu karang']),
      makeChoice('g3r_12', 'suku_pribumi', 'Contoh energi ramah lingkungan yang tidak mencemari udara hutan adalah...', 'Memanfaatkan cahaya matahari dan angin.', 'Energi surya (matahari) dan angin', ['Pembakaran ban bekas', 'Asap batu bara pekat', 'Pembakaran plastik']),
      makeChoice('g3r_13', 'angkatan_laut', 'Penyu sering mengira kantong plastik bening di laut sebagai makanannya, yaitu...', 'Hewan laut bertubuh lunak dan bening.', 'Ubur-ubur', ['Batu karang keras', 'Pasir pantai', 'Pohon bakau']),
      makeChoice('g3r_14', 'suku_pribumi', 'Manfaat daun kering yang dikumpulkan dan diolah dengan benar adalah menjadi...', 'Pupuk alami yang menyuburkan tanaman.', 'Pupuk kompos alami', ['Limbah beracun berbahaya', 'Bara api hutan', 'Sampah plastik']),
      makeChoice('g3r_15', 'kapten', 'Saat melihat tanda larangan menyalakan api di kawasan cagar alam, sikap kita harus...', 'Patuhi aturan keselamatan hutan.', 'Mematuhinya dengan tidak menyalakan api apa pun', ['Tetap membuat api unggun kecil', 'Mencabut papan tanda larangan', 'Membakar ranting di belakang pohon']),
    ],
    4: [
      makeChoice('g4r_1', 'suku_pribumi', 'Kelas 4: Dalam rantai makanan ekosistem hutan, tumbuhan hijau berperan sebagai...', 'Tumbuhan membuat makanan sendiri lewat fotosintesis.', 'Produsen', ['Konsumen tingkat akhir', 'Pengurai bangkai', 'Predator utama']),
      makeChoice('g4r_2', 'angkatan_laut', 'Mengapa tumpahan minyak dari kapal rusak sangat berbahaya bagi burung laut dan ikan?', 'Minyak melapisi permukaan air dan bulu burung.', 'Menghalangi oksigen masuk ke air dan melapisi sayap burung', ['Membuat burung laut terbang lebih tinggi', 'Menjadi makanan sehat bagi terumbu karang', 'Membuat air laut lebih cepat menguap']),
      makeChoice('g4r_3', 'suku_pribumi', 'Hubungan saling menguntungkan antara lebah yang menghisap nektar dan bunga yang dibantu penyerbukannya adalah simbiosis...', 'Kedua makhluk hidup sama-sama diuntungkan.', 'Mutualisme', ['Parasitisme', 'Komensalisme', 'Kompetisi']),
      makeChoice('g4r_4', 'kapten', 'Salah satu dampak pemanasan global akibat hilangnya hutan tropis dunia adalah...', 'Hutan menyerap gas karbon dioksida penyebab panas bumi.', 'Suhu bumi meningkat dan cuaca menjadi ekstrem', ['Air laut berubah menjadi tawar', 'Gunung berapi berubah menjadi es', 'Bulan mendekat ke bumi']),
      makeChoice('g4r_5', 'suku_pribumi', 'Pelestarian hewan langka di habitat aslinya seperti Komodo di Pulau Komodo disebut pelestarian...', 'Di dalam habitat alaminya (in = di dalam).', 'In situ', ['Ex situ', 'Tekno situ', 'Polusi']),
      makeChoice('g4r_6', 'angkatan_laut', 'Hutan mangrove di muara sungai berperan penting bagi nelayan karena menjadi tempat...', 'Anak ikan dan udang berlindung sebelum ke laut lepas.', 'Berkembang biaknya ikan, kepiting, dan udang', ['Pembuangan sampah kapal besar', 'Pengeringan garam industri', 'Penambangan batu kapur']),
      makeChoice('g4r_7', 'suku_pribumi', 'Apa akibat langsung jika harimau atau elang di hutan punah akibat perburuan liar?', 'Pemangsa alami berkurang sehingga mangsanya membludak.', 'Populasi hewan mangsa seperti tikus atau babi hutan tidak terkendali', ['Semua pohon langsung berbunga lebat', 'Hujan turun lebih teratur', 'Sungai menjadi semakin lebar']),
      makeChoice('g4r_8', 'kapten', 'Tindakan paling efektif menjaga sumber air bersih di daerah pegunungan adalah...', 'Menjaga tutupan vegetasi di hulu sungai.', 'Menjaga kelestarian hutan di daerah hulu sungai', ['Membeton seluruh tanah pegunungan', 'Membakar semak di pinggir mata air', 'Membuang sampah di aliran air terjun']),
      makeChoice('g4r_9', 'suku_pribumi', 'Penggunaan tas belanja kain berulang kali merupakan contoh penerapan prinsip...', 'Mengurangi pemakaian barang sekali pakai.', 'Reduce (mengurangi sampah plastik)', ['Burning (membakar sampah)', 'Dumping (membuang ke laut)', 'Mining (menambang)']),
      makeChoice('g4r_10', 'angkatan_laut', 'Mikroplastik di lautan berbahaya bagi manusia karena...', 'Ikan memakan plastik lalu ikan dikonsumsi manusia.', 'Masuk ke rantai makanan melalui ikan yang dikonsumsi', ['Membuat kapal tidak bisa berlayar', 'Mengubah warna kompas', 'Menutup sinar bulan']),
      makeChoice('g4r_11', 'suku_pribumi', 'Sekat bakar (firebreak) dibuat petugas penjaga hutan bertujuan untuk...', 'Jalur tanpa tanaman kering mencegah api melompat.', 'Memutus jalur rambatan api saat terjadi kebakaran hutan', ['Mempercepat api menjalar ke desa', 'Menampung sampah plastik', 'Mempermudah penebangan liar']),
      makeChoice('g4r_12', 'kapten', 'Tanah humus di lantai hutan terbentuk dari penguraian daun dan ranting oleh...', 'Mikroorganisme, jamur, dan cacing tanah.', 'Organisme pengurai (dekomposer)', ['Bara api hutan', 'Ombak laut pasang', 'Angin topan']),
      makeChoice('g4r_13', 'suku_pribumi', 'Budi daya ikan di tambak tetap harus menyisakan sabuk hijau bakau agar...', 'Garis pantai terlindungi dan air tidak cepat tercemar.', 'Ekosistem pesisir seimbang dan terlindungi dari abrasi', ['Tambak selalu terkena banjir rob', 'Air laut menjadi keruh', 'Kepiting tidak bisa hidup']),
      makeChoice('g4r_14', 'angkatan_laut', 'Alat tangkap nelayan yang ramah lingkungan dan tidak merusak dasar laut adalah...', 'Pilih alat yang hanya menangkap ikan berukuran layak.', 'Pancing dan jaring bermata besar selektif', ['Pukat harimau penyapu karang', 'Bom ikan berdaya ledak tinggi', 'Racun sianida']),
      makeChoice('g4r_15', 'suku_pribumi', 'Kearifan lokal suku asli "hutan larangan" terbukti efektif melestarikan alam karena...', 'Aturan adat dipatuhi warga turun-temurun.', 'Melindungi keanekaragaman hayati secara berkelanjutan', ['Mengizinkan pembakaran hutan bebas', 'Memburu seluruh satwa langka', 'Menjual seluruh kayu hutan']),
    ],
    5: [
      makeChoice('g5r_1', 'suku_pribumi', 'Kelas 5: Ketika terjadi kebakaran hutan gambut, asapnya sulit padam hanya dengan penyiraman permukaan karena...', 'Gambut memiliki lapisan bahan organik tebal di bawah tanah.', 'Api membara di lapisan tanah gambut yang dalam di bawah permukaan', ['Pohon gambut terbuat dari besi', 'Air hujan selalu menguap di langit', 'Akar pohon mengeluarkan minyak tanah']),
      makeChoice('g5r_2', 'angkatan_laut', 'Fenomena "Coral Bleaching" atau pemutihan terumbu karang terjadi akibat...', 'Suhu air laut terlalu hangat membuat alga simbiotik pergi.', 'Kenaikan suhu air laut dan pencemaran perairan', ['Ikan kecil berenang terlalu cepat', 'Terlalu banyak kapal layar kayu', 'Cahaya bulan terlalu terang']),
      makeChoice('g5r_3', 'suku_pribumi', 'Perhatikan rantai makanan: Fitoplankton → Zooplankton → Ikan Kecil → Ikan Tuna. Jika ikan kecil punah akibat pencemaran, maka...', 'Makanan ikan tuna hilang dan zooplankton tak terkendali.', 'Populasi tuna menurun drastis dan zooplankton melonjak', ['Fitoplankton berubah menjadi tuna', 'Tuna akan memakan batu karang', 'Tidak ada pengaruh pada ekosistem']),
      makeChoice('g5r_4', 'kapten', 'Dalam siklus air, proses penguapan air dari daun tumbuhan hutan menuju atmosfer disebut...', 'Mirip evaporasi, khusus dari tumbuhan.', 'Transpirasi', ['Kondensasi', 'Presipitasi', 'Infiltrasi']),
      makeChoice('g5r_5', 'suku_pribumi', 'Manfaat sistem tebang pilih tanam Indonesia (TPTI) dibandingkan tebang habis adalah...', 'Hanya pohon tua berdiameter besar yang ditebang lalu ditanam lagi.', 'Menjaga regenerasi hutan dan mencegah erosi tanah', ['Menghabiskan seluruh pohon dalam sehari', 'Membakar sisa hutan agar bersih', 'Menghilangkan tempat tinggal burung']),
      makeChoice('g5r_6', 'angkatan_laut', 'Mengapa kawasan Zona Inti Taman Nasional Laut dilarang keras untuk penangkapan ikan?', 'Menjadi tempat aman ikan induk bertelur dan membesar.', 'Agar ikan induk berkembang biak dan menyebar ke perairan sekitar', ['Supaya air laut tidak bergerak', 'Agar nelayan berhenti melaut selamanya', 'Karena air di zona inti beracun']),
      makeChoice('g5r_7', 'suku_pribumi', 'Gas rumah kaca utama yang diserap hutan hujan tropis untuk mengurangi pemanasan global adalah...', 'Gas hasil pernapasan dan pembakaran bahan bakar fosil.', 'Karbon dioksida (CO₂)', ['Oksigen (O₂)', 'Helium (He)', 'Argon (Ar)']),
      makeChoice('g5r_8', 'kapten', 'Salah satu cara mengurangi jejak karbon dalam kehidupan sehari-hari pelajar adalah...', 'Kurangi kendaraan bermotor untuk jarak dekat dan hemat listrik.', 'Berjalan kaki/bersepeda untuk jarak dekat dan menghemat listrik', ['Menyalakan lampu kelas sepanjang hari', 'Membakar sampah kertas setiap sore', 'Membuang botol sekali pakai di halaman']),
      makeChoice('g5r_9', 'suku_pribumi', 'Konservasi Ex Situ dilakukan ketika spesies nyaris punah di alam liar. Contoh konservasi Ex Situ adalah...', 'Di luar habitat aslinya dengan perawatan khusus.', 'Penangkaran jalak bali di kebun binatang atau pusat rehabilitasi', ['Menjaga komodo di Pulau Komodo', 'Melindungi badak di Ujung Kulon', 'Menjaga hutan adat di desa']),
      makeChoice('g5r_10', 'angkatan_laut', 'Eutrofikasi atau ledakan ganggang di sungai dan muara laut sering dipicu oleh...', 'Kelebihan nutrisi pupuk kimia dan limbah detergen.', 'Aliran limbah pupuk kimia dan detergen yang berlebihan', ['Air hujan yang sangat bersih', 'Pasang surut air laut normal', 'Batu karang yang sehat']),
      makeChoice('g5r_11', 'suku_pribumi', 'Peran utama cacing tanah dan jamur di ekosistem lantai hutan adalah...', 'Mengubah sisa makhluk hidup menjadi zat hara tanah.', 'Menguraikan bahan organik menjadi unsur hara penyubur tanah', ['Menyerap sinar matahari untuk fotosintesis', 'Menebang pohon tua di hutan', 'Menghasilkan plastik alami']),
      makeChoice('g5r_12', 'kapten', 'Mengapa membakar jerami atau sampah plastik di ruang terbuka berbahaya bagi lingkungan?', 'Melepaskan dioksin beracun dan partikel halus pemicu ISPA.', 'Menghasilkan gas beracun berbahaya dan berisiko memicu kebakaran', ['Membuat tanah langsung subur sempurna', 'Menarik hujan es turun', 'Mengurangi gas karbon dioksida']),
      makeChoice('g5r_13', 'suku_pribumi', 'Komponen abiotik yang sangat menentukan kesuburan hutan hujan tropis adalah...', 'Abiotik berarti benda tak hidup seperti air, cahaya, tanah.', 'Cahaya matahari, air, suhu, dan unsur hara tanah', ['Pohon meranti, orangutan, dan burung rangkong', 'Ikan air terjun dan katak pohon', 'Jamur dan bakteri pengurai']),
      makeChoice('g5r_14', 'angkatan_laut', 'Kapal patroli Angkatan Laut memeriksa kapal nelayan agar tidak membuang limbah oli ke laut karena...', 'Oli meracuni insang ikan dan bertahan lama di perairan.', 'Mencemari perairan dan merusak rantai makanan laut', ['Oli membuat ikan berenang lebih lincah', 'Oli membantu terumbu karang tumbuh', 'Oli mempercepat angin berlayar']),
      makeChoice('g5r_15', 'suku_pribumi', 'Masyarakat adat menjaga kawasan hulu dengan menanam bambu di tepi tebing sungai karena akar bambu...', 'Rimbun dan saling mengikat kuat di tanah miring.', 'Sangat kuat mengikat tanah sehingga mencegah longsor', ['Mengeluarkan api saat kemarau', 'Membuat air sungai mengering', 'Menghalangi cahaya ke dasar laut']),
    ],
    6: [
      makeChoice('g6r_1', 'suku_pribumi', 'Kelas 6: Indonesia disebut sebagai "paru-paru dunia" karena memiliki hutan hujan tropis luas yang berfungsi...', 'Hutan menyerap CO₂ dan memproduksi O₂ dalam skala besar.', 'Menyerap miliaran ton karbon dioksida dan menghasilkan oksigen', ['Menghasilkan asap batu bara dunia', 'Menampung seluruh es kutub utara', 'Mengubah air laut menjadi uap panas']),
      makeChoice('g6r_2', 'angkatan_laut', 'Konsep Ekonomi Biru (Blue Economy) di wilayah maritim menekankan pada...', 'Pemanfaatan sumber daya laut secara berkelanjutan tanpa merusak.', 'Pemanfaatan sumber daya laut berkelanjutan sambil menjaga kesehatan ekosistem', ['Penangkapan ikan sebanyak mungkin dengan pukat harimau', 'Penimbunan seluruh terumbu karang untuk bangunan', 'Pembuangan limbah industri ke palung laut']),
      makeChoice('g6r_3', 'suku_pribumi', 'Kebakaran hutan dan lahan (Karhutla) berdampak ganda terhadap krisis iklim karena...', 'Pohon penyerap karbon hilang sekaligus melepaskan karbon tersimpan.', 'Menghentikan penyerapan karbon sekaligus melepas karbon tersimpan ke udara', ['Membuat permukaan laut langsung membeku', 'Meningkatkan populasi orangutan di kota', 'Menambah cadangan air tanah']),
      makeChoice('g6r_4', 'kapten', 'Jika sebuah desa ingin membangun ekowisata air terjun tanpa merusak alam, kebijakan terbaik adalah...', 'Batasi pengunjung, kelola sampah, dan libatkan warga menjaga hutan.', 'Membatasi kuota pengunjung, menerapkan zero-waste, dan menjaga daerah tangkapan air', ['Membuka hutan hulu menjadi lahan parkir beton', 'Membuang sampah wisatawan di bawah tebing', 'Mengizinkan pembakaran kayu bakar di seluruh jalur']),
      makeChoice('g6r_5', 'suku_pribumi', 'Fragmentasi hutan (terpecahnya hutan menjadi bagian kecil akibat jalan/lahan) mengancam satwa besar seperti gajah dan harimau karena...', 'Ruang jelajah menyempit dan memicu konflik dengan pemukiman.', 'Mempersempit wilayah jelajah sehingga memicu konflik satwa dan manusia', ['Satwa menjadi lebih mudah mencari buah', 'Hutan menjadi lebih tahan kebakaran', 'Angin tidak bisa melewati pepohonan']),
      makeChoice('g6r_6', 'angkatan_laut', 'Mengapa sampah plastik di laut membutuhkan waktu ratusan tahun untuk terurai dan tetap berbahaya?', 'Plastik terpecah jadi mikroplastik tanpa benar-benar hilang secara biologis.', 'Plastik hanya terurai menjadi mikroplastik beracun yang masuk rantai makanan', ['Plastik berubah menjadi garam laut dalam seminggu', 'Plastik menjadi makanan bergizi bagi penyu', 'Plastik menguap bersama awan hujan']),
      makeChoice('g6r_7', 'suku_pribumi', 'Sistem pengairan subak dan hutan adat di Nusantara menunjukkan bahwa pengelolaan alam yang lestari membutuhkan...', 'Sinergi aturan adat, ilmu pengetahuan, dan kesadaran masyarakat.', 'Kolaborasi masyarakat adat, ilmu pengetahuan, dan penegakan aturan', ['Penghapusan seluruh aturan pelestarian', 'Penggunaan bahan kimia dosis tinggi di hulu', 'Pembakaran semak setiap minggu']),
      makeChoice('g6r_8', 'kapten', 'Salah satu tanda ekosistem perairan sungai mengalami pencemaran berat adalah...', 'Keanekaragaman organisme air menurun drastis dan air berbau/keruh.', 'Kadar oksigen terlarut turun drastis sehingga banyak ikan mati', ['Air jernih dan dipenuhi ikan kecil sehat', 'Banyak tanaman air sehat dan capung', 'Suhu air sejuk alami']),
      makeChoice('g6r_9', 'suku_pribumi', 'Penggunaan sistem peringatan dini (early warning) titik panas satelit membantu penjaga hutan untuk...', 'Mendeteksi titik api sedini mungkin sebelum kebakaran meluas.', 'Mendeteksi titik api lebih cepat sehingga pemadaman segera dilakukan', ['Menambah jumlah api di musim kemarau', 'Mempercepat penebangan pohon', 'Mengubah arah arus laut']),
      makeChoice('g6r_10', 'angkatan_laut', 'Padang lamun (seagrass) di pesisir dangkal memiliki peran ekologis penting sebagai...', 'Penyerap karbon biru (blue carbon) dan pakan alami penyu hijau serta dugong.', 'Penyerap karbon laut dan sumber makanan utama penyu hijau serta dugong', ['Penyebab utama pencemaran minyak', 'Penghalang sinar matahari bagi pohon di gunung', 'Limbah berbahaya dari kapal']),
      makeChoice('g6r_11', 'suku_pribumi', 'Dalam piramida makanan ekosistem darat, mengapa jumlah produsen (tumbuhan) harus jauh lebih banyak daripada konsumen puncak?', 'Energi berkurang di setiap tingkatan trofik.', 'Agar ketersediaan energi cukup menopang seluruh tingkatan di atasnya', ['Karena tumbuhan tidak membutuhkan air', 'Agar predator tidak bisa berjalan', 'Karena pengurai tidak bekerja di hutan']),
      makeChoice('g6r_12', 'kapten', 'Daur ulang kertas bekas di sekolah secara nyata ikut menyelamatkan hutan karena...', 'Bahan baku kertas berasal dari serat kayu pohon.', 'Mengurangi kebutuhan penebangan pohon sebagai bahan baku pulp kertas', ['Kertas bekas menghasilkan air hujan', 'Kertas bekas bisa dimakan ikan', 'Menghentikan pertumbuhan pohon baru']),
      makeChoice('g6r_13', 'suku_pribumi', 'Langkah rehabilitasi lahan bekas kebakaran yang paling tepat sebelum menanam pohon besar adalah...', 'Pulihkan kesuburan tanah dan tanam tumbuhan perintis yang tahan panas.', 'Memulihkan unsur hara tanah dan menanam tanaman perintis terlebih dahulu', ['Menyemen seluruh lahan agar bersih', 'Membakar ulang sisa arang setiap bulan', 'Membiarkan sampah plastik menumpuk']),
      makeChoice('g6r_14', 'angkatan_laut', 'Kawasan Konservasi Perairan (KKP) membantu kesejahteraan nelayan dalam jangka panjang melalui efek "spillover", yaitu...', 'Ikan berkembang biak aman di area lindung lalu melimpah ke area tangkap.', 'Ikan yang berkembang biak di zona lindung bermigrasi ke daerah tangkap nelayan', ['Nelayan dilarang makan ikan selamanya', 'Semua kapal nelayan diganti kapal perang', 'Air laut di zona lindung dikeringkan']),
      makeChoice('g6r_15', 'suku_pribumi', 'Sebagai generasi penerus penjaga bumi, tindakan nyata paling berdampak yang bisa dilakukan murid setiap hari adalah...', 'Konsisten hemat air/listrik, pilah sampah, dan ikut menanam serta menjaga pohon.', 'Membiasakan hemat energi, mengurangi plastik sekali pakai, dan merawat tanaman', ['Menunggu hingga terjadi bencana baru bertindak', 'Menganggap masalah hutan hanya tugas polisi hutan', 'Membuang sampah di tempat tersembunyi']),
    ],
  };

  const pool = itemsByGrade[grade];
  return Array.from({ length: 15 }, (_, idx) => {
    const base = pool[(idx + (level - 1) * 3) % pool.length];
    return {
      ...base,
      id: `${base.id}_L${level}_${idx}`,
    };
  });
}

// =============================================================================
// 2. PULAU MERCUSUAR (huruf) - Grade 2..6 Pure Indonesian Literacy Questions
// =============================================================================
function buildHurufLevelQuestions(
  grade: Exclude<GradeLevel, 1>,
  level: number
): GameQuestion[] {
  const bank: Record<Exclude<GradeLevel, 1>, GameQuestion[]> = {
    2: [
      makeChoice('g2h_1', 'luna', 'Kelas 2: Kalimat tanya "Di mana kapal berlabuh..." diakhiri tanda baca...', 'Untuk bertanya kita memakai tanda tanya.', 'Tanda tanya (?)', ['Tanda titik (.)', 'Tanda koma (,)', 'Tanda seru (!)']),
      makeChoice('g2h_2', 'luna', 'Penggunaan huruf kapital yang benar pada nama orang dan kota adalah...', 'Huruf besar di awal nama orang dan kota.', 'Bimo tinggal di Makassar', ['bimo tinggal di makassar', 'Bimo tinggal di makassar', 'bimo tinggal di Makassar']),
      makeChoice('g2h_3', 'luna', 'Lawan kata (antonim) dari kata "BERANI" adalah...', 'Kebalikan dari sifat pemberani.', 'Takut / Penakut', ['Kuat', 'Cepat', 'Pintar']),
      makeChoice('g2h_4', 'sulo', 'Susunan kalimat yang benar dari kata "buku - membaca - Luna - cerita" adalah...', 'Subjek - Predikat - Objek.', 'Luna membaca buku cerita', ['Membaca buku Luna cerita', 'Cerita buku Luna membaca', 'Buku Luna membaca cerita']),
      makeChoice('g2h_5', 'luna', 'Persamaan arti (sinonim) dari kata "GEMBIRA" adalah...', 'Perasaan hati saat mendapat hadiah.', 'Senang / Bahagia', ['Sedih', 'Marah', 'Lelah']),
      makeChoice('g2h_6', 'luna', 'Pemenggalan suku kata yang tepat untuk kata "BERLAYAR" adalah...', 'Ucapkan perlahan: ber - la - yar.', 'ber - la - yar', ['be - rla - yar', 'berl - a - yar', 'ber - lay - ar']),
      makeChoice('g2h_7', 'sulo', 'Kata depan "di" yang menunjukkan tempat ditulis terpisah. Penulisan yang benar adalah...', '"di" + nama tempat diberi spasi.', 'di pulau', ['dipulau', 'di-pulau', 'di.pulau']),
      makeChoice('g2h_8', 'luna', 'Lawan kata dari "BERSIH" adalah...', 'Keadaan jika banyak sampah berserakan.', 'Kotor', ['Indah', 'Harum', 'Terang']),
      makeChoice('g2h_9', 'luna', 'Kata "MENANAM" berasal dari kata dasar...', 'Hilangkan awalan me- (men-).', 'Tanam', ['Nanam', 'Anam', 'Tanaman']),
      makeChoice('g2h_10', 'luna', 'Kalimat perintah "Jaga kebersihan pantai!" menggunakan tanda baca...', 'Di akhir kalimat perintah memakai tanda seru.', 'Tanda seru (!)', ['Tanda tanya (?)', 'Tanda titik dua (:)', 'Tanda hubung (-)']),
      makeChoice('g2h_11', 'sulo', 'Makna kata "DERMAGA" adalah...', 'Tempat kapal berhenti dan bersandar.', 'Tempat kapal bersandar di pelabuhan', ['Puncak gunung berapi', 'Tengah hutan lebat', 'Atap rumah kayu']),
      makeChoice('g2h_12', 'luna', 'Penulisan nama hari yang tepat adalah...', 'Nama hari diawali huruf kapital.', 'Hari Senin', ['hari senin', 'Hari senin', 'HARI senin']),
      makeChoice('g2h_13', 'luna', 'Kalimat yang berisi ajakan menjaga alam adalah...', 'Biasanya memakai kata "Ayo" atau "Mari".', 'Ayo kita menanam pohon di halaman!', ['Kapan kapal akan berangkat?', 'Kapten membeli kompas baru.', 'Angin bertiup sangat kencang.']),
      makeChoice('g2h_14', 'sulo', 'Suku kata awal dari kata "MERCUSUAR" adalah...', 'Ucapkan perlahan: mer - cu - su - ar.', 'mer', ['me', 'merc', 'cu']),
      makeChoice('g2h_15', 'luna', 'Kata ulang yang menunjukkan banyak adalah...', 'Diulang dengan tanda hubung.', 'pohon-pohon', ['pohon besar', 'pohon hijau', 'satu pohon']),
    ],
    3: [
      makeChoice('g3h_1', 'luna', 'Kelas 3: "Hutan bakau melindungi pantai dari terjangan ombak." Kata dasar dari "melindungi" adalah...', 'Hilangkan awalan me- dan akhiran -i.', 'Lindung', ['Lindungi', 'Melindung', 'Pelindung']),
      makeChoice('g3h_2', 'luna', 'Sinonim kata "LESTARI" dalam menjaga lingkungan adalah...', 'Tetap ada dan terjaga selamanya.', 'Abadi / Terjaga', ['Punah', 'Rusak', 'Hilang']),
      makeChoice('g3h_3', 'sulo', 'Antonim (lawan kata) dari "HEMAT" adalah...', 'Menggunakan sesuatu secara berlebihan.', 'Boros', ['Cermat', 'Rajin', 'Teliti']),
      makeChoice('g3h_4', 'luna', 'Penulisan tanda koma yang benar dalam perincian adalah...', 'Gunakan koma di antara unsur perincian sebelum kata "dan".', 'Bimo membawa kompas, peta, dan senter.', ['Bimo membawa, kompas peta dan senter.', 'Bimo, membawa kompas peta dan senter.', 'Bimo membawa kompas peta dan, senter.']),
      makeChoice('g3h_5', 'luna', 'Kata tanya yang tepat untuk menanyakan WAKTU kapal berlayar adalah...', 'Menanyakan jam atau hari.', 'Kapan', ['Siapa', 'Di mana', 'Mengapa']),
      makeChoice('g3h_6', 'sulo', 'Imbuhan "ber-" yang bermakna memakai terdapat pada kalimat...', 'Contoh: memakai topi -> bertopi.', 'Kapten Daeng Opa bertopi biru saat berlayar.', ['Air terjun mengalir deras.', 'Pohon itu berdaun lebat.', 'Mereka berlari ke dermaga.']),
      makeChoice('g3h_7', 'luna', 'Kalimat efektif dari "Para murid-murid sedang membaca buku" adalah...', 'Hindari pemborosan kata jamak ("para" + kata ulang).', 'Para murid sedang membaca buku', ['Para semua murid-murid membaca buku', 'Murid-murid para sedang membaca buku', 'Semua para murid membaca buku']),
      makeChoice('g3h_8', 'luna', 'Kata tanya "Mengapa" digunakan untuk menanyakan...', 'Berhubungan dengan sebab atau alasan.', 'Alasan atau sebab terjadinya peristiwa', ['Jumlah benda', 'Nama orang', 'Letak suatu tempat']),
      makeChoice('g3h_9', 'sulo', 'Makna ungkapan "ringan tangan" adalah...', 'Orang yang sigap menolong orang lain.', 'Suka menolong atau rajin membantu', ['Suka mengambil barang orang', 'Tangannya terasa ringan', 'Malas bekerja']),
      makeChoice('g3h_10', 'luna', '"Air sungai jernih karena warga tidak membuang sampah." Kalimat tersebut menunjukkan hubungan...', 'Kata "karena" menandai sebab-akibat.', 'Sebab akibat', ['Perbandingan', 'Pertentangan', 'Pilihan']),
      makeChoice('g3h_11', 'luna', 'Penulisan judul karangan yang sesuai kaidah adalah...', 'Huruf awal setiap kata utama kapital, kecuali kata depan pendek.', 'Petualangan di Pulau Air Terjun', ['petualangan Di pulau air terjun', 'Petualangan di pulau Air Terjun', 'Petualangan Di Pulau Air terjun']),
      makeChoice('g3h_12', 'sulo', 'Antonim kata "KERUH" untuk kondisi air adalah...', 'Air yang bersih dan tembus pandang.', 'Jernih', ['Kotor', 'Gelap', 'Pekat']),
      makeChoice('g3h_13', 'luna', 'Kata dasar "sapu" jika mendapat awalan "me-" menjadi...', 'Huruf s luluh menjadi meny-.', 'Menyapu', ['Mensapu', 'Mesapu', 'Menyapu-nyapu']),
      makeChoice('g3h_14', 'luna', 'Paragraf yang kalimat utamanya berada di awal paragraf disebut paragraf...', 'De = Depan (awal).', 'Deduktif', ['Induktif', 'Campuran', 'Naratif']),
      makeChoice('g3h_15', 'sulo', 'Sinonim kata "CERMAT" adalah...', 'Melakukan pekerjaan dengan penuh kehati-hatian.', 'Teliti', ['Ceroboh', 'Tergesa-gesa', 'Lalai']),
    ],
    4: [
      makeChoice('g4h_1', 'luna', 'Kelas 4: Bacalah! "Hutan mangrove sangat penting bagi pesisir. Akarnya menahan ombak agar tidak mengikis pantai. Selain itu, ikan kecil berlindung di sela akarnya." Gagasan pokok paragraf tersebut adalah...', 'Kalimat pertama merangkum inti seluruh kalimat.', 'Pentingnya hutan mangrove bagi wilayah pesisir', ['Bentuk daun pohon mangrove', 'Cara menangkap ikan dengan pancing', 'Warna air laut saat pagi hari']),
      makeChoice('g4h_2', 'luna', 'Penulisan kalimat langsung yang benar adalah...', 'Gunakan tanda petik dua ("...") dan koma sebelum petikan.', 'Kapten berkata, "Mari kita jaga hutan bersama!"', ['Kapten berkata "Mari kita jaga hutan bersama!"', 'Kapten berkata: Mari kita jaga hutan bersama.', '"Kapten berkata", Mari kita jaga hutan bersama!']),
      makeChoice('g4h_3', 'sulo', 'Makna kata "HABITAT" pada bacaan pelestarian alam adalah...', 'Tempat makhluk hidup tinggal dan berkembang biak secara alami.', 'Tempat hidup alami bagi tumbuhan dan hewan', ['Alat untuk memadamkan api', 'Jenis kapal penjelajah samudra', 'Nama bintang di langit malam']),
      makeChoice('g4h_4', 'luna', 'Kata berimbuhan "me-kan" pada kata "padam" yang tepat adalah...', 'Huruf p luluh menjadi mem-.', 'Memadamkan', ['Mempadamkan', 'Mepadamkan', 'Menpadamkan']),
      makeChoice('g4h_5', 'luna', 'Manakah yang merupakan kalimat OPINI (pendapat)?', 'Opini bersifat penilaian subjektif, belum tentu sama bagi semua orang.', 'Pemandangan Pulau Air Terjun adalah yang paling indah di dunia.', ['Indonesia memiliki lima pulau besar.', 'Air mendidih pada suhu 100 derajat Celsius.', 'Matahari terbit di sebelah timur.']),
      makeChoice('g4h_6', 'sulo', 'Antonim kata "PRODUKTIF" adalah...', 'Tidak menghasilkan karya atau hasil.', 'Konsumtif / Tidak produktif', ['Kreatif', 'Inovatif', 'Aktif']),
      makeChoice('g4h_7', 'luna', 'Kalimat majemuk setara yang menyatakan pertentangan menggunakan kata penghubung...', 'Menunjukkan dua hal yang berlawanan.', 'Tetapi / Sedangkan', ['Dan', 'Atau', 'Kemudian']),
      makeChoice('g4h_8', 'luna', 'Penulisan singkatan gelar atau sapaan yang benar menurut PUEBI/EYD V adalah...', 'Gunakan titik setelah singkatan.', 'Dr. / S.Pd.', ['Dr / SPd', 'dr, Spd', 'Dr: S-Pd']),
      makeChoice('g4h_9', 'sulo', 'Arti peribahasa "Sedia payung sebelum hujan" adalah...', 'Bersiap menghadapi kemungkinan buruk sebelum terjadi.', 'Bersiap siaga sebelum masalah atau bahaya datang', ['Membeli payung saat cuaca panas', 'Berlayar hanya saat malam hari', 'Berhenti belajar setelah lulus']),
      makeChoice('g4h_10', 'luna', 'Kata "ekosistem" jika dicari artinya, kita merujuk ke buku...', 'Buku rujukan resmi kosakata Bahasa Indonesia.', 'Kamus Besar Bahasa Indonesia (KBBI)', ['Atlas Peta Dunia', 'Buku Resep Masakan', 'Jadwal Pelayaran']),
      makeChoice('g4h_11', 'luna', 'Paragraf yang berisi langkah-langkah membuat kompos dari daun kering termasuk teks...', 'Teks yang menjelaskan urutan langkah pembuatan.', 'Prosedur', ['Puisi', 'Dongeng', 'Pengumuman']),
      makeChoice('g4h_12', 'sulo', 'Sinonim kata "KOLABORASI" adalah...', 'Bekerja bersama-sama mencapai tujuan.', 'Kerja sama', ['Persaingan', 'Perdebatan', 'Perpisahan']),
      makeChoice('g4h_13', 'luna', 'Penulisan kata baku yang benar adalah...', 'Gunakan kata baku sesuai KBBI.', 'Aktivitas dan apotek', ['Aktifitas dan apotik', 'Aktipitas dan apotek', 'Aktivitas dan apotik']),
      makeChoice('g4h_14', 'luna', 'Dalam wawancara dengan penjaga hutan, sikap pewawancara yang baik adalah...', 'Sopan, menyimak, dan mencatat jawaban narasumber.', 'Menyiapkan pertanyaan dan menyimak dengan sopan', ['Memotong pembicaraan narasumber terus-menerus', 'Membentak jika jawaban terlalu panjang', 'Bermain sendiri saat narasumber berbicara']),
      makeChoice('g4h_15', 'sulo', 'Makna awalan "pe-" pada kata "PENJAGA" adalah...', 'Menunjukkan orang yang melakukan pekerjaan menjaga.', 'Orang atau pelaku yang bertugas menjaga', ['Tempat untuk menjaga', 'Hasil dari menjaga', 'Alat untuk menebang']),
    ],
    5: [
      makeChoice('g5h_1', 'luna', 'Kelas 5: Manakah pasangan kata BAKU yang seluruhnya benar menurut KBBI?', 'Bentuk baku: nasihat, kualitas, risiko.', 'Nasihat, kualitas, risiko', ['Nasehat, kwalitas, resiko', 'Nasihat, kwalitas, resiko', 'Nasehat, kualitas, risiko']),
      makeChoice('g5h_2', 'luna', 'Kalimat yang menggunakan majas PERSONIFIKASI (benda mati seolah hidup) adalah...', 'Ombak atau angin melakukan tindakan manusia.', 'Ombak laut menari-nari menyambut kapal SMILE di pagi hari.', ['Kapal SMILE berlayar dari timur ke barat.', 'Luna membaca buku sejarah bahari di dek kapal.', 'Bimo menghitung dua puluh koin emas.']),
      makeChoice('g5h_3', 'sulo', 'Istilah "REBOISASI" dalam teks nonfiksi memiliki makna...', 'Menanam kembali hutan yang gundul.', 'Penanaman kembali hutan yang telah ditebang atau rusak', ['Pengikisan tanah oleh air hujan', 'Pengukuran kedalaman dasar laut', 'Perdagangan hasil tambang']),
      makeChoice('g5h_4', 'luna', 'Kalimat utama yang berada di AKHIR paragraf disebut paragraf...', 'In = di akhir (mengumpulkan bukti dulu lalu simpulan).', 'Induktif', ['Deduktif', 'Deskriptif', 'Naratif']),
      makeChoice('g5h_5', 'luna', 'Ciri utama pantun yang benar adalah...', 'Terdiri dari 4 baris bersajak a-b-a-b.', 'Empat baris per bait dengan rima a-b-a-b, baris 1-2 sampiran, 3-4 isi', ['Dua baris tanpa rima', 'Enam baris semuanya berupa isi', 'Hanya berisi pertanyaan matematika']),
      makeChoice('g5h_6', 'sulo', 'Makna ungkapan "gulung tikar" dalam teks bacaan adalah...', 'Usaha mengalami kerugian besar hingga tutup.', 'Usaha dagang yang bangkrut atau tutup', ['Membereskan tikar setelah piknik', 'Membuka toko baru yang ramai', 'Menjadi pemenang lomba dayung']),
      makeChoice('g5h_7', 'luna', 'Penulisan kata serapan yang baku adalah...', 'Gunakan "teknologi" dan "sistem".', 'Teknologi dan sistem', ['Tehnologi dan sistim', 'Tekhnologi dan sistem', 'Teknologi dan sistim']),
      makeChoice('g5h_8', 'luna', 'Kalimat manakah yang merupakan FAKTA dalam teks lingkungan?', 'Fakta dapat dibuktikan kebenarannya secara objektif.', 'Kebakaran gambut menghasilkan kabut asap yang mengganggu jarak pandang.', ['Hutan gambut terasa lebih seram daripada pantai.', 'Warna hijau adalah warna paling indah sedunia.', 'Pasti semua orang menyukai perjalanan kapal.']),
      makeChoice('g5h_9', 'sulo', 'Kata penghubung antarkalimat yang menyatakan akibat adalah...', 'Menghubungkan sebab di kalimat sebelumnya.', 'Oleh karena itu,', ['Meskipun demikian,', 'Sebaliknya,', 'Selain itu,']),
      makeChoice('g5h_10', 'luna', 'Tujuan utama teks EKSPLANASI adalah...', 'Menjelaskan proses terjadinya suatu fenomena alam atau sosial.', 'Menjelaskan proses sebab-akibat terjadinya suatu fenomena', ['Menghibur pembaca dengan kisah fiksi semata', 'Mempromosikan produk dagangan', 'Memberi perintah singkat di jalan']),
      makeChoice('g5h_11', 'luna', 'Sinonim dari kata "EVAKUASI" saat terjadi bencana alam adalah...', 'Pemindahan warga ke tempat aman.', 'Pengungsian atau pemindahan ke tempat aman', ['Pembangunan gedung baru', 'Pencarian harta karun', 'Penebangan pohon tua']),
      makeChoice('g5h_12', 'sulo', 'Penulisan bilangan tingkat yang tepat adalah...', 'Gunakan ke- dengan angka atau huruf Romawi tanpa ke-.', 'Abad ke-21 atau abad XXI', ['Abad ke XXI', 'Abad ke21', 'Abad 21-ke']),
      makeChoice('g5h_13', 'luna', 'Unsur intrinsik cerita yang menjelaskan pesan moral bagi pembaca adalah...', 'Pesan kebaikan yang ingin disampaikan pengarang.', 'Amanat', ['Alur', 'Latar', 'Tokoh']),
      makeChoice('g5h_14', 'luna', 'Kalimat yang menggunakan kata berimbuhan "me-kan" secara tepat adalah...', 'Imbuhan pada "ubah" -> mengubah.', 'Warga mengubah sampah organik menjadi pupuk kompos.', ['Warga merubah sampah organik menjadi pupuk.', 'Warga mengubahkan sampah menjadi api.', 'Warga ubahkan sampah di sungai.']),
      makeChoice('g5h_15', 'sulo', 'Antonim kata "HOMOGEN" (seragam) dalam teks keragaman adalah...', 'Beragam atau bermacam-macam jenisnya.', 'Heterogen', ['Identik', 'Sama persis', 'Tunggal']),
    ],
    6: [
      makeChoice('g6h_1', 'luna', 'Kelas 6: Bacalah! "Pelestarian terumbu karang bukan hanya tugas Angkatan Laut, melainkan tanggung jawab seluruh masyarakat pesisir dan wisatawan." Simpulan paragraf tersebut adalah...', 'Menekankan kerja sama semua pihak.', 'Semua pihak wajib berperan aktif menjaga terumbu karang', ['Hanya Angkatan Laut yang boleh menyelam di laut', 'Wisatawan dilarang berkunjung ke daerah pesisir', 'Terumbu karang dapat tumbuh di hutan daratan']),
      makeChoice('g6h_2', 'luna', 'Manakah deretan kata BAKU yang seluruhnya tepat menurut KBBI?', 'Periksa: jadwal, izin, praktik, analisis.', 'Jadwal, izin, praktik, analisis', ['Jadual, ijin, praktek, analisa', 'Jadwal, ijin, praktik, analisa', 'Jadual, izin, praktek, analisis']),
      makeChoice('g6h_3', 'sulo', 'Kalimat yang mengandung majas HIPERBOLA (melebih-lebihkan) adalah...', 'Ungkapan yang sangat dilebih-lebihkan untuk efek dramatis.', 'Semangat para penjaga hutan membumbung setinggi langit.', ['Kapten memegang kemudi kapal dengan tenang.', 'Burung Sulo hinggap di bahu kanan Kapten.', 'Air sungai mengalir dari hulu ke hilir.']),
      makeChoice('g6h_4', 'luna', 'Dalam pidato persuasif bertema "Selamatkan Hutan dari Kebakaran", kalimat ajakan yang paling kuat adalah...', 'Kalimat penutup yang mengajak audiens bertindak nyata.', 'Oleh sebab itu, marilah kita mulai aksi nyata mencegah pembakaran lahan sejak hari ini!', ['Demikian laporan cuaca minggu lalu saya sampaikan.', 'Siapa yang kemarin pergi berlayar bersama Kapten?', 'Kapal layar dibuat dari kayu jati pilihan.']),
      makeChoice('g6h_5', 'luna', 'Teks yang berisi penilaian kelebihan dan kekurangan sebuah buku atau karya disebut...', 'Ulasan atau timbangan karya.', 'Resensi / Teks ulasan', ['Teks prosedur', 'Teks biografi', 'Surat dinas']),
      makeChoice('g6h_6', 'sulo', 'Makna peribahasa "Bagai pungguk merindukan bulan" adalah...', 'Mengharapkan sesuatu yang mustahil tercapai.', 'Mengharapkan sesuatu yang sangat sulit atau mustahil dicapai', ['Seseorang yang rajin belajar setiap malam', 'Burung yang terbang di pagi cerah', 'Pelaut yang menemukan pulau baru']),
      makeChoice('g6h_7', 'luna', 'Kalimat efektif yang benar dan bebas pleonasme (pengulangan makna) adalah...', 'Hindari "saling ... -an" atau "naik ke atas" atau "agar supaya".', 'Para nelayan bekerja sama membersihkan pantai.', ['Para nelayan-nelayan saling bahu-membahu bersama-sama.', 'Kapten naik ke atas dek kapal agar supaya melihat pulau.', 'Semua seluruh murid wajib masuk ke dalam kelas.']),
      makeChoice('g6h_8', 'luna', 'Istilah "MITIGASI" dalam berita kebencanaan berarti...', 'Upaya mengurangi risiko sebelum/saat bencana.', 'Upaya mengurangi risiko dan dampak bencana', ['Perayaan setelah panen raya', 'Peningkatan kecepatan kapal layar', 'Pembuatan peta harta karun']),
      makeChoice('g6h_9', 'sulo', 'Bagian surat resmi yang berisi alamat instansi pengirim di bagian paling atas disebut...', 'Kepala surat resmi.', 'Kop surat (kepala surat)', ['Salam penutup', 'Tembusan', 'Lampiran']),
      makeChoice('g6h_10', 'luna', 'Penggunaan tanda titik dua (:) yang benar terdapat pada kalimat...', 'Dipakai sesudah pernyataan lengkap yang diikuti perincian.', 'Kapten menyiapkan perlengkapan: kompas, teropong, dan peta.', ['Kapten: menyiapkan kompas, teropong, dan peta.', 'Kapten menyiapkan: kompas dan peta.', 'Perlengkapan yang disiapkan adalah: kompas dan peta.']),
      makeChoice('g6h_11', 'luna', 'Sinonim kata "KONSERVASI" adalah...', 'Pemeliharaan dan perlindungan secara teratur.', 'Pelestarian / Pemeliharaan', ['Eksploitasi', 'Destruksi', 'Polusi']),
      makeChoice('g6h_12', 'sulo', 'Kata hubung "meskipun" dan "walaupun" digunakan dalam kalimat majemuk bertingkat hubungan...', 'Menyatakan hal yang tetap terjadi meski ada kendala.', 'Konsesif (perlawanan)', ['Tujuan', 'Waktu', 'Perbandingan']),
      makeChoice('g6h_13', 'luna', 'Makna imbuhan "ke-an" pada kata "KEBAKARAN" adalah...', 'Menyatakan peristiwa/keadaan yang menimpa.', 'Peristiwa atau hal terbakar yang tidak diharapkan', ['Orang yang menyalakan api', 'Alat pemadam api', 'Tempat menyimpan kayu']),
      makeChoice('g6h_14', 'luna', 'Informasi tersirat dari kalimat "Sejak hutan bakau ditanam, tangkapan kepiting nelayan meningkat dua kali lipat" adalah...', 'Hubungan logis yang tidak disebut langsung.', 'Kelestarian hutan bakau berdampak positif pada penghasilan nelayan', ['Nelayan berhenti menangkap ikan di laut lepas', 'Kepiting hanya hidup di atas pohon kelapa', 'Hutan bakau mengurangi jumlah kepiting']),
      makeChoice('g6h_15', 'sulo', 'Antonim kata "STATIS" (tetap/diam) adalah...', 'Selalu bergerak dan berkembang.', 'Dinamis', ['Pasif', 'Beku', 'Stagnan']),
    ],
  };

  const pool = bank[grade];
  return Array.from({ length: 15 }, (_, idx) => {
    const base = pool[(idx + (level - 1) * 3) % pool.length];
    return {
      ...base,
      id: `${base.id}_L${level}_${idx}`,
    };
  });
}

// =============================================================================
// 3. PULAU HARTA KARUN (angka) - Procedural Grade-Pure & Level-Scaled Math (15 unique per level!)
// =============================================================================
function buildAngkaLevelQuestions(
  grade: Exclude<GradeLevel, 1>,
  level: number
): GameQuestion[] {
  const qs: GameQuestion[] = [];
  for (let i = 0; i < 15; i++) {
    const seed = grade * 100 + level * 17 + i;
    const id = `g${grade}a_L${level}_q${i}`;

    if (grade === 2) {
      if (level === 1) {
        const a = 12 + (seed % 25);
        const b = 11 + ((seed * 3) % 24);
        const ans = a + b;
        qs.push(makeChoice(id, 'bimo', `Bimo menghitung ${a} koin emas dan ${b} koin perak. Berapa jumlah seluruh koin?`, `Jumlahkan satuan dulu lalu puluhan: ${a} + ${b}.`, `${ans}`, [`${ans + 2}`, `${ans - 3}`, `${ans + 10}`]));
      } else if (level === 2) {
        const a = 42 + (seed % 38);
        const b = 13 + ((seed * 2) % 21);
        const ans = a - b;
        qs.push(makeChoice(id, 'bimo', `Ada ${a} buah kelapa di pantai, lalu ${b} diambil kru kapal. Berapa sisanya?`, `Kurangkan ${a} dengan ${b}.`, `${ans}`, [`${ans + 4}`, `${ans - 2}`, `${ans + 10}`]));
      } else if (level === 3) {
        const a = 2 + (i % 5);
        const b = 3 + ((i + level) % 7);
        const ans = a * b;
        qs.push(makeChoice(id, 'bimo', `Ada ${a} karung harta, masing-masing berisi ${b} berlian. Total berlian adalah...`, `Perkalian adalah penjumlahan berulang: ${a} × ${b}.`, `${ans}`, [`${ans + b}`, `${Math.max(1, ans - 3)}`, `${a + b + (a + b === ans - 3 ? 1 : 0)}`]));
      } else if (level === 4) {
        const jam = 6 + (i % 4);
        const durasi = 1 + (i % 3);
        const tiba = jam + durasi;
        qs.push(makeChoice(id, 'kapten', `Kapal SMILE berlayar pukul ${jam}.00 pagi selama ${durasi} jam. Pukul berapa kapal tiba?`, `Tambahkan ${jam} + ${durasi}.`, `Pukul ${tiba}.00`, [`Pukul ${tiba + 1}.00`, `Pukul ${tiba - 1}.00`, `Pukul ${jam}.30`]));
      } else {
        const start = 15 + i * 2;
        const step = 5;
        const ans = start + step * 3;
        qs.push(makeChoice(id, 'bimo', `Lanjutkan pola bilangan koin: ${start}, ${start + step}, ${start + step * 2}, ...`, `Setiap langkah bertambah ${step}.`, `${ans}`, [`${ans + 5}`, `${ans - 3}`, `${ans + 2}`]));
      }
    } else if (grade === 3) {
      if (level === 1) {
        const a = 125 + i * 14;
        const b = 110 + ((i * 9) % 80);
        const ans = a + b;
        qs.push(makeChoice(id, 'bimo', `Jumlahkan simpanan koin di dua peti: ${a} + ${b} = ?`, `Susun ke bawah: ratusan + puluhan + satuan.`, `${ans}`, [`${ans + 10}`, `${ans - 10}`, `${ans + 100}`]));
      } else if (level === 2) {
        const a = 6 + (i % 4);
        const b = 4 + ((i * 2) % 6);
        const ans = a * b;
        qs.push(makeChoice(id, 'bimo', `Hasil perkalian ${a} × ${b} adalah...`, `Hitung kelipatan ${a} sebanyak ${b} kali.`, `${ans}`, [`${ans + a}`, `${ans - a}`, `${ans + 2}`]));
      } else if (level === 3) {
        const divisor = 3 + (i % 6);
        const quotient = 4 + ((i * 2) % 8);
        const total = divisor * quotient;
        qs.push(makeChoice(id, 'bimo', `${total} bibit pohon dibagikan merata ke ${divisor} kelompok penjaga hutan. Tiap kelompok mendapat...`, `Bagi ${total} dengan ${divisor}.`, `${quotient} bibit`, [`${quotient + 2} bibit`, `${Math.max(1, quotient - 1)} bibit`, `${quotient + 4} bibit`]));
      } else if (level === 4) {
        const d = 4 + (i % 5);
        const n = 1 + (i % (d - 1));
        qs.push(makeChoice(id, 'bimo', `Sebuah roti dibagi menjadi ${d} bagian sama besar. Bimo makan ${n} bagian. Pecahannya adalah...`, `Bagian yang dimakan menjadi pembilang (atas), total bagian menjadi penyebut (bawah).`, `${n}/${d}`, [`${d}/${n}`, `1/${d + 1}`, `${n}/${d + 2}`]));
      } else {
        const side = 6 + i;
        const kel = side * 4;
        qs.push(makeChoice(id, 'kapten', `Papan peta berbentuk persegi bersisi ${side} cm. Berapa keliling papan peta tersebut?`, `Keliling persegi = 4 × sisi.`, `${kel} cm`, [`${side * 2} cm`, `${side * side} cm`, `${kel + 4} cm`]));
      }
    } else if (grade === 4) {
      if (level === 1) {
        const a = 12 + i;
        const b = 11 + (i % 8);
        const ans = a * b;
        qs.push(makeChoice(id, 'bimo', `Hitung hasil dari ${a} × ${b} = ?`, `Kalikan ${a} × 10 lalu tambah ${a} × ${b - 10}.`, `${ans}`, [`${ans + 10}`, `${ans - 12}`, `${ans + a}`]));
      } else if (level === 2) {
        const baseN = 1 + (i % 3);
        const baseD = baseN + 1 + (i % 3);
        const mult = 2 + (i % 3);
        qs.push(makeChoice(id, 'bimo', `Pecahan yang senilai dengan ${baseN}/${baseD} adalah...`, `Kalikan pembilang dan penyebut dengan bilangan yang sama (${mult}).`, `${baseN * mult}/${baseD * mult}`, [`${baseN * mult}/${baseD}`, `${baseN}/${baseD * mult}`, `${baseN + 1}/${baseD + 2}`]));
      } else if (level === 3) {
        const factor = 6 + (i % 6);
        qs.push(makeChoice(id, 'bimo', `Kelipatan Persekutuan Terkecil (KPK) dari ${factor} dan ${factor * 2} adalah...`, `Karena ${factor * 2} habis dibagi ${factor}, KPK-nya adalah bilangan yang lebih besar.`, `${factor * 2}`, [`${factor}`, `${factor * 3}`, `${factor * 4}`]));
      } else if (level === 4) {
        const p = 12 + i;
        const l = 6 + (i % 5);
        const luas = p * l;
        qs.push(makeChoice(id, 'kapten', `Kebun bibit hutan berbentuk persegi panjang berukuran panjang ${p} m dan lebar ${l} m. Luasnya adalah...`, `Luas persegi panjang = panjang × lebar.`, `${luas} m²`, [`${2 * (p + l)} m²`, `${luas + p} m²`, `${luas - l} m²`]));
      } else {
        const a = 24 + i * 2;
        const b = 3 + (i % 4);
        const c = 10 + i;
        const ans = a * b - c;
        qs.push(makeChoice(id, 'bimo', `Hitung operasi campuran: (${a} × ${b}) - ${c} = ?`, `Kerjakan perkalian di dalam kurung lebih dulu.`, `${ans}`, [`${ans + 10}`, `${ans - 6}`, `${a + b - c}`]));
      }
    } else if (grade === 5) {
      if (level === 1) {
        const pct = [10, 20, 25, 40, 50][i % 5];
        const total = 100 + (i % 6) * 100;
        const ans = (pct / 100) * total;
        qs.push(makeChoice(id, 'bimo', `Berapakah ${pct}% dari ${total} bibit mangrove?`, `${pct}% = ${pct}/100 × ${total}.`, `${ans} bibit`, [`${ans + 15} bibit`, `${Math.max(5, ans - 10)} bibit`, `${ans * 2} bibit`]));
      } else if (level === 2) {
        const d1 = ((2 + (i % 7)) * 0.1).toFixed(1).replace('.', ',');
        const d2 = ((3 + (i % 5)) * 0.1).toFixed(1).replace('.', ',');
        const sum = (((2 + (i % 7)) + (3 + (i % 5))) * 0.1).toFixed(1).replace('.', ',');
        qs.push(makeChoice(id, 'bimo', `Hitung penjumlahan desimal: ${d1} + ${d2} = ?`, `Sejajarkan tanda koma saat menjumlahkan.`, `${sum}`, [`${((parseFloat(sum.replace(',', '.')) + 0.2).toFixed(1)).replace('.', ',')}`, `${((parseFloat(sum.replace(',', '.')) + 0.5).toFixed(1)).replace('.', ',')}`, `${((Math.max(0.1, parseFloat(sum.replace(',', '.')) - 0.2)).toFixed(1)).replace('.', ',')}`]));
      } else if (level === 3) {
        const speed = 30 + (i % 5) * 10;
        const hours = 2 + (i % 4);
        const dist = speed * hours;
        qs.push(makeChoice(id, 'kapten', `Kapal patroli melaju dengan kecepatan ${speed} km/jam selama ${hours} jam. Jarak yang ditempuh adalah...`, `Jarak = Kecepatan × Waktu.`, `${dist} km`, [`${dist + speed} km`, `${speed + hours} km`, `${Math.round(dist / 2)} km`]));
      } else if (level === 4) {
        const s = 4 + (i % 7);
        const vol = s * s * s;
        const alt = s * s * 6 === vol ? s * s * 4 : s * s * 6;
        qs.push(makeChoice(id, 'bimo', `Peti penyimpanan bibit berbentuk kubus memiliki panjang rusuk ${s} dm. Volume peti tersebut adalah...`, `Volume kubus = rusuk × rusuk × rusuk.`, `${vol} dm³`, [`${alt} dm³`, `${s * 12} dm³`, `${vol + s} dm³`]));
      } else {
        const a = 3 + (i % 5);
        const rawB = 2 + (i % 4);
        const b = a === rawB ? rawB + 1 : rawB;
        const totalItems = (a + b) * (4 + (i % 4));
        const partA = (a / (a + b)) * totalItems;
        qs.push(makeChoice(id, 'bimo', `Perbandingan pohon mahoni dan bakau adalah ${a} : ${b}. Jika jumlah seluruhnya ${totalItems} pohon, banyak pohon mahoni adalah...`, `${a}/(${a}+${b}) × ${totalItems}.`, `${partA} pohon`, [`${totalItems - partA} pohon`, `${partA + 4} pohon`, `${Math.max(2, partA - 3)} pohon`]));
      }
    } else {
      // Grade 6
      if (level === 1) {
        const a = -(8 + (i % 12));
        const b = 15 + ((i * 2) % 18);
        const ans = a + b;
        qs.push(makeChoice(id, 'bimo', `Suhu puncak gunung malam hari ${a}°C, lalu siang naik ${b}°C. Suhu siang hari menjadi...`, `Hitung bilangan bulat: (${a}) + ${b}.`, `${ans}°C`, [`${ans - 4}°C`, `${-(Math.abs(a) + b)}°C`, `${ans + 5}°C`]));
      } else if (level === 2) {
        const r = [7, 14, 21, 28, 35][i % 5];
        const kel = 2 * (22 / 7) * r;
        qs.push(makeChoice(id, 'kapten', `Sebuah kompas raksasa berbentuk lingkaran berjari-jari ${r} cm (π = 22/7). Keliling kompas tersebut adalah...`, `Keliling lingkaran = 2 × π × r.`, `${kel} cm`, [`${kel / 2} cm`, `${kel + 22} cm`, `${(22 / 7) * r * r} cm`]));
      } else if (level === 3) {
        const scores = [70 + (i % 5) * 2, 80, 85 + (i % 4) * 2, 90, 75 + (i % 3) * 5];
        const sum = scores.reduce((acc, v) => acc + v, 0);
        const mean = (sum / scores.length).toFixed(1).replace(/\.0$/, '').replace('.', ',');
        qs.push(makeChoice(id, 'bimo', `Data nilai kuis 5 kru kapal: ${scores.join(', ')}. Rata-rata (mean) nilai mereka adalah...`, `Rata-rata = jumlah seluruh nilai dibagi 5.`, `${mean}`, [`${(sum / 5 + 3).toFixed(1).replace(/\.0$/, '').replace('.', ',')}`, `${(sum / 5 - 2).toFixed(1).replace(/\.0$/, '').replace('.', ',')}`, `${scores[2]}`]));
      } else if (level === 4) {
        const r = 7;
        const t = 5 + i;
        const vol = (22 / 7) * r * r * t;
        qs.push(makeChoice(id, 'angkatan_laut', `Tangki air pemadam kebakaran berbentuk tabung berjari-jari ${r} dm dan tinggi ${t} dm (π = 22/7). Volumenya adalah...`, `Volume tabung = π × r² × t.`, `${vol} liter`, [`${vol - 154} liter`, `${vol + 154} liter`, `${2 * (22 / 7) * r * t} liter`]));
      } else {
        const harga = 40000 + (i % 6) * 10000;
        const diskon = [10, 20, 25][i % 3];
        const bayar = harga - (harga * diskon) / 100;
        qs.push(makeChoice(id, 'bimo', `Harga peralatan pelindung hutan Rp${harga.toLocaleString('id-ID')} mendapat diskon ${diskon}%. Jumlah yang harus dibayar adalah...`, `Hitung potongan (${diskon}% × harga), lalu kurangkan dari harga awal.`, `Rp${bayar.toLocaleString('id-ID')}`, [`Rp${(bayar - 5000).toLocaleString('id-ID')}`, `Rp${((harga * diskon) / 100).toLocaleString('id-ID')}`, `Rp${(bayar + 4000).toLocaleString('id-ID')}`]));
      }
    }
  }
  return qs;
}

// =============================================================================
// 4. PULAU GUNUNG API (warna) - Colors, Earth Science, Geometry per Grade 2..6
// =============================================================================
function buildWarnaLevelQuestions(
  grade: Exclude<GradeLevel, 1>,
  level: number
): GameQuestion[] {
  const bank: Record<Exclude<GradeLevel, 1>, GameQuestion[]> = {
    2: [
      makeChoice('g2w_1', 'kapten', 'Kelas 2: Campuran cat warna MERAH dan KUNING menghasilkan warna...', 'Warna buah jeruk matang.', 'Oranye (Jingga)', ['Hijau', 'Ungu', 'Biru tua']),
      makeChoice('g2w_2', 'kapten', 'Campuran warna BIRU dan KUNING menghasilkan warna...', 'Warna daun pohon di Pulau Air Terjun.', 'Hijau', ['Merah muda', 'Cokelat', 'Hitam']),
      makeChoice('g2w_3', 'kapten', 'Campuran warna MERAH dan BIRU menghasilkan warna...', 'Warna buah anggur.', 'Ungu', ['Kuning cerah', 'Hijau muda', 'Putih']),
      makeChoice('g2w_4', 'kapten', 'Bangun datar yang memiliki 3 sisi dan 3 sudut adalah...', 'Bentuk puncak gunung api.', 'Segitiga', ['Persegi', 'Lingkaran', 'Segilima']),
      makeChoice('g2w_5', 'kapten', 'Bangun datar yang keempat sisinya sama panjang disebut...', 'Sisi atas, bawah, kiri, kanan sama.', 'Persegi', ['Segitiga', 'Lingkaran', 'Trapesium']),
      makeChoice('g2w_6', 'kapten', 'Bentuk permukaan roda kemudi kapal Kapten adalah...', 'Bundar dan tidak memiliki sudut.', 'Lingkaran', ['Persegi panjang', 'Segitiga', 'Belah ketupat']),
      makeChoice('g2w_7', 'sulo', 'Warna bendera peringatan bahaya kebakaran hutan biasanya berwarna mencolok, yaitu...', 'Warna yang mudah terlihat dari jauh seperti api.', 'Merah terang', ['Abu-abu pudar', 'Cokelat tanah', 'Hitam gelap']),
      makeChoice('g2w_8', 'kapten', 'Papan tulis di kelas berbentuk bangun datar...', 'Dua sisi panjang dan dua sisi lebar.', 'Persegi panjang', ['Segitiga', 'Lingkaran', 'Segienam']),
      makeChoice('g2w_9', 'kapten', 'Pelangi memiliki 7 warna indah. Warna paling atas pada pelangi adalah...', 'Singkatan Mejikuhibiniu.', 'Merah', ['Ungu', 'Biru', 'Hijau']),
      makeChoice('g2w_10', 'kapten', 'Jika warna merah dicampur putih, hasilnya menjadi...', 'Merah menjadi lebih lembut.', 'Merah muda (Pink)', ['Hitam pekat', 'Hijau tua', 'Biru langit']),
      makeChoice('g2w_11', 'sulo', 'Banyak titik sudut pada bangun segi empat adalah...', 'Hitung pojok-pojoknya.', '4 titik sudut', ['2 titik sudut', '3 titik sudut', '6 titik sudut']),
      makeChoice('g2w_12', 'kapten', 'Benda berbentuk BOLA di alam sekitar adalah...', 'Bulat penuh seperti buah semangka.', 'Bola dunia (globe) dan jeruk', ['Buku tulis', 'Penggaris segitiga', 'Kardus sepatu']),
      makeChoice('g2w_13', 'kapten', 'Peti harta karun berbentuk seperti balok kayu. Jumlah sisi datar pada balok adalah...', 'Atas, bawah, depan, belakang, kiri, kanan.', '6 sisi', ['3 sisi', '4 sisi', '8 sisi']),
      makeChoice('g2w_14', 'sulo', 'Gunung api mengeluarkan lava pijar yang berwarna...', 'Sangat panas menyala terang.', 'Merah menyala dan oranye', ['Biru es', 'Hijau lumut', 'Putih salju']),
      makeChoice('g2w_15', 'kapten', 'Tiga warna dasar (warna primer) dalam seni lukis adalah...', 'Merah, kuning, dan biru.', 'Merah, Kuning, Biru', ['Hijau, Ungu, Hitam', 'Putih, Abu-abu, Cokelat', 'Oranye, Pink, Hitam']),
    ],
    3: [
      makeChoice('g3w_1', 'kapten', 'Kelas 3: Sudut yang besarnya tepat 90° seperti pojok buku tulis disebut sudut...', 'Membentuk huruf L tegak lurus.', 'Sudut siku-siku', ['Sudut lancip', 'Sudut tumpul', 'Sudut lurus']),
      makeChoice('g3w_2', 'kapten', 'Sudut yang besarnya kurang dari 90° (lebih runcing dari siku-siku) disebut sudut...', 'Ujungnya tajam/runcing.', 'Sudut lancip', ['Sudut tumpul', 'Sudut siku-siku', 'Sudut refleks']),
      makeChoice('g3w_3', 'kapten', 'Banyak sumbu simetri lipat pada bangun persegi adalah...', 'Bisa dilipat vertikal, horizontal, dan 2 diagonal.', '4 sumbu simetri', ['1 sumbu simetri', '2 sumbu simetri', '3 sumbu simetri']),
      makeChoice('g3w_4', 'sulo', 'Segitiga yang ketiga sisinya sama panjang disebut segitiga...', 'Semua sisinya sama.', 'Segitiga sama sisi', ['Segitiga siku-siku', 'Segitiga sembarang', 'Segitiga tumpul']),
      makeChoice('g3w_5', 'kapten', 'Batuan cair sangat panas yang masih berada di dalam perut gunung api disebut...', 'Jika sudah keluar ke permukaan disebut lava.', 'Magma', ['Debu vulkanik', 'Pasir kuarsa', 'Batu kapur']),
      makeChoice('g3w_6', 'kapten', 'Banyak rusuk pada bangun ruang kubus adalah...', '4 di atas, 4 di bawah, 4 tegak.', '12 rusuk', ['6 rusuk', '8 rusuk', '10 rusuk']),
      makeChoice('g3w_7', 'sulo', 'Pada peta, simbol warna HIJAU biasanya melambangkan daerah...', 'Wilayah hutan, kebun, atau daratan rendah.', 'Dataran rendah atau kawasan hutan hijau', ['Lautan sangat dalam', 'Puncak salju abadi', 'Kawah lava panas']),
      makeChoice('g3w_8', 'kapten', 'Pada peta, warna BIRU TUA menunjukkan wilayah...', 'Semakin gelap birunya, semakin dalam lautnya.', 'Lautan dalam', ['Gunung tinggi', 'Padang pasir', 'Jalan raya']),
      makeChoice('g3w_9', 'kapten', 'Bangun datar yang memiliki 2 pasang sisi sejajar sama panjang dan 4 sudut siku-siku adalah...', 'Panjang dan lebarnya berbeda.', 'Persegi panjang', ['Segitiga sama kaki', 'Trapesium sembarang', 'Lingkaran']),
      makeChoice('g3w_10', 'sulo', 'Abu vulkanik dari gunung api dalam jangka panjang dapat membuat tanah pertanian di sekitarnya menjadi...', 'Kaya akan mineral alami.', 'Sangat subur untuk tanaman', ['Berubah menjadi plastik', 'Selamanya tandus tanpa air', 'Berubah menjadi es']),
      makeChoice('g3w_11', 'kapten', 'Sudut yang besarnya antara 90° dan 180° disebut sudut...', 'Lebih lebar dari sudut siku-siku.', 'Sudut tumpul', ['Sudut lancip', 'Sudut siku-siku', 'Sudut nol']),
      makeChoice('g3w_12', 'kapten', 'Bangun ruang berbentuk seperti terompet atau puncak gunung yang beralas lingkaran adalah...', 'Memiliki 1 titik puncak dan alas bulat.', 'Kerucut', ['Tabung', 'Kubus', 'Prisma segi empat']),
      makeChoice('g3w_13', 'sulo', 'Warna sekunder dihasilkan dari campuran dua warna primer. Contoh warna sekunder adalah...', 'Oranye, hijau, dan ungu.', 'Hijau, Oranye, Ungu', ['Merah, Kuning, Biru', 'Hitam dan Putih', 'Emas dan Perak']),
      makeChoice('g3w_14', 'kapten', 'Banyak titik sudut pada limas segi empat adalah...', '4 di alas + 1 di puncak.', '5 titik sudut', ['4 titik sudut', '6 titik sudut', '8 titik sudut']),
      makeChoice('g3w_15', 'kapten', 'Ketika cahaya matahari menembus titik-titik air hujan, warna putih cahaya terurai menjadi pelangi. Peristiwa ini disebut...', 'Pemecahan cahaya putih menjadi spektrum warna.', 'Dispersi cahaya', ['Pemantulan bunyi', 'Penguapan air', 'Pembekuan es']),
    ],
    4: [
      makeChoice('g4w_1', 'kapten', 'Kelas 4: Jumlah seluruh sudut dalam sebuah segitiga selalu...', 'Berapa pun bentuk segitiganya, total ketiga sudutnya sama.', '180°', ['90°', '270°', '360°']),
      makeChoice('g4w_2', 'kapten', 'Dua garis yang tidak pernah berpotongan meskipun diperpanjang ke dua arah disebut garis...', 'Seperti rel kereta api.', 'Garis sejajar', ['Garis berpotongan', 'Garis berimpit', 'Garis lengkung']),
      makeChoice('g4w_3', 'sulo', 'Alat untuk mengukur besar sudut secara tepat adalah...', 'Berbentuk setengah lingkaran berskala 0°–180°.', 'Busur derajat', ['Jangka', 'Termometer', 'Kompas']),
      makeChoice('g4w_4', 'kapten', 'Sifat bangun belah ketupat yang benar adalah...', 'Keempat sisinya sama panjang.', 'Memiliki 4 sisi sama panjang dan 2 sumbu simetri', ['Hanya memiliki 3 sisi', 'Semua sudutnya selalu 90°', 'Tidak memiliki sumbu simetri']),
      makeChoice('g4w_5', 'sulo', 'Gunung api yang masih aktif dan sewaktu-waktu dapat meletus disebut gunung api...', 'Status kegiatan vulkanik masih berjalan.', 'Gunung api aktif', ['Gunung api mati', 'Bukit kapur', 'Dataran tinggi']),
      makeChoice('g4w_6', 'kapten', 'Garis yang membagi bangun datar menjadi dua bagian yang saling menutupi saat dilipat disebut...', 'Garis lipatan simetris.', 'Sumbu simetri', ['Garis singgung', 'Diameter luar', 'Diagonal ruang']),
      makeChoice('g4w_7', 'kapten', 'Bangun datar yang memiliki jumlah sumbu simetri TIDAK TERHINGGA adalah...', 'Dapat dilipat dari arah mana saja melalui titik pusat.', 'Lingkaran', ['Persegi', 'Persegi panjang', 'Segitiga sama sisi']),
      makeChoice('g4w_8', 'sulo', 'Jenis batuan yang terbentuk dari pendinginan magma atau lava gunung api adalah...', 'Berasal dari pembekuan cairan panas bumi.', 'Batuan beku (seperti basalt dan andesit)', ['Batuan endapan kapur', 'Batuan karang laut', 'Tanah gambut']),
      makeChoice('g4w_9', 'kapten', 'Banyak sisi pada bangun segi enam beraturan adalah...', 'Heksa = enam.', '6 sisi', ['5 sisi', '7 sisi', '8 sisi']),
      makeChoice('g4w_10', 'kapten', 'Dua garis yang berpotongan dan membentuk sudut 90° disebut garis...', 'Membentuk sudut siku-siku.', 'Tegak lurus', ['Sejajar', 'Berimpit', 'Miring']),
      makeChoice('g4w_11', 'sulo', 'Warna gelap (seperti hitam) lebih cepat terasa panas di bawah sinar matahari dibanding warna putih karena warna gelap...', 'Warna terang memantulkan cahaya, warna gelap menyerapnya.', 'Menyerap lebih banyak energi panas cahaya', ['Memantulkan seluruh cahaya', 'Mengeluarkan air dingin', 'Menghasilkan oksigen']),
      makeChoice('g4w_12', 'kapten', 'Besar sudut lurus (garis lurus datar) adalah...', 'Setengah dari satu putaran penuh (360°).', '180°', ['90°', '120°', '360°']),
      makeChoice('g4w_13', 'kapten', 'Pada peta topografi, warna COKELAT biasanya melambangkan...', 'Wilayah pegunungan dan dataran tinggi.', 'Pegunungan dan dataran tinggi', ['Rawa dan sungai', 'Laut dalam', 'Kota besar']),
      makeChoice('g4w_14', 'sulo', 'Perbedaan warna nyala api pada kompor gas (biru) dan pembakaran kayu/hutan (kuning-oranye) menunjukkan bahwa api biru...', 'Pembakaran sempurna memiliki suhu lebih tinggi.', 'Menandakan pembakaran lebih sempurna dan bersuhu lebih tinggi', ['Lebih dingin daripada es', 'Tidak berbahaya sama sekali', 'Berasal dari air laut']),
      makeChoice('g4w_15', 'kapten', 'Jumlah seluruh sudut pada bangun segi empat apa pun selalu...', 'Dua buah segitiga digabung = 2 × 180°.', '360°', ['180°', '270°', '540°']),
    ],
    5: [
      makeChoice('g5w_1', 'kapten', 'Kelas 5: Jaring-jaring bangun ruang yang terdiri atas 6 buah persegi sama besar adalah jaring-jaring...', 'Semua sisinya berbentuk persegi.', 'Kubus', ['Balok', 'Tabung', 'Limas segitiga']),
      makeChoice('g5w_2', 'kapten', 'Jaring-jaring yang tersusun dari 2 lingkaran dan 1 persegi panjang adalah jaring-jaring...', 'Bagian selimutnya melengkung menjadi tabung.', 'Tabung', ['Kerucut', 'Prisma segitiga', 'Kubus']),
      makeChoice('g5w_3', 'sulo', 'Indonesia terletak di jalur "Cincin Api Pasifik" (Ring of Fire), sehingga memiliki banyak...', 'Pertemuan lempeng tektonik membentuk rangkaian gunung api.', 'Gunung berapi aktif dan rawan gempa tektonik', ['Gurun pasir terluas di dunia', 'Gletser es di pantai', 'Salju sepanjang tahun']),
      makeChoice('g5w_4', 'kapten', 'Jika dua sudut pada sebuah segitiga masing-masing 50° dan 60°, maka besar sudut ketiganya adalah...', '180° - (50° + 60°).', '70°', ['60°', '80°', '90°']),
      makeChoice('g5w_5', 'sulo', 'Skala peta 1 : 100.000 berarti setiap 1 cm jarak pada peta mewakili jarak sebenarnya sejauh...', '100.000 cm = 1 km.', '1 km', ['10 km', '100 m', '100 km']),
      makeChoice('g5w_6', 'kapten', 'Bangun prisma segitiga memiliki berapa banyak sisi datar seluruhnya?', '2 sisi segitiga (alas & tutup) + 3 sisi tegak.', '5 sisi', ['4 sisi', '6 sisi', '7 sisi']),
      makeChoice('g5w_7', 'sulo', 'Energi panas yang berasal dari perut bumi di dekat kawasan gunung api dan ramah lingkungan disebut energi...', 'Geo = bumi, termal = panas.', 'Panas bumi (Geotermal)', ['Energi nuklir', 'Energi batu bara', 'Energi pasang surut']),
      makeChoice('g5w_8', 'kapten', 'Sudut refleks adalah sudut yang besarnya berada di antara...', 'Lebih dari sudut lurus (180°) tetapi kurang dari satu putaran.', '180° dan 360°', ['0° dan 90°', '90° dan 180°', '45° dan 90°']),
      makeChoice('g5w_9', 'kapten', 'Luas sebuah segitiga dengan alas 12 cm dan tinggi 8 cm adalah...', 'Luas segitiga = ½ × alas × tinggi.', '48 cm²', ['96 cm²', '20 cm²', '24 cm²']),
      makeChoice('g5w_10', 'sulo', 'Sifat bayangan yang dibentuk oleh cermin datar adalah...', 'Ukuran sama dan bertukar sisi kanan-kiri.', 'Maya, tegak, dan sama besar dengan benda aslinya', ['Diperkecil dan terbalik', 'Diperbesar dua kali lipat', 'Berwarna hitam putih saja']),
      makeChoice('g5w_11', 'kapten', 'Banyak simetri putar pada bangun persegi panjang adalah...', 'Berapa kali menepati bingkainya dalam 1 putaran penuh (180° dan 360°).', '2 simetri putar', ['1 simetri putar', '4 simetri putar', '6 simetri putar']),
      makeChoice('g5w_12', 'sulo', 'Saat gunung api berstatus AWAS, langkah mitigasi terpenting bagi warga di zona bahaya adalah...', 'Keselamatan nyawa paling utama.', 'Segera mengungsi ke zona aman sesuai arahan petugas', ['Mendekati kawah untuk berfoto', 'Membakar hutan di kaki gunung', 'Mengabaikan sirene peringatan']),
      makeChoice('g5w_13', 'kapten', 'Perubahan wujud dari batuan padat di kerak bumi menjadi cairan magma karena panas ekstrem disebut...', 'Padat menjadi cair.', 'Mencair', ['Membeku', 'Menyublim', 'Mengembun']),
      makeChoice('g5w_14', 'kapten', 'Dalam sistem koordinat peta (sumbu X mendatar, sumbu Y tegak), titik (4, 2) berarti...', 'X dulu (kanan) baru Y (atas).', '4 langkah ke kanan dan 2 langkah ke atas', ['2 langkah ke kanan dan 4 langkah ke atas', '4 langkah ke kiri dan 2 langkah ke bawah', 'Berhenti di titik nol']),
      makeChoice('g5w_15', 'sulo', 'Lahar dingin dapat terjadi setelah letusan gunung api apabila...', 'Material abu dan batu di puncak terbawa air hujan deras.', 'Hujan deras membawa material abu dan batuan dari puncak menuruni sungai', ['Air laut membeku di pantai', 'Angin sejuk bertiup pelan', 'Hutan di lereng tetap sangat lebat']),
    ],
    6: [
      makeChoice('g6w_1', 'kapten', 'Kelas 6: Sebuah peta harta karun memiliki skala 1 : 250.000. Jika jarak Pulau Gunung Api ke Pulau Air Terjun di peta 4 cm, jarak sebenarnya adalah...', '4 × 250.000 cm = 1.000.000 cm = 10 km.', '10 km', ['1 km', '25 km', '100 km']),
      makeChoice('g6w_2', 'kapten', 'Luas permukaan sebuah kubus yang memiliki panjang rusuk 5 cm adalah...', 'Kubus punya 6 sisi persegi: 6 × (5 × 5).', '150 cm²', ['125 cm²', '100 cm²', '25 cm²']),
      makeChoice('g6w_3', 'sulo', 'Pergerakan lempeng tektonik bumi yang saling bertumbukan (konvergen) dapat membentuk...', 'Salah satu lempeng menunjam ke bawah sehingga muncul jajaran gunung api.', 'Palung laut, gempa bumi, dan rangkaian gunung api', ['Pelangi dan angin darat', 'Pasang surut air laut harian', 'Awan mendung di siang hari']),
      makeChoice('g6w_4', 'kapten', 'Jika luas sebuah lingkaran diketahui menggunakan π = 22/7 dengan jari-jari 14 cm, maka luasnya adalah...', 'Luas = π × r × r = 22/7 × 14 × 14.', '616 cm²', ['88 cm²', '154 cm²', '308 cm²']),
      makeChoice('g6w_5', 'sulo', 'Pembiasan cahaya (refraksi) terlihat saat tongkat lurus yang dicelupkan ke air jernih tampak patah karena...', 'Cahaya merambat dengan kecepatan berbeda di udara dan air.', 'Perbedaan kerapatan medium antara udara dan air', ['Air mengubah bentuk kayu menjadi bengkok', 'Cahaya matahari padam di dalam air', 'Ikan mendorong tongkat di bawah air']),
      makeChoice('g6w_6', 'kapten', 'Sudut yang dibentuk oleh jarum panjang dan jarum pendek jam pada pukul 03.00 tepat adalah...', 'Seperempat putaran dari 360°.', '90° (siku-siku)', ['45°', '120°', '180°']),
      makeChoice('g6w_7', 'sulo', 'Alat pencatat getaran gempa bumi vulkanik maupun tektonik disebut...', 'Seismo = gempa, graf = pencatat.', 'Seismograf', ['Barometer', 'Anemometer', 'Higrometer']),
      makeChoice('g6w_8', 'kapten', 'Banyak titik sudut, rusuk, dan sisi pada prisma segi lima secara berturut-turut adalah...', 'Titik sudut 2n, rusuk 3n, sisi n+2 (dengan n=5).', '10 titik sudut, 15 rusuk, 7 sisi', ['5 titik sudut, 10 rusuk, 5 sisi', '10 titik sudut, 10 rusuk, 7 sisi', '8 titik sudut, 12 rusuk, 6 sisi']),
      makeChoice('g6w_9', 'kapten', 'Cermin cembung sering dipasang di tikungan jalan pegunungan karena sifat bayangannya...', 'Menjangkau area pandangan lebih luas.', 'Maya, tegak, diperkecil sehingga jangkauan pandang lebih luas', ['Nyata dan terbalik', 'Diperbesar sepuluh kali', 'Hanya memantulkan warna merah']),
      makeChoice('g6w_10', 'sulo', 'Gas belerang (SO₂) dari kawah gunung api sangat berbahaya jika terhirup terlalu pekat karena...', 'Gas bersifat iritan dan beracun bagi saluran napas.', 'Mengiritasi paru-paru dan dapat menyebabkan keracunan', ['Mengubah air menjadi emas', 'Menyegarkan udara perkotaan', 'Menyuburkan daun secara langsung tanpa tanah']),
      makeChoice('g6w_11', 'kapten', 'Luas gabungan persegi bersisi 10 cm dan segitiga siku-siku beralas 10 cm serta tinggi 6 cm adalah...', 'Luas persegi (100) + luas segitiga (½ × 10 × 6 = 30).', '130 cm²', ['160 cm²', '100 cm²', '80 cm²']),
      makeChoice('g6w_12', 'sulo', 'Mengapa warna langit tampak biru cerah pada siang hari yang bersih?', 'Cahaya biru berpanjang gelombang pendek dihamburkan paling kuat oleh atmosfer.', 'Hamburan cahaya matahari gelombang pendek (biru) oleh atmosfer bumi', ['Karena seluruh awan dicat biru oleh laut', 'Karena gunung api mengeluarkan gas biru', 'Karena bulan memancarkan warna biru']),
      makeChoice('g6w_13', 'kapten', 'Volume sebuah limas segi empat dengan luas alas 36 cm² dan tinggi 10 cm adalah...', 'Volume limas = ⅓ × luas alas × tinggi.', '120 cm³', ['360 cm³', '180 cm³', '90 cm³']),
      makeChoice('g6w_14', 'sulo', 'Pemanfaatan panas bumi di daerah gunung api Indonesia seperti Kamojang digunakan untuk...', 'Menggerakkan turbin pembangkit listrik ramah lingkungan.', 'Pembangkit Listrik Tenaga Panas Bumi (PLTP)', ['Membuat es batu di puncak gunung', 'Menyalakan kebakaran hutan', 'Memompa minyak ke sungai']),
      makeChoice('g6w_15', 'kapten', 'Sebuah bangun layang-layang memiliki panjang diagonal 16 cm dan 10 cm. Luasnya adalah...', 'Luas = ½ × d₁ × d₂.', '80 cm²', ['160 cm²', '26 cm²', '52 cm²']),
    ],
  };

  const pool = bank[grade];
  return Array.from({ length: 15 }, (_, idx) => {
    const base = pool[(idx + (level - 1) * 3) % pool.length];
    return {
      ...base,
      id: `${base.id}_L${level}_${idx}`,
    };
  });
}

// =============================================================================
// 5. PULAU RAHASIA (misteri) - Patterns, Compass, Ciphers, Logic per Grade 2..6
// =============================================================================
function buildMisteriLevelQuestions(
  grade: Exclude<GradeLevel, 1>,
  level: number
): GameQuestion[] {
  const qs: GameQuestion[] = [];
  for (let i = 0; i < 15; i++) {
    const id = `g${grade}m_L${level}_q${i}`;

    if (grade === 2) {
      if (i % 3 === 0) {
        const start = 4 + level * 2 + i;
        const step = 2 + (level % 3);
        const ans = start + step * 3;
        qs.push(makeChoice(id, 'sulo', `Sandi angka Pulau Rahasia: ${start}, ${start + step}, ${start + step * 2}, ... Angka berikutnya adalah...`, `Setiap langkah bertambah ${step}.`, `${ans}`, [`${ans + 1}`, `${ans - 2}`, `${ans + step}`]));
      } else if (i % 3 === 1) {
        const dirs = [
          { q: 'Matahari terbit setiap pagi di sebelah...', a: 'Timur', d: ['Barat', 'Utara', 'Selatan'] as [string, string, string] },
          { q: 'Matahari terbenam setiap sore di sebelah...', a: 'Barat', d: ['Timur', 'Utara', 'Selatan'] as [string, string, string] },
          { q: 'Pada gambar peta, bagian atas selalu menunjuk arah...', a: 'Utara', d: ['Selatan', 'Timur', 'Barat'] as [string, string, string] },
          { q: 'Kebalikan dari arah UTARA adalah...', a: 'Selatan', d: ['Timur', 'Barat', 'Tenggara'] as [string, string, string] },
          { q: 'Kebalikan dari arah TIMUR adalah...', a: 'Barat', d: ['Utara', 'Selatan', 'Timur Laut'] as [string, string, string] },
        ];
        const p = dirs[(i + level) % dirs.length];
        qs.push(makeChoice(id, 'kapten', p.q, 'Ingat empat arah mata angin utama: Utara, Timur, Selatan, Barat.', p.a, p.d));
      } else {
        const riddles = [
          { q: 'Teka-teki: Aku berbentuk bulat kuning di langit, bersinar terang memberi kehangatan pagi. Siapakah aku?', a: 'Matahari', d: ['Bulan', 'Batu karang', 'Jangkar'] as [string, string, string] },
          { q: 'Teka-teki: Aku memiliki layar lebar dari kain dan mengapung di laut membawa Kapten Daeng Opa berlayar. Siapakah aku?', a: 'Kapal layar', d: ['Rakit bambu tanpa layar', 'Mercusuar pantai', 'Pelampung jangkar'] as [string, string, string] },
          { q: 'Teka-teki: Aku berjarum magnet dan selalu menunjuk Utara agar kapal tidak tersesat. Siapakah aku?', a: 'Kompas', d: ['Jam dinding', 'Termometer', 'Busur derajat'] as [string, string, string] },
          { q: 'Teka-teki: Jika api kecil dibiarkan di daun kering, apa yang akan terjadi?', a: 'Menjadi kebakaran hutan', d: ['Hutan menjadi danau', 'Pohon berubah menjadi emas', 'Daun berubah menjadi es'] as [string, string, string] },
          { q: 'Manakah benda yang TIDAK termasuk kelompok buah-buahan?', a: 'Kompas', d: ['Mangga', 'Pisang', 'Kelapa'] as [string, string, string] },
        ];
        const r = riddles[(i + level) % riddles.length];
        qs.push(makeChoice(id, 'sulo', r.q, 'Pikirkan ciri benda atau sebab-akibatnya.', r.a, r.d));
      }
    } else if (grade === 3) {
      if (i % 3 === 0) {
        const start = 5 + level * 3 + i * 2;
        const step = 4 + (level % 4);
        const ans = start + step * 3;
        qs.push(makeChoice(id, 'sulo', `Pecahkan pola kode peti: ${start}, ${start + step}, ${start + step * 2}, ...`, `Selisih tiap bilangan selalu +${step}.`, `${ans}`, [`${ans + step}`, `${ans - 2}`, `${ans + 3}`]));
      } else if (i % 3 === 1) {
        const logic = [
          { q: 'Jika menghadap ke UTARA, maka arah di sebelah KANAN kita adalah...', a: 'Timur', d: ['Barat', 'Selatan', 'Utara'] as [string, string, string] },
          { q: 'Jika menghadap ke TIMUR, maka arah di belakang kita adalah...', a: 'Barat', d: ['Utara', 'Selatan', 'Tenggara'] as [string, string, string] },
          { q: 'Sandi huruf: Jika A=1, B=2, C=3, D=4, E=5, maka kata "B - A - C - A" berangka...', a: '2 - 1 - 3 - 1', d: ['1 - 2 - 3 - 4', '2 - 3 - 1 - 4', '4 - 1 - 2 - 1'] as [string, string, string] },
          { q: 'Kapten lebih tinggi dari Luna. Luna lebih tinggi dari Bimo. Siapa yang paling pendek?', a: 'Bimo', d: ['Kapten', 'Luna', 'Semuanya sama'] as [string, string, string] },
          { q: 'Semua burung memiliki sayap. Sulo adalah burung beo. Jadi, Sulo pasti...', a: 'Memiliki sayap', d: ['Tidak bisa makan', 'Hidup di dasar laut', 'Terbuat dari kayu'] as [string, string, string] },
        ];
        const l = logic[(i + level) % logic.length];
        qs.push(makeChoice(id, 'sulo', l.q, 'Baca petunjuknya langkah demi langkah dengan teliti.', l.a, l.d));
      } else {
        const ecoLogic = [
          { q: 'Mengapa menanam pohon bakau di pesisir disebut investasi jangka panjang untuk warga?', a: 'Melindungi pantai dari abrasi dan menambah hasil ikan', d: ['Menghalangi seluruh perahu berlayar', 'Membuat pantai tertutup sampah', 'Mengurangi air di laut'] as [string, string, string] },
          { q: 'Urutan proses hujan yang benar adalah...', a: 'Air menguap → menjadi awan → turun hujan', d: ['Turun hujan → awan hilang → air hilang', 'Awan membeku → gunung meletus → hujan', 'Tanah mengering → pohon terbakar → hujan'] as [string, string, string] },
          { q: 'Manakah yang BUKAN bagian dari cara menjaga hutan tetap aman?', a: 'Membakar ranting kering tanpa pengawasan', d: ['Membuat papan peringatan bahaya api', 'Menanam pohon baru (reboisasi)', 'Melaporkan asap kebakaran'] as [string, string, string] },
          { q: 'Sandi: 100, 90, 80, 70, ... Angka berikutnya adalah...', a: '60', d: ['65', '50', '75'] as [string, string, string] },
          { q: 'Jika hari ini hari Selasa, 3 hari lagi adalah hari...', a: 'Jumat', d: ['Kamis', 'Sabtu', 'Minggu'] as [string, string, string] },
        ];
        const e = ecoLogic[(i + level) % ecoLogic.length];
        qs.push(makeChoice(id, 'kapten', e.q, 'Gunakan logika yang paling masuk akal.', e.a, e.d));
      }
    } else if (grade === 4) {
      if (i % 3 === 0) {
        const base = 2 + (level % 3);
        const p1 = base;
        const p2 = base * 2;
        const p3 = base * 4;
        const ans = base * 8;
        qs.push(makeChoice(id, 'sulo', `Pola rahasia pelipatgandaan: ${p1}, ${p2}, ${p3}, ... Angka berikutnya adalah...`, `Setiap angka dikalikan 2 dari angka sebelumnya.`, `${ans}`, [`${p3 + base}`, `${ans + 4}`, `${ans - 2}`]));
      } else if (i % 3 === 1) {
        const logic = [
          { q: 'Arah mata angin di antara UTARA dan TIMUR adalah...', a: 'Timur Laut', d: ['Tenggara', 'Barat Daya', 'Barat Laut'] as [string, string, string] },
          { q: 'Arah mata angin di antara SELATAN dan TIMUR adalah...', a: 'Tenggara', d: ['Timur Laut', 'Barat Daya', 'Barat Laut'] as [string, string, string] },
          { q: 'Arah mata angin di antara SELATAN dan BARAT adalah...', a: 'Barat Daya', d: ['Barat Laut', 'Tenggara', 'Timur Laut'] as [string, string, string] },
          { q: 'Sandi geser +1 huruf (A→B, B→C): Kata "JAGA" berubah menjadi...', a: 'KBHB', d: ['IZFZ', 'KCKC', 'LCLC'] as [string, string, string] },
          { q: 'Urutan paling logis saat menemukan api kecil di pinggir hutan adalah...', a: 'Siram air hingga padam → periksa sisa bara → lapor petugas', d: ['Rekam video → tinggalkan → biarkan', 'Tambahkan daun kering → lari → sembunyi', 'Lempar botol plastik → pergi'] as [string, string, string] },
        ];
        const l = logic[(i + level) % logic.length];
        qs.push(makeChoice(id, 'sulo', l.q, 'Gunakan kompas 8 arah mata angin atau aturan sandi.', l.a, l.d));
      } else {
        const puzzles = [
          { q: 'Tiga kru kapal (Luna, Bimo, Sulo) berbaris. Sulo tidak di depan. Luna berada di antara Sulo dan Bimo. Siapa di paling depan?', a: 'Bimo', d: ['Luna', 'Sulo', 'Tidak ada'] as [string, string, string] },
          { q: 'Sandi angka: 1, 4, 9, 16, ... Angka berikutnya (bilangan kuadrat) adalah...', a: '25', d: ['20', '24', '36'] as [string, string, string] },
          { q: 'Sebuah kapal berjalan 3 langkah ke Utara, lalu 3 langkah ke Selatan. Posisi kapal sekarang...', a: 'Kembali ke titik awal', d: ['6 langkah ke Utara', '3 langkah ke Timur', 'Berada di Barat'] as [string, string, string] },
          { q: 'Manakah yang merupakan akibat logis jika sungai penuh sampah plastik?', a: 'Aliran tersumbat dan berisiko banjir saat hujan deras', d: ['Air sungai menjadi sangat jernih', 'Ikan bertambah dua kali lipat', 'Sampah berubah menjadi batu emas'] as [string, string, string] },
          { q: 'Dari 12 liter air di tangki, setengahnya dipakai menyiram bara api. Sisanya adalah...', a: '6 liter', d: ['4 liter', '8 liter', '3 liter'] as [string, string, string] },
        ];
        const p = puzzles[(i + level) % puzzles.length];
        qs.push(makeChoice(id, 'kapten', p.q, 'Bayangkan urutannya secara runtut.', p.a, p.d));
      }
    } else if (grade === 5) {
      if (i % 3 === 0) {
        const a = 2 + level;
        const b = 4 + i;
        const c = a + b;
        const d = b + c;
        const ans = c + d;
        qs.push(makeChoice(id, 'sulo', `Deret penjumlahan dua suku sebelumnya: ${a}, ${b}, ${c}, ${d}, ... Suku berikutnya adalah...`, `Tambahkan dua angka terakhir: ${c} + ${d}.`, `${ans}`, [`${ans + 2}`, `${ans - 3}`, `${d + 2}`]));
      } else if (i % 3 === 1) {
        const logic = [
          { q: 'Kapal berlayar 4 km ke Timur, lalu berbelok 90° ke kiri (menghadap Utara) sejauh 3 km. Sekarang kapal menghadap ke arah...', a: 'Utara', d: ['Selatan', 'Barat', 'Timur'] as [string, string, string] },
          { q: 'Jika A=1, B=2, ..., J=10, ..., T=20, U=21. Jumlah nilai huruf kata "B - A - T - U" adalah...', a: '44', d: ['40', '42', '48'] as [string, string, string] },
          { q: 'Semua pohon mangrove memiliki akar kuat. Sebagian tumbuhan pantai adalah pohon mangrove. Kesimpulan yang tepat adalah...', a: 'Sebagian tumbuhan pantai memiliki akar kuat', d: ['Semua pohon di darat adalah mangrove', 'Tidak ada tumbuhan pantai yang berakar', 'Mangrove hidup di puncak gunung'] as [string, string, string] },
          { q: 'Sandi cermin huruf: Kata "LAUT" jika dibaca dari belakang ke depan menjadi...', a: 'TUAL', d: ['ULAT', 'TALU', 'ATUL'] as [string, string, string] },
          { q: 'Jika 3 penjaga hutan dapat menanam 15 pohon dalam 1 jam, maka 6 penjaga hutan dengan kecepatan sama dapat menanam...', a: '30 pohon dalam 1 jam', d: ['15 pohon dalam 1 jam', '20 pohon dalam 1 jam', '45 pohon dalam 1 jam'] as [string, string, string] },
        ];
        const l = logic[(i + level) % logic.length];
        qs.push(makeChoice(id, 'sulo', l.q, 'Analisis premis dan arah langkah per langkah.', l.a, l.d));
      } else {
        const puzzles = [
          { q: 'Dalam kode rahasia, setiap simbol ★ bernilai 8 dan ● bernilai 5. Nilai dari (★ × 3) - ● adalah...', a: '19', d: ['24', '14', '29'] as [string, string, string] },
          { q: 'Sebuah jam menunjukkan pukul 14.30. Dua jam empat puluh lima menit kemudian pukul...', a: '17.15', d: ['16.45', '17.00', '17.45'] as [string, string, string] },
          { q: 'Empat pulau berurutan dari barat ke timur: P, Q, R, S. R terletak tepat di timur Q, dan P di paling barat. Urutan dari timur ke barat adalah...', a: 'S - R - Q - P', d: ['P - Q - R - S', 'R - S - Q - P', 'Q - R - S - P'] as [string, string, string] },
          { q: 'Manakah pernyataan yang merupakan sebab-akibat logis pelestarian hutan?', a: 'Hutan terjaga → sumber air bersih tersedia sepanjang tahun', d: ['Hutan terbakar → satwa bertambah banyak', 'Sampah dibuang ke sungai → air makin jernih', 'Terumbu karang rusak → ikan makin melimpah'] as [string, string, string] },
          { q: 'Sandi huruf mundur 1 langkah (B→A, C→B): Kata "BNQ" jika diterjemahkan adalah...', a: 'AMP', d: ['COR', 'BMP', 'ANQ'] as [string, string, string] },
        ];
        const p = puzzles[(i + level) % puzzles.length];
        qs.push(makeChoice(id, 'kapten', p.q, 'Cek hitungan dan logika posisi.', p.a, p.d));
      }
    } else {
      // Grade 6
      if (i % 3 === 0) {
        const a = 2 + i + level;
        const b = a + 3;
        const c = b + 5;
        const d = c + 7;
        const ans = d + 9;
        qs.push(makeChoice(id, 'sulo', `Sandi deret bertingkat: ${a}, ${b}, ${c}, ${d}, ... (+3, +5, +7, ...). Angka berikutnya adalah...`, `Beda bertambah 2 setiap langkah: setelah +7 adalah +9.`, `${ans}`, [`${ans - 2}`, `${ans + 2}`, `${d + 7}`]));
      } else if (i % 3 === 1) {
        const logic = [
          { q: 'Sebuah kapal berangkat dari titik (0,0), bergerak 4 km ke Timur dan 3 km ke Utara. Jarak terpendek garis lurus dari titik awal ke kapal (Teorema Pythagoras) adalah...', a: '5 km', d: ['7 km', '6 km', '12 km'] as [string, string, string] },
          { q: 'Jika "semua peserta wajib menjaga kebersihan" adalah benar, maka pernyataan yang PASTI SALAH adalah...', a: 'Ada peserta yang boleh membuang sampah sembarangan', d: ['Seluruh peserta membuang sampah di tempatnya', 'Bimo sebagai peserta menjaga kebersihan', 'Panitia menyediakan tempat sampah terpilah'] as [string, string, string] },
          { q: 'Sandi bilangan biner sederhana: 101₂ (4 + 0 + 1) dalam bilangan desimal adalah...', a: '5', d: ['3', '6', '7'] as [string, string, string] },
          { q: 'Dari 40 siswa kelas 6, 25 siswa suka Matematika, 20 suka IPA, dan 10 suka keduanya. Banyak siswa yang hanya suka Matematika adalah...', a: '15 siswa', d: ['25 siswa', '10 siswa', '5 siswa'] as [string, string, string] },
          { q: 'Jika arah jarum kompas menunjuk 0° di Utara, 90° di Timur, 180° di Selatan, maka sudut 270° menunjuk arah...', a: 'Barat', d: ['Tenggara', 'Timur Laut', 'Barat Laut'] as [string, string, string] },
        ];
        const l = logic[(i + level) % logic.length];
        qs.push(makeChoice(id, 'sulo', l.q, 'Gunakan logika himpunan, arah sudut, atau rumus Pythagoras.', l.a, l.d));
      } else {
        const puzzles = [
          { q: 'Peti pusaka terkunci kode 3 digit: digit pertama dua kali digit kedua, digit ketiga jumlah dari dua digit pertama, dan digit kedua adalah 3. Kode peti tersebut adalah...', a: '639', d: ['369', '628', '936'] as [string, string, string] },
          { q: 'Lima pelaut duduk melingkar. Kapten duduk tepat di antara Luna dan Bimo. Komandan Samudra duduk di sebelah Bimo (bukan di sebelah Kapten). Tetua Rimba berada di antara Luna dan Komandan. Selain Kapten, siapa yang duduk tepat di sebelah Luna?', a: 'Tetua Rimba', d: ['Bimo', 'Komandan Samudra', 'Tidak ada'] as [string, string, string] },
          { q: 'Jika hari kemerdekaan tahun tertentu jatuh pada hari Kamis, 14 hari kemudian jatuh pada hari...', a: 'Kamis', d: ['Jumat', 'Rabu', 'Sabtu'] as [string, string, string] },
          { q: 'Sebuah pompa air pemadam mengisi tangki 600 liter dalam 15 menit. Jika digunakan 2 pompa identik bersamaan, tangki penuh dalam...', a: '7,5 menit', d: ['30 menit', '15 menit', '10 menit'] as [string, string, string] },
          { q: 'Analogi logika: Hutan : Pohon = Terumbu Karang : ...', a: 'Polip karang', d: ['Pasir gurun', 'Asap kendaraan', 'Besi baja'] as [string, string, string] },
        ];
        const p = puzzles[(i + level) % puzzles.length];
        qs.push(makeChoice(id, 'kapten', p.q, 'Pecahkan syarat kode satu per satu.', p.a, p.d));
      }
    }
  }
  return qs;
}

export function getPureGradeLevelQuestions(
  grade: Exclude<GradeLevel, 1>,
  islandId: IslandId,
  levelNumber: number,
  _difficulty: DifficultyLevel
): GameQuestion[] {
  if (islandId === 'rimba') return buildRimbaLevelQuestions(grade, levelNumber);
  if (islandId === 'huruf') return buildHurufLevelQuestions(grade, levelNumber);
  if (islandId === 'angka') return buildAngkaLevelQuestions(grade, levelNumber);
  if (islandId === 'warna') return buildWarnaLevelQuestions(grade, levelNumber);
  return buildMisteriLevelQuestions(grade, levelNumber);
}
