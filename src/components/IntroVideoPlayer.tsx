import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Film,
  MapPin,
} from 'lucide-react';
import {
  CHARACTER_INFO,
  HERO_BANNER_IMAGE,
  PULAU_RIMBA_IMAGE,
  TREASURE_CHEST_IMAGE,
} from '../data/curriculum';
import { IslandId } from '../types';
import { soundEngine } from '../utils/audio';

const TOTAL_DURATION = 20; // 20 seconds, 4 scenes x 5s
const SCENE_DURATION = 5;

interface VideoScene {
  id: number;
  label: string;
  title: string;
  subtitle: string;
  narration: string;
  speaker: 'kapten' | 'luna' | 'angkatan_laut' | 'suku_pribumi';
}

const SCENES: VideoScene[] = [
  {
    id: 0,
    label: '1. Kapal',
    title: 'Selamat Datang di SMILE!',
    subtitle: 'Belajar, Bermain, Raih Prestasi di 5 Pulau Ajaib!',
    speaker: 'kapten',
    narration:
      'Selamat datang di SMILE! Ayo ikut berlayar bersama kapal petualangan untuk belajar sambil bermain!',
  },
  {
    id: 1,
    label: '2. Kru',
    title: 'Kapten Daeng Opa & Kru',
    subtitle: 'Ditemani Luna, Bimo, dan Sulo si Burung Beo Pintar!',
    speaker: 'luna',
    narration:
      'Kenalkan, Kapten Daeng Opa yang bijaksana, Luna yang gemar membaca, Bimo yang jago berhitung, dan Sulo si burung beo!',
  },
  {
    id: 2,
    label: '3. Pulau Air Terjun',
    title: 'Jaga Hutan & Habitat Alam',
    subtitle: 'Cegah Kebakaran Hutan Bersama Angkatan Laut & Suku Asli!',
    speaker: 'angkatan_laut',
    narration:
      'Di Pulau Air Terjun, Komandan Samudra dan Tetua Rimba mengajakmu menjaga hutan agar tidak terbakar dan melindungi satwa!',
  },
  {
    id: 3,
    label: '4. Harta',
    title: '5 Level Berhadiah Emas & Berlian',
    subtitle: 'Raih Karung Koin Emas, Mutiara, & Pusaka Suku Pribumi!',
    speaker: 'suku_pribumi',
    narration:
      'Selesaikan lima level di setiap pulau untuk meraih karung koin emas, mutiara laut, dan berlian pusaka suku pribumi!',
  },
];

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOut(x: number): number {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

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

function drawCircularPortrait(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  cx: number,
  cy: number,
  radius: number,
  borderColor: string,
  label: string,
  scale = 1
) {
  if (scale <= 0.02) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Drop shadow circle
  ctx.beginPath();
  ctx.arc(0, 6, radius + 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.fill();

  // Clip portrait
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, -radius, -radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(-radius, -radius, radius * 2, radius * 2);
  }
  ctx.restore();

  // Outer ring
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Name ribbon below portrait
  ctx.font = '700 18px Rubik, system-ui, sans-serif';
  const textWidth = ctx.measureText(label).width;
  const pillW = textWidth + 24;
  const pillH = 30;
  drawRoundedRect(ctx, -pillW / 2, radius - 8, pillW, pillH, 10);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, radius + 7);

  ctx.restore();
}

interface IntroVideoPlayerProps {
  onOpenMap?: (islandId?: IslandId) => void;
}

