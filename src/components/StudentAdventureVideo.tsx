import React, { useEffect, useRef, useState } from 'react';
import {
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CharacterId, GradeLevel } from '../types';
import { soundEngine } from '../utils/audio';

const SCENE_DURATION = 4.5;
const TOTAL_DURATION = SCENE_DURATION * 6; // 27s for Grades 1-6

interface GradeScene {
  grade: GradeLevel;
  imgKey: string;
  accentColor: string;
  sideEmojis: [string, string];
  speaker: CharacterId;
  narration: string;
}

const GRADE_IMAGE_URLS: Record<string, string> = {
  kelas1: '/assets/aistudio/kelas_1_76ee832e.png',
  kelas2: '/assets/aistudio/kelas_2_66fc6c33.png',
  kelas3: '/assets/aistudio/kelas_3_f4212c1d.png',
  kelas4: '/assets/aistudio/kelas_4_2c77ff5a.png',
  kelas5: '/assets/aistudio/kelas_5_eb56e211.png',
  kelas6: '/assets/aistudio/kelas_6_7cfa0982.png',
};

const GRADE_SCENES: GradeScene[] = [
  {
    grade: 1,
    imgKey: 'kelas1',
    accentColor: '#FBBF24',
    sideEmojis: ['➕', '🔤'],
    speaker: 'luna',
    narration:
      'Murid Petualang Kelas 1 SD! Ayo berlatih penjumlahan, pengurangan, mengenal huruf, dan warna bersama teman-teman!',
  },
  {
    grade: 2,
    imgKey: 'kelas2',
    accentColor: '#38BDF8',
    sideEmojis: ['➖', '✖️'],
    speaker: 'bimo',
    narration:
      'Murid Petualang Kelas 2 SD! Berlatih penjumlahan dan pengurangan dua angka, perkalian awal, dan menyusun kata!',
  },
  {
    grade: 3,
    imgKey: 'kelas3',
    accentColor: '#34D399',
    sideEmojis: ['✖️', '🧪'],
    speaker: 'sulo',
    narration:
      'Murid Petualang Kelas 3 SD! Tantang dirimu dengan perkalian, pembagian, pecahan sederhana, dan IPA dasar!',
  },
  {
    grade: 4,
    imgKey: 'kelas4',
    accentColor: '#F59E0B',
    sideEmojis: ['📐', '💡'],
    speaker: 'angkatan_laut',
    narration:
      'Murid Petualang Kelas 4 SD! Pelajari keliling dan luas, FPB dan KPK, sumber energi, serta gagasan pokok!',
  },
  {
    grade: 5,
    imgKey: 'kelas5',
    accentColor: '#FB7185',
    sideEmojis: ['🧊', '⏱️'],
    speaker: 'suku_pribumi',
    narration:
      'Murid Petualang Kelas 5 SD! Hitung pecahan, volume bangun ruang, kecepatan, dan pelajari materi IPA!',
  },
  {
    grade: 6,
    imgKey: 'kelas6',
    accentColor: '#A78BFA',
    sideEmojis: ['💯', '📊'],
    speaker: 'kapten',
    narration:
      'Murid Petualang Kelas 6 SD! Taklukkan soal bilangan bulat, lingkaran, rata-rata data, persen, dan IPA!',
  },
];

function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = Math.max(0, Math.min(1, x));
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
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

