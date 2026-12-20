import { useEffect, useRef, useState } from 'react';
import { playSound } from '../lib/sound';

export interface CountdownTimerProps {
  initialMinutes: number;
  muted: boolean;
  isStageMode: boolean;
  className?: string;
}

function formatMMSS(totalSeconds: number): string {
  const clamped = Math.max(0, totalSeconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CountdownTimer({
  initialMinutes,
  muted,
  isStageMode,
  className = '',
}: CountdownTimerProps) {
  const initialSeconds = Math.max(0, Math.round(initialMinutes * 60));
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const mutedRef = useRef(muted);
  mutedRef.current = muted;

  useEffect(() => {
    setSecondsLeft(Math.max(0, Math.round(initialMinutes * 60)));
    setIsRunning(false);
  }, [initialMinutes]);

  useEffect(() => {
    if (!isRunning) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          playSound('buzzer', mutedRef.current);
          return 0;
        }
        const next = prev - 1;
        if (next <= 10 && next >= 1) {
          playSound('countdownTick', mutedRef.current);
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const isUrgent = secondsLeft > 0 && secondsLeft <= 10;
  const isFinished = secondsLeft === 0;

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(initialSeconds);
  };

  const handleAdjustMinutes = (deltaMinutes: number) => {
    setSecondsLeft((prev) => Math.max(0, prev + deltaMinutes * 60));
  };

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-[#F5C542]/35 bg-[#081A11]/80 px-8 py-8 shadow-2xl backdrop-blur-md ${className}`}
    >
      <div
        className={`font-mono text-7xl font-black tracking-wider tabular-nums transition-colors sm:text-8xl md:text-9xl ${
          isFinished
            ? 'text-[#FF5C62] drop-shadow-[0_0_24px_rgba(255,92,98,0.55)]'
            : isUrgent
              ? 'motion-safe:animate-pulse text-[#FF5C62] drop-shadow-[0_0_24px_rgba(255,92,98,0.5)]'
              : 'text-[#F5C542] drop-shadow-[0_0_24px_rgba(245,197,66,0.35)]'
        }`}
        aria-live="polite"
      >
        {formatMMSS(secondsLeft)}
      </div>

      {!isStageMode && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((r) => !r)}
            disabled={secondsLeft === 0}
            className="rounded-xl bg-[#F5C542] px-5 py-2.5 text-sm font-bold text-[#081A11] shadow transition hover:bg-[#ffd45e] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isRunning ? 'Pause' : 'Start'}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-emerald-400/30 bg-emerald-950/60 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-900/70"
          >
            Reset
          </button>

          <button
            type="button"
            onClick={() => handleAdjustMinutes(-1)}
            disabled={secondsLeft < 60}
            className="rounded-xl border border-[#F5C542]/60 bg-[#F5C542]/15 px-4 py-2.5 text-sm font-semibold text-[#F5C542] transition hover:bg-[#F5C542]/25 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            -1m
          </button>

          <button
            type="button"
            onClick={() => handleAdjustMinutes(1)}
            className="rounded-xl border border-[#F5C542]/60 bg-[#F5C542]/15 px-4 py-2.5 text-sm font-semibold text-[#F5C542] transition hover:bg-[#F5C542]/25 hover:text-white"
          >
            +1m
          </button>
        </div>
      )}
    </div>
  );
}
