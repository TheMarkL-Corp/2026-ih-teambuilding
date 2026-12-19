import type { Dispatch } from 'react';
import { motion } from 'framer-motion';
import { SuitBadge } from '../components/SuitBadge';
import { playSound } from '../lib/sound';
import type { EventAction, EventState, SuitId } from '../types/event';

export interface ScoreboardViewProps {
  state: EventState;
  dispatch: Dispatch<EventAction>;
  isStageMode: boolean;
  muted: boolean;
  onCelebrate?: () => void;
}

const SUIT_ORDER: SuitId[] = ['spades', 'hearts', 'diamonds', 'clubs'];

export function ScoreboardView({
  state,
  dispatch,
  isStageMode,
  muted,
  onCelebrate,
}: ScoreboardViewProps) {
  const sortedTeams = [...SUIT_ORDER]
    .map((id) => state.teams[id])
    .sort((a, b) => b.score - a.score);

  const topScore = sortedTeams[0]?.score ?? 0;

  const adjust = (suit: SuitId, delta: number) => {
    dispatch({ type: 'ADJUST_SCORE', suit, delta });
    if (delta > 0) {
      playSound('pointChime', muted);
      onCelebrate?.();
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F5C542]/35 bg-[#081A11]/80 px-6 py-4 backdrop-blur-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F5C542]">
            Live Standings · 即時戰況
          </p>
          <h2
            className="text-2xl font-bold text-white sm:text-4xl"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Card-Suit Scoreboard
          </h2>
        </div>
        <span className="rounded-full border border-[#F5C542]/40 bg-[#F5C542]/15 px-4 py-1.5 text-sm font-bold text-[#F5C542]">
          ♠ ♥ ♦ ♣
        </span>
      </header>

      <div className="flex flex-col gap-4">
        {sortedTeams.map((team, index) => {
          const isLeader = topScore > 0 && team.score === topScore;
          return (
            <motion.div
              key={team.id}
              layout
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl border px-6 py-5 backdrop-blur-md ${
                isLeader
                  ? 'border-[#F5C542]/75 bg-gradient-to-r from-[#F5C542]/20 via-[#0E2B1C]/90 to-[#081A11]/90 shadow-[0_0_35px_rgba(245,197,66,0.25)]'
                  : 'border-white/15 bg-[#081A11]/80'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="w-8 text-center text-2xl font-extrabold text-white/50">
                  #{index + 1}
                </span>
                <SuitBadge suit={team.id} size="lg" />
                {isLeader && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/60 bg-[#F5C542]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5C542] shadow-[0_0_15px_rgba(245,197,66,0.45)]"
                    aria-label="Leader"
                  >
                    <span aria-hidden="true">👑</span> Leader
                  </span>
                )}
              </div>

              <div className="flex items-center gap-6">
                {!isStageMode && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => adjust(team.id, -1)}
                      className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-bold text-white transition hover:bg-white/20"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() => adjust(team.id, 1)}
                      className="rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/30"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => adjust(team.id, 5)}
                      className="rounded-xl border border-[#F5C542]/50 bg-[#F5C542]/20 px-3 py-1.5 text-sm font-bold text-[#F5C542] transition hover:bg-[#F5C542]/30"
                    >
                      +5
                    </button>
                  </div>
                )}

                <div className="min-w-[90px] text-right">
                  <span className="text-4xl font-black tabular-nums text-white sm:text-5xl">
                    {team.score}
                  </span>
                  <span className="ml-1.5 text-sm font-semibold uppercase text-white/60">
                    pts
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