export const IntroVideoPlayer: React.FC<IntroVideoPlayerProps> = ({
  onOpenMap,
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

  // Preload visual assets once
  useEffect(() => {
    const urls: Record<string, string> = {
      hero: HERO_BANNER_IMAGE,
      rimba: PULAU_RIMBA_IMAGE,
      treasure: TREASURE_CHEST_IMAGE,
      kapten: CHARACTER_INFO.kapten.image,
      luna: CHARACTER_INFO.luna.image,
      bimo: CHARACTER_INFO.bimo.image,
      sulo: CHARACTER_INFO.sulo.image,
      angkatan_laut: CHARACTER_INFO.angkatan_laut.image,
      suku_pribumi: CHARACTER_INFO.suku_pribumi.image,
    };

    Object.entries(urls).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      imagesRef.current[key] = img;
    });

    return () => {
      soundEngine.stopSpeech();
    };
  }, []);

  // Speak narration when scene changes & narration is active
  useEffect(() => {
    if (!narrationOn || !isPlaying) return;
    if (lastSpokenSceneRef.current !== currentSceneIdx) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.speaker);
    }
  }, [currentSceneIdx, narrationOn, isPlaying]);

  // Animation loop drawing 60fps intro video onto canvas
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
          SCENES.length - 1,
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
          drawVideoFrame(ctx, timeRef.current, imagesRef.current);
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
      const sc = SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.speaker);
    }
  };

  const handleToggleNarration = () => {
    const next = !narrationOn;
    setNarrationOn(next);
    if (next) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.speaker);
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
      const sc = SCENES[idx];
      soundEngine.speak(sc.narration, true, sc.speaker);
    }
  };

  const handleOpenIslandMap = () => {
    if (isTheater) setIsTheater(false);
    onOpenMap?.(currentSceneIdx === 2 ? 'rimba' : undefined);
  };

  const playerContent = (
    <div
      className={`bg-white rounded-2xl overflow-hidden border-2 border-sky-300 shadow-xs flex flex-col h-full ${
        isTheater ? 'w-full max-w-5xl shadow-2xl h-auto' : ''
      }`}
    >
      {/* Top Bar of Video Card */}
      <div className="px-3 py-2 bg-gradient-to-r from-sky-700 to-cyan-600 text-white flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
          <span className="font-display font-extrabold text-xs sm:text-sm truncate">
            Video Petualangan Pulau
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="p-1.5 rounded-lg bg-sky-800/70 hover:bg-sky-800 text-white cursor-pointer transition-colors"
            aria-label={isPlaying ? 'Jeda video menjelajahi pulau' : 'Putar video menjelajahi pulau'}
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
                : 'bg-sky-800/70 text-sky-100 hover:bg-sky-800'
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
            className="p-1.5 rounded-lg bg-sky-800/70 hover:bg-sky-800 text-white cursor-pointer transition-colors"
            aria-label={isTheater ? 'Keluar layar penuh' : 'Perbesar video menjelajahi pulau'}
          >
            {isTheater ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* 16:9 Animated Video Canvas */}
      <div className="relative w-full aspect-video bg-sky-950 overflow-hidden">
        <canvas
          ref={canvasRef}
          width={960}
          height={540}
          onClick={handleOpenIslandMap}
          title="Klik untuk membuka Peta Dunia Bajak Laut (5 Pulau)"
          className="w-full h-full block cursor-pointer"
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            className="absolute inset-0 bg-slate-950/35 flex items-center justify-center cursor-pointer group"
            aria-label="Lanjutkan video menjelajahi pulau"
          >
            <div className="w-14 h-14 rounded-full bg-amber-400 group-hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-lg border-4 border-white transition-transform group-hover:scale-105">
              <Play className="w-6 h-6 fill-slate-950 ml-0.5" aria-hidden="true" />
            </div>
          </button>
        )}
      </div>

      {/* Quick Chapter Strip + Direct Peta Pulau Action */}
      <div className="px-3 py-2 bg-sky-50/90 border-t border-sky-200 space-y-2 mt-auto">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-sky-900 whitespace-nowrap">
            Bagian:
          </span>
          <div className="grid grid-cols-4 gap-1 flex-1">
            {['Kapal', 'Kru', 'Hutan', 'Harta'].map((shortName, idx) => {
              const active = currentSceneIdx === idx;
              return (
                <button
                  key={shortName}
                  type="button"
                  onClick={() => jumpToScene(idx)}
                  className={`py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold transition-colors cursor-pointer truncate px-1 ${
                    active
                      ? 'bg-sky-600 text-white'
                      : 'bg-white text-slate-700 border border-sky-200 hover:bg-sky-100'
                  }`}
                >
                  {shortName}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenIslandMap}
          className="w-full py-1.5 px-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-display font-extrabold text-xs border-b-2 border-sky-800 flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Buka Peta Pulau</span>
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
        aria-label="Video Petualangan Menjelajahi Pulau"
      >
        {playerContent}
      </div>
    );
  }

  return playerContent;
};

