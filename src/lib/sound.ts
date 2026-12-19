export type SoundEffect =
  | 'fanfare'
  | 'countdownTick'
  | 'buzzer'
  | 'pointChime'
  | 'raceStart'
  | 'applause';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined' || !window.AudioContext) {
    return null;
  }
  if (!audioCtx) {
    try {
      audioCtx = new window.AudioContext();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    try {
      void audioCtx.resume().catch(() => {});
    } catch {
      // Ignore resume errors
    }
  }
  return audioCtx;
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.2,
): void {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playNoiseBurst(ctx: AudioContext, duration: number, peakGain = 0.15): void {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.floor(sampleRate * duration);
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1200, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, ctx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  source.start(ctx.currentTime);
  source.stop(ctx.currentTime + duration + 0.02);
}

/**
 * Plays a synthesized Web Audio sound effect unless muted or AudioContext is unavailable.
 */
export function playSound(effect: SoundEffect, muted: boolean): void {
  if (muted) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    switch (effect) {
      case 'fanfare':
        playTone(ctx, 523.25, 0, 0.14, 'triangle', 0.22);
        playTone(ctx, 659.25, 0.12, 0.14, 'triangle', 0.22);
        playTone(ctx, 783.99, 0.24, 0.14, 'triangle', 0.22);
        playTone(ctx, 1046.5, 0.36, 0.35, 'triangle', 0.26);
        break;
      case 'countdownTick':
        playTone(ctx, 880, 0, 0.08, 'sine', 0.16);
        break;
      case 'buzzer':
        playTone(ctx, 150, 0, 0.35, 'sawtooth', 0.2);
        playTone(ctx, 142, 0, 0.35, 'sawtooth', 0.18);
        break;
      case 'pointChime':
        playTone(ctx, 659.25, 0, 0.12, 'sine', 0.2);
        playTone(ctx, 987.77, 0.09, 0.22, 'sine', 0.22);
        break;
      case 'raceStart':
        playTone(ctx, 440, 0, 0.1, 'square', 0.14);
        playTone(ctx, 440, 0.15, 0.1, 'square', 0.14);
        playTone(ctx, 880, 0.3, 0.28, 'square', 0.2);
        break;
      case 'applause':
        playNoiseBurst(ctx, 0.65, 0.16);
        break;
    }
  } catch {
    // Ignore audio synthesis errors
  }
}
