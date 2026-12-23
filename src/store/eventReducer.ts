import { DEFAULT_EVENT_STATE } from '../data/defaultEvent';
import { DEFAULT_EMPLOYEES } from '../data/employees';
import type {
  EventAction,
  EventState,
  RaceEntry,
  RaceKey,
  SegmentConfig,
  SuitId,
} from '../types/event';

export const EVENT_STORAGE_KEY = 'ih-teambuilding-2026-event-state-v2';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function getEnabledSegments(state: EventState): SegmentConfig[] {
  return state.segments.filter((segment) => segment.enabled);
}

export function resolveRaceWinner(race: RaceEntry): SuitId | null {
  if (race.manualWinner) {
    return race.manualWinner;
  }

  const [teamA, teamB] = race.teams;
  const [timeA, timeB] = race.timesMs;

  if (teamA === null || teamB === null || timeA === null || timeB === null) {
    return null;
  }

  if (timeA === timeB) {
    return null;
  }

  return timeA < timeB ? teamA : teamB;
}

function syncFinalsTeams(races: Record<RaceKey, RaceEntry>): Record<RaceKey, RaceEntry> {
  const race1Winner = resolveRaceWinner(races.race1);
  const race2Winner = resolveRaceWinner(races.race2);

  return {
    ...races,
    finals: {
      ...races.finals,
      teams: [race1Winner, race2Winner],
    },
  };
}

function stepSegment(state: EventState, direction: 1 | -1): EventState {
  const enabled = getEnabledSegments(state);
  if (enabled.length === 0) {
    return state;
  }

  const currentIndex = enabled.findIndex((s) => s.id === state.activeSegmentId);
  if (currentIndex === -1) {
    return {
      ...state,
      activeSegmentId: enabled[0].id,
    };
  }

  const nextIndex = currentIndex + direction;
  if (nextIndex < 0 || nextIndex >= enabled.length) {
    return state;
  }

  return {
    ...state,
    activeSegmentId: enabled[nextIndex].id,
  };
}

