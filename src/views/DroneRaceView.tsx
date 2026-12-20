import { useEffect, useRef, useState } from 'react';
import type { Dispatch } from 'react';
import type { EventAction, EventState, RaceEntry, RaceKey, SuitId } from '../types/event';
import { formatRaceTime, parseRaceTimeInput } from '../lib/raceTimer';
import { playSound } from '../lib/sound';
import { SuitBadge } from '../components/SuitBadge';
import { ConfettiBurst } from '../components/ConfettiBurst';

interface DroneRaceViewProps {
  segmentId: 'race-1' | 'race-2' | 'race-3-finals' | 'award-ceremony';
  state: EventState;
  dispatch: Dispatch<EventAction>;
  muted: boolean;
  readOnly?: boolean;
}

const RACE_META: Record<
  RaceKey,
  { title: string; zhTitle: string; track: string }
> = {
  race1: {
    title: 'Race 1 — Semifinal A',
    zhTitle: '無人機競速第一場',
    track: 'Spades vs Hearts · Track Out & Straight Back',
  },
  race2: {
    title: 'Race 2 — Semifinal B',
    zhTitle: '無人機競速第二場',
    track: 'Diamonds vs Clubs · Track Out & Straight Back',
  },
  finals: {
    title: 'Race 3 — Grand Finals',
    zhTitle: '無人機總決賽',
    track: 'Winner R1 vs Winner R2 · Full Track Out & Back',
  },
};

function getRaceWinner(race: RaceEntry): SuitId | null {
  if (race.manualWinner) return race.manualWinner;
  const [teamA, teamB] = race.teams;
  const [timeA, timeB] = race.timesMs;
  if (!teamA || !teamB || timeA === null || timeB === null) return null;
  if (timeA < timeB) return teamA;
  if (timeB < timeA) return teamB;
  return null;
}

