import { useMemo, useState, type Dispatch, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { SuitBadge } from '../components/SuitBadge';
import { playSound } from '../lib/sound';
import type { BringMePrompt, EventAction, EventState, SuitId } from '../types/event';

export interface BringMeViewProps {
  state: EventState;
  dispatch: Dispatch<EventAction>;
  isStageMode: boolean;
  muted: boolean;
  onCelebrate: () => void;
}

const SUITS: SuitId[] = ['spades', 'hearts', 'diamonds', 'clubs'];

const PROMPT_ZH_MAP: Record<string, string> = {
  'bm-1': 'Bring me 3個手錶',
  'bm-2': 'Bring me 手機電量最接近 100%',
  'bm-3': 'Bring me 走路步數最多的人',
  'bm-4': 'Bring me Outlook 最多 unread email 的人上台',
  'bm-5': 'Bring me 3人年資總共 over 30',
};

export function BringMeView({
  state,
  dispatch,
  isStageMode,
  muted,
  onCelebrate,
}: BringMeViewProps) {
  const [customPrompts, setCustomPrompts] = useState<BringMePrompt[]>([]);
  const [customInput, setCustomInput] = useState('');
  const [isRevealed, setIsRevealed] = useState(true);
  const [customIndex, setCustomIndex] = useState<number>(0);

  const allPrompts = useMemo(
    () => [...state.bringMePrompts, ...customPrompts],
    [state.bringMePrompts, customPrompts],
  );

  const activePrompts = useMemo(
    () => allPrompts.filter((p) => p.enabled),
    [allPrompts],
  );

  const activeIndex = useMemo(() => {
    if (activePrompts.length === 0) return 0;
    const byId = activePrompts.findIndex((p) => p.id === state.activeBringMePromptId);
    if (byId >= 0) return byId;
    return Math.min(customIndex, activePrompts.length - 1);
  }, [activePrompts, state.activeBringMePromptId, customIndex]);

  const currentPrompt = activePrompts[activeIndex] ?? null;
  const currentZh = currentPrompt
    ? PROMPT_ZH_MAP[currentPrompt.id] ?? '快把指定物品帶到舞台前！'
    : '請主持人開啟至少一個題目';

  const selectPromptAt = (nextIdx: number) => {
    if (activePrompts.length === 0) return;
    const wrapped = (nextIdx + activePrompts.length) % activePrompts.length;
    const target = activePrompts[wrapped];
    setCustomIndex(wrapped);
    if (state.bringMePrompts.some((p) => p.id === target.id)) {
      dispatch({ type: 'SET_ACTIVE_BRING_ME_PROMPT', promptId: target.id });
    } else {
      dispatch({ type: 'SET_ACTIVE_BRING_ME_PROMPT', promptId: null });
    }
  };

  const handleAddCustomPrompt = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = customInput.trim();
    if (!trimmed) return;
    const newPrompt: BringMePrompt = {
      id: `custom-${Date.now()}`,
      prompt: trimmed,
      enabled: true,
      winner: null,
    };
    setCustomPrompts((prev) => [...prev, newPrompt]);
    setCustomInput('');
    setCustomIndex(activePrompts.length);
    dispatch({ type: 'SET_ACTIVE_BRING_ME_PROMPT', promptId: null });
    setIsRevealed(true);
  };

  const handleAwardSuit = (suit: SuitId) => {
    dispatch({ type: 'ADJUST_SCORE', suit, delta: 1 });
    if (currentPrompt && state.bringMePrompts.some((p) => p.id === currentPrompt.id)) {
      dispatch({ type: 'SET_BRING_ME_WINNER', promptId: currentPrompt.id, winner: suit });
    }
    playSound('pointChime', muted);
    onCelebrate();
  };

  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F5C542]/30 bg-[#081A11]/80 px-6 py-4 backdrop-blur-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#F5C542]">
            Bring Me · 支援前線
          </p>
          <h2
            className="text-2xl font-bold text-white sm:text-3xl"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Bring Me Challenge
          </h2>
        </div>
        <div className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-5 py-2 text-base font-bold text-emerald-200">
          {activePrompts.length > 0
            ? `Round ${activeIndex + 1} of ${activePrompts.length}`
            : 'Round 0 of 0'}
        </div>
      </header>

      {/* 3D Card-Flip Prompt Stage */}
      <div className="relative mx-auto w-full max-w-4xl" style={{ perspective: 1400 }}>
        <motion.div
          animate={{ rotateY: isRevealed ? 0 : 180 }}
          transition={{ duration: 0.65, type: 'spring', stiffness: 120, damping: 16 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="relative min-h-[300px] w-full sm:min-h-[340px]"
        >
          {/* Front Face (Revealed Prompt) */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-[#F5C542]/55 bg-gradient-to-br from-[#0F2F1F]/95 via-[#091D13]/95 to-[#06140D]/95 p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
          >
            <span className="mb-4 rounded-full border border-[#F5C542]/40 bg-[#F5C542]/10 px-4 py-1 text-xs font-bold uppercase tracking-[0.25em] text-[#F5C542]">
              Active Prompt · 任務題目
            </span>
            <p className="max-w-3xl text-3xl font-extrabold leading-tight text-white sm:text-5xl">
              {currentPrompt ? currentPrompt.prompt : 'No active prompts enabled'}
            </p>
            <p className="mt-4 text-xl font-semibold text-emerald-200/90 sm:text-2xl">
              {currentZh}
            </p>
          </div>

          {/* Back Face (Hidden Card) */}
          <div
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
            className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border-2 border-[#F5C542]/40 bg-gradient-to-br from-[#143D28] via-[#0B2417] to-[#06140D] p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
          >
            <div className="mb-4 flex gap-4 text-4xl text-[#F5C542]">
              <span>♠</span>
              <span className="text-[#FF5C62]">♥</span>
              <span>♦</span>
              <span className="text-emerald-300">♣</span>
            </div>
            <p
              className="text-3xl font-bold tracking-wider text-[#F5C542] sm:text-4xl"
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              2026 iH Team Building
            </p>
            <p className="mt-2 text-lg text-white/75">
              Card Hidden · 等待主持人揭曉題目
            </p>
          </div>
        </motion.div>
      </div>

      {/* Host Controls */}
      {!isStageMode && (
        <div className="grid gap-5 rounded-3xl border border-white/15 bg-[#081A11]/85 p-5 backdrop-blur-md lg:grid-cols-2">
          {/* Round Navigation & Award Points */}
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => selectPromptAt(activeIndex - 1)}
                disabled={activePrompts.length === 0}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
              >
                ← Prev Round
              </button>
              <button
                type="button"
                onClick={() => selectPromptAt(activeIndex + 1)}
                disabled={activePrompts.length === 0}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-40"
              >
                Next Round →
              </button>
              <button
                type="button"
                onClick={() => setIsRevealed((prev) => !prev)}
                className="rounded-xl border border-[#F5C542]/50 bg-[#F5C542]/20 px-4 py-2 text-sm font-bold text-[#F5C542] transition hover:bg-[#F5C542]/30"
              >
                {isRevealed ? 'Hide Card' : 'Reveal Card'}
              </button>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
                Award +1 pt · 加分給獲勝花色
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {SUITS.map((suit) => (
                  <button
                    key={suit}
                    type="button"
                    onClick={() => handleAwardSuit(suit)}
                    className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 transition hover:border-[#F5C542]/50 hover:bg-white/10"
                  >
                    <SuitBadge suit={suit} size="sm" />
                    <span className="text-sm font-bold text-[#F5C542]">+1 pt</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Prompt Toggles & Custom Prompt */}
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">
              Prompts · 題目開關與自訂題目
            </p>
            <div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto pr-1">
              {allPrompts.map((item) => {
                const isCustom = item.id.startsWith('custom-');
                return (
                  <label
                    key={item.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/90"
                  >
                    <span className="truncate">{item.prompt}</span>
                    <input
                      type="checkbox"
                      checked={item.enabled}
                      onChange={() => {
                        if (isCustom) {
                          setCustomPrompts((prev) =>
                            prev.map((p) =>
                              p.id === item.id ? { ...p, enabled: !p.enabled } : p,
                            ),
                          );
                        } else {
                          dispatch({ type: 'TOGGLE_BRING_ME_PROMPT', promptId: item.id });
                        }
                      }}
                      className="h-4 w-4 accent-[#F5C542]"
                    />
                  </label>
                );
              })}
            </div>

            <form onSubmit={handleAddCustomPrompt} className="flex gap-2">
              <input
                type="text"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder="Add custom prompt on the fly..."
                className="flex-1 rounded-xl border border-white/20 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-[#F5C542] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-4 py-2 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-500/30"
              >
                Add
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
