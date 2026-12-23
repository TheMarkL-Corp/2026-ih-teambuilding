import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_EVENT_STATE } from '../data/defaultEvent';
import type { EventState } from '../types/event';
import { PhotoshootView } from './PhotoshootView';

describe('PhotoshootView', () => {
  it('test_winning_team_backdrop_uses_race3_finals_winner', () => {
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      photoshootPreset: 'winning-team',
      photoshootChampionOverride: null,
      races: {
        ...DEFAULT_EVENT_STATE.races,
        finals: {
          teams: ['spades', 'clubs'],
          timesMs: [35000, 40000],
          startedAt: [null, null],
          manualWinner: null,
        },
      },
    };

    render(<PhotoshootView state={state} dispatch={vi.fn()} isStageMode={false} />);

    expect(screen.getByText('Team Spades 黑桃')).toBeInTheDocument();
    expect(screen.getByText(/Race 3 Finals Champion/)).toBeInTheDocument();
    expect(screen.queryByText(/pts/i)).not.toBeInTheDocument();
  });

  it('test_winning_team_backdrop_shows_pending_when_finals_has_no_winner', () => {
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      photoshootPreset: 'winning-team',
      photoshootChampionOverride: null,
    };

    render(<PhotoshootView state={state} dispatch={vi.fn()} isStageMode={false} />);

    expect(screen.getByText('Finals Winner Pending')).toBeInTheDocument();
    expect(
      screen.getByText(/Complete Race 3 or select a manual override/),
    ).toBeInTheDocument();
  });

  it('test_unique_gift_preset_hidden_when_gift_exchange_disabled_and_visible_when_enabled', () => {
    const { rerender } = render(
      <PhotoshootView
        state={DEFAULT_EVENT_STATE}
        dispatch={vi.fn()}
        isStageMode={false}
      />,
    );

    expect(
      screen.queryByRole('button', { name: 'Most Unique Gift' }),
    ).not.toBeInTheDocument();

    const enabledState: EventState = {
      ...DEFAULT_EVENT_STATE,
      segments: DEFAULT_EVENT_STATE.segments.map((s) =>
        s.id === 'gift-exchange' ? { ...s, enabled: true } : s,
      ),
    };

    rerender(
      <PhotoshootView
        state={enabledState}
        dispatch={vi.fn()}
        isStageMode={false}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Most Unique Gift' }),
    ).toBeInTheDocument();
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