export function DroneRaceView({
  segmentId,
  state,
  dispatch,
  muted,
  readOnly = false,
}: DroneRaceViewProps) {
  const [now, setNow] = useState(() => Date.now());
  const [manualInputs, setManualInputs] = useState<[string, string]>(['', '']);
  const [manualErrors, setManualErrors] = useState<[string | null, string | null]>([
    null,
    null,
  ]);
  const [confettiKey, setConfettiKey] = useState(0);

  const raceKey: RaceKey =
    segmentId === 'race-1'
      ? 'race1'
      : segmentId === 'race-2'
        ? 'race2'
        : 'finals';

  const currentRace = state.races[raceKey];
  const isAnyRunning =
    segmentId !== 'award-ceremony' &&
    (currentRace.startedAt[0] !== null || currentRace.startedAt[1] !== null);

  useEffect(() => {
    if (!isAnyRunning) return;
    const id = window.setInterval(() => setNow(Date.now()), 50);
    return () => window.clearInterval(id);
  }, [isAnyRunning]);

  useEffect(() => {
    if (segmentId === 'award-ceremony') {
      setConfettiKey((k) => k + 1);
      playSound('fanfare', muted);
    }
  }, [segmentId, muted]);

  const hotkeyActionsRef = useRef<{
    handleStartBoth: () => void;
    handleStopSlot: (slot: 0 | 1) => void;
    handleReset: () => void;
  }>({
    handleStartBoth: () => {},
    handleStopSlot: () => {},
    handleReset: () => {},
  });

  useEffect(() => {
    if (readOnly || segmentId === 'award-ceremony') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'Space' || e.key === ' ') {
        e.preventDefault();
        hotkeyActionsRef.current.handleStartBoth();
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        hotkeyActionsRef.current.handleReset();
      } else if (e.key === '1' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        hotkeyActionsRef.current.handleStopSlot(0);
      } else if (e.key === '2' || e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        hotkeyActionsRef.current.handleStopSlot(1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [readOnly, segmentId]);

  const r1Winner = getRaceWinner(state.races.race1);
  const r2Winner = getRaceWinner(state.races.race2);
  const finalsWinner = getRaceWinner(state.races.finals);

  if (segmentId === 'award-ceremony') {
    const championTeam = finalsWinner ? state.teams[finalsWinner] : null;

    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-center gap-8 px-6 py-8 text-center">
        <ConfettiBurst triggerKey={confettiKey} />

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F5C542]">
            Drone Championship · 頒獎典禮
          </p>
          <h2
            className="text-4xl font-bold text-white sm:text-5xl"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Award Ceremony
          </h2>
        </div>

        <div className="w-full max-w-2xl rounded-3xl border border-[#F5C542]/45 bg-[#0F2A1E]/85 p-8 shadow-2xl backdrop-blur-md">
          <p className="text-sm uppercase tracking-[0.2em] text-[#F5C542]/80">
            Drone Champion · 冠軍隊伍
          </p>

          <div className="mt-5 flex flex-col items-center gap-4">
            {championTeam ? (
              <>
                <SuitBadge suit={championTeam.id} size="lg" />
                <div className="text-3xl font-bold text-white">
                  {championTeam.symbol} {championTeam.name} ({championTeam.zhName})
                </div>
              </>
            ) : (
              <div className="text-2xl font-semibold text-white/70">
                Finals Winner Pending · 等待總決賽結果
              </div>
            )}
          </div>

          <div className="mt-8 rounded-2xl border border-[#F5C542]/30 bg-black/25 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#F5C542]">
              Grand Prize · 冠軍獎項
            </p>
            <p className="mt-2 text-2xl font-bold text-white">
              NT$200 × 6 Vouchers
            </p>
            <p className="mt-1 text-sm text-emerald-100/80">
              Presented by <span className="font-semibold text-[#F5C542]">Frank</span>
            </p>
          </div>

          {!readOnly && (
            <button
              type="button"
              onClick={() => {
                setConfettiKey((k) => k + 1);
                playSound('fanfare', muted);
              }}
              className="mt-6 rounded-full border border-[#F5C542]/60 bg-[#F5C542]/20 px-6 py-2.5 text-sm font-semibold text-[#F5C542] transition hover:bg-[#F5C542]/30"
            >
              Replay Fanfare & Confetti
            </button>
          )}
        </div>
      </div>
    );
  }

  const meta = RACE_META[raceKey];
  const slotTeams: [SuitId | null, SuitId | null] =
    raceKey === 'finals'
      ? [
          currentRace.teams[0] ?? r1Winner,
          currentRace.teams[1] ?? r2Winner,
        ]
      : currentRace.teams;

  const getDisplayMs = (slot: 0 | 1): number | null => {
    const started = currentRace.startedAt[slot];
    if (started !== null) {
      return Math.max(0, now - started);
    }
    return currentRace.timesMs[slot];
  };

  const handleStartBoth = () => {
    if (readOnly) return;
    const startTs = Date.now();
    setNow(startTs);
    playSound('raceStart', muted);
    dispatch({ type: 'SET_RACE_TIME', race: raceKey, slot: 0, timeMs: null });
    dispatch({ type: 'SET_RACE_TIME', race: raceKey, slot: 1, timeMs: null });
    dispatch({ type: 'SET_RACE_OVERRIDE', race: raceKey, winner: null });
    dispatch({ type: 'SET_RACE_STARTED_AT', race: raceKey, slot: 0, startedAt: startTs });
    dispatch({ type: 'SET_RACE_STARTED_AT', race: raceKey, slot: 1, startedAt: startTs });
  };

  const handleStopSlot = (slot: 0 | 1) => {
    if (readOnly) return;
    const started = currentRace.startedAt[slot];
    if (started === null) return;
    const elapsed = Math.max(0, Date.now() - started);
    dispatch({ type: 'SET_RACE_TIME', race: raceKey, slot, timeMs: elapsed });
    dispatch({ type: 'SET_RACE_STARTED_AT', race: raceKey, slot, startedAt: null });
  };

  const handleReset = () => {
    if (readOnly) return;
    dispatch({ type: 'SET_RACE_STARTED_AT', race: raceKey, slot: 0, startedAt: null });
    dispatch({ type: 'SET_RACE_STARTED_AT', race: raceKey, slot: 1, startedAt: null });
    dispatch({ type: 'SET_RACE_TIME', race: raceKey, slot: 0, timeMs: null });
    dispatch({ type: 'SET_RACE_TIME', race: raceKey, slot: 1, timeMs: null });
    dispatch({ type: 'SET_RACE_OVERRIDE', race: raceKey, winner: null });
    setManualInputs(['', '']);
    setManualErrors([null, null]);
  };

  const handleManualSubmit = (slot: 0 | 1) => {
    if (readOnly) return;
    const parsed = parseRaceTimeInput(manualInputs[slot]);
    if (parsed === null) {
      const nextErrors: [string | null, string | null] = [...manualErrors] as [
        string | null,
        string | null,
      ];
      nextErrors[slot] = 'Invalid time (use ss.cc or m:ss.cc)';
      setManualErrors(nextErrors);
      return;
    }
    const nextErrors: [string | null, string | null] = [...manualErrors] as [
      string | null,
      string | null,
    ];
    nextErrors[slot] = null;
    setManualErrors(nextErrors);
    const nextInputs: [string, string] = [...manualInputs] as [string, string];
    nextInputs[slot] = '';
    setManualInputs(nextInputs);
    dispatch({ type: 'SET_RACE_STARTED_AT', race: raceKey, slot, startedAt: null });
    dispatch({ type: 'SET_RACE_TIME', race: raceKey, slot, timeMs: parsed });
  };

  const activeWinner = getRaceWinner({ ...currentRace, teams: slotTeams });

  hotkeyActionsRef.current = {
    handleStartBoth,
    handleStopSlot,
    handleReset,
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-3.5 px-6 py-3">
      {/* Header */}
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--accent-gold)]">
          {meta.zhTitle}
        </p>
        <h2
          className="mt-0.5 text-2xl font-bold text-white sm:text-3xl"
          style={{ fontFamily: 'Cinzel, serif' }}
        >
          {meta.title}
        </h2>
        <p className="mt-0.5 text-xs sm:text-sm text-emerald-100/75">{meta.track}</p>
      </div>

      {/* Side-by-Side VS Cards */}
      <div className="grid grid-cols-1 items-stretch gap-3.5 md:grid-cols-[1fr_auto_1fr]">
        {([0, 'vs', 1] as const).map((item) => {
          if (item === 'vs') {
            return (
              <div key="vs" className="flex items-center justify-center px-2">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F5C542]/50 bg-[#071A14] text-base font-bold text-[var(--accent-gold)]">
                  VS
                </div>
              </div>
            );
          }

          const slot = item;
          const suit = slotTeams[slot];
          const displayMs = getDisplayMs(slot);
          const isRunning = currentRace.startedAt[slot] !== null;
          const isWinner = suit !== null && activeWinner === suit;

          return (
            <div
              key={slot}
              className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 backdrop-blur-md transition ${
                isWinner
                  ? 'border-[#F5C542] bg-[#0D2B20]/95 shadow-[0_0_24px_rgba(245,197,66,0.25)]'
                  : 'border-white/15 bg-[var(--surface-card)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {suit ? (
                  <SuitBadge suit={suit} size="lg" />
                ) : (
                  <span className="rounded-full border border-white/20 px-3 py-1 text-sm text-white/60">
                    Awaiting Result
                  </span>
                )}
                {isWinner && (
                  <span className="rounded-full bg-[#F5C542] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#071A14]">
                    Winner
                  </span>
                )}
              </div>

              <div className="my-3 text-center font-mono text-6xl font-bold tracking-tight tabular-nums text-white sm:text-7xl">
                {formatRaceTime(displayMs)}
              </div>

              {!readOnly && (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={!isRunning}
                    onClick={() => handleStopSlot(slot)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/20 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/35 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>{slot === 0 ? 'Stop Left' : 'Stop Right'}</span>
                    <kbd className="rounded border border-rose-300/35 bg-black/30 px-1.5 py-0.5 font-mono text-[11px] text-rose-200">
                      [{slot === 0 ? '1' : '2'}]
                    </kbd>
                  </button>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleManualSubmit(slot);
                    }}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={manualInputs[slot]}
                      aria-invalid={Boolean(manualErrors[slot])}
                      onChange={(e) => {
                        const next: [string, string] = [...manualInputs] as [string, string];
                        next[slot] = e.target.value;
                        setManualInputs(next);
                        if (manualErrors[slot]) {
                          const nextErrors: [string | null, string | null] = [
                            ...manualErrors,
                          ] as [string | null, string | null];
                          nextErrors[slot] = null;
                          setManualErrors(nextErrors);
                        }
                      }}
                      placeholder="ss.cc (e.g. 42.35)"
                      className={`w-full rounded-lg border bg-black/30 px-3 py-1.5 text-sm text-white placeholder:text-white/40 focus:outline-none ${
                        manualErrors[slot]
                          ? 'border-rose-400 focus:border-rose-400'
                          : 'border-white/20 focus:border-[#F5C542]'
                      }`}
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/20"
                    >
                      Apply Time
                    </button>
                  </form>
                  {manualErrors[slot] && (
                    <p className="text-xs text-rose-300">{manualErrors[slot]}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Controls */}
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleStartBoth}
            className="inline-flex items-center gap-2 rounded-xl bg-[#F5C542] px-6 py-2 text-sm font-bold text-[#071A14] shadow-lg transition hover:bg-[#FDE68A]"
          >
            <span>Start Both</span>
            <kbd className="rounded border border-[#071A14]/30 bg-black/15 px-1.5 py-0.5 font-mono text-[11px] text-[#071A14]">
              [Space]
            </kbd>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <span>Reset</span>
            <kbd className="rounded border border-white/25 bg-black/30 px-1.5 py-0.5 font-mono text-[11px] text-white/80">
              [R]
            </kbd>
          </button>
        </div>
      )}

      {/* Mini Tournament Bracket + Manual Winner Override */}
      <div className="rounded-2xl border border-white/15 bg-[var(--surface-card)] p-4 backdrop-blur-md">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-gold)]">
            Tournament Bracket · 賽程表
          </h3>
          {!readOnly && (slotTeams[0] || slotTeams[1]) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-white/60">Override Winner (Tie/DQ):</span>
              {slotTeams.map(
                (suit) =>
                  suit && (
                    <button
                      key={suit}
                      type="button"
                      onClick={() =>
                        dispatch({
                          type: 'SET_RACE_OVERRIDE',
                          race: raceKey,
                          winner: currentRace.manualWinner === suit ? null : suit,
                        })
                      }
                      className={`rounded-full border px-3 py-1 font-semibold transition ${
                        currentRace.manualWinner === suit
                          ? 'border-[#F5C542] bg-[#F5C542]/25 text-[#F5C542]'
                          : 'border-white/20 bg-white/5 text-white/80 hover:bg-white/15'
                      }`}
                    >
                      {state.teams[suit].symbol} {state.teams[suit].name}
                    </button>
                  ),
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {(['race1', 'race2', 'finals'] as const).map((key) => {
            const entry = state.races[key];
            const winner = getRaceWinner(entry);
            return (
              <div
                key={key}
                className={`rounded-xl border p-2.5 ${
                  key === raceKey
                    ? 'border-[#F5C542]/60 bg-[#F5C542]/10'
                    : 'border-white/10 bg-black/20'
                }`}
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-white/60">
                  {key === 'race1' ? 'Race 1' : key === 'race2' ? 'Race 2' : 'Finals'}
                </div>
                <div className="mt-1 text-sm font-medium text-white">
                  {winner ? (
                    <span className="text-[#F5C542]">
                      Winner: {state.teams[winner].symbol} {state.teams[winner].name}
                    </span>
                  ) : (
                    <span className="text-white/50">Awaiting Result</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
