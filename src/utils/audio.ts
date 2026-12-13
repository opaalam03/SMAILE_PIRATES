// Audio & Text-to-Speech engine for SMILE – Smart Media Interaktif Layar Edukasi
// Exclusively uses locked per-character expressive Gemini AI voices via /api/tts (no browser speechSynthesis),
// persistent device IndexedDB audio caching, and continuous Pirate Adventure background song with auto-ducking.

import { getCharacterVoiceProfile } from './characterVoices';

const PIRATE_SONG_URL = '/assets/aistudio/LAgu_Bajak_LAut__1__bb5f2cb7.mp3';
const DEFAULT_MUSIC_VOLUME = 0.4;
const TTS_IDB_NAME = 'smile_character_voices_v1';
const TTS_IDB_STORE = 'clips';
const MAX_MEMORY_TTS_CACHE = 180;
const MAX_IDB_TTS_CACHE = 140;

interface CachedTtsAudio {
  bytes: Uint8Array;
  mimeType: string;
}

interface StoredTtsClipRecord {
  key: string;
  mimeType: string;
  buffer: ArrayBuffer;
  updatedAt: number;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function uint8ToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

class PersistentTtsCache {
  private dbPromise: Promise<IDBDatabase | null> | null = null;

  private openDb(): Promise<IDBDatabase | null> {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      return Promise.resolve(null);
    }
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve) => {
      try {
        const req = window.indexedDB.open(TTS_IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(TTS_IDB_STORE)) {
            const store = db.createObjectStore(TTS_IDB_STORE, { keyPath: 'key' });
            store.createIndex('updatedAt', 'updatedAt', { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return this.dbPromise;
  }

  public async get(key: string): Promise<CachedTtsAudio | null> {
    const db = await this.openDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(TTS_IDB_STORE, 'readonly');
        const req = tx.objectStore(TTS_IDB_STORE).get(key);
        req.onsuccess = () => {
          const rec = req.result as StoredTtsClipRecord | undefined;
          if (!rec?.buffer) {
            resolve(null);
            return;
          }
          resolve({
            bytes: new Uint8Array(rec.buffer),
            mimeType: rec.mimeType || 'audio/wav',
          });
        };
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  public async set(key: string, entry: CachedTtsAudio): Promise<void> {
    const db = await this.openDb();
    if (!db) return;
    try {
      const tx = db.transaction(TTS_IDB_STORE, 'readwrite');
      const store = tx.objectStore(TTS_IDB_STORE);
      const record: StoredTtsClipRecord = {
        key,
        mimeType: entry.mimeType || 'audio/wav',
        buffer: uint8ToArrayBuffer(entry.bytes),
        updatedAt: Date.now(),
      };
      store.put(record);

      const countReq = store.count();
      countReq.onsuccess = () => {
        const total = countReq.result;
        if (total > MAX_IDB_TTS_CACHE) {
          const excess = total - MAX_IDB_TTS_CACHE;
          let removed = 0;
          const idx = store.index('updatedAt');
          const cursorReq = idx.openCursor();
          cursorReq.onsuccess = () => {
            const cursor = cursorReq.result;
            if (cursor && removed < excess) {
              cursor.delete();
              removed += 1;
              cursor.continue();
            }
          };
        }
      };
    } catch {
      // Ignore storage quota or private-browsing restrictions
    }
  }
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private contextPrimed = false;
  private bgAudio: HTMLAudioElement | null = null;
  private voiceAudio: HTMLAudioElement | null = null;
  private voiceObjectUrl: string | null = null;
  private ttsSourceNode: AudioBufferSourceNode | null = null;
  private ttsAbortController: AbortController | null = null;
  private ttsRequestId = 0;
  private ttsCache = new Map<string, CachedTtsAudio>();
  private persistentCache = new PersistentTtsCache();
  private inFlightRequests = new Map<string, Promise<CachedTtsAudio | null>>();
  private unlockListenersAttached = false;
  private pendingGestureVoice: (() => void) | null = null;

  private isMusicPlaying = false;
  private isSpeaking = false;
  private voiceEnabled = true;
  private sfxEnabled = true;
  private musicEnabled = true;
  private musicVolume = DEFAULT_MUSIC_VOLUME;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx && this.ctx.state === 'running' && !this.contextPrimed) {
            this.primeSilentBuffer(this.ctx);
          }
        })
        .catch(() => {});
    } else if (this.ctx && this.ctx.state === 'running' && !this.contextPrimed) {
      this.primeSilentBuffer(this.ctx);
    }
    return this.ctx;
  }

