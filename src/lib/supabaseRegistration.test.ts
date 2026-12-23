import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import {
  buildCoordinatorShareUrl,
  clearEmployeeCheckIn,
  fetchRegistrations,
  mapRegistrationRow,
  normalizeSuit,
  updateEmployeeCheckIn,
} from './supabaseRegistration';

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

describe('mapRegistrationRow', () => {
  it('maps Supabase registration row to EmployeeRecord', () => {
    const checkedIn = mapRegistrationRow({
      employee_id: '000001881',
      english_name: 'Mark Leorna',
      chinese_name: '李馬克',
      display_name: 'Mark Leorna （李馬克）',
      suit: 'Spades',
      checked_in_at: '2026-12-23T10:02:00.000Z',
    });

    expect(checkedIn).toEqual({
      employeeId: '000001881',
      englishName: 'Mark Leorna',
      chineseName: '李馬克',
      displayName: 'Mark Leorna （李馬克）',
      org: '',
      checkedIn: true,
      suit: 'spades',
      checkedInAt: '2026-12-23T10:02:00.000Z',
    });

    const pending = mapRegistrationRow({
      employee_id: '000000044',
      english_name: 'David Lin',
      chinese_name: '林金輝',
      display_name: 'David Lin （林金輝）',
      suit: null,
      checked_in_at: null,
    });
    expect(pending.checkedIn).toBe(false);
    expect(pending.suit).toBeNull();
    expect(pending.checkedInAt).toBeNull();
  });
});

describe('buildCoordinatorShareUrl', () => {
  it('builds a clean ?mode=checkin URL', () => {
    expect(buildCoordinatorShareUrl()).toContain('?mode=checkin');
  });
});

describe('Supabase CRUD helpers', () => {
  it('fetches ordered registrations from Supabase', async () => {
    const orderMock = vi.fn().mockResolvedValue({
      data: [
        {
          employee_id: '000000146',
          english_name: 'Frank Huang',
          chinese_name: '黃滇樺',
          display_name: 'Frank Huang （黃滇樺）',
          suit: 'hearts',
          checked_in_at: '2026-12-23T10:00:00.000Z',
        },
      ],
      error: null,
    });
    const selectMock = vi.fn(() => ({ order: orderMock }));
    const fromMock = vi.fn(() => ({ select: selectMock }));
    const client = { from: fromMock } as unknown as SupabaseClient;

    const rows = await fetchRegistrations(client);
    expect(fromMock).toHaveBeenCalledWith('registrations');
    expect(orderMock).toHaveBeenCalledWith('sort_order', { ascending: true });
    expect(rows).toHaveLength(1);
    expect(rows[0].suit).toBe('hearts');
  });

  it('updates and clears employee check-in in Supabase', async () => {
    const singleMock = vi.fn().mockResolvedValue({
      data: {
        employee_id: '000001881',
        english_name: 'Mark Leorna',
        chinese_name: '李馬克',
        display_name: 'Mark Leorna （李馬克）',
        suit: 'diamonds',
        checked_in_at: '2026-12-23T10:05:00.000Z',
      },
      error: null,
    });
    const selectMock = vi.fn(() => ({ single: singleMock }));
    const eqMock = vi.fn(() => ({ select: selectMock }));
    const updateMock = vi.fn(() => ({ eq: eqMock }));
    const fromMock = vi.fn(() => ({ update: updateMock }));
    const client = { from: fromMock } as unknown as SupabaseClient;

    const updated = await updateEmployeeCheckIn(
      client,
      '000001881',
      'diamonds',
      '2026-12-23T10:05:00.000Z'
    );
    expect(eqMock).toHaveBeenCalledWith('employee_id', '000001881');
    expect(updated.suit).toBe('diamonds');
    expect(updated.checkedIn).toBe(true);

    singleMock.mockResolvedValueOnce({
      data: {
        employee_id: '000001881',
        english_name: 'Mark Leorna',
        chinese_name: '李馬克',
        display_name: 'Mark Leorna （李馬克）',
        suit: null,
        checked_in_at: null,
      },
      error: null,
    });
    const cleared = await clearEmployeeCheckIn(client, '000001881');
    expect(cleared.suit).toBeNull();
    expect(cleared.checkedIn).toBe(false);
  });
});
