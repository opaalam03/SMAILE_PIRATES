import React from 'react';
import { ArrowLeft, Volume2, Compass, Star, QrCode, ShieldCheck } from 'lucide-react';
import { CHARACTER_INFO } from '../data/curriculum';
import { CharacterId } from '../types';
import { CharacterAvatar } from './CharacterAvatar';

interface GuideViewProps {
  onBackHome: () => void;
  onStartMap: () => void;
  onSpeakText: (text: string) => void;
}

export const GuidePage: React.FC<GuideViewProps> = ({
  onBackHome,
  onStartMap,
  onSpeakText,
}) => {
  const steps = [
    {
      num: '1',
      title: 'Masuk & Pilih Kelas serta Mode Pemain',
      desc: 'Isi Nama Murid, pilih Kelas 1 sampai 6, pilih tingkatan soal (Mudah hingga Lebih Sulit), dan pilih 1 Pemain atau 2 Pemain layar terbagi.',
    },
    {
      num: '2',
      title: 'Dengarkan atau Minta Bantuan Teman',
      desc: 'Tekan Ulangi Suara untuk mendengarkan soal, atau tekan Minta Bantuan dan pilih Kapten Daeng Opa, Luna, Bimo, Sulo, Komandan Samudra, atau Tetua Rimba!',
    },
    {
      num: '3',
      title: 'Jawab Soal & Lanjut Otomatis',
      desc: 'Setiap jawaban benar memberimu Koin Emas! Jika jawabanmu belum tepat, game akan memberi semangat lalu otomatis lanjut ke soal berikutnya.',
    },
    {
      num: '4',
      title: 'Raih Emas & Berlian di 5 Level',
      desc: 'Selesaikan 5 level di Pulau Air Terjun dan keempat pulau lainnya untuk meraih karung emas, mutiara, dan berlian pusaka suku pribumi!',
    },
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Panduan Bermain SMILE
        </h1>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>

      <div className="bg-sky-50 rounded-3xl border border-sky-200 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CharacterAvatar character="kapten" size="md" />
          <p className="text-sm sm:text-base font-semibold text-slate-800">
            &ldquo;Ikuti 4 langkah mudah ini supaya petualanganmu bersama Kapten Daeng Opa, Komandan Samudra, Tetua Rimba, Luna, Bimo, dan Sulo semakin seru!&rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onSpeakText(
              'Panduan bermain SMILE. Pertama, isi nama murid dan pilih kelas. Kedua, dengarkan soal atau minta bantuan kepada Kapten Daeng Opa, Luna, Bimo, Sulo, Komandan Samudra, atau Tetua Rimba. Ketiga, jawab soal; jika salah akan lanjut ke soal berikutnya. Keempat, selesaikan 5 level untuk meraih karung emas dan berlian suku pribumi!'
            )
          }
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold cursor-pointer shrink-0"
        >
          <Volume2 className="w-4 h-4" />
          <span>Dengarkan Panduan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {steps.map((s) => (
          <div
            key={s.num}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2 shadow-sm"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-950 font-display font-extrabold flex items-center justify-center">
              {s.num}
            </div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              {s.title}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="text-center pt-2">
        <button
          type="button"
          onClick={onStartMap}
          className="px-8 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-lg border-b-4 border-amber-500 cursor-pointer"
        >
          Ayo Mulai Petualangan!
        </button>
      </div>
    </main>
  );
};

interface AboutViewProps {
  onBackHome: () => void;
}

export const AboutPage: React.FC<AboutViewProps> = ({ onBackHome }) => {
  const allCharacters: CharacterId[] = [
    'kapten',
    'angkatan_laut',
    'suku_pribumi',
    'luna',
    'bimo',
    'sulo',
  ];

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Tentang Aplikasi
          </h1>
          <p className="text-sm font-bold text-sky-700">
            SMILE – Smart Media Interaktif Layar Edukasi
          </p>
        </div>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>

      <section className="bg-white rounded-3xl border border-sky-200 p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-slate-900">
            Belajar, Bermain, Raih Prestasi!
          </h2>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            <strong>SMILE – Smart Media Interaktif Layar Edukasi</strong> adalah media pembelajaran interaktif berbasis permainan untuk murid Sekolah Dasar kelas 1 hingga kelas 6, dengan 5 level berhadiah emas dan berlian suku pribumi, pilihan tingkat Mudah hingga Lebih Sulit, serta mode 1 atau 2 pemain layar terbagi. Bersama <strong>Kapten Daeng Opa</strong>, <strong>Komandan Samudra</strong>, <strong>Tetua Rimba</strong>, <strong>Luna</strong>, <strong>Bimo</strong>, dan <strong>Sulo</strong>, anak-anak belajar menjaga hutan dan habitat alam sambil menguasai huruf, angka, warna, dan logika!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-sky-50 rounded-2xl border border-sky-100 p-4 space-y-1.5">
            <Compass className="w-6 h-6 text-sky-700" />
            <h3 className="font-bold text-slate-900 text-sm">5 Pulau Peta Harta Karun</h3>
            <p className="text-xs text-slate-600">
              Game Utama Pulau Air Terjun (jaga hutan &amp; habitat), Pulau Mercusuar (huruf), Pulau Harta Karun (angka), Pulau Gunung Api (warna &amp; bentuk), serta Pulau Rahasia (logika).
            </p>
          </div>
          <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4 space-y-1.5">
            <Star className="w-6 h-6 text-amber-600" />
            <h3 className="font-bold text-slate-900 text-sm">Ramah Anak</h3>
            <p className="text-xs text-slate-600">
              Umpan balik positif tanpa hukuman serta bantuan suara berbahasa Indonesia.
            </p>
          </div>
          <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-4 space-y-1.5">
            <ShieldCheck className="w-6 h-6 text-emerald-700" />
            <h3 className="font-bold text-slate-900 text-sm">Dashboard Guru</h3>
            <p className="text-xs text-slate-600">
              Guru dapat memantau capaian siswa dan mengatur ulang progres belajar.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h3 className="text-base font-extrabold text-slate-900">
            Tokoh dalam SMILE
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {allCharacters.map((key) => (
              <div
                key={key}
                className="rounded-2xl border border-slate-200 p-4 flex items-center gap-3"
              >
                <CharacterAvatar character={key} size="sm" />
                <div>
                  <p className="font-bold text-sm text-slate-900">
                    {CHARACTER_INFO[key].name}
                  </p>
                  <p className="text-xs text-slate-600">
                    {CHARACTER_INFO[key].role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#76ffdf] border-2 border-sky-200 p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-5">
          <div className="w-40 h-40 sm:w-44 sm:h-44 rounded-2xl bg-white border-2 border-sky-300 p-2.5 shadow-xs flex items-center justify-center shrink-0">
            <img
              src="/assets/aistudio/qr-code__10__f3e55682.png"
              alt="QR Code Grup SMILE LEARNING"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-100 text-sky-900 text-xs font-extrabold uppercase tracking-wider">
              <QrCode className="w-4 h-4 text-sky-700" aria-hidden="true" />
              <span>Komunitas SMILE LEARNING</span>
            </div>
            <h3 className="font-display font-extrabold text-lg sm:text-xl text-slate-900 leading-snug">
              Silahkan dengan bergabung dengan Grup SMILE LEARNING
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Pindai QR Code di samping menggunakan kamera ponsel untuk bergabung bersama guru, orang tua, dan pengguna SMILE lainnya di Grup SMILE LEARNING.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
