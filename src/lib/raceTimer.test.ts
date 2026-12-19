import { describe, it, expect } from 'vitest';
import { formatRaceTime, parseRaceTimeInput } from './raceTimer';

describe('raceTimer', () => {
  it('test_formatRaceTime_formats_centiseconds_and_minutes', () => {
    expect(formatRaceTime(42350)).toBe('42.35s');
    expect(formatRaceTime(65200)).toBe('1:05.20');
    expect(formatRaceTime(null)).toBe('--.--');
  });

  it('test_parseRaceTimeInput_handles_valid_and_invalid_strings', () => {
    expect(parseRaceTimeInput('42.35')).toBe(42350);
    expect(parseRaceTimeInput('1:05.2')).toBe(65200);
    expect(parseRaceTimeInput('-5')).toBeNull();
    expect(parseRaceTimeInput('abc')).toBeNull();
  });
});
