import React, { useState } from 'react';
import { SMILE_LOGO_IMAGE } from '../data/curriculum';
import { PageView } from '../types';

interface TopBarProps {
  currentView: PageView;
  playModeSource?: 'sd_quiz' | 'island';
  adminPendingCount?: number;
  onNavigate: (view: PageView) => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  playModeSource = 'sd_quiz',
  adminPendingCount = 0,
  onNavigate,
}) => {
  const [logoError, setLogoError] = useState(false);

  const navItems: { view: PageView; label: string }[] = [
    { view: 'home', label: 'Beranda' },
    { view: 'student_adventure', label: 'Murid Petualang' },
    { view: 'map', label: 'Peta Pulau' },
    { view: 'games', label: 'Game Smile' },
    { view: 'awards', label: 'Penghargaan' },
    { view: 'guide', label: 'Panduan' },
    { view: 'teacher', label: 'Guru' },
  ];

  const isNavItemActive = (view: PageView): boolean => {
    if (currentView === view) return true;
    if (currentView === 'play') {
      return playModeSource === 'sd_quiz'
        ? view === 'student_adventure'
        : view === 'map';
    }
    return false;
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 sm:gap-4">
        {/* Zone 1: Top-left Uploaded SMILE Logo + Brand Name */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 rounded-lg text-left"
          aria-label="Beranda SMILE – Smart Media Interaktif Layar Edukasi - Pirates"
        >
          {!logoError ? (
            <img
              src={SMILE_LOGO_IMAGE}
              alt="Logo SMILE – Smart Media Interaktif Layar Edukasi - Pirates"
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
              className="h-11 sm:h-12 w-auto max-w-[115px] object-contain shrink-0"
            />
          ) : (
            <span className="text-2xl font-extrabold tracking-tight text-sky-700 whitespace-nowrap">
              SMILE
            </span>
          )}
          <div className="leading-tight min-w-0">
            <span className="block font-display font-extrabold text-[11px] sm:text-xs text-sky-800 leading-snug max-w-[210px] sm:max-w-none">
              Smart Media Interaktif Layar Edukasi - Pirates
            </span>
          </div>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden lg:flex items-center gap-3.5 xl:gap-5 text-xs xl:text-sm font-semibold text-slate-600"
        >
          {navItems.map((item) => {
            const active = isNavItemActive(item.view);
            const showBadge = item.view === 'teacher' && adminPendingCount > 0;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => onNavigate(item.view)}
                className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 ${
                  active
                    ? 'text-sky-700 border-sky-600'
                    : 'text-slate-600 border-transparent hover:text-sky-700 hover:border-sky-200'
                }`}
              >
                <span>{item.label}</span>
                {showBadge && (
                  <span
                    title={`${adminPendingCount} laporan top-up menunggu persetujuan Admin`}
                    className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold leading-none animate-pulse"
                  >
                    {adminPendingCount > 99 ? '99+' : adminPendingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile & tablet compact navigation row */}
      <nav
        aria-label="Navigasi Seluler"
        className="flex lg:hidden items-center gap-1 overflow-x-auto border-t border-sky-100 bg-sky-50/80 px-2 py-1.5"
      >
        {navItems.map((item) => {
          const active = isNavItemActive(item.view);
          const showBadge = item.view === 'teacher' && adminPendingCount > 0;
          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onNavigate(item.view)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer inline-flex items-center gap-1 ${
                active
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-700 hover:bg-sky-100'
              }`}
            >
              <span>{item.label}</span>
              {showBadge && (
                <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-extrabold leading-none">
                  {adminPendingCount > 99 ? '99+' : adminPendingCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
