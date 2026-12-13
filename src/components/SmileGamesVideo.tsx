import React, { useEffect, useRef, useState } from 'react';
import {
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from '../utils/audio';

const SCENE_DURATION = 4.5;
const TOTAL_DURATION = SCENE_DURATION * 6; // 27s for 6 Smile mini-games

interface SmileScene {
  id: number;
  shortLabel: string;
  bgKey: string;
  charKey: string;
  narration: string;
}

const SMILE_SCENES: SmileScene[] = [
  {
    id: 0,
    shortLabel: 'Balap',
    bgKey: 'balap',
    charKey: 'bimo',
    narration:
      'Game Smile kesatu, Balap Kapal Layar! Jawab soal dengan cepat dan tepat agar kapalmu melaju paling depan menuju garis finis!',
  },
  {
    id: 1,
    shortLabel: 'Jaring',
    bgKey: 'jaring',
    charKey: 'angkatan_laut',
    narration:
      'Game Smile kedua, Jaring Bersih Samudra! Ketuk sampah plastik dan kaleng di lautan untuk menjaga keselamatan penyu dan ikan!',
  },
  {
    id: 2,
    shortLabel: 'Peti',
    bgKey: 'peti',
    charKey: 'luna',
    narration:
      'Game Smile ketiga, Buka Gembok Peti Kode! Susun huruf, pecahan, dan urutan angka secara tepat untuk membuka gembok emas pusaka!',
  },
  {
    id: 3,
    shortLabel: 'Kompas',
    bgKey: 'kompas',
    charKey: 'kapten',
    narration:
      'Game Smile keempat, Navigasi Kompas Kapten! Pandu kapal mengikuti arah mata angin melewati batu karang menuju pulau tujuan!',
  },
  {
    id: 4,
    shortLabel: 'Meriam',
    bgKey: 'meriam',
    charKey: 'suku_pribumi',
    narration:
      'Game Smile kelima, Meriam Air Pelindung Hutan! Semprot bara api dan pilih target hitungan tepat untuk menyelamatkan hutan dan kapal!',
  },
  {
    id: 5,
    shortLabel: 'Panjat',
    bgKey: 'panjat',
    charKey: 'sulo',
    narration:
      'Game Smile keenam, Lomba Panjat Puncak! Jawab soal dengan benar agar pemanjat cepat sampai di puncak kelapa, benteng menara, maupun pohon tinggi!',
  },
];

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > canvasRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }
  const x = (w - drawW) / 2 + offsetX;
  const y = (h - drawH) / 2 + offsetY;
  ctx.drawImage(img, x, y, drawW, drawH);
}

function drawSmileVideoFrame(
  ctx: CanvasRenderingContext2D,
  t: number,
  images: Record<string, HTMLImageElement>
) {
  const W = 960;
  const H = 540;
  const sceneIdx = Math.min(SMILE_SCENES.length - 1, Math.floor(t / SCENE_DURATION));
  const localT = t - sceneIdx * SCENE_DURATION;
  const p = Math.min(1, localT / SCENE_DURATION);
  const scene = SMILE_SCENES[sceneIdx];

  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#0F766E');
  skyGrad.addColorStop(1, '#0284C7');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  const zoom = 1.03 + p * 0.06;
  const panX = (sceneIdx % 2 === 0 ? 1 : -1) * (-10 + p * 20);
  const fadeAlpha = Math.min(1, localT / 0.25);

  ctx.save();
  ctx.globalAlpha = fadeAlpha;
  drawCoverImage(ctx, images[scene.bgKey], W, H, zoom, panX, 0);
  ctx.restore();
}

interface SmileGamesVideoProps {
  onOpenSmileGames?: () => void;
}

