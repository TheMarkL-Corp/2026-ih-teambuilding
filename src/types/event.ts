export type SuitId = 'spades' | 'hearts' | 'diamonds' | 'clubs';

export type SegmentId =
  | 'overview'
  | 'check-in'
  | 'bring-me'
  | 'rules-briefing'
  | 'practice-flight'
  | 'race-1'
  | 'race-2'
  | 'race-3-finals'
  | 'award-ceremony'
  | 'break'
  | 'gift-exchange'
  | 'scoreboard'
  | 'photoshoot';

export interface SegmentConfig {
  id: SegmentId;
  title: string;
  subtitle: string;
  durationMinutes: number;
  timeRange: string;
  enabled: boolean;
}

export interface TeamInfo {
  id: SuitId;
  name: string;
  zhName: string;
  symbol: string;
  score: number;
}

export interface BringMePrompt {
  id: string;
  prompt: string;
  enabled: boolean;
  winner: SuitId | null;
}

export type RaceKey = 'race1' | 'race2' | 'finals';

export interface RaceEntry {
  teams: [SuitId | null, SuitId | null];
  timesMs: [number | null, number | null];
  startedAt: [number | null, number | null];
  manualWinner: SuitId | null;
}

export type PhotoshootPreset =
  | 'all-hands'
  | 'winning-team'
  | 'suit-team'
  | 'unique-gift';

export type GiftExchangeTab = 'rules' | 'unwrapping' | 'unique-gift';

export interface EmployeeRecord {
  employeeId: string;
  englishName: string;
  chineseName: string;
  displayName: string;
  org: string;
  checkedIn: boolean;
  suit: SuitId | null;
  checkedInAt: string | null;
}

export interface UniqueGiftInfo {
  winnerName: string;
  giftTitle: string;
  revealed: boolean;
}

export interface EventState {
  activeSegmentId: SegmentId;
  segments: SegmentConfig[];
  teams: Record<SuitId, TeamInfo>;
  bringMePrompts: BringMePrompt[];
  activeBringMePromptId: string | null;
  bringMeRevealed: boolean;
  races: Record<RaceKey, RaceEntry>;
  giftExchangeTab: GiftExchangeTab;
  giftExchangeSuit: SuitId;
  photoshootPreset: PhotoshootPreset;
  photoshootSuit: SuitId;
  photoshootChampionOverride: SuitId | null;
  uniqueGift: UniqueGiftInfo;
  employees: EmployeeRecord[];
}

export type EventAction =
  | { type: 'SET_ACTIVE_SEGMENT'; segmentId: SegmentId }
  | { type: 'NEXT_SEGMENT' }
  | { type: 'PREV_SEGMENT' }
  | { type: 'TOGGLE_SEGMENT'; segmentId: SegmentId; enabled?: boolean }
  | { type: 'ADJUST_SCORE'; suit: SuitId; delta: number }
  | { type: 'SET_SCORE'; suit: SuitId; score: number }
  | { type: 'TOGGLE_BRING_ME_PROMPT'; promptId: string; enabled?: boolean }
  | { type: 'SET_ACTIVE_BRING_ME_PROMPT'; promptId: string | null }
  | { type: 'SET_BRING_ME_WINNER'; promptId: string; winner: SuitId | null }
  | { type: 'SET_BRING_ME_REVEALED'; revealed: boolean }
  | { type: 'SET_RACE_TEAMS'; race: RaceKey; teams: [SuitId | null, SuitId | null] }
  | { type: 'SET_RACE_TIME'; race: RaceKey; slot: 0 | 1; timeMs: number | null }
  | { type: 'SET_RACE_STARTED_AT'; race: RaceKey; slot: 0 | 1; startedAt: number | null }
  | { type: 'SET_RACE_OVERRIDE'; race: RaceKey; winner: SuitId | null }
  | { type: 'SET_GIFT_EXCHANGE_TAB'; tab: GiftExchangeTab }
  | { type: 'SET_GIFT_EXCHANGE_SUIT'; suit: SuitId }
  | { type: 'SET_PHOTOSHOOT_PRESET'; preset: PhotoshootPreset }
  | { type: 'SET_PHOTOSHOOT_SUIT'; suit: SuitId }
  | { type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE'; suit: SuitId | null }
  | {
      type: 'SET_UNIQUE_GIFT';
      winnerName?: string;
      giftTitle?: string;
      revealed?: boolean;
    }
  | { type: 'SET_EMPLOYEES'; employees: EmployeeRecord[]; syncedAt?: string }
  | { type: 'UPSERT_EMPLOYEE_ROW'; employee: EmployeeRecord }
  | { type: 'CHECK_IN_EMPLOYEE'; employeeId: string; suit: SuitId; checkedInAt: string }
  | { type: 'UNCHECK_IN_EMPLOYEE'; employeeId: string }
  | { type: 'RESET_EVENT' };
