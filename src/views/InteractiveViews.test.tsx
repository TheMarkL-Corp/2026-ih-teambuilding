import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_EVENT_STATE } from '../data/defaultEvent';
import type { EventState } from '../types/event';
import { BringMeView } from './BringMeView';
import { DroneRaceView } from './DroneRaceView';
import { GiftExchangeView } from './GiftExchangeView';

describe('BringMeView', () => {
  it('syncs card reveal via dispatch and renders Round Winner mode without points', () => {
    const dispatch = vi.fn();
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      bringMeRevealed: true,
      bringMePrompts: DEFAULT_EVENT_STATE.bringMePrompts.map((p, idx) =>
        idx === 0 ? { ...p, winner: 'spades' } : p,
      ),
    };

    render(
      <BringMeView
        state={state}
        dispatch={dispatch}
        isStageMode={false}
        muted={true}
        onCelebrate={vi.fn()}
      />,
    );

    expect(screen.getAllByText('Round Winner:').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('Winner')).toBeInTheDocument();
    expect(screen.getAllByText('Select').length).toBe(3);
    expect(screen.queryByText(/\b\d+\s*pts\b|\+1 pt/i)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Prompt' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hide Card' }));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_BRING_ME_REVEALED',
      revealed: false,
    });
  });
});

describe('DroneRaceView', () => {
  it('supports keyboard hotkeys and ignores them when typing in manual input', () => {
    const dispatch = vi.fn();
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      races: {
        ...DEFAULT_EVENT_STATE.races,
        race1: {
          ...DEFAULT_EVENT_STATE.races.race1,
          startedAt: [Date.now() - 1000, Date.now() - 1000],
        },
      },
    };

    render(
      <DroneRaceView
        segmentId="race-1"
        state={state}
        dispatch={dispatch}
        muted={true}
      />,
    );

    fireEvent.keyDown(window, { key: '1' });
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'SET_RACE_TIME', race: 'race1', slot: 0 }),
    );

    dispatch.mockClear();
    const inputs = screen.getAllByPlaceholderText('ss.cc (e.g. 42.35)');
    fireEvent.keyDown(inputs[0], { key: '2' });
    expect(dispatch).not.toHaveBeenCalled();
  });

  it('submits manual time on form submit, sets aria-invalid on error, and shows Awaiting Result', () => {
    const dispatch = vi.fn();
    render(
      <DroneRaceView
        segmentId="race-3-finals"
        state={DEFAULT_EVENT_STATE}
        dispatch={dispatch}
        muted={true}
      />,
    );

    expect(screen.getAllByText('Awaiting Result').length).toBeGreaterThanOrEqual(2);

    const inputs = screen.getAllByPlaceholderText('ss.cc (e.g. 42.35)');
    fireEvent.change(inputs[0], { target: { value: 'invalid' } });
    fireEvent.submit(inputs[0].closest('form')!);
    expect(inputs[0]).toHaveAttribute('aria-invalid', 'true');

    fireEvent.change(inputs[0], { target: { value: '42.35' } });
    fireEvent.click(screen.getAllByRole('button', { name: 'Apply Time' })[0]);
    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_RACE_TIME',
      race: 'finals',
      slot: 0,
      timeMs: 42350,
    });
  });
});

describe('GiftExchangeView', () => {
  it('syncs tab and suit selection via dispatch and shows Reset Reveal', () => {
    const dispatch = vi.fn();
    const state: EventState = {
      ...DEFAULT_EVENT_STATE,
      giftExchangeTab: 'unwrapping',
      giftExchangeSuit: 'spades',
      uniqueGift: {
        winnerName: 'Alex',
        giftTitle: 'Avocado',
        revealed: true,
      },
    };

    const { rerender } = render(
      <GiftExchangeView
        state={state}
        dispatch={dispatch}
        isStageMode={false}
        muted={true}
        onCelebrate={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Most Unique Gift/i }));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_GIFT_EXCHANGE_TAB',
      tab: 'unique-gift',
    });

    fireEvent.click(screen.getByRole('button', { name: /Hearts 愛心/i }));
    expect(dispatch).toHaveBeenCalledWith({
      type: 'SET_GIFT_EXCHANGE_SUIT',
      suit: 'hearts',
    });

    rerender(
      <GiftExchangeView
        state={{ ...state, giftExchangeTab: 'unique-gift' }}
        dispatch={dispatch}
        isStageMode={false}
        muted={true}
        onCelebrate={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: 'Reset Reveal' })).toBeInTheDocument();
  });
});