export const SmileGamesVideo: React.FC<SmileGamesVideoProps> = ({
  onOpenSmileGames,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [narrationOn, setNarrationOn] = useState(false);
  const [isTheater, setIsTheater] = useState(false);

  const timeRef = useRef(0);
  const lastFrameRef = useRef<number | null>(null);
  const lastSpokenSceneRef = useRef<number>(-1);
  const lastSceneRef = useRef<number>(0);

  const currentSceneIdx = activeSceneIdx;

  useEffect(() => {
    const urls: Record<string, string> = {
      balap: '/assets/aistudio/balap_kapal_layar_2bfb32a8.jfif',
      jaring: '/assets/aistudio/jaring_bersih_samudera_04f2b222.jfif',
      peti: '/assets/aistudio/buka_gembok_peti_2be8fdef.jfif',
      kompas: '/assets/aistudio/navigasi_kompas_152cb1ad.jfif',
      meriam: '/assets/aistudio/meriam_air_kebakaran_6e537c96.jfif',
      panjat: '/assets/aistudio/lomba_panjat_e5b9982d.jfif',
    };

    Object.entries(urls).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      imagesRef.current[key] = img;
    });
  }, []);

  useEffect(() => {
    if (!narrationOn || !isPlaying) return;
    if (lastSpokenSceneRef.current !== currentSceneIdx) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = SMILE_SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.charKey);
    }
  }, [currentSceneIdx, narrationOn, isPlaying]);

  useEffect(() => {
    let rafId = 0;

    const renderFrame = (timestamp: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = timestamp;
      }
      const dt = Math.min(0.1, (timestamp - lastFrameRef.current) / 1000);
      lastFrameRef.current = timestamp;

      if (isPlaying) {
        timeRef.current = (timeRef.current + dt) % TOTAL_DURATION;
        const nextIdx = Math.min(
          SMILE_SCENES.length - 1,
          Math.floor(timeRef.current / SCENE_DURATION)
        );
        if (nextIdx !== lastSceneRef.current) {
          lastSceneRef.current = nextIdx;
          setActiveSceneIdx(nextIdx);
        }
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          drawSmileVideoFrame(ctx, timeRef.current, imagesRef.current);
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
      lastFrameRef.current = null;
    };
  }, [isPlaying, isTheater]);

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (!next) {
      soundEngine.stopSpeech();
    } else if (narrationOn) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = SMILE_SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.charKey);
    }
  };

  const handleToggleNarration = () => {
    const next = !narrationOn;
    setNarrationOn(next);
    if (next) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = SMILE_SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.charKey);
    } else {
      soundEngine.stopSpeech();
    }
  };

  const jumpToScene = (idx: number) => {
    const targetTime = idx * SCENE_DURATION + 0.05;
    timeRef.current = targetTime;
    lastSceneRef.current = idx;
    setActiveSceneIdx(idx);
    if (narrationOn) {
      lastSpokenSceneRef.current = idx;
      const sc = SMILE_SCENES[idx];
      soundEngine.speak(sc.narration, true, sc.charKey);
    }
  };

  const handleOpenGames = () => {
    if (isTheater) setIsTheater(false);
    onOpenSmileGames?.();
  };

  const playerContent = (
    <div
      className={`bg-white rounded-2xl overflow-hidden border-2 border-emerald-300 shadow-xs flex flex-col h-full ${
        isTheater ? 'w-full max-w-5xl shadow-2xl h-auto' : ''
      }`}
    >
      {/* Top Bar */}
      <div className="px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <span className="font-display font-extrabold text-xs sm:text-sm truncate">
            Video Game Smile (6 Arena)
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="p-1.5 rounded-lg bg-emerald-800/70 hover:bg-emerald-800 text-white cursor-pointer transition-colors"
            aria-label={isPlaying ? 'Jeda video Game Smile' : 'Putar video Game Smile'}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleNarration}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
              narrationOn
                ? 'bg-amber-400 text-slate-950'
                : 'bg-emerald-800/70 text-emerald-50 hover:bg-emerald-800'
            }`}
          >
            {narrationOn ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{narrationOn ? 'Aktif' : 'Suara'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsTheater((prev) => !prev)}
            className="p-1.5 rounded-lg bg-emerald-800/70 hover:bg-emerald-800 text-white cursor-pointer transition-colors"
            aria-label={isTheater ? 'Keluar layar penuh' : 'Perbesar video Game Smile'}
          >
            {isTheater ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 16:9 Canvas */}
      <div className="relative w-full aspect-video bg-sky-950 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          onClick={handleOpenGames}
          title="Klik untuk membuka 6 Arena Game Smile"
          className="w-full h-full block cursor-pointer"
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            className="absolute inset-0 bg-slate-950/35 flex items-center justify-center cursor-pointer group"
            aria-label="Lanjutkan video Game Smile"
          >
            <div className="w-14 h-14 rounded-full bg-amber-400 group-hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-lg border-4 border-white transition-transform group-hover:scale-105">
              <Play className="w-6 h-6 fill-slate-950 ml-0.5" aria-hidden="true" />
            </div>
          </button>
        )}
      </div>

      {/* Quick Game Switcher Footer + Direct Game Smile Action */}
      <div className="px-3 py-2 bg-emerald-50/90 border-t border-emerald-200 space-y-2 mt-auto">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-emerald-900 whitespace-nowrap">
            Fitur:
          </span>
          <div className="grid grid-cols-6 gap-1 flex-1">
            {SMILE_SCENES.map((s, idx) => {
              const active = currentSceneIdx === idx;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => jumpToScene(idx)}
                  className={`py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold transition-colors cursor-pointer truncate px-1 ${
                    active
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white text-slate-700 border border-emerald-200 hover:bg-emerald-100'
                  }`}
                >
                  {s.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenGames}
          className="w-full py-1.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-display font-extrabold text-xs border-b-2 border-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Buka Game Smile</span>
        </button>
      </div>
    </div>
  );

  if (isTheater) {
    return (
      <div
        className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-label="Video Game Smile 6 Arena"
      >
        {playerContent}
      </div>
    );
  }

  return playerContent;
};
