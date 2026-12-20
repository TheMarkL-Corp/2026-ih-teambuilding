import { type Dispatch } from 'react';
import { motion } from 'framer-motion';
import { CountdownTimer } from '../components/CountdownTimer';
import { SuitBadge } from '../components/SuitBadge';
import { playSound } from '../lib/sound';
import type { EventAction, EventState, SuitId } from '../types/event';

export interface GiftExchangeViewProps {
  state: EventState;
  dispatch: Dispatch<EventAction>;
  isStageMode: boolean;
  muted: boolean;
  onCelebrate: () => void;
}

const SUITS: SuitId[] = ['spades', 'hearts', 'diamonds', 'clubs'];

const SUIT_LABELS: Record<SuitId, { name: string; zh: string; symbol: string }> = {
  spades: { name: 'Spades', zh: '黑桃', symbol: '♠' },
  hearts: { name: 'Hearts', zh: '愛心', symbol: '♥' },
  diamonds: { name: 'Diamonds', zh: '菱形', symbol: '♦' },
  clubs: { name: 'Clubs', zh: '梅花', symbol: '♣' },
};

export function GiftExchangeView({
  state,
  dispatch,
  isStageMode,
  muted,
  onCelebrate,
}: GiftExchangeViewProps) {
  const activeTab = state.giftExchangeTab;
  const spotlightSuit = state.giftExchangeSuit;

  const { winnerName, giftTitle, revealed } = state.uniqueGift;

  const handleRevealWinner = () => {
    dispatch({ type: 'SET_UNIQUE_GIFT', revealed: true });
    playSound('fanfare', muted);
    onCelebrate();
  };

  const handleResetReveal = () => {
    dispatch({ type: 'SET_UNIQUE_GIFT', revealed: false });
  };

  return (
    <section className="w-full max-w-6xl mx-auto px-4 py-6 flex flex-col gap-6">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[var(--accent-gold)]/80 font-semibold">
            40m Festive Finale • 聖誕交換禮物
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold text-[#FBF7EE] tracking-wide"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Gift Exchange Stage
          </h2>
        </div>

        <div className="inline-flex rounded-xl bg-[var(--surface-card)] border border-[#F5C542]/30 p-1 gap-1 self-start">
          {(
            [
              { id: 'rules', label: 'Rules (5m)' },
              { id: 'unwrapping', label: 'Group Unwrapping (30m)' },
              { id: 'unique-gift', label: 'Most Unique Gift (5m)' },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => dispatch({ type: 'SET_GIFT_EXCHANGE_TAB', tab: tab.id })}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#F5C542] text-[#071A14] shadow-md'
                    : 'text-[#FBF7EE]/75 hover:text-[#FBF7EE] hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {activeTab === 'rules' && (
        <motion.div
          key="rules"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <div className="rounded-2xl bg-[var(--surface-card)] border border-[#F5C542]/30 p-6 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-[#F5C542] font-bold">
              Step 01 • Seating
            </span>
            <h3 className="text-xl font-bold text-[#FBF7EE]">
              Square Seating by Suit
            </h3>
            <p className="text-sm text-[#FBF7EE]/80 leading-relaxed">
              Form a large square around the room, grouped by your team suit.
              Keep your wrapped gift visible in front of you.
            </p>
            <div className="mt-auto pt-3 flex flex-wrap gap-2">
              {SUITS.map((suit) => (
                <SuitBadge key={suit} suit={suit} size="sm" showLabel />
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface-card)] border border-[#F5C542]/30 p-6 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-[#F5C542] font-bold">
              Step 02 • Unwrap & Share
            </span>
            <h3 className="text-xl font-bold text-[#FBF7EE]">
              7.5 Minutes Per Suit Group
            </h3>
            <p className="text-sm text-[#FBF7EE]/80 leading-relaxed">
              Each suit takes the spotlight for 07:30 to unwrap, show off, and
              share the story behind their gifts with the room.
            </p>
            <div className="mt-auto pt-3 text-xs text-[#F5C542]/90 font-semibold">
              ♠ Spades → ♥ Hearts → ♦ Diamonds → ♣ Clubs
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--surface-card)] border border-[#F5C542]/30 p-6 flex flex-col gap-3">
            <span className="text-xs uppercase tracking-[0.2em] text-[#F5C542] font-bold">
              Step 03 • Special Award
            </span>
            <h3 className="text-xl font-bold text-[#FBF7EE]">
              Most Unique Gift
            </h3>
            <p className="text-sm text-[#FBF7EE]/80 leading-relaxed">
              Frank will personally select the single most creative, hilarious,
              or unforgettable gift of the afternoon.
            </p>
            <div className="mt-auto pt-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#F5C542]/20 border border-[#F5C542]/50 text-[#F5C542] text-sm font-bold">
                Prize: NT$500 × 1
              </span>
            </div>
          </div>
        </motion.div>
      )}

      {activeTab === 'unwrapping' && (
        <motion.div
          key="unwrapping"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-[var(--surface-card)] border border-[#F5C542]/30 p-6 md:p-8 flex flex-col items-center gap-6"
        >
          <div className="flex flex-wrap justify-center gap-3">
            {SUITS.map((suit) => {
              const isSelected = spotlightSuit === suit;
              return (
                <button
                  key={suit}
                  type="button"
                  onClick={() => dispatch({ type: 'SET_GIFT_EXCHANGE_SUIT', suit })}
                  className={`px-3 py-2 rounded-xl border transition-all cursor-pointer flex items-center ${
                    isSelected
                      ? 'bg-[#F5C542]/20 border-[#F5C542] text-[#FBF7EE] shadow-[0_0_20px_rgba(245,197,66,0.25)] scale-105'
                      : 'bg-[#071A14]/70 border-white/15 text-[#FBF7EE]/70 hover:border-white/35'
                  }`}
                >
                  <SuitBadge suit={suit} size="sm" />
                </button>
              );
            })}
          </div>

          <div className="text-center flex flex-col items-center gap-2">
            <p className="text-xs uppercase tracking-[0.25em] text-[#F5C542]">
              Now Unwrapping
            </p>
            <div className="flex items-center gap-3">
              <SuitBadge suit={spotlightSuit} size="lg" showLabel={false} />
              <h3
                className="text-3xl md:text-5xl font-bold text-[#FBF7EE]"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                {SUIT_LABELS[spotlightSuit].name} {SUIT_LABELS[spotlightSuit].zh}
              </h3>
            </div>
          </div>

          <CountdownTimer
            key={spotlightSuit}
            initialMinutes={7.5}
            muted={muted}
            isStageMode={isStageMode}
          />
        </motion.div>
      )}

      {activeTab === 'unique-gift' && (
        <motion.div
          key="unique-gift"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-[var(--surface-card)] border border-[#F5C542]/40 p-6 md:p-10 flex flex-col items-center gap-6 text-center relative overflow-hidden"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5C542]/20 border border-[#F5C542]/50 text-[#F5C542] text-xs font-bold uppercase tracking-[0.2em]">
            Frank&apos;s Pick • NT$500 × 1
          </div>

          {!isStageMode && (
            <div className="w-full max-w-xl grid grid-cols-1 md:grid-cols-2 gap-3 text-left">
              <label className="flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-wider text-[#FBF7EE]/70 font-semibold">
                  Winner Name
                </span>
                <input
                  type="text"
                  value={winnerName}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_UNIQUE_GIFT',
                      winnerName: e.target.value,
                    })
                  }
                  placeholder="e.g., Alex Chen"
                  className="px-3.5 py-2.5 rounded-xl bg-[#071A14]/80 border border-white/20 text-[#FBF7EE] placeholder:text-white/35 focus:outline-none focus:border-[#F5C542]"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-xs uppercase tracking-wider text-[#FBF7EE]/70 font-semibold">
                  Gift Description
                </span>
                <input
                  type="text"
                  value={giftTitle}
                  onChange={(e) =>
                    dispatch({
                      type: 'SET_UNIQUE_GIFT',
                      giftTitle: e.target.value,
                    })
                  }
                  placeholder="e.g., Giant Avocado Plushie"
                  className="px-3.5 py-2.5 rounded-xl bg-[#071A14]/80 border border-white/20 text-[#FBF7EE] placeholder:text-white/35 focus:outline-none focus:border-[#F5C542]"
                />
              </label>
            </div>
          )}

          {revealed ? (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 16 }}
              className="py-6 px-8 rounded-2xl bg-gradient-to-b from-[#F5C542]/25 to-[#071A14]/85 border-2 border-[#F5C542] shadow-[0_0_45px_rgba(245,197,66,0.35)] max-w-2xl w-full flex flex-col items-center gap-3"
            >
              <span className="text-sm uppercase tracking-[0.25em] text-[#F5C542] font-bold">
                Most Unique Gift Winner
              </span>
              <h3
                className="text-4xl md:text-6xl font-bold text-[#FBF7EE]"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                {winnerName.trim() || 'Mystery Winner'}
              </h3>
              <p className="text-lg md:text-2xl text-[#FBF7EE]/90 font-medium">
                {giftTitle.trim() || 'Unforgettable Holiday Gift'}
              </p>
              {!isStageMode && (
                <button
                  type="button"
                  onClick={handleResetReveal}
                  className="mt-2 px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-[#FBF7EE]/80 cursor-pointer"
                >
                  Reset Reveal
                </button>
              )}
            </motion.div>
          ) : (
            <div className="py-6 flex flex-col items-center gap-4">
              <p className="text-lg text-[#FBF7EE]/75 max-w-md">
                Ready to crown the most unique gift of 2026 iH Team Building?
              </p>
              {!isStageMode && (
                <button
                  type="button"
                  onClick={handleRevealWinner}
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-[#F5C542] to-[#FDE68A] text-[#071A14] font-extrabold text-lg tracking-wide shadow-[0_0_30px_rgba(245,197,66,0.45)] hover:scale-105 transition-transform cursor-pointer"
                >
                  Reveal Winner
                </button>
              )}
            </div>
          )}
        </motion.div>
      )}
    </section>
  );
}
