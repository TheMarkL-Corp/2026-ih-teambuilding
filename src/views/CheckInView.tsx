import { SuitBadge } from '../components/SuitBadge';
import type { SuitId } from '../types/event';

export interface CheckInViewProps {
  isStageMode?: boolean;
}

const QUADRANTS: Array<{
  suit: SuitId;
  zone: string;
  landmark: string;
}> = [
  {
    suit: 'spades',
    zone: 'Northwest Quadrant · 西北區',
    landmark: 'Near Main Stage Left / 主舞台左側',
  },
  {
    suit: 'hearts',
    zone: 'Northeast Quadrant · 東北區',
    landmark: 'Near Main Stage Right / 主舞台右側',
  },
  {
    suit: 'diamonds',
    zone: 'Southwest Quadrant · 西南區',
    landmark: 'Near Court Entrance / 球場入口側',
  },
  {
    suit: 'clubs',
    zone: 'Southeast Quadrant · 東南區',
    landmark: 'Near Gift Table / 禮物桌側',
  },
];

const CHECK_IN_STEPS = [
  {
    step: '01',
    title: 'Draw Playing Card',
    zhTitle: '抽撲克牌',
    description: 'Pick one card at the entrance to determine your Suit Team.',
  },
  {
    step: '02',
    title: 'Label Gift #',
    zhTitle: '標記禮物編號',
    description: 'Write your assigned number on your gift & place it on the Gift Table.',
  },
  {
    step: '03',
    title: 'Sign In',
    zhTitle: '簽到報到',
    description: 'Check off your name at the desk and head to your Suit Quadrant.',
  },
];

export function CheckInView({ isStageMode: _isStageMode = false }: CheckInViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-300/80">
          Welcome · Court / 球場
        </p>
        <h1
          className="mt-1 text-3xl font-bold tracking-wide text-[#F5C542] sm:text-5xl"
          style={{ fontFamily: 'Cinzel, serif' }}
        >
          Check-In &amp; Suit Assignment
        </h1>
      </header>

      {/* 3-step Check-In Guide */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {CHECK_IN_STEPS.map((item) => (
          <div
            key={item.step}
            className="flex flex-col gap-2 rounded-2xl border border-[#F5C542]/30 bg-[#081A11]/80 p-5 shadow-lg backdrop-blur-md"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5C542] font-mono text-sm font-black text-[#081A11]">
                {item.step}
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-100">{item.title}</h2>
                <p className="text-xs font-semibold text-[#F5C542]">{item.zhTitle}</p>
              </div>
            </div>
            <p className="mt-1 text-sm text-emerald-100/80">{item.description}</p>
          </div>
        ))}
      </div>

      {/* 4-Quadrant Court Floor Map */}
      <div className="rounded-3xl border border-emerald-400/30 bg-[#081A11]/85 p-5 shadow-2xl backdrop-blur-md sm:p-6">
        <div className="mb-4 flex flex-col gap-3">
          <div className="w-full rounded-2xl border border-[#F5C542]/60 bg-[#F5C542]/15 px-4 py-2.5 text-center text-sm font-black tracking-[0.22em] text-[#F5C542] sm:text-base">
            ▲ MAIN STAGE (FRONT) ▲
          </div>
          <h2 className="text-center text-lg font-bold uppercase tracking-wider text-emerald-100/90">
            Court Floor Map · 球場分區圖
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {QUADRANTS.map((q) => (
            <div
              key={q.suit}
              className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-emerald-500/25 bg-[#0F2E1E]/75 p-6 text-center sm:p-7"
            >
              <SuitBadge suit={q.suit} size="xl" showLabel />
              <div className="text-lg font-bold text-slate-100 sm:text-xl">{q.zone}</div>
              <div className="text-sm font-medium text-emerald-200/85 sm:text-base">
                {q.landmark}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
