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

const RANK_BADGE_STYLES: string[] = [
  'border-[#F5C542]/75 bg-[#F5C542]/20 text-[#F5C542] shadow-[0_0_16px_rgba(245,197,66,0.35)]',
  'border-slate-300/60 bg-slate-300/15 text-slate-200',
  'border-amber-600/60 bg-amber-600/20 text-amber-300',
  'border-white/20 bg-white/5 text-white/60',
];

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

      <div className="flex flex-col gap-3.5">
        {sortedTeams.map((team, index) => {
          const isLeader = topScore > 0 && team.score === topScore;
          const rankStyle = RANK_BADGE_STYLES[index] ?? RANK_BADGE_STYLES[3];
          return (
            <motion.div
              key={team.id}
              layout
              transition={{ type: 'spring', stiffness: 260, damping: 24 }}
              className={`flex flex-wrap items-center justify-between gap-4 rounded-3xl border px-6 py-4 backdrop-blur-md ${
                isLeader
                  ? 'border-[#F5C542]/80 bg-gradient-to-r from-[#F5C542]/20 via-[#0D2B20]/90 to-[#071A14]/90 shadow-[0_0_38px_rgba(245,197,66,0.28)]'
                  : 'border-white/15 bg-[var(--surface-card)]'
              }`}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl border text-lg font-black tabular-nums ${rankStyle}`}
                >
                  #{index + 1}
                </span>
                <SuitBadge suit={team.id} size={isLeader ? 'xl' : 'lg'} />
                {isLeader && (
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#F5C542]/65 bg-[#F5C542]/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#F5C542] shadow-[0_0_15px_rgba(245,197,66,0.45)]"
                    aria-label="Leader"
                  >
                    <span aria-hidden="true">👑</span> Leader
                  </span>
                )}
              </div>

              <div className="flex items-center gap-5">
                {!isStageMode && (
                  <div className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-black/25 p-1">
                    <button
                      type="button"
                      onClick={() => adjust(team.id, -1)}
                      className="rounded-lg px-2.5 py-1 text-xs font-bold text-white/75 transition hover:bg-white/15 hover:text-white"
                    >
                      -1
                    </button>
                    <button
                      type="button"
                      onClick={() => adjust(team.id, 1)}
                      className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/30"
                    >
                      +1
                    </button>
                    <button
                      type="button"
                      onClick={() => adjust(team.id, 5)}
                      className="rounded-lg bg-[#F5C542]/15 px-2.5 py-1 text-xs font-bold text-[#F5C542] transition hover:bg-[#F5C542]/30"
                    >
                      +5
                    </button>
                  </div>
                )}

                <div className="min-w-[90px] text-right">
                  <span
                    className={`font-black tabular-nums ${
                      isLeader ? 'text-4xl text-[#F5C542] sm:text-5xl' : 'text-4xl text-white sm:text-5xl'
                    }`}
                  >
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