export function eventReducer(state: EventState, action: EventAction): EventState {
  switch (action.type) {
    case 'SET_ACTIVE_SEGMENT': {
      const target = state.segments.find((s) => s.id === action.segmentId && s.enabled);
      if (!target) {
        return state;
      }
      return {
        ...state,
        activeSegmentId: action.segmentId,
      };
    }

    case 'NEXT_SEGMENT':
      return stepSegment(state, 1);

    case 'PREV_SEGMENT':
      return stepSegment(state, -1);

    case 'TOGGLE_SEGMENT': {
      const target = state.segments.find((s) => s.id === action.segmentId);
      if (!target) {
        return state;
      }

      const nextEnabled = action.enabled ?? !target.enabled;
      const enabledCount = state.segments.filter((s) => s.enabled).length;

      if (!nextEnabled && target.enabled && enabledCount <= 1) {
        return state;
      }

      const segments = state.segments.map((s) =>
        s.id === action.segmentId ? { ...s, enabled: nextEnabled } : s
      );

      let activeSegmentId = state.activeSegmentId;
      if (activeSegmentId === action.segmentId && !nextEnabled) {
        const firstEnabled = segments.find((s) => s.enabled);
        if (firstEnabled) {
          activeSegmentId = firstEnabled.id;
        }
      }

      return {
        ...state,
        segments,
        activeSegmentId,
      };
    }

    case 'ADJUST_SCORE': {
      const team = state.teams[action.suit];
      const nextScore = Math.max(0, team.score + action.delta);
      return {
        ...state,
        teams: {
          ...state.teams,
          [action.suit]: {
            ...team,
            score: nextScore,
          },
        },
      };
    }

    case 'SET_SCORE': {
      const team = state.teams[action.suit];
      return {
        ...state,
        teams: {
          ...state.teams,
          [action.suit]: {
            ...team,
            score: Math.max(0, action.score),
          },
        },
      };
    }

    case 'TOGGLE_BRING_ME_PROMPT': {
      const bringMePrompts = state.bringMePrompts.map((item) =>
        item.id === action.promptId
          ? { ...item, enabled: action.enabled ?? !item.enabled }
          : item
      );
      return {
        ...state,
        bringMePrompts,
      };
    }

    case 'SET_ACTIVE_BRING_ME_PROMPT':
      return {
        ...state,
        activeBringMePromptId: action.promptId,
      };

    case 'SET_BRING_ME_WINNER': {
      const bringMePrompts = state.bringMePrompts.map((item) =>
        item.id === action.promptId ? { ...item, winner: action.winner } : item
      );
      return {
        ...state,
        bringMePrompts,
      };
    }

    case 'SET_BRING_ME_REVEALED':
      return {
        ...state,
        bringMeRevealed: action.revealed,
      };

    case 'SET_RACE_TEAMS': {
      const races = {
        ...state.races,
        [action.race]: {
          ...state.races[action.race],
          teams: action.teams,
          manualWinner: null,
        },
      };
      return {
        ...state,
        races: action.race === 'finals' ? races : syncFinalsTeams(races),
      };
    }

    case 'SET_RACE_TIME': {
      const current = state.races[action.race];
      const timesMs: [number | null, number | null] = [...current.timesMs] as [
        number | null,
        number | null,
      ];
      timesMs[action.slot] = action.timeMs;

      const races = {
        ...state.races,
        [action.race]: {
          ...current,
          timesMs,
        },
      };

      return {
        ...state,
        races: action.race === 'finals' ? races : syncFinalsTeams(races),
      };
    }

    case 'SET_RACE_STARTED_AT': {
      const current = state.races[action.race];
      const startedAt: [number | null, number | null] = [...current.startedAt] as [
        number | null,
        number | null,
      ];
      startedAt[action.slot] = action.startedAt;

      return {
        ...state,
        races: {
          ...state.races,
          [action.race]: {
            ...current,
            startedAt,
          },
        },
      };
    }

    case 'SET_RACE_OVERRIDE': {
      const races = {
        ...state.races,
        [action.race]: {
          ...state.races[action.race],
          manualWinner: action.winner,
        },
      };
      return {
        ...state,
        races: action.race === 'finals' ? races : syncFinalsTeams(races),
      };
    }

    case 'SET_GIFT_EXCHANGE_TAB':
      return {
        ...state,
        giftExchangeTab: action.tab,
      };

    case 'SET_GIFT_EXCHANGE_SUIT':
      return {
        ...state,
        giftExchangeSuit: action.suit,
      };

    case 'SET_PHOTOSHOOT_PRESET':
      return {
        ...state,
        photoshootPreset: action.preset,
      };

    case 'SET_PHOTOSHOOT_SUIT':
      return {
        ...state,
        photoshootSuit: action.suit,
      };

    case 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE':
      return {
        ...state,
        photoshootChampionOverride: action.suit,
      };

    case 'SET_UNIQUE_GIFT':
      return {
        ...state,
        uniqueGift: {
          winnerName:
            action.winnerName !== undefined
              ? action.winnerName
              : state.uniqueGift.winnerName,
          giftTitle:
            action.giftTitle !== undefined
              ? action.giftTitle
              : state.uniqueGift.giftTitle,
          revealed:
            action.revealed !== undefined
              ? action.revealed
              : state.uniqueGift.revealed,
        },
      };

    case 'SET_EMPLOYEES': {
      const prevById = new Map(state.employees.map((emp) => [emp.employeeId, emp]));
      const merged = action.employees.map((emp) => {
        if (!emp.checkedIn) {
          return { ...emp, checkedInAt: null };
        }
        if (emp.checkedInAt) {
          return emp;
        }
        const prev = prevById.get(emp.employeeId);
        if (prev?.checkedIn && prev.suit === emp.suit) {
          return { ...emp, checkedInAt: prev.checkedInAt };
        }
        return { ...emp, checkedInAt: action.syncedAt ?? null };
      });
      return {
        ...state,
        employees: merged,
      };
    }

    case 'UPSERT_EMPLOYEE_ROW': {
      const exists = state.employees.some(
        (emp) => emp.employeeId === action.employee.employeeId
      );
      return {
        ...state,
        employees: exists
          ? state.employees.map((emp) =>
              emp.employeeId === action.employee.employeeId ? action.employee : emp
            )
          : [...state.employees, action.employee],
      };
    }

    case 'CHECK_IN_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.map((emp) =>
          emp.employeeId === action.employeeId
            ? {
                ...emp,
                checkedIn: true,
                suit: action.suit,
                checkedInAt: action.checkedInAt,
              }
            : emp
        ),
      };

    case 'UNCHECK_IN_EMPLOYEE':
      return {
        ...state,
        employees: state.employees.map((emp) =>
          emp.employeeId === action.employeeId
            ? {
                ...emp,
                checkedIn: false,
                suit: null,
                checkedInAt: null,
              }
            : emp
        ),
      };

    case 'RESET_EVENT':
      return DEFAULT_EVENT_STATE;

    default:
      return state;
  }
}

export function loadEventState(storage?: StorageLike | null): EventState {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);

  if (!targetStorage) {
    return DEFAULT_EVENT_STATE;
  }

  try {
    const raw = targetStorage.getItem(EVENT_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_EVENT_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<EventState>;
    if (!parsed || !Array.isArray(parsed.segments) || !parsed.teams || !parsed.races) {
      return DEFAULT_EVENT_STATE;
    }
    return {
      ...DEFAULT_EVENT_STATE,
      ...parsed,
      employees: Array.isArray(parsed.employees) ? parsed.employees : DEFAULT_EMPLOYEES,
    };
  } catch {
    return DEFAULT_EVENT_STATE;
  }
}

export function saveEventState(state: EventState, storage?: StorageLike | null): void {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);

  if (!targetStorage) {
    return;
  }

  try {
    targetStorage.setItem(EVENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or serialization errors
  }
}
