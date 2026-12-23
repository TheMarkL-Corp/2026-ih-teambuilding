import { describe, it, expect, vi, afterEach } from 'vitest';
import { isCheckInMode, isStageMode, createStageSync } from './sync';
import type { EventState } from '../types/event';

describe('isStageMode', () => {
  it('test_isStageMode_detects_query_param', () => {
    expect(isStageMode('?mode=stage')).toBe(true);
    expect(isStageMode('')).toBe(false);
    expect(isStageMode('?foo=1&mode=stage')).toBe(true);
  });
});

describe('isCheckInMode', () => {
  it('detects coordinator check-in mode query param', () => {
    expect(isCheckInMode('?mode=checkin')).toBe(true);
    expect(isCheckInMode('?mode=stage')).toBe(false);
    expect(isCheckInMode('')).toBe(false);
    expect(isCheckInMode('?mode=checkin&api=https://script.google.com/macros/s/abc/exec')).toBe(true);
  });
});

describe('createStageSync', () => {
  const originalBroadcastChannel = globalThis.BroadcastChannel;

  afterEach(() => {
    globalThis.BroadcastChannel = originalBroadcastChannel;
  });

  it('test_createStageSync_works_without_BroadcastChannel', () => {
    // @ts-expect-error testing missing BroadcastChannel
    globalThis.BroadcastChannel = undefined;
    const onReceive = vi.fn();
    const sync = createStageSync(onReceive);

    expect(() => {
      sync.broadcast({} as EventState);
      sync.close();
    }).not.toThrow();
  });
});
