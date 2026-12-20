import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_EVENT_STATE } from '../data/defaultEvent';
import type { EventState } from '../types/event';
import { PhotoshootView } from './PhotoshootView';

describe('PhotoshootView', () => {
  it('test_winning_team_backdrop_uses_scoreboard_leader', () => {
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      photoshootPreset: 'winning-team',
      photoshootChampionOverride: null,
      teams: {
        ...DEFAULT_EVENT_STATE.teams,
        hearts: { ...DEFAULT_EVENT_STATE.teams.hearts, score: 5 },
      },
      races: {
        ...DEFAULT_EVENT_STATE.races,
        finals: {
          teams: ['spades', 'clubs'],
          timesMs: [35000, 40000],
          startedAt: [null, null],
          manualWinner: 'spades',
        },
      },
    };

    render(<PhotoshootView state={state} dispatch={vi.fn()} isStageMode={false} />);

    expect(screen.getByText('Team Hearts 愛心')).toBeInTheDocument();
    expect(screen.getByText(/5 pts/)).toBeInTheDocument();
  });

  it('test_winning_team_override_and_auto_reset', () => {
    const dispatch = vi.fn();
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      photoshootPreset: 'winning-team',
      photoshootChampionOverride: 'clubs',
    };

    render(<PhotoshootView state={state} dispatch={dispatch} isStageMode={false} />);

    fireEvent.click(screen.getByRole('button', { name: '♦' }));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE',
      suit: 'diamonds',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Auto' }));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE',
      suit: null,
    });
  });
});