function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  t: number,
  images: Record<string, HTMLImageElement>
) {
  const W = 960;
  const H = 540;
  const sceneIdx = Math.min(SCENES.length - 1, Math.floor(t / SCENE_DURATION));
  const localT = t - sceneIdx * SCENE_DURATION;
  const p = Math.min(1, localT / SCENE_DURATION);
  const scene = SCENES[sceneIdx];

  // Clear sky gradient base
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#0284C7');
  skyGrad.addColorStop(0.65, '#38BDF8');
  skyGrad.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  if (sceneIdx === 0) {
    // Scene 0: SMILE Ship Banner Showcase
    const zoom = 1.04 + p * 0.08;
    const panX = -18 + p * 36;
    drawCoverImage(ctx, images.hero, W, H, zoom, panX, -10);

    // Subtle dark vignette for foreground clarity
    const overlay = ctx.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0, 'rgba(15, 23, 42, 0.12)');
    overlay.addColorStop(1, 'rgba(15, 23, 42, 0.42)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);
  } else if (sceneIdx === 1) {
    // Scene 1: Kapten Daeng Opa, Luna, Bimo, & Sulo Crew Showcase
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0369A1');
    bgGrad.addColorStop(0.55, '#0284C7');
    bgGrad.addColorStop(1, '#0F766E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const crew = [
      { key: 'kapten', label: 'Kapten Daeng Opa', x: 155, border: '#FBBF24', delay: 0.0 },
      { key: 'luna', label: 'Luna', x: 375, border: '#38BDF8', delay: 0.25 },
      { key: 'bimo', label: 'Bimo', x: 585, border: '#34D399', delay: 0.5 },
      { key: 'sulo', label: 'Sulo', x: 805, border: '#A3E635', delay: 0.75 },
    ];

    crew.forEach((member, idx) => {
      const pop = easeOutBack(Math.min(1, Math.max(0, (localT - member.delay) / 0.65)));
      const bobY = Math.sin(t * 2.8 + idx * 1.3) * 8;
      drawCircularPortrait(
        ctx,
        images[member.key],
        member.x,
        220 + bobY,
        74,
        member.border,
        member.label,
        pop
      );
    });
  } else if (sceneIdx === 2) {
    // Scene 2: Pulau Air Terjun Environmental Mission + Komandan Samudra & Tetua Rimba
    const zoom = 1.08 + easeInOut(p) * 0.08;
    drawCoverImage(ctx, images.rimba, W, H, zoom, 0, -16);

    const overlay = ctx.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0, 'rgba(6, 78, 59, 0.25)');
    overlay.addColorStop(1, 'rgba(15, 23, 42, 0.55)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);

    const popL = easeOutBack(Math.min(1, localT / 0.7));
    const popR = easeOutBack(Math.min(1, Math.max(0, (localT - 0.3) / 0.7)));

    drawCircularPortrait(
      ctx,
      images.angkatan_laut,
      235,
      215 + Math.sin(t * 2.4) * 6,
      78,
      '#60A5FA',
      'Komandan Samudra',
      popL
    );
    drawCircularPortrait(
      ctx,
      images.suku_pribumi,
      725,
      215 + Math.cos(t * 2.4) * 6,
      78,
      '#34D399',
      'Tetua Rimba',
      popR
    );

    // Floating eco-protection badge in center
    const badgeScale = easeOutBack(Math.min(1, Math.max(0, (localT - 0.5) / 0.6)));
    ctx.save();
    ctx.translate(W / 2, 165);
    ctx.scale(badgeScale, badgeScale);
    drawRoundedRect(ctx, -135, -34, 270, 68, 18);
    ctx.fillStyle = 'rgba(5, 150, 105, 0.92)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#FDE047';
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 22px Rubik, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌿 Jaga Hutan & Air 🌿', 0, 0);
    ctx.restore();
  } else {
    // Scene 3: 5 Levels & Gold/Diamond Tribal Treasures
    const zoom = 1.05 + p * 0.08;
    drawCoverImage(ctx, images.treasure, W, H, zoom, 0, -12);

    const overlay = ctx.createLinearGradient(0, 0, 0, H);
    overlay.addColorStop(0, 'rgba(120, 53, 15, 0.25)');
    overlay.addColorStop(1, 'rgba(15, 23, 42, 0.55)');
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, W, H);

    // Floating coins & diamonds rising upward
    const treasures = ['🪙', '💎', '👑', '🏆', '💰', '✨'];
    ctx.font = '40px Apple Color Emoji, Segoe UI Emoji, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < 10; i++) {
      const tx = 90 + i * 88 + Math.sin(t * 2 + i) * 18;
      const ty = 340 - ((t * 55 + i * 44) % 290);
      ctx.fillText(treasures[i % treasures.length], tx, ty);
    }
  }

  // Animated bottom ocean wave accent (gentle across all scenes)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) {
    const waveY = H - 22 + Math.sin(x * 0.025 + t * 3.2) * 6;
    ctx.lineTo(x, waveY);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fillStyle = 'rgba(2, 132, 199, 0.78)';
  ctx.fill();
  ctx.restore();

  // Twinkling sparkles
  for (let i = 0; i < 6; i++) {
    const sx = 80 + i * 165;
    const sy = 52 + ((i * 73) % 110);
    const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i));
    ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 4 + (i % 2) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtitle Card at bottom center
  const fadeAlpha = Math.min(1, localT / 0.35);
  ctx.save();
  ctx.globalAlpha = fadeAlpha;
  drawRoundedRect(ctx, 48, H - 118, W - 96, 84, 18);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#FBBF24';
  ctx.stroke();

  ctx.fillStyle = '#FDE047';
  ctx.font = '800 24px Rubik, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(scene.title, W / 2, H - 88);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '600 18px Lexend, system-ui, sans-serif';
  ctx.fillText(scene.subtitle, W / 2, H - 56);
  ctx.restore();
}
