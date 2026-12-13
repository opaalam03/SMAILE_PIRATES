import React, { useState } from 'react';
import { CHARACTER_INFO } from '../data/curriculum';
import { CharacterId } from '../types';

interface CharacterAvatarProps {
  character: CharacterId;
  size?: 'sm' | 'md' | 'lg';
  jumping?: boolean;
  className?: string;
}

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  character,
  size = 'md',
  jumping = false,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const info = CHARACTER_INFO[character];

  const dims =
    size === 'lg'
      ? 'w-20 h-20 sm:w-24 sm:h-24'
      : size === 'sm'
      ? 'w-12 h-12'
      : 'w-16 h-16 sm:w-20 sm:h-20';

  return (
    <div
      className={`relative shrink-0 rounded-2xl overflow-hidden border-2 border-amber-300 shadow-sm ${info.accentBg} ${dims} ${
        jumping ? 'animate-captain-jump' : ''
      } ${className}`}
    >
      {!imgError ? (
        <img
          src={info.image}
          alt={info.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center p-1 text-center">
          <span className="text-2xl" aria-hidden="true">
            {character === 'kapten'
              ? '🏴‍☠️'
              : character === 'luna'
              ? '📖'
              : character === 'bimo'
              ? '🪙'
              : character === 'angkatan_laut'
              ? '⚓'
              : character === 'suku_pribumi'
              ? '🌿'
              : '🦜'}
          </span>
          <span className={`text-[10px] font-bold leading-tight ${info.accentText}`}>
            {info.name}
          </span>
        </div>
      )}
    </div>
  );
};
