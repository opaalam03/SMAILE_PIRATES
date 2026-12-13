import React, { useState } from 'react';
import { IslandId } from '../types';

export const ISLAND_CARD_IMAGES: Record<IslandId, { src: string; alt: string }> = {
  rimba: {
    src: '/assets/aistudio/Pulau_Air_Terjun_751e3da0.png',
    alt: 'Pulau Air Terjun',
  },
  huruf: {
    src: '/assets/aistudio/Pulau_Mercusuar_8a2e6cd3.png',
    alt: 'Pulau Mercusuar',
  },
  angka: {
    src: '/assets/aistudio/Pulau_Harta_Karun_04ec24f0.png',
    alt: 'Pulau Harta Karun',
  },
  warna: {
    src: '/assets/aistudio/Pulau_Gunung_Api_fd1763a1.png',
    alt: 'Pulau Gunung Api',
  },
  misteri: {
    src: '/assets/aistudio/Pulau_Rahasia_a5ad7f94.png',
    alt: 'Pulau Rahasia',
  },
};

interface IslandIllustrationProps {
  islandId: IslandId;
  selected?: boolean;
  completed?: boolean;
  compact?: boolean;
}

export const IslandIllustration: React.FC<IslandIllustrationProps> = ({
  islandId,
  compact = false,
}) => {
  const [imgError, setImgError] = useState(false);
  const meta = ISLAND_CARD_IMAGES[islandId];

  if (imgError) {
    return (
      <div
        className={`w-full flex items-center justify-center bg-sky-100 text-3xl ${
          compact ? 'aspect-[16/10]' : 'aspect-[3/2]'
        }`}
        aria-hidden="true"
      >
        🏝️
      </div>
    );
  }

  return (
    <img
      src={meta.src}
      alt={meta.alt}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`w-full object-cover object-center block ${
        compact ? 'aspect-[16/10]' : 'aspect-[3/2]'
      }`}
    />
  );
};
