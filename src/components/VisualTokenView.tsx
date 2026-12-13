import React from 'react';
import { VisualToken } from '../types';

interface VisualTokenViewProps {
  token: VisualToken;
  className?: string;
}

export const VisualTokenView: React.FC<VisualTokenViewProps> = ({
  token,
  className = '',
}) => {
  const sizeClass =
    token.size === 'lg'
      ? 'w-20 h-20 text-5xl'
      : token.size === 'sm'
      ? 'w-9 h-9 text-2xl'
      : 'w-12 h-12 text-3xl';

  if (token.type === 'coin') {
    const dim = token.size === 'lg' ? 68 : token.size === 'sm' ? 32 : 42;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        className={`inline-block shrink-0 drop-shadow-sm ${className}`}
        aria-label="Koin Emas"
      >
        <circle cx="24" cy="24" r="21" fill="#F59E0B" stroke="#B45309" strokeWidth="3" />
        <circle cx="24" cy="24" r="15" fill="#FCD34D" stroke="#D97706" strokeWidth="2" />
        <path
          d="M24 14L26.9 20.1L33.5 21L28.7 25.6L29.9 32.2L24 29L18.1 32.2L19.3 25.6L14.5 21L21.1 20.1Z"
          fill="#B45309"
        />
      </svg>
    );
  }

  if (token.type === 'star') {
    const dim = token.size === 'lg' ? 72 : token.size === 'sm' ? 34 : 46;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        className={`inline-block shrink-0 drop-shadow-sm ${className}`}
        aria-label="Bintang"
      >
        <path
          d="M24 4L29.8 16.2L43.2 18L33.4 27.4L35.9 40.8L24 34.4L12.1 40.8L14.6 27.4L4.8 18L18.2 16.2Z"
          fill="#FBBF24"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (token.type === 'fish') {
    const dim = token.size === 'lg' ? 68 : token.size === 'sm' ? 34 : 44;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        className={`inline-block shrink-0 drop-shadow-sm ${className}`}
        aria-label="Ikan"
      >
        <path
          d="M36 24C36 16 26 11 16 14C12 15.2 9 18.5 7 24C9 29.5 12 32.8 16 34C26 37 36 32 36 24Z"
          fill="#0EA5E9"
          stroke="#0369A1"
          strokeWidth="2.5"
        />
        <path
          d="M35 24L44 16V32L35 24Z"
          fill="#38BDF8"
          stroke="#0369A1"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <circle cx="15" cy="22" r="2.5" fill="#0F172A" />
        <circle cx="14.3" cy="21.3" r="0.9" fill="#FFFFFF" />
      </svg>
    );
  }

  if (token.type === 'apple') {
    const dim = token.size === 'lg' ? 68 : token.size === 'sm' ? 34 : 44;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        className={`inline-block shrink-0 drop-shadow-sm ${className}`}
        aria-label="Apel"
      >
        <path
          d="M24 14C18 11 10 15 10 24C10 34 17 42 22 42C23.4 42 24 41 24 41C24 41 24.6 42 26 42C31 42 38 34 38 24C38 15 30 11 24 14Z"
          fill="#EF4444"
          stroke="#991B1B"
          strokeWidth="2.5"
        />
        <path d="M24 14C24 9 27 6 30 6" stroke="#78350F" strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M24 11C28 7 34 8 34 12C30 14 26 13 24 11Z" fill="#22C55E" />
      </svg>
    );
  }

  if (token.type === 'coconut') {
    const dim = token.size === 'lg' ? 68 : token.size === 'sm' ? 34 : 44;
    return (
      <svg
        width={dim}
        height={dim}
        viewBox="0 0 48 48"
        className={`inline-block shrink-0 drop-shadow-sm ${className}`}
        aria-label="Kelapa"
      >
        <circle cx="24" cy="26" r="16" fill="#78350F" stroke="#451A03" strokeWidth="2.5" />
        <circle cx="20" cy="20" r="2" fill="#451A03" />
        <circle cx="26" cy="20" r="2" fill="#451A03" />
        <circle cx="23" cy="25" r="2" fill="#451A03" />
        <path d="M20 11C22 7 27 7 29 11" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (token.type === 'shape') {
    const dim = token.size === 'lg' ? 96 : token.size === 'sm' ? 40 : 60;
    const fill = token.color || '#0284C7';
    if (token.shape === 'circle') {
      return (
        <svg width={dim} height={dim} viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-label="Lingkaran">
          <circle cx="32" cy="32" r="26" fill={fill} stroke="#0F172A" strokeWidth="2.5" strokeOpacity="0.18" />
        </svg>
      );
    }
    if (token.shape === 'square') {
      return (
        <svg width={dim} height={dim} viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-label="Persegi">
          <rect x="9" y="9" width="46" height="46" rx="6" fill={fill} stroke="#0F172A" strokeWidth="2.5" strokeOpacity="0.18" />
        </svg>
      );
    }
    if (token.shape === 'triangle') {
      return (
        <svg width={dim} height={dim} viewBox="0 0 64 64" className={`inline-block shrink-0 ${className}`} aria-label="Segitiga">
          <polygon points="32,8 56,54 8,54" fill={fill} stroke="#0F172A" strokeWidth="2.5" strokeOpacity="0.18" strokeLinejoin="round" />
        </svg>
      );
    }
    if (token.shape === 'rectangle') {
      return (
        <svg width={dim * 1.25} height={dim} viewBox="0 0 80 64" className={`inline-block shrink-0 ${className}`} aria-label="Persegi Panjang">
          <rect x="6" y="13" width="68" height="38" rx="6" fill={fill} stroke="#0F172A" strokeWidth="2.5" strokeOpacity="0.18" />
        </svg>
      );
    }
  }

  return (
    <span
      className={`inline-flex items-center justify-center leading-none select-none ${sizeClass} ${className}`}
      role="img"
      aria-label={token.label || 'Ilustrasi'}
    >
      {token.emoji || '⭐'}
    </span>
  );
};
