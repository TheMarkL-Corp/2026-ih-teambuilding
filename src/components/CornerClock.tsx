import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

interface CornerClockProps {
  visible: boolean;
  segmentTitle: string;
  timeRange: string;
  className?: string;
}

function formatTimeHHMMSS(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

/**
 * Top-right live HH:MM:SS clock with active segment title and scheduled time window pill.
 */
export function CornerClock({
  visible,
  segmentTitle,
  timeRange,
  className = '',
}: CornerClockProps) {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    if (!visible) return;
    setNow(new Date());
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 250);
    return () => window.clearInterval(timer);
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <aside
      aria-label="Live event clock"
      className={`fixed top-5 right-5 z-40 flex flex-col items-end gap-1.5 rounded-2xl border border-[#F5C542]/35 bg-[#071A14]/85 px-4 py-2.5 shadow-xl backdrop-blur-md ${className}`}
    >
      <div className="flex items-center gap-2 text-[#F5C542]">
        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="font-mono text-2xl font-bold tracking-wider tabular-nums text-white">
          {formatTimeHHMMSS(now)}
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <span className="max-w-[180px] truncate font-semibold text-white/90">
          {segmentTitle}
        </span>
        <span className="rounded-full border border-[#F5C542]/40 bg-[#F5C542]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#F5C542]">
          {timeRange}
        </span>
      </div>
    </aside>
  );
}
