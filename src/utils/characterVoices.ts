import type { CharacterId } from '../types';

export type VoiceCharacterId = CharacterId | 'ibu_guru';

export interface CharacterVoiceProfile {
  readonly id: VoiceCharacterId;
  readonly label: string;
  readonly geminiVoiceName: 'Charon' | 'Fenrir' | 'Orus' | 'Aoede' | 'Puck' | 'Zephyr' | 'Kore';
  readonly geminiStyle: string;
}

export const CHARACTER_VOICE_PROFILES: Readonly<Record<VoiceCharacterId, CharacterVoiceProfile>> = Object.freeze({
  kapten: Object.freeze({
    id: 'kapten',
    label: 'Kapten Daeng Opa',
    geminiVoiceName: 'Charon',
    geminiStyle:
      'Charismatic, warm, grandfatherly Indonesian pirate captain (Kapten Daeng Opa) telling joyful adventure stories to elementary school kids. Rich mature baritone, hearty smile, lively natural Indonesian phrasing, warm encouragement, never flat or robotic.',
  }),
  angkatan_laut: Object.freeze({
    id: 'angkatan_laut',
    label: 'Komandan Samudra',
    geminiVoiceName: 'Fenrir',
    geminiStyle:
      'Brave, heroic, spirited Indonesian naval commander (Komandan Samudra) rallying young ocean guardians. Confident steady masculine voice with upbeat inspiring Indonesian intonation, friendly and decisive, never stiff or robotic.',
  }),
  suku_pribumi: Object.freeze({
    id: 'suku_pribumi',
    label: 'Tetua Rimba',
    geminiVoiceName: 'Orus',
    geminiStyle:
      'Wise, gentle, soulful Indonesian forest guardian elder (Tetua Rimba) sharing nature wisdom with children. Calm, melodic, deeply reassuring storytelling tone in natural warm Indonesian, unhurried and expressive, never robotic.',
  }),
  luna: Object.freeze({
    id: 'luna',
    label: 'Luna',
    geminiVoiceName: 'Aoede',
    geminiStyle:
      'Bright, sweet, enthusiastic Indonesian pirate girl (Luna) who loves reading and helping friends. Clear, cheerful, affectionate young feminine voice with natural sparkling Indonesian inflection, never flat or robotic.',
  }),
  bimo: Object.freeze({
    id: 'bimo',
    label: 'Bimo',
    geminiVoiceName: 'Puck',
    geminiStyle:
      'Playful, witty, energetic Indonesian boy adventurer (Bimo) who loves math puzzles and games. Animated, curious, upbeat youthful voice with natural smiling Indonesian rhythm, never stiff or robotic.',
  }),
  sulo: Object.freeze({
    id: 'sulo',
    label: 'Sulo',
    geminiVoiceName: 'Zephyr',
    geminiStyle:
      'Crisp, cheeky, cheerful clever parrot companion (Sulo) cheering kids on from the mast. Light, lively, expressive high-spirited voice with playful Indonesian cadence, never monotone or robotic.',
  }),
  ibu_guru: Object.freeze({
    id: 'ibu_guru',
    label: 'Ibu Guru SMILE',
    geminiVoiceName: 'Kore',
    geminiStyle:
      'Warm, smiling, affectionate Indonesian elementary school teacher speaking gentle, clear, expressive storytelling Indonesian to children, never stiff or robotic.',
  }),
});

export function resolveVoiceCharacterId(raw?: unknown): VoiceCharacterId {
  if (typeof raw === 'string' && raw in CHARACTER_VOICE_PROFILES) {
    return raw as VoiceCharacterId;
  }
  return 'kapten';
}

export function getCharacterVoiceProfile(character?: unknown): CharacterVoiceProfile {
  return CHARACTER_VOICE_PROFILES[resolveVoiceCharacterId(character)];
}
