import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  fetchEmployeesFromSheet,
  normalizeSuit,
  postCheckInToSheet,
  postUncheckInToSheet,
} from './sheetsApi';

describe('normalizeSuit', () => {
  it('accepts strictly the 4 valid suits case-insensitively and rejects others', () => {
    expect(normalizeSuit('Spades')).toBe('spades');
    expect(normalizeSuit('HEARTS')).toBe('hearts');
    expect(normalizeSuit('diamonds')).toBe('diamonds');
    expect(normalizeSuit(' clubs ')).toBe('clubs');

    expect(normalizeSuit('joker')).toBeNull();
    expect(normalizeSuit('')).toBeNull();
    expect(normalizeSuit(null)).toBeNull();
  });
});

describe('sheetsApi HTTP helpers', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('fetches and normalizes employees from the Google Sheet endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        employees: [
          {
            employeeId: '000001881',
            englishName: 'Mark Leorna',
            chineseName: '李馬克',
            displayName: 'Mark Leorna （李馬克）',
            org: 'ACL_iService_iH_BDM',
            checkedIn: true,
            suit: 'Spades',
            checkedInAt: '2026-12-23T10:01:00.000Z',
          },
        ],
      }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await fetchEmployeesFromSheet('https://script.google.com/macros/s/test/exec');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result).toHaveLength(1);
    expect(result[0].suit).toBe('spades');
    expect(result[0].checkedIn).toBe(true);
  });

  it('derives checkedIn from suit for reduced 5-column sheet rows', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        employees: [
          {
            employeeId: '000000146',
            englishName: 'Frank Huang',
            chineseName: '黃滇樺',
            displayName: 'Frank Huang （黃滇樺）',
            suit: 'Hearts',
          },
          {
            employeeId: '000000044',
            englishName: 'David Lin',
            chineseName: '林金輝',
            displayName: 'David Lin （林金輝）',
            suit: '',
          },
        ],
      }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    const result = await fetchEmployeesFromSheet('https://script.google.com/macros/s/test/exec');
    expect(result[0].checkedIn).toBe(true);
    expect(result[0].suit).toBe('hearts');
    expect(result[1].checkedIn).toBe(false);
    expect(result[1].suit).toBeNull();
  });

  it('posts check-in and uncheck-in with text/plain content-type to avoid CORS preflight', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, employees: [] }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    await postCheckInToSheet(
      'https://script.google.com/macros/s/test/exec',
      '000001881',
      'hearts',
      '2026-12-23T10:02:00.000Z'
    );

    expect(fetchMock).toHaveBeenCalledWith(
      'https://script.google.com/macros/s/test/exec',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'checkin',
          employeeId: '000001881',
          suit: 'hearts',
          checkedInAt: '2026-12-23T10:02:00.000Z',
        }),
      })
    );

    await postUncheckInToSheet('https://script.google.com/macros/s/test/exec', '000001881');
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://script.google.com/macros/s/test/exec',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          action: 'uncheckin',
          employeeId: '000001881',
        }),
      })
    );
  });
});
