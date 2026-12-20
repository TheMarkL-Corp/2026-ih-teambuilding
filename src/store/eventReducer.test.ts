import { describe, expect, it } from 'vitest';
import { DEFAULT_EVENT_STATE } from '../data/defaultEvent';
import {
  eventReducer,
  loadEventState,
  resolveRaceWinner,
} from './eventReducer';

describe('eventReducer', () => {
  it('test_default_event_schedule_matches_10_to_12_spec', () => {
    const totalMinutes = DEFAULT_EVENT_STATE.segments
      .filter((s) => s.enabled)
      .reduce((sum, s) => sum + s.durationMinutes, 0);
    expect(totalMinutes).toBe(120);

    const checkIn = DEFAULT_EVENT_STATE.segments.find((s) => s.id === 'check-in');
    const photoshoot = DEFAULT_EVENT_STATE.segments.find((s) => s.id === 'photoshoot');
    expect(checkIn?.timeRange).toBe('10:00–10:10');
    expect(photoshoot?.timeRange).toBe('11:55–12:00');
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

  it('test_updates_team_score_without_going_below_zero', () => {
    let state = eventReducer(DEFAULT_EVENT_STATE, {
      type: 'ADJUST_SCORE',
      suit: 'spades',
      delta: 5,
    });
    expect(state.teams.spades.score).toBe(5);

    state = eventReducer(state, {
      type: 'ADJUST_SCORE',
      suit: 'spades',
      delta: -10,
    });
    expect(state.teams.spades.score).toBe(0);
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
});