function drawStudentAdventureFrame(
  ctx: CanvasRenderingContext2D,
  t: number,
  images: Record<string, HTMLImageElement>
) {
  const W = 960;
  const H = 540;
  const sceneIdx = Math.min(GRADE_SCENES.length - 1, Math.floor(t / SCENE_DURATION));
  const localT = t - sceneIdx * SCENE_DURATION;
  const p = Math.min(1, localT / SCENE_DURATION);
  const scene = GRADE_SCENES[sceneIdx];
  const img = images[scene.imgKey];

  // Bright ocean-sky backdrop
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H);
  skyGrad.addColorStop(0, '#0284C7');
  skyGrad.addColorStop(0.6, '#0EA5E9');
  skyGrad.addColorStop(1, '#0369A1');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft tinted cover backdrop of the current grade artwork so side margins harmonize
  ctx.save();
  ctx.globalAlpha = 0.25;
  drawCoverImage(ctx, img, W, H, 1.12, 0, 0);
  ctx.restore();

  // Subtle dark radial vignette around edges
  const vignette = ctx.createRadialGradient(W / 2, H / 2, 180, W / 2, H / 2, 540);
  vignette.addColorStop(0, 'rgba(15, 23, 42, 0)');
  vignette.addColorStop(1, 'rgba(15, 23, 42, 0.45)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // Side floating math/subject icons outside the centered poster (never overlapping artwork)
  ctx.save();
  ctx.font = '40px Apple Color Emoji, Segoe UI Emoji, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const leftY = 210 + Math.sin(t * 2.6) * 16;
  const rightY = 210 + Math.cos(t * 2.6) * 16;
  ctx.fillText(scene.sideEmojis[0], 68, leftY);
  ctx.fillText(scene.sideEmojis[1], W - 68, rightY);
  ctx.fillText('⭐', 68, leftY + 130);
  ctx.fillText('🏆', W - 68, rightY + 130);
  ctx.restore();

  // Centered, uncropped uploaded class artwork with smooth entrance pop + gentle zoom
  const pop = easeOutBack(Math.min(1, localT / 0.45));
  const breathe = 1 + Math.sin(p * Math.PI) * 0.025;
  const scale = pop * breathe;

  if (img && img.complete && img.naturalWidth > 0 && scale > 0.02) {
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const cardH = H - 28;
    const cardW = Math.min(W - 220, cardH * imgRatio);
    const drawH = cardW / imgRatio;

    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);

    // Drop shadow behind poster frame
    drawRoundedRect(ctx, -cardW / 2, -drawH / 2 + 6, cardW, drawH, 22);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fill();

    // Clip and render the exact uploaded class image completely uncropped
    ctx.save();
    drawRoundedRect(ctx, -cardW / 2, -drawH / 2, cardW, drawH, 20);
    ctx.clip();
    ctx.drawImage(img, -cardW / 2, -drawH / 2, cardW, drawH);
    ctx.restore();

    // Crisp glowing accent border around the poster
    drawRoundedRect(ctx, -cardW / 2, -drawH / 2, cardW, drawH, 20);
    ctx.lineWidth = 4;
    ctx.strokeStyle = scene.accentColor;
    ctx.stroke();

    ctx.restore();
  }

  // Twinkling sparkles in side margins
  for (let i = 0; i < 6; i++) {
    const sx = i < 3 ? 34 + i * 32 : W - 34 - (i - 3) * 32;
    const sy = 75 + ((i * 89) % 100);
    const alpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 3.2 + i));
    ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 4 + (i % 2) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentle ocean wave strip at the very bottom edge
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) {
    const waveY = H - 12 + Math.sin(x * 0.028 + t * 3.4) * 4;
    ctx.lineTo(x, waveY);
  }
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fillStyle = 'rgba(2, 132, 199, 0.72)';
  ctx.fill();
  ctx.restore();
}

interface StudentAdventureVideoProps {
  selectedGrade: GradeLevel;
  onSelectGrade?: (grade: GradeLevel) => void;
  onOpenStudentAdventure?: (grade: GradeLevel) => void;
  onOpenGradeQuiz?: (grade: GradeLevel) => void;
}

