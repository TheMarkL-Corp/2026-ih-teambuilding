import { describe, it, expect, afterEach } from 'vitest';
import { playSound } from './sound';

describe('playSound', () => {
  const originalAudioContext = window.AudioContext;

  afterEach(() => {
    window.AudioContext = originalAudioContext;
  });

  it('test_playSound_noop_when_muted_or_no_AudioContext', () => {
    // @ts-expect-error testing missing AudioContext
    window.AudioContext = undefined;

    expect(() => {
      playSound('fanfare', false);
      playSound('fanfare', true);
    }).not.toThrow();
  });
});
