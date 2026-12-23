import { type Dispatch } from 'react';
import { SuitBadge } from '../components/SuitBadge';
import { resolveRaceWinner } from '../store/eventReducer';
import type {
  EventAction,
  EventState,
  PhotoshootPreset,
  SuitId,
} from '../types/event';

export interface PhotoshootViewProps {
  state: EventState;
  dispatch: Dispatch<EventAction>;
  isStageMode: boolean;
  cleanPhotoMode?: boolean;
  onToggleCleanPhoto?: () => void;
}

const SUITS: SuitId[] = ['spades', 'hearts', 'diamonds', 'clubs'];

const SUIT_META: Record<
  SuitId,
  { name: string; zh: string; symbol: string; accent: string; glow: string }
> = {
  spades: {
    name: 'Spades',
    zh: '黑桃',
    symbol: '♠',
    accent: '#E2E8F0',
    glow: 'rgba(148, 163, 184, 0.35)',
  },
  hearts: {
    name: 'Hearts',
    zh: '愛心',
    symbol: '♥',
    accent: '#FF5C62',
    glow: 'rgba(217, 56, 58, 0.45)',
  },
  diamonds: {
    name: 'Diamonds',
    zh: '菱形',
    symbol: '♦',
    accent: '#F5C542',
    glow: 'rgba(245, 197, 66, 0.45)',
  },
  clubs: {
    name: 'Clubs',
    zh: '梅花',
    symbol: '♣',
    accent: '#34D399',
    glow: 'rgba(52, 211, 153, 0.35)',
  },
};

const PRESET_OPTIONS: { id: PhotoshootPreset; label: string }[] = [
  { id: 'all-hands', label: 'All-Hands Generic' },
  { id: 'winning-team', label: 'Winning Team Champion' },
  { id: 'suit-team', label: 'Card-Suit Team' },
  { id: 'unique-gift', label: 'Most Unique Gift' },
];