  private primeSilentBuffer(ctx: AudioContext) {
    try {
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      this.contextPrimed = true;
    } catch {
      // Ignore browser restriction
    }
  }

  private getEffectiveMusicVolume(): number {
    const base = Math.min(1, Math.max(0, this.musicVolume));
    if (!this.isSpeaking) return base;
    if (base <= 0) return 0;
    return Math.min(base, Math.max(0.03, base * 0.28));
  }

  private ensureBgAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.bgAudio) {
      const audio = new Audio(PIRATE_SONG_URL);
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = this.getEffectiveMusicVolume();
      this.bgAudio = audio;
    }
    return this.bgAudio;
  }

  private updateMusicDucking(speakingNow: boolean) {
    this.isSpeaking = speakingNow;
    if (this.bgAudio) {
      this.bgAudio.volume = this.getEffectiveMusicVolume();
    }
  }

  private attachGestureUnlock() {
    if (typeof window === 'undefined' || this.unlockListenersAttached) return;
    this.unlockListenersAttached = true;

    const tryUnlock = () => {
      this.ensureContext();
      if (this.pendingGestureVoice) {
        const replay = this.pendingGestureVoice;
        this.pendingGestureVoice = null;
        replay();
      }
      if (this.musicEnabled && !this.isMusicPlaying) {
        this.tryPlayBgAudio();
      }
      if ((this.isMusicPlaying || !this.musicEnabled) && !this.pendingGestureVoice) {
        cleanup();
      }
    };

    const cleanup = () => {
      window.removeEventListener('pointerdown', tryUnlock);
      window.removeEventListener('keydown', tryUnlock);
      window.removeEventListener('touchstart', tryUnlock);
      this.unlockListenersAttached = false;
    };

    window.addEventListener('pointerdown', tryUnlock, { passive: true });
    window.addEventListener('keydown', tryUnlock, { passive: true });
    window.addEventListener('touchstart', tryUnlock, { passive: true });
  }

  private tryPlayBgAudio() {
    if (!this.musicEnabled) return;
    const audio = this.ensureBgAudio();
    if (!audio) return;

    audio.volume = this.getEffectiveMusicVolume();
    if (!audio.paused) {
      this.isMusicPlaying = true;
      return;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          this.isMusicPlaying = true;
        })
        .catch(() => {
          // Browser blocked autoplay until first user interaction
          this.isMusicPlaying = false;
          this.attachGestureUnlock();
        });
    } else {
      this.isMusicPlaying = true;
    }
  }

  public setMusicVolume(volume: number) {
    const clamped = Math.min(1, Math.max(0, Number.isFinite(volume) ? volume : DEFAULT_MUSIC_VOLUME));
    this.musicVolume = clamped;
    if (this.bgAudio) {
      this.bgAudio.volume = this.getEffectiveMusicVolume();
    }
    if (clamped > 0 && this.musicEnabled && !this.isMusicPlaying) {
      this.tryPlayBgAudio();
    }
  }

  public syncSettings(settings: {
    voiceEnabled: boolean;
    musicEnabled: boolean;
    musicVolume?: number;
    sfxEnabled: boolean;
  }) {
    this.voiceEnabled = settings.voiceEnabled;
    this.sfxEnabled = settings.sfxEnabled;
    this.musicEnabled = settings.musicEnabled;
    if (typeof settings.musicVolume === 'number') {
      this.musicVolume = Math.min(1, Math.max(0, settings.musicVolume));
    }

    if (this.bgAudio) {
      this.bgAudio.volume = this.getEffectiveMusicVolume();
    }

    if (settings.musicEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }

    if (!this.voiceEnabled) {
      this.stopSpeech();
    }
  }

  private releaseVoiceObjectUrl() {
    if (this.voiceObjectUrl) {
      URL.revokeObjectURL(this.voiceObjectUrl);
      this.voiceObjectUrl = null;
    }
  }

  public stopSpeech() {
    this.ttsRequestId++;
    this.pendingGestureVoice = null;

    if (this.ttsAbortController) {
      this.ttsAbortController.abort();
      this.ttsAbortController = null;
    }

    if (this.ttsSourceNode) {
      try {
        this.ttsSourceNode.onended = null;
        this.ttsSourceNode.stop();
        this.ttsSourceNode.disconnect();
      } catch {
        // Ignore already-stopped AudioBufferSourceNode
      }
      this.ttsSourceNode = null;
    }

    if (this.voiceAudio) {
      this.voiceAudio.onended = null;
      this.voiceAudio.onerror = null;
      this.voiceAudio.pause();
      this.voiceAudio.removeAttribute('src');
      this.voiceAudio.load();
    }
    this.releaseVoiceObjectUrl();

    this.updateMusicDucking(false);
  }

  private async playWithHtmlAudioBlob(
    cached: CachedTtsAudio,
    requestId: number
  ): Promise<void> {
    if (this.ttsRequestId !== requestId) return;

    if (!this.voiceAudio) {
      this.voiceAudio = new Audio();
    }
    const audio = this.voiceAudio;
    this.releaseVoiceObjectUrl();
    const blobBytes = new Uint8Array(cached.bytes.byteLength);
    blobBytes.set(cached.bytes);
    const blob = new Blob([blobBytes], { type: cached.mimeType || 'audio/wav' });
    const objectUrl = URL.createObjectURL(blob);
    this.voiceObjectUrl = objectUrl;
    audio.src = objectUrl;
    this.updateMusicDucking(true);

    audio.onended = () => {
      if (this.ttsRequestId === requestId) {
        this.releaseVoiceObjectUrl();
        this.updateMusicDucking(false);
      }
    };
    audio.onerror = () => {
      if (this.ttsRequestId === requestId) {
        this.releaseVoiceObjectUrl();
        this.updateMusicDucking(false);
      }
    };

    try {
      await audio.play();
    } catch (err) {
      if (this.ttsRequestId !== requestId) return;
      this.updateMusicDucking(false);
      const isBlockedAutoplay =
        err instanceof DOMException && err.name === 'NotAllowedError';
      if (isBlockedAutoplay) {
        this.pendingGestureVoice = () => {
          if (this.ttsRequestId === requestId) {
            void this.playCachedTtsAudio(cached, requestId);
          }
        };
        this.attachGestureUnlock();
      } else {
        this.releaseVoiceObjectUrl();
      }
    }
  }

  private async playCachedTtsAudio(
    cached: CachedTtsAudio,
    requestId: number
  ): Promise<void> {
    if (this.ttsRequestId !== requestId) return;

    const ctx = this.ensureContext();
    if (ctx) {
      try {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        if (this.ttsRequestId !== requestId) return;
        if (ctx.state === 'running') {
          const decoded = await ctx.decodeAudioData(uint8ToArrayBuffer(cached.bytes));
          if (this.ttsRequestId !== requestId) return;
          const source = ctx.createBufferSource();
          source.buffer = decoded;
          source.connect(ctx.destination);
          this.ttsSourceNode = source;
          this.updateMusicDucking(true);
          source.onended = () => {
            if (this.ttsRequestId === requestId) {
              this.ttsSourceNode = null;
              this.updateMusicDucking(false);
            }
          };
          source.start(0);
          return;
        }
      } catch {
        // Fall through to HTMLAudio Blob player cleanly
      }
    }

    await this.playWithHtmlAudioBlob(cached, requestId);
  }

  private rememberInMemory(cacheKey: string, entry: CachedTtsAudio) {
    if (this.ttsCache.size >= MAX_MEMORY_TTS_CACHE) {
      const oldest = this.ttsCache.keys().next().value;
      if (oldest) this.ttsCache.delete(oldest);
    }
    this.ttsCache.set(cacheKey, entry);
  }

  private async fetchCharacterAudioWithRetry(
    text: string,
    characterId: string,
    signal: AbortSignal
  ): Promise<CachedTtsAudio | null> {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      if (signal.aborted) return null;
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, character: characterId }),
          signal,
        });
        if (res.ok) {
          const data = (await res.json()) as {
            audioBase64?: string;
            mimeType?: string;
          };
          if (!data?.audioBase64) return null;
          return {
            bytes: base64ToUint8Array(data.audioBase64),
            mimeType: data.mimeType || 'audio/wav',
          };
        }
        // Only retry transient failures; skip 400/503 config errors
        if (res.status === 400 || res.status === 503 || attempt === 1) {
          return null;
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return null;
        }
        if (attempt === 1) {
          return null;
        }
      }
      await new Promise((r) => window.setTimeout(r, 450));
    }
    return null;
  }

  private resolveCharacterAudio(
    cacheKey: string,
    text: string,
    characterId: string,
    signal: AbortSignal
  ): Promise<CachedTtsAudio | null> {
    const existingFlight = this.inFlightRequests.get(cacheKey);
    if (existingFlight) return existingFlight;

    const promise = (async () => {
      const persisted = await this.persistentCache.get(cacheKey);
      if (persisted) {
        this.rememberInMemory(cacheKey, persisted);
        return persisted;
      }
      if (signal.aborted) return null;
      const fetched = await this.fetchCharacterAudioWithRetry(
        text,
        characterId,
        signal
      );
      if (fetched) {
        this.rememberInMemory(cacheKey, fetched);
        void this.persistentCache.set(cacheKey, fetched);
      }
      return fetched;
    })().finally(() => {
      this.inFlightRequests.delete(cacheKey);
    });

    this.inFlightRequests.set(cacheKey, promise);
    return promise;
  }

  public speak(
    text: string,
    forceOrOptions: boolean | { force?: boolean; character?: string } = false,
    characterArg?: string
  ) {
    if (typeof window === 'undefined') return;
    const force =
      typeof forceOrOptions === 'boolean'
        ? forceOrOptions
        : Boolean(forceOrOptions?.force);
    const requestedCharacter =
      typeof forceOrOptions === 'object'
        ? forceOrOptions?.character ?? characterArg
        : characterArg;
    const profile = getCharacterVoiceProfile(requestedCharacter);

    if (!this.voiceEnabled && !force) return;

    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    // Unlock Web Audio synchronously inside user gesture before any async fetch
    this.ensureContext();
    this.attachGestureUnlock();

    this.stopSpeech();
    const requestId = this.ttsRequestId;

    // Keep background pirate music playing once user triggers a click/speak action
    if (this.musicEnabled && !this.isMusicPlaying) {
      this.tryPlayBgAudio();
    }

    const cacheKey = `${profile.id}::${cleanText}`;
    const cachedAudio = this.ttsCache.get(cacheKey);
    if (cachedAudio) {
      void this.playCachedTtsAudio(cachedAudio, requestId);
      return;
    }

    const controller = new AbortController();
    this.ttsAbortController = controller;

    void this.resolveCharacterAudio(
      cacheKey,
      cleanText,
      profile.id,
      controller.signal
    ).then((entry) => {
      if (this.ttsRequestId !== requestId || !entry) return;
      void this.playCachedTtsAudio(entry, requestId);
    });
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0
  ) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    if (this.musicEnabled && !this.isMusicPlaying) {
      this.tryPlayBgAudio();
    }
    this.playTone(520, 0.07, 'triangle', 0.07);
  }

  public playCorrect() {
    this.playTone(523.25, 0.14, 'triangle', 0.12, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.12, 0.09);
    this.playTone(783.99, 0.18, 'sine', 0.13, 0.18);
    this.playTone(1046.5, 0.28, 'sine', 0.12, 0.27);
  }

  public playEncourage() {
    this.playTone(392.0, 0.16, 'sine', 0.09, 0);
    this.playTone(349.23, 0.22, 'sine', 0.08, 0.14);
  }

  public playSail() {
    if (this.musicEnabled && !this.isMusicPlaying) {
      this.tryPlayBgAudio();
    }
    this.playTone(392, 0.18, 'triangle', 0.09, 0);
    this.playTone(493.88, 0.18, 'triangle', 0.09, 0.12);
    this.playTone(587.33, 0.26, 'sine', 0.1, 0.24);
  }

  public playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
    const times = [0, 0.12, 0.24, 0.36, 0.54, 0.68];
    const durs = [0.12, 0.12, 0.12, 0.18, 0.12, 0.45];
    notes.forEach((n, idx) => {
      this.playTone(n, durs[idx], 'triangle', 0.14, times[idx]);
    });
  }

  public startMusic() {
    if (typeof window === 'undefined') return;
    this.musicEnabled = true;
    this.tryPlayBgAudio();
  }

  public stopMusic() {
    this.isMusicPlaying = false;
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
  }
}

export const soundEngine = new SoundEngine();
