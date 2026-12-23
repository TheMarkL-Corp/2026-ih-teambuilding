import { CountdownTimer } from '../components/CountdownTimer';

export type InfoTimerSegmentId = 'rules-briefing' | 'practice-flight' | 'break';

export interface InfoTimerViewProps {
  segmentId: InfoTimerSegmentId;
  muted: boolean;
  isStageMode: boolean;
}

interface InfoTimerConfig {
  badge: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  highlights: string[];
}

const INFO_TIMER_CONFIG: Record<InfoTimerSegmentId, InfoTimerConfig> = {
  'rules-briefing': {
    badge: 'Host: 首弈 · 10 min',
    title: 'Drone Safety & Rules',
    subtitle: '首弈無人機安全與賽制說明',
    durationMinutes: 10,
    highlights: [
      'Keep clear of active flight lanes at all times',
      'Wait for Coach signal before arming or launching',
      'Follow court boundary markers & height limits',
    ],
  },
  'practice-flight': {
    badge: 'Groups of 8 with Coach · 30 min',
    title: 'Practice Flight',
    subtitle: '分組練習飛行（每組 8 人，教練指導）',
    durationMinutes: 30,
    highlights: [
      'Rotate in groups of 8 with your assigned Coach',
      'Test hover stability, gate turns, and landing',
      'Report any battery or propeller issues immediately',
    ],
  },
  break: {
    badge: 'Intermission · 5 min',
    title: 'Short Break',
    subtitle: 'Gift Table Setup Reminder · 禮物桌整理提醒',
    durationMinutes: 5,
    highlights: [
      'Ensure your gift is clearly labeled with your Gift #',
      'Place all gifts on the Gift Table before the exchange',
      'Hydrate and return to your Suit Quadrant on time',
    ],
  },
};

export function InfoTimerView({ segmentId, muted, isStageMode }: InfoTimerViewProps) {
  const config = INFO_TIMER_CONFIG[segmentId];

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col items-center gap-8 px-4 py-8 text-center">
      <header className="flex flex-col items-center gap-2">
        <span className="rounded-full border border-[#F5C542]/40 bg-[#F5C542]/15 px-4 py-1 text-xs font-bold uppercase tracking-widest text-[#F5C542]">
          {config.badge}
        </span>
        <h1
          className="mt-1 text-4xl font-bold tracking-wide text-[#F5C542] sm:text-5xl"
          style={{ fontFamily: 'Cinzel, serif' }}
        >
          {config.title}
        </h1>
        <p className="text-lg font-medium text-emerald-100/85">{config.subtitle}</p>
      </header>

      <CountdownTimer
        key={segmentId}
        initialMinutes={config.durationMinutes}
        muted={muted}
        isStageMode={isStageMode}
        className="w-full max-w-2xl"
      />

      <ul className="grid w-full max-w-3xl grid-cols-1 gap-3 text-left sm:grid-cols-3">
        {config.highlights.map((item) => (
          <li
            key={item}
            className="rounded-2xl border border-emerald-500/25 bg-[#081A11]/75 p-4 text-sm font-medium text-emerald-100/90 shadow-md backdrop-blur-sm"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