export function PhotoshootView({
  state,
  dispatch,
  isStageMode,
  cleanPhotoMode = false,
  onToggleCleanPhoto,
}: PhotoshootViewProps) {
  const finalsWinner = resolveRaceWinner(state.races.finals);
  const championSuit: SuitId | null =
    state.photoshootChampionOverride ?? finalsWinner;
  const activeSuitMeta = SUIT_META[state.photoshootSuit];
  const championMeta = championSuit ? SUIT_META[championSuit] : null;
  const isGiftExchangeEnabled = state.segments.some(
    (s) => s.id === 'gift-exchange' && s.enabled,
  );
  const availablePresets = isGiftExchangeEnabled
    ? PRESET_OPTIONS
    : PRESET_OPTIONS.filter((preset) => preset.id !== 'unique-gift');
  const activePreset: PhotoshootPreset =
    state.photoshootPreset === 'unique-gift' && !isGiftExchangeEnabled
      ? 'all-hands'
      : state.photoshootPreset;

  return (
    <section className="relative w-full h-[calc(100vh-6rem)] flex items-center justify-center px-6 py-4 overflow-hidden">
      {/* Compact Floating Preset Selector (Host Mode Only) */}
      {!isStageMode && !cleanPhotoMode && (
        <div className="fixed top-6 left-6 z-40 rounded-2xl bg-[var(--surface-card)] backdrop-blur-md border border-[#F5C542]/40 p-3 flex flex-col gap-2.5 shadow-2xl max-w-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[var(--accent-gold)] font-bold">
              Backdrop Preset
            </p>
            {onToggleCleanPhoto && (
              <button
                type="button"
                onClick={onToggleCleanPhoto}
                title="Hide host controls for clean photo (Esc to exit)"
                className="rounded-lg border border-[#F5C542]/50 bg-[#F5C542]/15 px-2 py-0.5 text-[11px] font-bold text-[#F5C542] transition hover:bg-[#F5C542]/30 cursor-pointer"
              >
                Clean Photo
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {availablePresets.map((preset) => {
              const isActive = activePreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'SET_PHOTOSHOOT_PRESET', preset: preset.id })
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#F5C542] text-[#071A14]'
                      : 'bg-white/10 text-[#FBF7EE]/80 hover:bg-white/20'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {activePreset === 'suit-team' && (
            <div className="flex items-center justify-between gap-1 pt-1 border-t border-white/10">
              {SUITS.map((suit) => (
                <button
                  key={suit}
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'SET_PHOTOSHOOT_SUIT', suit })
                  }
                  className={`flex-1 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    state.photoshootSuit === suit
                      ? 'bg-[#F5C542]/30 border border-[#F5C542] text-[#FBF7EE]'
                      : 'bg-white/5 text-[#FBF7EE]/65 hover:bg-white/15'
                  }`}
                >
                  {SUIT_META[suit].symbol}
                </button>
              ))}
            </div>
          )}

          {activePreset === 'winning-team' && (
            <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE', suit: null })
                  }
                  className={`px-2 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    state.photoshootChampionOverride === null
                      ? 'bg-[#F5C542]/30 border border-[#F5C542] text-[#FBF7EE]'
                      : 'bg-white/5 text-[#FBF7EE]/65 hover:bg-white/15'
                  }`}
                >
                  Auto
                </button>
                {SUITS.map((suit) => (
                  <button
                    key={suit}
                    type="button"
                    onClick={() =>
                      dispatch({ type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE', suit })
                    }
                    className={`flex-1 py-1 rounded-md text-xs font-bold cursor-pointer ${
                      championSuit === suit
                        ? 'bg-[#F5C542]/30 border border-[#F5C542] text-[#FBF7EE]'
                        : 'bg-white/5 text-[#FBF7EE]/65 hover:bg-white/15'
                    }`}
                  >
                    {SUIT_META[suit].symbol}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 1. All-Hands Generic */}
      {activePreset === 'all-hands' && (
        <div className="w-full max-w-5xl max-h-[calc(100vh-8rem)] rounded-[2.5rem] border-4 border-[#F5C542]/60 bg-gradient-to-b from-[#0D2B20]/90 to-[#071A14]/95 p-8 md:p-12 text-center shadow-[0_0_80px_rgba(245,197,66,0.2)] flex flex-col items-center justify-center gap-5">
          <div className="text-5xl md:text-6xl">🎄</div>
          <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[var(--accent-gold)] font-bold">
            Merry Christmas &amp; Happy Holidays
          </p>
          <h1
            className="text-4xl md:text-6xl font-bold text-[#FBF7EE] tracking-wide leading-tight"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            2026 iH Team Building
          </h1>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            {SUITS.map((suit) => (
              <SuitBadge key={suit} suit={suit} size="lg" />
            ))}
          </div>
        </div>
      )}

      {/* 2. Winning Team Champion */}
      {activePreset === 'winning-team' && (
        <div className="w-full max-w-5xl max-h-[calc(100vh-8rem)] rounded-[2.5rem] border-4 border-[#F5C542] bg-gradient-to-b from-[#0D2B20]/95 to-[#071A14]/95 p-8 md:p-12 text-center shadow-[0_0_90px_rgba(245,197,66,0.35)] flex flex-col items-center justify-center gap-4">
          <div className="text-5xl md:text-6xl">🏆</div>
          <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[var(--accent-gold)] font-bold">
            Race 3 Finals Champion • 總冠軍
          </p>
          {championSuit !== null && championMeta !== null ? (
            <>
              <div className="flex items-center gap-4">
                <span className="text-4xl text-[#F5C542]">🌿</span>
                <SuitBadge suit={championSuit} size="lg" />
                <span className="text-4xl text-[#F5C542]">🌿</span>
              </div>
              <h1
                className="text-4xl md:text-6xl font-bold text-[#FBF7EE] tracking-wide"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Team {championMeta.name} {championMeta.zh}
              </h1>
              <p className="text-lg text-[#F5C542]/90 font-semibold tracking-widest uppercase">
                2026 iH Team Building Champions
              </p>
            </>
          ) : (
            <>
              <h1
                className="text-4xl md:text-6xl font-bold text-[#FBF7EE] tracking-wide"
                style={{ fontFamily: 'Cinzel, serif' }}
              >
                Finals Winner Pending
              </h1>
              <p className="text-lg text-[#F5C542]/90 font-semibold tracking-wide">
                等待總決賽冠軍 • Complete Race 3 or select a manual override
              </p>
            </>
          )}
        </div>
      )}

      {/* 3. Card-Suit Team Backdrop */}
      {activePreset === 'suit-team' && (
        <div
          className="w-full max-w-5xl max-h-[calc(100vh-8rem)] rounded-[2.5rem] border-4 border-[#F5C542]/70 bg-gradient-to-b from-[#0D2B20]/90 to-[#071A14]/95 p-8 md:p-12 text-center flex flex-col items-center justify-center gap-5"
          style={{ boxShadow: `0 0 85px ${activeSuitMeta.glow}` }}
        >
          <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[var(--accent-gold)] font-bold">
            2026 iH Team Building
          </p>
          <div
            className="text-7xl md:text-8xl leading-none"
            style={{ color: activeSuitMeta.accent }}
          >
            {activeSuitMeta.symbol}
          </div>
          <h1
            className="text-4xl md:text-6xl font-bold text-[#FBF7EE] tracking-wide"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            {activeSuitMeta.name} {activeSuitMeta.zh}
          </h1>
          <div className="text-sm uppercase tracking-[0.25em] text-[#FBF7EE]/70">
            ❄ Festive Squad Photo ❄
          </div>
        </div>
      )}

      {/* 4. Most Unique Gift Award */}
      {activePreset === 'unique-gift' && (
        <div className="w-full max-w-5xl max-h-[calc(100vh-8rem)] rounded-[2.5rem] border-4 border-[#F5C542] bg-gradient-to-b from-[#0D2B20]/95 to-[#071A14]/95 p-8 md:p-12 text-center shadow-[0_0_90px_rgba(245,197,66,0.3)] flex flex-col items-center justify-center gap-4">
          <div className="text-5xl md:text-6xl">🎁</div>
          <p className="text-sm md:text-base uppercase tracking-[0.3em] text-[var(--accent-gold)] font-bold">
            Frank&apos;s Pick • Most Unique Gift • NT$500
          </p>
          <h1
            className="text-4xl md:text-6xl font-bold text-[#FBF7EE] tracking-wide"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            {state.uniqueGift.winnerName.trim() || 'Most Unique Gift Winner'}
          </h1>
          <p className="text-2xl md:text-3xl text-[#F5C542] font-semibold">
            {state.uniqueGift.giftTitle.trim() || '2026 iH Holiday Exchange'}
          </p>
        </div>
      )}
    </section>
  );
}
