import type { Dispatch } from 'react';
import type { EventAction, EventState, SegmentId } from '../types/event';

export interface OverviewViewProps {
  state: EventState;
  dispatch: Dispatch<EventAction>;
  isStageMode: boolean;
}

const SEGMENT_HOSTS: Record<SegmentId, string> = {
  overview: 'Mark',
  'check-in': 'Mark',
  'bring-me': 'Mark / Ava',
  'rules-briefing': '首弈',
  'practice-flight': '首弈',
  'race-1': '首弈',
  'race-2': '首弈',
  'race-3-finals': '首弈',
  'award-ceremony': 'Mark / Ava (Frank)',
  break: '—',
  'gift-exchange': 'Selina / Ava (Frank)',
  photoshoot: 'Selina / Ava',
};

export function OverviewView({ state, dispatch, isStageMode }: OverviewViewProps) {
  const totalActiveMinutes = state.segments
    .filter((seg) => seg.enabled)
    .reduce((sum, seg) => sum + seg.durationMinutes, 0);

  const overviewTimeRange =
    state.segments.find((s) => s.id === 'overview')?.timeRange ?? '09:45–11:25';

  const hours = Math.floor(totalActiveMinutes / 60);
  const mins = totalActiveMinutes % 60;
  const formattedTotal = hours > 0 ? `${hours}h ${mins}m (${totalActiveMinutes} min)` : `${totalActiveMinutes} min`;

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F5C542]/30 bg-[#081A11]/80 px-6 py-5 shadow-xl backdrop-blur-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-300/80">
            {overviewTimeRange} · Court / 球場
          </p>
          <h1
            className="mt-1 text-3xl font-bold tracking-wide text-[#F5C542] sm:text-4xl"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            2026 iH Team Building
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-right">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/80">
              Total Active Duration
            </div>
            <div className="text-lg font-bold text-emerald-100">{formattedTotal}</div>
          </div>

          {!isStageMode && (
            <button
              type="button"
              onClick={() =>
                dispatch({
                  type: 'SET_ACTIVE_SEGMENT',
                  segmentId: 'check-in',
                })
              }
              className="rounded-2xl bg-[#F5C542] px-5 py-3 text-sm font-bold text-[#071A14] shadow-lg transition hover:bg-[#ffd45e]"
            >
              Start Event →
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {state.segments.map((segment) => {
          const isActive = state.activeSegmentId === segment.id;
          const host = SEGMENT_HOSTS[segment.id] ?? 'Mark';

          return (
            <article
              key={segment.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                !segment.enabled
                  ? 'border-slate-700/50 bg-[#081A11]/40 opacity-55'
                  : isActive
                    ? 'border-[#F5C542] bg-[#0F2E1E]/90 shadow-[0_0_24px_rgba(245,197,66,0.2)]'
                    : 'border-emerald-500/25 bg-[#081A11]/75 hover:border-[#F5C542]/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#F5C542]/15 px-3 py-1 font-mono text-xs font-semibold text-[#F5C542]">
                    {segment.timeRange}
                  </span>
                  {segment.durationMinutes > 0 && (
                    <span className="text-xs font-semibold text-emerald-300/90">
                      {segment.durationMinutes} min
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-lg font-bold text-slate-100">{segment.title}</h2>
                <p className="mt-1 text-sm text-emerald-200/75">{segment.subtitle}</p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-500/20 pt-3">
                <div className="text-xs font-medium text-emerald-200/80">
                  Host: <span className="font-semibold text-[#F5C542]">{host}</span>
                </div>

                <div className="flex items-center gap-2">
                  {!isStageMode && (
                    <button
                      type="button"
                      role="switch"
                      aria-checked={segment.enabled}
                      aria-label={`Toggle ${segment.title}`}
                      onClick={() =>
                        dispatch({
                          type: 'TOGGLE_SEGMENT',
                          segmentId: segment.id,
                        })
                      }
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors ${
                        segment.enabled
                          ? 'border-emerald-400/60 bg-emerald-500/80'
                          : 'border-slate-600 bg-slate-800'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          segment.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'SET_ACTIVE_SEGMENT',
                        segmentId: segment.id,
                      })
                    }
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#F5C542] text-[#081A11]'
                        : 'border border-[#F5C542]/40 bg-[#F5C542]/10 text-[#F5C542] hover:bg-[#F5C542]/25'
                    }`}
                  >
                    {isActive ? 'On Stage' : 'Show on Stage'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