export const StudentAdventureVideo: React.FC<StudentAdventureVideoProps> = ({
  selectedGrade,
  onSelectGrade,
  onOpenStudentAdventure,
  onOpenGradeQuiz,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imagesRef = useRef<Record<string, HTMLImageElement>>({});

  const [isPlaying, setIsPlaying] = useState(true);
  const [activeSceneIdx, setActiveSceneIdx] = useState(selectedGrade - 1);
  const [narrationOn, setNarrationOn] = useState(false);
  const [isTheater, setIsTheater] = useState(false);

  const timeRef = useRef((selectedGrade - 1) * SCENE_DURATION);
  const lastFrameRef = useRef<number | null>(null);
  const lastSpokenSceneRef = useRef<number>(-1);
  const lastSceneRef = useRef<number>(selectedGrade - 1);

  const currentSceneIdx = activeSceneIdx;

  // Sync preview position when student selects a grade button below
  useEffect(() => {
    const idx = selectedGrade - 1;
    const targetTime = idx * SCENE_DURATION + 0.05;
    timeRef.current = targetTime;
    lastSceneRef.current = idx;
    setActiveSceneIdx(idx);
    lastSpokenSceneRef.current = -1;
  }, [selectedGrade]);

  // Preload the 6 uploaded Kelas 1-6 images once
  useEffect(() => {
    Object.entries(GRADE_IMAGE_URLS).forEach(([key, src]) => {
      const img = new Image();
      img.src = src;
      imagesRef.current[key] = img;
    });
  }, []);

  useEffect(() => {
    if (!narrationOn || !isPlaying) return;
    if (lastSpokenSceneRef.current !== currentSceneIdx) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = GRADE_SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.speaker);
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
          GRADE_SCENES.length - 1,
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
          drawStudentAdventureFrame(ctx, timeRef.current, imagesRef.current);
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
      const sc = GRADE_SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.speaker);
    }
  };

  const handleToggleNarration = () => {
    const next = !narrationOn;
    setNarrationOn(next);
    if (next) {
      lastSpokenSceneRef.current = currentSceneIdx;
      const sc = GRADE_SCENES[currentSceneIdx];
      soundEngine.speak(sc.narration, true, sc.speaker);
    } else {
      soundEngine.stopSpeech();
    }
  };

  const jumpToGrade = (g: GradeLevel) => {
    const idx = g - 1;
    const targetTime = idx * SCENE_DURATION + 0.05;
    timeRef.current = targetTime;
    lastSceneRef.current = idx;
    setActiveSceneIdx(idx);
    onSelectGrade?.(g);
    if (narrationOn) {
      lastSpokenSceneRef.current = idx;
      const sc = GRADE_SCENES[idx];
      soundEngine.speak(sc.narration, true, sc.speaker);
    }
  };

  const activeGrade = GRADE_SCENES[currentSceneIdx].grade;

  const handleOpenThisQuiz = () => {
    if (isTheater) setIsTheater(false);
    onOpenGradeQuiz?.(activeGrade);
  };

  const handleOpenStudentAdventure = () => {
    if (isTheater) setIsTheater(false);
    if (onOpenStudentAdventure) {
      onOpenStudentAdventure(activeGrade);
    } else {
      onOpenGradeQuiz?.(activeGrade);
    }
  };

  const playerContent = (
    <div
      className={`bg-white rounded-2xl overflow-hidden border-2 border-amber-300 shadow-xs flex flex-col h-full ${
        isTheater ? 'w-full max-w-5xl shadow-2xl h-auto' : ''
      }`}
    >
      {/* Top Bar */}
      <div className="px-3 py-2 bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <Film className="w-4 h-4 text-slate-900 shrink-0" aria-hidden="true" />
          <span className="font-display font-extrabold text-xs sm:text-sm truncate">
            Video Petualangan Murid
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="p-1.5 rounded-lg bg-white/85 hover:bg-white text-slate-900 cursor-pointer transition-colors"
            aria-label={isPlaying ? 'Jeda video petualangan murid' : 'Putar video petualangan murid'}
          >
            {isPlaying ? (
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-slate-900" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleNarration}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-colors whitespace-nowrap ${
              narrationOn
                ? 'bg-slate-900 text-amber-300'
                : 'bg-white/85 text-slate-900 hover:bg-white'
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
            className="p-1.5 rounded-lg bg-white/85 hover:bg-white text-slate-900 cursor-pointer transition-colors"
            aria-label={
              isTheater ? 'Keluar layar penuh' : 'Perbesar video petualangan murid'
            }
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
          onClick={handleOpenStudentAdventure}
          title="Klik untuk membuka menu game Murid Petualang (Kelas 1–6 SD)"
          className="w-full h-full block cursor-pointer"
        />

        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            className="absolute inset-0 bg-slate-950/35 flex items-center justify-center cursor-pointer group"
            aria-label="Lanjutkan video petualangan murid"
          >
            <div className="w-14 h-14 rounded-full bg-amber-400 group-hover:bg-amber-300 text-slate-950 flex items-center justify-center shadow-lg border-4 border-white transition-transform group-hover:scale-105">
              <Play className="w-6 h-6 fill-slate-950 ml-0.5" aria-hidden="true" />
            </div>
          </button>
        )}
      </div>

      {/* Quick Grade Chapter Switcher + Direct Quiz Action */}
      <div className="px-3 py-2 bg-amber-50/90 border-t border-amber-200 space-y-2 mt-auto">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-amber-900 whitespace-nowrap">
            Kelas:
          </span>
          <div className="grid grid-cols-6 gap-1 flex-1">
            {GRADE_SCENES.map((s, idx) => {
              const active = currentSceneIdx === idx;
              return (
                <button
                  key={s.grade}
                  type="button"
                  onClick={() => jumpToGrade(s.grade)}
                  className={`py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold transition-colors cursor-pointer tabular-nums truncate px-0.5 ${
                    active
                      ? 'bg-amber-400 text-slate-950 border border-amber-500'
                      : 'bg-white text-slate-700 border border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {s.grade} SD
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenThisQuiz}
          className="w-full py-1.5 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-extrabold text-xs border-b-2 border-amber-500 flex items-center justify-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5 fill-slate-950 shrink-0" aria-hidden="true" />
          <span>Masuk Kuis Kelas {activeGrade} SD</span>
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
        aria-label="Video Petualangan Murid Kelas 1 sampai 6 SD"
      >
        {playerContent}
      </div>
    );
  }

  return playerContent;
};
