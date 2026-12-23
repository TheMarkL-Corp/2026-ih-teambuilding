import { describe, expect, it } from 'vitest';
import { DEFAULT_EVENT_STATE } from '../data/defaultEvent';
import {
  eventReducer,
  loadEventState,
  recalculateSchedule,
  resolveRaceWinner,
} from './eventReducer';

describe('eventReducer', () => {
  it('test_default_event_schedule_matches_0945_to_1125_spec', () => {
    const totalMinutes = DEFAULT_EVENT_STATE.segments
      .filter((s) => s.enabled)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    expect(totalMinutes).toBe(100);

    const overview = DEFAULT_EVENT_STATE.segments.find((s) => s.id === 'overview');
    const checkIn = DEFAULT_EVENT_STATE.segments.find((s) => s.id === 'check-in');
    const rulesBriefing = DEFAULT_EVENT_STATE.segments.find(
      (s) => s.id === 'rules-briefing',
    );
    const practiceFlight = DEFAULT_EVENT_STATE.segments.find(
      (s) => s.id === 'practice-flight',
    );
    const breakSeg = DEFAULT_EVENT_STATE.segments.find((s) => s.id === 'break');
    const giftExchange = DEFAULT_EVENT_STATE.segments.find(
      (s) => s.id === 'gift-exchange',
    );
    const photoshoot = DEFAULT_EVENT_STATE.segments.find((s) => s.id === 'photoshoot');

    expect(overview?.timeRange).toBe('09:45–11:25');
    expect(checkIn?.timeRange).toBe('09:45–10:00');
    expect(rulesBriefing?.durationMinutes).toBe(10);
    expect(practiceFlight?.durationMinutes).toBe(30);
    expect(breakSeg?.enabled).toBe(false);
    expect(breakSeg?.timeRange).toBe('Disabled');
    expect(giftExchange?.enabled).toBe(false);
    expect(giftExchange?.timeRange).toBe('Disabled');
    expect(photoshoot?.timeRange).toBe('11:20–11:25');
    expect(
      DEFAULT_EVENT_STATE.segments.some((s) => (s.id as string) === 'scoreboard'),
    ).toBe(false);
  });

  it('test_recalculates_schedule_dynamically_when_toggling_gift_exchange_and_resets_unique_gift_preset', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'TOGGLE_SEGMENT',
      segmentId: 'gift-exchange',
      enabled: true,
    });

    const giftExchange = state.segments.find((s) => s.id === 'gift-exchange');
    const photoshoot = state.segments.find((s) => s.id === 'photoshoot');
    const overview = state.segments.find((s) => s.id === 'overview');

    expect(giftExchange?.timeRange).toBe('11:20–12:00');
    expect(photoshoot?.timeRange).toBe('12:00–12:05');
    expect(overview?.timeRange).toBe('09:45–12:05');

    state = eventReducer(state, {
      type: 'SET_PHOTOSHOOT_PRESET',
      preset: 'unique-gift',
    });
    expect(state.photoshootPreset).toBe('unique-gift');

    state = eventReducer(state, {
      type: 'TOGGLE_SEGMENT',
      segmentId: 'gift-exchange',
      enabled: false,
    });

    expect(state.photoshootPreset).toBe('all-hands');
    expect(
      state.segments.find((s) => s.id === 'photoshoot')?.timeRange,
    ).toBe('11:20–11:25');
    expect(recalculateSchedule(DEFAULT_EVENT_STATE.segments)).toEqual(
      DEFAULT_EVENT_STATE.segments,
    );
  });

  it('test_skips_disabled_segments_on_next_and_prev', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'SET_ACTIVE_SEGMENT',
      segmentId: 'check-in',
    });

    state = eventReducer(state, {
      type: 'TOGGLE_SEGMENT',
      segmentId: 'bring-me',
      enabled: false,
    });

    state = eventReducer(state, { type: 'NEXT_SEGMENT' });
    expect(state.activeSegmentId).toBe('rules-briefing');

    state = eventReducer(state, { type: 'PREV_SEGMENT' });
    expect(state.activeSegmentId).toBe('check-in');
  });

  it('test_prevents_disabling_last_remaining_segment', () => {
    let state = DEFAULT_EVENT_STATE;
    const allSegments = state.segments;

    for (let i = 0; i < allSegments.length - 1; i += 1) {
      state = eventReducer(state, {
        type: 'TOGGLE_SEGMENT',
        segmentId: allSegments[i].id,
        enabled: false,
      });
    }

    const lastSegment = allSegments[allSegments.length - 1];
    state = eventReducer(state, {
      type: 'TOGGLE_SEGMENT',
      segmentId: lastSegment.id,
      enabled: false,
    });

    const enabledSegments = state.segments.filter((segment) => segment.enabled);
    expect(enabledSegments).toHaveLength(1);
    expect(enabledSegments[0].id).toBe(lastSegment.id);
  });

  it('test_race1_and_race2_winners_auto_populate_finals', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'SET_RACE_TEAMS',
      race: 'race1',
      teams: ['spades', 'hearts'],
    });
    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race1',
      slot: 0,
      timeMs: 42100,
    });
    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race1',
      slot: 1,
      timeMs: 45300,
    });

    state = eventReducer(state, {
      type: 'SET_RACE_TEAMS',
      race: 'race2',
      teams: ['diamonds', 'clubs'],
    });
    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race2',
      slot: 0,
      timeMs: 50000,
    });
    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race2',
      slot: 1,
      timeMs: 47200,
    });

    expect(state.races.finals.teams).toEqual(['spades', 'clubs']);

    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race1',
      slot: 1,
      timeMs: 40000,
    });

    expect(state.races.finals.teams).toEqual(['hearts', 'clubs']);
  });

  it('test_race_tie_returns_null_until_manual_override', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'SET_RACE_TEAMS',
      race: 'race1',
      teams: ['spades', 'hearts'],
    });
    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race1',
      slot: 0,
      timeMs: 40000,
    });
    state = eventReducer(state, {
      type: 'SET_RACE_TIME',
      race: 'race1',
      slot: 1,
      timeMs: 40000,
    });

    expect(resolveRaceWinner(state.races.race1)).toBeNull();

    state = eventReducer(state, {
      type: 'SET_RACE_OVERRIDE',
      race: 'race1',
      winner: 'hearts',
    });

    expect(resolveRaceWinner(state.races.race1)).toBe('hearts');
  });

  it('test_loadEventState_recovers_from_corrupted_json', () => {
    const mockStorage = {
      getItem: () => '{broken',
      setItem: () => undefined,
    };

    expect(loadEventState(mockStorage)).toEqual(DEFAULT_EVENT_STATE);
  });

  it('test_set_photoshoot_champion_override_updates_state', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE',
      suit: 'diamonds',
    });

    expect(state.photoshootChampionOverride).toBe('diamonds');

    state = eventReducer(state, {
      type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE',
      suit: null,
    });

    expect(state.photoshootChampionOverride).toBeNull();
  });

  it('test_stage_synced_ui_fields_have_defaults_and_reducer_actions', () => {
    expect(DEFAULT_EVENT_STATE.bringMeRevealed).toBe(true);
    expect(DEFAULT_EVENT_STATE.giftExchangeTab).toBe('rules');
    expect(DEFAULT_EVENT_STATE.giftExchangeSuit).toBe('spades');

    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'SET_BRING_ME_REVEALED',
      revealed: false,
    });
    expect(state.bringMeRevealed).toBe(false);

    state = eventReducer(state, {
      type: 'SET_GIFT_EXCHANGE_TAB',
      tab: 'unique-gift',
    });
    expect(state.giftExchangeTab).toBe('unique-gift');

    state = eventReducer(state, {
      type: 'SET_GIFT_EXCHANGE_SUIT',
      suit: 'hearts',
    });
    expect(state.giftExchangeSuit).toBe('hearts');
  });

  it('handles CHECK_IN_EMPLOYEE, UNCHECK_IN_EMPLOYEE, and SET_EMPLOYEES', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'CHECK_IN_EMPLOYEE',
      employeeId: '000001881',
      suit: 'spades',
      checkedInAt: '2026-12-23T10:02:00.000Z',
    });

    const mark = state.employees.find((e) => e.employeeId === '000001881');
    expect(mark?.checkedIn).toBe(true);
    expect(mark?.suit).toBe('spades');
    expect(mark?.checkedInAt).toBe('2026-12-23T10:02:00.000Z');

    state = eventReducer(state, {
      type: 'UNCHECK_IN_EMPLOYEE',
      employeeId: '000001881',
    });
    const markAfterUndo = state.employees.find((e) => e.employeeId === '000001881');
    expect(markAfterUndo?.checkedIn).toBe(false);
    expect(markAfterUndo?.suit).toBeNull();
    expect(markAfterUndo?.checkedInAt).toBeNull();

    const customList = state.employees.slice(0, 2);
    state = eventReducer(state, { type: 'SET_EMPLOYEES', employees: customList });
    expect(state.employees).toHaveLength(2);
  });

  it('preserves existing checkedInAt and stamps syncedAt for newly checked-in 5-column rows', () => {
    const initial = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'CHECK_IN_EMPLOYEE',
      employeeId: '000000146',
      suit: 'spades',
      checkedInAt: '2026-12-23T10:01:00.000Z',
    });

    const syncedPayload = initial.employees.map((emp) => {
      if (emp.employeeId === '000000146') {
        return { ...emp, checkedIn: true, suit: 'spades' as const, checkedInAt: null };
      }
      if (emp.employeeId === '000001881') {
        return { ...emp, checkedIn: true, suit: 'hearts' as const, checkedInAt: null };
      }
      return emp;
    });

    const next = eventReducer(initial, {
      type: 'SET_EMPLOYEES',
      employees: syncedPayload,
      syncedAt: '2026-12-23T10:05:00.000Z',
    });

    expect(next.employees.find((e) => e.employeeId === '000000146')?.checkedInAt).toBe(
      '2026-12-23T10:01:00.000Z'
    );
    expect(next.employees.find((e) => e.employeeId === '000001881')?.checkedInAt).toBe(
      '2026-12-23T10:05:00.000Z'
    );
  });

  it('upserts a single employee row via UPSERT_EMPLOYEE_ROW', () => {
    const next = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'UPSERT_EMPLOYEE_ROW',
      employee: {
        employeeId: '000001881',
        englishName: 'Mark Leorna',
        chineseName: '李馬克',
        displayName: 'Mark Leorna （李馬克）',
        org: '',
        checkedIn: true,
        suit: 'clubs',
        checkedInAt: '2026-12-23T10:10:00.000Z',
      },
    });
    const mark = next.employees.find((e) => e.employeeId === '000001881');
    expect(mark?.checkedIn).toBe(true);
    expect(mark?.suit).toBe('clubs');
    expect(next.employees).toHaveLength(27);
  });

  it('falls back to DEFAULT_EMPLOYEES when loading older saved state without employees', () => {
    const legacyState = {
      ...DEFAULT_EVENT_STATE,
    } as Record<string, unknown>;
    delete legacyState.employees;

    const mockStorage = {
      getItem: () => JSON.stringify(legacyState),
      setItem: () => undefined,
    };

    const loaded = loadEventState(mockStorage);
    expect(loaded.employees).toHaveLength(27);
  });
});
