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

  it('test_suit_team_uses_unified_gold_and_emerald_colors_without_static_overlay', () => {
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      photoshootPreset: 'suit-team',
      photoshootSuit: 'diamonds',
    };

    const { rerender } = render(
      <PhotoshootView state={state} dispatch={vi.fn()} isStageMode={true} />,
    );

    const diamondSymbol = screen.getByText('♦');
    expect(diamondSymbol).toHaveStyle({ color: '#F5C542' });
    expect(screen.queryByText('✦')).not.toBeInTheDocument();

    rerender(
      <PhotoshootView
        state={{ ...state, photoshootSuit: 'clubs' }}
        dispatch={vi.fn()}
        isStageMode={true}
      />,
    );
    expect(screen.getByText('♣')).toHaveStyle({ color: '#34D399' });
  });
});
