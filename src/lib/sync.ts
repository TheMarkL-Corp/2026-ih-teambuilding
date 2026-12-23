import type { EventState } from '../types/event';

const CHANNEL_NAME = 'ih-teambuilding-2026';
const STORAGE_SYNC_KEY = 'ih-teambuilding-2026-sync';

export interface StageSync {
  broadcast: (state: EventState) => void;
  close: () => void;
}

/**
 * Returns true if the URL query string indicates stage display mode (`?mode=stage`).
 */
export function isStageMode(search?: string): boolean {
  const query =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  return new URLSearchParams(query).get('mode') === 'stage';
}

/**
 * Returns true if the URL query string indicates standalone coordinator check-in mode (`?mode=checkin`).
 */
export function isCheckInMode(search?: string): boolean {
  const query =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  return new URLSearchParams(query).get('mode') === 'checkin';
}

/**
 * Creates a cross-window state synchronizer using BroadcastChannel with a
 * window `storage` event fallback.
 */
export function createStageSync(onReceive: (state: EventState) => void): StageSync {
  let channel: BroadcastChannel | null = null;

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event: MessageEvent<EventState>) => {
        if (event.data) {
          onReceive(event.data);
        }
      };
    } catch {
      channel = null;
    }
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_SYNC_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue) as EventState;
      onReceive(parsed);
    } catch {
      // Ignore malformed storage payloads
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorage);
  }

  return {
    broadcast(state: EventState) {
      if (channel) {
        try {
          channel.postMessage(state);
        } catch {
          // Ignore postMessage errors
        }
      }
      if (typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(STORAGE_SYNC_KEY, JSON.stringify(state));
        } catch {
          // Ignore quota/storage errors
        }
      }
    },
    close() {
      if (channel) {
        try {
          channel.close();
        } catch {
          // Ignore close errors
        }
        channel = null;
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('storage', handleStorage);
      }
    },
  };
}
