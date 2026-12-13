import { IslandConfig } from '../types';
import { LEVEL_REWARDS } from '../utils/storage';

export const PULAU_RIMBA_IMAGE =
  '/src/assets/images/pulau_rimba_habitat_1796014851172.jpg';

export const RIMBA_ISLAND: IslandConfig = {
  id: 'rimba',
  isFavorite: true,
  title: 'Pulau Air Terjun',
  shortTitle: 'Pulau Air Terjun',
  description:
    'Game Utama & Favorit (Jaga Hutan & Habitat)! Cegah kebakaran hutan, rawat air terjun, dan lindungi satwa & laut bersama Komandan Samudra & Tetua Rimba!',
  badgeId: 'penjaga_rimba',
  badgeTitle: 'Lencana Penjaga Rimba & Laut',
  guideCharacter: 'suku_pribumi',
  guideLine:
    'Selamat datang di Pulau Air Terjun! Ayo jaga hutan agar tidak terbakar, rawat sungai, dan lindungi satwa bersama Komandan Samudra & Tetua Rimba!',
  accentHex: '#15803D',
  bgHex: '#DCFCE7',
  mapPosition: { x: 49, y: 66 },
  levels: [
    {
      levelNumber: 1,
      title: 'Level 1: Cegah Kebakaran Hutan',
      subtitle: 'Belajar menjaga hutan tetap hijau dan tidak membuat hutan terbakar',
      levelReward: LEVEL_REWARDS[1],
      questions: [
        {
          id: 'r1_q1',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Apa akibatnya jika seseorang membakar sampah atau api unggun sembarangan di dekat hutan?',
          spokenPrompt:
            'Apa akibatnya jika seseorang membakar sampah sembarangan di dekat hutan?',
          hint: 'Api kecil bisa cepat membesar saat tertiup angin dan membakar pepohonan!',
          mainVisual: { type: 'emoji', emoji: '🔥🌳', label: 'Bahaya Api di Hutan', size: 'lg' },
          options: [
            { id: 'kebakaran', label: 'Hutan bisa terbakar dan hewan kehilangan rumah' },
            { id: 'subur', label: 'Pohon langsung berbuah lebat' },
            { id: 'dingin', label: 'Udara hutan menjadi sangat dingin' },
            { id: 'ikan', label: 'Ikan di laut bertambah banyak' },
          ],
          correctOptionId: 'kebakaran',
        },
        {
          id: 'r1_q2',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Setelah berkemah di tepi hutan, apa yang WAJIB dilakukan sebelum pulang agar hutan tidak terbakar?',
          spokenPrompt:
            'Setelah berkemah di tepi hutan, apa yang wajib dilakukan pada api unggun sebelum pulang?',
          hint: 'Pastikan tidak ada bara api yang masih menyala!',
          mainVisual: { type: 'emoji', emoji: '⛺🪣', label: 'Padamkan Api Unggun', size: 'lg' },
          options: [
            { id: 'matikan', label: 'Menyiram api unggun dengan air sampai benar-benar padam' },
            { id: 'biarkan', label: 'Membiarkan api menyala terus sampai malam' },
            { id: 'daun', label: 'Menutup api dengan daun kering yang mudah terbakar' },
            { id: 'tiup', label: 'Meniup bara api ke arah semak belukar' },
          ],
          correctOptionId: 'matikan',
        },
        {
          id: 'r1_q3',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Mengapa kita dilarang membuang puntung rokok atau korek api menyala ke rumput kering?',
          spokenPrompt:
            'Mengapa kita dilarang membuang benda menyala ke rumput kering?',
          hint: 'Rumput kering sangat mudah tersulut api menjadi kebakaran besar.',
          options: [
            { id: 'sulut', label: 'Bisa menyulut kebakaran hutan yang berbahaya' },
            { id: 'hujan', label: 'Bisa memanggil hujan deras' },
            { id: 'bunga', label: 'Membuat bunga mekar lebih cepat' },
            { id: 'batu', label: 'Mengubah tanah menjadi batu berlian' },
          ],
          correctOptionId: 'sulut',
        },
        {
          id: 'r1_q4',
          kind: 'choice',
          guideCharacter: 'kapten',
          prompt:
            'Jika melihat asap tebal tanda hutan mulai terbakar, apa tindakan yang paling benar?',
          spokenPrompt:
            'Jika melihat asap kebakaran di hutan, apa tindakan anak yang bijak?',
          hint: 'Segera beri tahu orang dewasa, petugas, atau penjaga hutan!',
          mainVisual: { type: 'emoji', emoji: '💨🌲', label: 'Asap Kebakaran', size: 'lg' },
          options: [
            { id: 'lapor', label: 'Segera melapor ke orang dewasa, Tetua Rimba, atau petugas pemadam' },
            { id: 'dekat', label: 'Mendekati kobaran api sendirian' },
            { id: 'diam', label: 'Diam saja dan pura-pura tidak melihat' },
            { id: 'kertas', label: 'Melempar kertas ke dalam api' },
          ],
          correctOptionId: 'lapor',
        },
        {
          id: 'r1_q5',
          kind: 'choice',
          guideCharacter: 'luna',
          prompt:
            'Asap dari kebakaran hutan sangat berbahaya bagi kesehatan manusia karena dapat menyebabkan...',
          spokenPrompt:
            'Asap kebakaran hutan berbahaya bagi kesehatan karena menyebabkan apa?',
          hint: 'Asap tebal masuk ke hidung dan paru-paru kita.',
          options: [
            { id: 'sesak', label: 'Sesak napas, batuk, dan mata perih' },
            { id: 'kuat', label: 'Tulang menjadi lebih kuat' },
            { id: 'cerdas', label: 'Mata melihat lebih terang di gelap' },
            { id: 'kenyang', label: 'Perut menjadi kenyang' },
          ],
          correctOptionId: 'sesak',
        },
        {
          id: 'r1_q6',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Cara membersihkan kebun atau lahan yang AMAN tanpa membuat hutan terbakar adalah...',
          spokenPrompt:
            'Bagaimana cara membersihkan kebun yang aman tanpa membakar hutan?',
          hint: 'Daun kering bisa dikumpulkan menjadi pupuk kompos alami!',
          options: [
            { id: 'kompos', label: 'Mengumpulkan daun kering untuk dijadikan pupuk kompos' },
            { id: 'bakar', label: 'Membakar seluruh rumput di dekat pohon besar' },
            { id: 'minyak', label: 'Menyiram semak dengan minyak lalu dibakar' },
            { id: 'petasan', label: 'Menyalakan petasan di tengah hutan kering' },
          ],
          correctOptionId: 'kompos',
        },
      ],
    },
    {
      levelNumber: 2,
      title: 'Level 2: Lindungi Habitat Satwa',
      subtitle: 'Menjaga rumah orangutan, burung, rusa, dan satwa asli hutan',
      levelReward: LEVEL_REWARDS[2],
      questions: [
        {
          id: 'r2_q1',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Hutan adalah habitat alami bagi orangutan dan burung. Apa arti kata "habitat"?',
          spokenPrompt:
            'Apa arti kata habitat bagi hewan dan tumbuhan di hutan?',
          hint: 'Tempat tinggal alami tempat makhluk hidup mencari makan dan berlindung.',
          mainVisual: { type: 'emoji', emoji: '🦧🌿', label: 'Habitat Hutan Asli', size: 'lg' },
          options: [
            { id: 'rumah', label: 'Tempat tinggal alami hewan dan tumbuhan hidup' },
            { id: 'mainan', label: 'Toko mainan anak-anak di kota' },
            { id: 'kapal', label: 'Pelabuhan kapal besi yang besar' },
            { id: 'jalan', label: 'Jalan raya yang penuh mobil' },
          ],
          correctOptionId: 'rumah',
        },
        {
          id: 'r2_q2',
          kind: 'choice',
          guideCharacter: 'sulo',
          prompt:
            'Sulo si burung beo punya sarang di dahan pohon rimba. Bagaimana cara kita menjaga rumahnya?',
          spokenPrompt:
            'Bagaimana cara menjaga rumah burung di dahan pohon?',
          hint: 'Jangan menebang pohon atau mengganggu sarang burung!',
          mainVisual: { type: 'emoji', emoji: '🦜🪹', label: 'Sarang Burung', size: 'lg' },
          options: [
            { id: 'jaga_pohon', label: 'Tidak menebang pohon sembarangan dan tidak merusak sarangnya' },
            { id: 'lempar', label: 'Melempar sarang burung dengan batu' },
            { id: 'tebang', label: 'Menebang pohon tempat burung bertelur' },
            { id: 'tangkap', label: 'Mengambil semua anak burung dari sarangnya' },
          ],
          correctOptionId: 'jaga_pohon',
        },
        {
          id: 'r2_q3',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Mengapa berburu hewan langka seperti harimau dan cenderawasih dilarang keras?',
          spokenPrompt:
            'Mengapa berburu hewan langka dilarang keras?',
          hint: 'Jika terus diburu, hewan langka bisa habis dan punah selamanya.',
          options: [
            { id: 'punah', label: 'Agar hewan langka tidak punah dan alam tetap seimbang' },
            { id: 'mahal', label: 'Supaya hewan bisa naik kapal bajak laut' },
            { id: 'bising', label: 'Karena hutan terlalu sepi' },
            { id: 'panas', label: 'Agar cuaca hutan menjadi panas' },
          ],
          correctOptionId: 'punah',
        },
        {
          id: 'r2_q4',
          kind: 'choice',
          guideCharacter: 'luna',
          prompt:
            'Pohon besar di hutan sangat berguna bagi hewan dan manusia karena akar pohon dapat...',
          spokenPrompt:
            'Mengapa akar pohon besar di hutan sangat penting bagi bumi?',
          hint: 'Saat hujan turun, akar pohon menahan air dan tanah!',
          mainVisual: { type: 'emoji', emoji: '🌳💧', label: 'Akar Penahan Air', size: 'lg' },
          options: [
            { id: 'banjir', label: 'Menyerap air hujan sehingga mencegah banjir dan tanah longsor' },
            { id: 'api', label: 'Membuat api menyala lebih cepat' },
            { id: 'plastik', label: 'Menghasilkan sampah plastik' },
            { id: 'gelap', label: 'Membuat matahari padam' },
          ],
          correctOptionId: 'banjir',
        },
        {
          id: 'r2_q5',
          kind: 'choice',
          guideCharacter: 'bimo',
          prompt:
            'Lebah dan kupu-kupu membantu bunga berbuah. Bagaimana cara kita menjaga habitat mereka?',
          spokenPrompt:
            'Bagaimana cara menjaga habitat lebah dan kupu-kupu?',
          hint: 'Mereka suka hinggap di taman yang banyak bunga berwarna cerah!',
          options: [
            { id: 'bunga', label: 'Menanam bunga dan tidak merusak taman dengan racun' },
            { id: 'injak', label: 'Menginjak semua tanaman berbunga' },
            { id: 'bakar_taman', label: 'Membakar rumput dan bunga di kebun' },
            { id: 'tutup', label: 'Menutup taman dengan semen seluruhnya' },
          ],
          correctOptionId: 'bunga',
        },
        {
          id: 'r2_q6',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Penyu bertelur di pasir pantai pulau yang bersih. Apa yang harus kita lakukan jika melihat sarang telur penyu?',
          spokenPrompt:
            'Apa yang harus dilakukan jika melihat sarang telur penyu di pantai?',
          hint: 'Biarkan telur menetas dengan aman di habitat aslinya!',
          mainVisual: { type: 'emoji', emoji: '🐢🏖️', label: 'Penyu Pantai', size: 'lg' },
          options: [
            { id: 'lindungi', label: 'Melindungi dan tidak menginjak atau mengambil telurnya' },
            { id: 'main', label: 'Memakai telur penyu untuk main lempar-lemparan' },
            { id: 'sampah', label: 'Menimbun sarang penyu dengan botol plastik' },
            { id: 'bawa', label: 'Membawa pulang semua telur ke rumah' },
          ],
          correctOptionId: 'lindungi',
        },
      ],
    },
    {
      levelNumber: 3,
      title: 'Level 3: Patroli Laut & Sungai Bersih',
      subtitle: 'Bersama Komandan Samudra Angkatan Laut menjaga sungai, pantai, dan terumbu karang',
      levelReward: LEVEL_REWARDS[3],
      questions: [
        {
          id: 'r3_q1',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Komandan Samudra berpatroli di laut! Mengapa kita TIDAK boleh membuang sampah plastik ke sungai atau laut?',
          spokenPrompt:
            'Mengapa kita tidak boleh membuang sampah plastik ke sungai atau laut?',
          hint: 'Penyu dan ikan bisa mengira plastik sebagai makanan dan menjadi sakit!',
          mainVisual: { type: 'emoji', emoji: '⚓🌊', label: 'Patroli Angkatan Laut', size: 'lg' },
          options: [
            { id: 'racun_laut', label: 'Plastik mencemari air dan bisa melukai ikan serta penyu laut' },
            { id: 'emas', label: 'Plastik akan berubah menjadi koin emas' },
            { id: 'segar', label: 'Membuat air sungai makin jernih untuk diminum' },
            { id: 'laju', label: 'Membuat kapal berlayar lebih kencang' },
          ],
          correctOptionId: 'racun_laut',
        },
        {
          id: 'r3_q2',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Nelayan yang ramah lingkungan menangkap ikan menggunakan...',
          spokenPrompt:
            'Bagaimana cara nelayan menangkap ikan yang ramah lingkungan?',
          hint: 'Jangan gunakan bom atau racun karena merusak terumbu karang!',
          options: [
            { id: 'jaring', label: 'Pancing atau jaring ramah lingkungan yang tidak merusak karang' },
            { id: 'bom', label: 'Bahan peledak atau bom ikan di karang' },
            { id: 'racun', label: 'Racun kimia ke seluruh lautan' },
            { id: 'setrum', label: 'Listrik tegangan tinggi di sungai' },
          ],
          correctOptionId: 'jaring',
        },
        {
          id: 'r3_q3',
          kind: 'choice',
          guideCharacter: 'kapten',
          prompt:
            'Di pantai pulau ada banyak botol plastik berserakan. Apa sikap yang paling baik?',
          spokenPrompt:
            'Jika melihat botol plastik berserakan di pantai, apa sikap yang baik?',
          hint: 'Pantai bersih membuat kepiting, penyu, dan pengunjung senang!',
          options: [
            { id: 'pungut', label: 'Memungut dan membuangnya ke tempat sampah daur ulang' },
            { id: 'tendang', label: 'Menendang botol plastik ke dalam ombak laut' },
            { id: 'kubur', label: 'Mengubur plastik di bawah pasir pantai' },
            { id: 'bakar_pantai', label: 'Membakar plastik di bawah pohon kelapa' },
          ],
          correctOptionId: 'pungut',
        },
        {
          id: 'r3_q4',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Hutan bakau (mangrove) di tepi pantai sangat penting karena berfungsi untuk...',
          spokenPrompt:
            'Apa manfaat hutan bakau atau mangrove di tepi pantai?',
          hint: 'Akar bakau menahan ombak besar dan menjadi rumah kepiting serta ikan kecil!',
          mainVisual: { type: 'emoji', emoji: '🌿🦀', label: 'Hutan Bakau Pantai', size: 'lg' },
          options: [
            { id: 'ombak', label: 'Mencegah pengikisan pantai oleh ombak dan melindungi anak ikan' },
            { id: 'api_laut', label: 'Menimbulkan kebakaran di tengah laut' },
            { id: 'kotor', label: 'Mengotori air laut dengan lumpur hitam' },
            { id: 'kering', label: 'Mengeringkan air laut menjadi pasir' },
          ],
          correctOptionId: 'ombak',
        },
        {
          id: 'r3_q5',
          kind: 'choice',
          guideCharacter: 'bimo',
          prompt:
            'Terumbu karang di dasar laut adalah rumah bagi ikan warna-warni. Bagaimana cara menjaganya?',
          spokenPrompt:
            'Bagaimana cara menjaga terumbu karang di dasar laut?',
          hint: 'Jangan menginjak, mematahkan, atau membuang jangkar di atas karang!',
          options: [
            { id: 'rawat_karang', label: 'Tidak menginjak atau mengambil terumbu karang saat berenang' },
            { id: 'patah', label: 'Mematahkan karang untuk dijadikan hiasan kamar' },
            { id: 'oli', label: 'Membuang oli bekas kapal ke atas karang' },
            { id: 'batu_karang', label: 'Melempar batu besar ke terumbu karang' },
          ],
          correctOptionId: 'rawat_karang',
        },
        {
          id: 'r3_q6',
          kind: 'choice',
          guideCharacter: 'luna',
          prompt:
            'Air sungai yang jernih mengalir ke laut. Supaya air sungai tetap bersih, warga tidak boleh...',
          spokenPrompt:
            'Supaya air sungai tetap bersih, warga tidak boleh melakukan apa?',
          hint: 'Air sungai harus bebas dari limbah dan sampah!',
          options: [
            { id: 'limbah', label: 'Membuang sampah rumah tangga dan limbah pabrik ke sungai' },
            { id: 'tanam', label: 'Menanam pohon di pinggir sungai' },
            { id: 'bersih', label: 'Membersihkan ranting yang menyumbat sungai' },
            { id: 'hemat', label: 'Menggunakan air secukupnya di rumah' },
          ],
          correctOptionId: 'limbah',
        },
      ],
    },
    {
      levelNumber: 4,
      title: 'Level 4: Reboisasi & Hemat Alam',
      subtitle: 'Menanam kembali hutan gundul serta bijak memakai air dan kertas',
      levelReward: LEVEL_REWARDS[4],
      questions: [
        {
          id: 'r4_q1',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Kegiatan menanam kembali pohon-pohon baru di hutan yang gundul disebut...',
          spokenPrompt:
            'Apa nama kegiatan menanam kembali pohon di hutan yang gundul?',
          hint: 'Dimulai dengan huruf R: Re-bo-i-sa-si!',
          mainVisual: { type: 'emoji', emoji: '🌱🌲', label: 'Menanam Bibit Pohon', size: 'lg' },
          options: [
            { id: 'reboisasi', label: 'Reboisasi' },
            { id: 'erosi', label: 'Erosi' },
            { id: 'polusi', label: 'Polusi' },
            { id: 'abrasi', label: 'Abrasi' },
          ],
          correctOptionId: 'reboisasi',
        },
        {
          id: 'r4_q2',
          kind: 'choice',
          guideCharacter: 'luna',
          prompt:
            'Kertas buku dibuat dari serat kayu pohon. Bagaimana cara murid menghemat kertas agar hutan terjaga?',
          spokenPrompt:
            'Bagaimana cara murid menghemat kertas agar pohon di hutan tidak cepat habis?',
          hint: 'Gunakan kedua sisi kertas dan jangan merobek buku sembarangan!',
          options: [
            { id: 'hemat_kertas', label: 'Menulis di kedua sisi kertas dan tidak membuang kertas bersih' },
            { id: 'sobek', label: 'Menyobek kertas buku baru untuk membuat pesawat setiap menit' },
            { id: 'coret', label: 'Mencoret-coret satu kata lalu membuang seluruh lembar' },
            { id: 'bakar_buku', label: 'Membakar buku catatan di halaman sekolah' },
          ],
          correctOptionId: 'hemat_kertas',
        },
        {
          id: 'r4_q3',
          kind: 'choice',
          guideCharacter: 'kapten',
          prompt:
            'Apa manfaat sistem "tebang pilih" saat mengambil kayu dari hutan?',
          spokenPrompt:
            'Apa manfaat sistem tebang pilih di hutan?',
          hint: 'Hanya menebang pohon yang sudah tua lalu menanam bibit pengganti.',
          options: [
            { id: 'lestari', label: 'Pohon muda tetap tumbuh sehingga hutan tidak gundul' },
            { id: 'habis', label: 'Semua pohon besar dan kecil langsung ditebang habis' },
            { id: 'gundul', label: 'Bukit menjadi gundul dan cepat longsor' },
            { id: 'panas', label: 'Hutan berubah menjadi padang pasir' },
          ],
          correctOptionId: 'lestari',
        },
        {
          id: 'r4_q4',
          kind: 'choice',
          guideCharacter: 'bimo',
          prompt:
            'Pohon menghasilkan gas segar yang sangat dibutuhkan manusia dan hewan untuk bernapas, yaitu...',
          spokenPrompt:
            'Gas segar apakah yang dihasilkan pohon untuk kita bernapas?',
          hint: 'Udara bersih yang kita hirup adalah Oksigen!',
          options: [
            { id: 'oksigen', label: 'Oksigen' },
            { id: 'asap', label: 'Asap kendaraan' },
            { id: 'debu', label: 'Debu jalanan' },
            { id: 'minyak', label: 'Uap minyak' },
          ],
          correctOptionId: 'oksigen',
        },
        {
          id: 'r4_q5',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Saat mencuci tangan di sekolah atau rumah, tindakan hemat air yang benar adalah...',
          spokenPrompt:
            'Bagaimana tindakan hemat air yang benar setelah mencuci tangan?',
          hint: 'Jangan biarkan keran air terus mengalir saat tidak dipakai!',
          options: [
            { id: 'tutup_keran', label: 'Menutup keran air rapat-rapat setelah selesai dipakai' },
            { id: 'buka_terus', label: 'Membiarkan keran terbuka lebar sambil bermain' },
            { id: 'siram_jalan', label: 'Menyemprotkan air bersih ke jalan tanpa guna' },
            { id: 'tumpah', label: 'Mengisi ember hingga air meluap ke mana-mana' },
          ],
          correctOptionId: 'tutup_keran',
        },
        {
          id: 'r4_q6',
          kind: 'choice',
          guideCharacter: 'sulo',
          prompt:
            'Di sekolah diadakan kerja bakti menanam pohon. Sikap yang tepat adalah...',
          spokenPrompt:
            'Apa sikap yang tepat saat sekolah mengadakan kerja bakti menanam pohon?',
          hint: 'Bergotong royong membuat lingkungan sekolah sejuk dan asri!',
          options: [
            { id: 'ikut', label: 'Ikut menanam bibit dan menyiramnya dengan gembira' },
            { id: 'cabut', label: 'Mencabut bibit pohon yang baru ditanam teman' },
            { id: 'sembunyi', label: 'Bersembunyi agar tidak ikut merawat tanaman' },
            { id: 'patahkan', label: 'Mematahkan ranting pohon di halaman sekolah' },
          ],
          correctOptionId: 'ikut',
        },
      ],
    },
    {
      levelNumber: 5,
      title: 'Level 5: Pusaka Suku Asli & Penjaga Alam',
      subtitle: 'Menghormati hutan adat suku pribumi untuk meraih peti pusaka emas & berlian',
      levelReward: LEVEL_REWARDS[5],
      questions: [
        {
          id: 'r5_q1',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Tetua Rimba dan suku penduduk asli menjaga "Hutan Adat" secara turun-temurun. Mengapa hutan adat dijaga dengan baik?',
          spokenPrompt:
            'Mengapa suku penduduk asli menjaga hutan adat dengan sangat baik?',
          hint: 'Hutan adat memberi sumber air, makanan, obat alami, dan rumah satwa.',
          mainVisual: { type: 'emoji', emoji: '💎🌳', label: 'Hutan Pusaka Suku Asli', size: 'lg' },
          options: [
            { id: 'sumber_hidup', label: 'Karena hutan memberi air bersih, makanan, dan menjaga keseimbangan alam' },
            { id: 'dibakar', label: 'Supaya mudah dibakar untuk membuat asap' },
            { id: 'ditimbun', label: 'Agar bisa ditimbun sampah dari luar pulau' },
            { id: 'dirusak', label: 'Supaya semua hewannya pindah ke jalan raya' },
          ],
          correctOptionId: 'sumber_hidup',
        },
        {
          id: 'r5_q2',
          kind: 'choice',
          guideCharacter: 'angkatan_laut',
          prompt:
            'Komandan Samudra bekerja sama dengan Suku Penduduk Asli dan Kapten Daeng Opa untuk menjaga pulau dari...',
          spokenPrompt:
            'Komandan Samudra dan suku penduduk asli bekerja sama menjaga pulau dari bahaya apa?',
          hint: 'Lindungi alam dari perusak hutan, pembakar hutan, dan pencuri satwa!',
          options: [
            { id: 'perusak', label: 'Pembakaran hutan, penebangan liar, dan pencemaran laut' },
            { id: 'penghijauan', label: 'Anak-anak yang menanam bibit pohon kelapa' },
            { id: 'hujan', label: 'Turunnya hujan rintik-rintik di pagi hari' },
            { id: 'belajar', label: 'Murid SD yang belajar membaca peta' },
          ],
          correctOptionId: 'perusak',
        },
        {
          id: 'r5_q3',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Menurut pesan Tetua Rimba, harta karun emas dan berlian yang paling berharga bagi masa depan anak-anak adalah...',
          spokenPrompt:
            'Menurut Tetua Rimba, apa harta yang paling berharga bagi masa depan anak-anak?',
          hint: 'Tanpa hutan hijau, air bersih, dan laut sehat, manusia tidak bisa hidup nyaman.',
          options: [
            { id: 'alam_lestari', label: 'Hutan yang hijau, udara bersih, dan laut yang penuh ikan' },
            { id: 'asap_tebal', label: 'Langit yang gelap tertutup asap kebakaran hutan' },
            { id: 'sungai_sampah', label: 'Sungai yang tersumbat plastik dan botol bekas' },
            { id: 'bukit_gundul', label: 'Bukit gundul yang tidak punya satu pun pohon' },
          ],
          correctOptionId: 'alam_lestari',
        },
        {
          id: 'r5_q4',
          kind: 'choice',
          guideCharacter: 'kapten',
          prompt:
            'Saat berkunjung ke wilayah suku penduduk asli di Pulau Air Terjun, sikap kita seharusnya...',
          spokenPrompt:
            'Bagaimana sikap yang baik saat berkunjung ke wilayah suku penduduk asli?',
          hint: 'Selalu bersikap sopan, menghormati aturan adat, dan tidak membuang sampah!',
          options: [
            { id: 'sopan', label: 'Bersikap ramah, menghormati adat setempat, dan menjaga kebersihan alam' },
            { id: 'merusak_adat', label: 'Menginjak tanaman obat mereka tanpa izin' },
            { id: 'berisik', label: 'Berteriak keras mengganggu hewan yang sedang beristirahat' },
            { id: 'nyala_api', label: 'Menyalakan api di tengah hutan adat yang kering' },
          ],
          correctOptionId: 'sopan',
        },
        {
          id: 'r5_q5',
          kind: 'choice',
          guideCharacter: 'luna',
          prompt:
            'Manakah kebiasaan sehari-hari anak SMILE yang paling membantu mencegah kerusakan alam?',
          spokenPrompt:
            'Manakah kebiasaan anak SMILE yang membantu menjaga kelestarian alam?',
          hint: 'Ingat 3R: Kurangi sampah, Gunakan ulang, Daur ulang & rawat tanaman!',
          options: [
            { id: 'botol_minum', label: 'Membawa botol minum isi ulang, memilah sampah, dan menyiram tanaman' },
            { id: 'buang_sembarang', label: 'Membuang bungkus jajanan ke selokan air' },
            { id: 'patah_ranting', label: 'Mematahkan dahan pohon di taman bermain' },
            { id: 'boros_lampu', label: 'Menyalakan semua lampu dan keran air sepanjang hari' },
          ],
          correctOptionId: 'botol_minum',
        },
        {
          id: 'r5_q6',
          kind: 'choice',
          guideCharacter: 'suku_pribumi',
          prompt:
            'Selamat! Tetua Rimba dan Komandan Samudra membuka Peti Pusaka Berlian Suku Asli. Apa janji Penjaga Alam?',
          spokenPrompt:
            'Apakah janji seorang Penjaga Alam sejati sebelum menerima peti pusaka?',
          hint: 'Berjanji selalu menjaga hutan, mencegah kebakaran, dan menyayangi satwa!',
          mainVisual: { type: 'emoji', emoji: '🏆💎', label: 'Peti Pusaka Suku Asli', size: 'lg' },
          options: [
            { id: 'janji_jaga', label: 'Selalu menjaga hutan tidak terbakar, menyayangi satwa, dan menjaga laut bersih' },
            { id: 'janji_tebang', label: 'Menebang semua pohon tua dan muda di pulau' },
            { id: 'janji_plastik', label: 'Membuang semua plastik ke sungai desa' },
            { id: 'janji_api', label: 'Bermain korek api di dekat hutan kering' },
          ],
          correctOptionId: 'janji_jaga',
        },
      ],
    },
  ],
};
