/**
 * Formats a race duration in milliseconds into a display string.
 * - `null` -> `'--.--'`
 * - `< 60_000ms` -> `'42.35s'`
 * - `>= 60_000ms` -> `'1:05.20'`
 */
export function formatRaceTime(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms) || ms < 0) {
    return '--.--';
  }

  const totalCentiseconds = Math.round(ms / 10);
  const centiseconds = totalCentiseconds % 100;
  const totalSeconds = Math.floor(totalCentiseconds / 100);
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60);

  const cc = String(centiseconds).padStart(2, '0');

  if (minutes > 0) {
    const ss = String(seconds).padStart(2, '0');
    return `${minutes}:${ss}.${cc}`;
  }

  return `${seconds}.${cc}s`;
}

/**
 * Parses a manual race time input (`'42.35'` or `'1:05.2'`) into milliseconds.
 * Returns `null` for invalid or negative inputs.
 */
export function parseRaceTimeInput(raw: string): number | null {
  const trimmed = raw.trim().replace(/s$/i, '');
  if (!trimmed || trimmed.startsWith('-')) {
    return null;
  }

  if (trimmed.includes(':')) {
    const parts = trimmed.split(':');
    if (parts.length !== 2) return null;
    const [minStr, secStr] = parts;
    if (!/^\d+$/.test(minStr) || !/^\d+(\.\d+)?$/.test(secStr)) {
      return null;
    }
    const minutes = Number(minStr);
    const seconds = Number(secStr);
    if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || seconds >= 60) {
      return null;
    }
    return Math.round((minutes * 60 + seconds) * 1000);
  }

  if (!/^\d+(\.\d+)?$/.test(trimmed)) {
    return null;
  }
  const seconds = Number(trimmed);
  if (!Number.isFinite(seconds) || seconds < 0) {
    return null;
  }
  return Math.round(seconds * 1000);
}
