/**
 * lessonAudio.js
 *
 * Dźwięki działają na WSZYSTKICH platformach bez żadnych plików audio:
 *  - Web:           Web Audio API — generuje tony przez oscylatory
 *  - iOS / Android: generuje plik WAV w pamięci podręcznej i gra przez expo-av
 *
 * Wywołaj preloadSounds() w App.js (lub RootLayout) żeby wczytać
 * dźwięki przed pierwszym użyciem — eliminuje opóźnienie przy pierwszym play.
 */

import { Platform } from 'react-native';

// ── WAV generator (pure JS, działa na każdej platformie) ─────────────────────

/**
 * Buduje nagłówek + próbki PCM i zwraca Uint8Array z plikiem WAV.
 * frequency  — Hz tonu bazowego
 * durationMs — długość w ms
 * shape      — 'ok' | 'no' | 'win' | 'tap' — kształt obwiedni
 */
function buildWav(notes, totalMs) {
  const SR = 22050;
  const totalSamples = Math.floor(SR * totalMs / 1000);
  const buf  = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buf);

  function str(off, s) { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); }
  str(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  str(8, 'WAVE');
  str(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);   // PCM
  view.setUint16(22, 1, true);   // mono
  view.setUint32(24, SR, true);
  view.setUint32(28, SR * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  str(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  // Każda nuta gra od startMs do startMs+durationMs, nakładają się płynnie
  for (let i = 0; i < totalSamples; i++) {
    const tMs = (i / SR) * 1000;
    let sample = 0;
    for (const { freq, startMs, durationMs, vol = 0.5, decay = 8 } of notes) {
      if (tMs < startMs || tMs > startMs + durationMs) continue;
      const t   = (tMs - startMs) / 1000;
      const env = Math.exp(-t * decay) * vol;
      sample += Math.sin(2 * Math.PI * freq * t) * env * 32767;
    }
    view.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, Math.round(sample))), true);
  }

  return new Uint8Array(buf);
}

function uint8ToBase64(bytes) {
  let s = '';
  // chunk by 8192 to avoid stack overflow on long arrays
  for (let i = 0; i < bytes.length; i += 8192) {
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(s);
}

// Definicje dźwięków (nuty, czasy w ms)
const SOUNDS = {
  ok: {
    totalMs: 380,
    notes: [
      { freq: 523, startMs: 0,   durationMs: 180, vol: 0.45, decay: 7 },  // C5
      { freq: 659, startMs: 130, durationMs: 250, vol: 0.50, decay: 5 },  // E5
    ],
  },
  no: {
    totalMs: 420,
    notes: [
      { freq: 220, startMs: 0,   durationMs: 200, vol: 0.30, decay: 5 },  // A3
      { freq: 185, startMs: 160, durationMs: 260, vol: 0.28, decay: 5 },  // F#3
    ],
  },
  win: {
    totalMs: 700,
    notes: [
      { freq: 523,  startMs: 0,   durationMs: 150, vol: 0.45, decay: 6 },  // C5
      { freq: 659,  startMs: 120, durationMs: 150, vol: 0.48, decay: 6 },  // E5
      { freq: 784,  startMs: 240, durationMs: 150, vol: 0.50, decay: 6 },  // G5
      { freq: 1047, startMs: 360, durationMs: 340, vol: 0.55, decay: 3 },  // C6
    ],
  },
  tap: {
    totalMs: 80,
    notes: [
      { freq: 440, startMs: 0, durationMs: 80, vol: 0.20, decay: 20 },  // A4 pop
    ],
  },
};

// ── Web Audio API (web) ───────────────────────────────────────────────────────

function webTone(soundKey) {
  if (typeof window === 'undefined') return;
  const Ctx = window.AudioContext || (/** @type {any} */ (window)).webkitAudioContext;
  if (!Ctx) return;
  try {
    const ctx = new Ctx();
    const { notes } = SOUNDS[soundKey];
    notes.forEach(({ freq, startMs, durationMs, vol = 0.45 }) => {
      const t0   = ctx.currentTime + startMs / 1000;
      const dur  = durationMs / 1000;
      const osc  = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    });
  } catch (_) {}
}

// ── expo-audio (native) ───────────────────────────────────────────────────────

let avReady = false;
const nativeCache = {};  // key → expo-audio player

async function initAv() {
  if (avReady) return;
  try {
    const { setAudioModeAsync } = require('expo-audio');
    await setAudioModeAsync({ playsInSilentModeIOS: true });
    avReady = true;
  } catch (_) {}
}

async function buildNativeSound(key) {
  const { createAudioPlayer } = require('expo-audio');
  const { FileSystem } = require('expo-file-system');

  const def   = SOUNDS[key];
  const bytes = buildWav(def.notes, def.totalMs);
  const b64   = uint8ToBase64(bytes);
  const path  = `${FileSystem.cacheDirectory}spina_${key}.wav`;

  await FileSystem.writeAsStringAsync(path, b64, {
    encoding: FileSystem.EncodingType.Base64,
  });

  return createAudioPlayer({ uri: path });
}

async function nativePlay(key) {
  try {
    await initAv();
    if (!nativeCache[key]) {
      nativeCache[key] = await buildNativeSound(key);
    }
    const player = nativeCache[key];
    player.seekTo(0);
    player.play();
  } catch (_) {}
}

// ── Preload (opcjonalne, eliminuje opóźnienie przy pierwszym dźwięku) ─────────

/**
 * Wywołaj raz przy starcie aplikacji (np. w App.js):
 *   import { preloadSounds } from './lesson/lessonAudio';
 *   useEffect(() => { preloadSounds(); }, []);
 */
export function preloadSounds() {
  if (Platform.OS === 'web') return;
  initAv().then(() => {
    ['ok', 'no', 'win', 'tap'].forEach(k =>
      buildNativeSound(k).then(s => { nativeCache[k] = s; }).catch(() => {}),
    );
  });
}

// ── Publiczne funkcje ─────────────────────────────────────────────────────────

/** Dobra odpowiedź — dwa wznoszące tony (C5 → E5) */
export const playOk = () => {
  Platform.OS === 'web' ? webTone('ok') : nativePlay('ok');
};

/** Błędna odpowiedź — dwa opadające tony (A3 → F#3) */
export const playNo = () => {
  Platform.OS === 'web' ? webTone('no') : nativePlay('no');
};

/** Ukończenie lekcji — arpeggio C-E-G-C */
export const playWin = () => {
  Platform.OS === 'web' ? webTone('win') : nativePlay('win');
};

/** Kliknięcie przycisku — subtelny pop */
export const playTap = () => {
  Platform.OS === 'web' ? webTone('tap') : nativePlay('tap');
};
