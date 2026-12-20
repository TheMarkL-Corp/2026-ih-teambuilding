import { type Dispatch } from 'react';
import { SuitBadge } from '../components/SuitBadge';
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
    accent: '#FF6B70',
    glow: 'rgba(217, 56, 58, 0.45)',
  },
  clubs: {
    name: 'Clubs',
    zh: '梅花',
    symbol: '♣',
    accent: '#E2E8F0',
    glow: 'rgba(148, 163, 184, 0.35)',
  },
};

const PRESET_OPTIONS: { id: PhotoshootPreset; label: string }[] = [
  { id: 'all-hands', label: 'All-Hands Generic' },
  { id: 'winning-team', label: 'Winning Team Champion' },
  { id: 'suit-team', label: 'Card-Suit Team' },
  { id: 'unique-gift', label: 'Most Unique Gift' },
];

export function getScoreboardChampion(
  teams: EventState['teams'],
): { leader: SuitId | null; tied: SuitId[] } {
  let maxScore = 0;
  for (const suit of SUITS) {
    if (teams[suit].score > maxScore) {
      maxScore = teams[suit].score;
    }
  }
  if (maxScore <= 0) {
    return { leader: null, tied: [] };
  }
  const tied = SUITS.filter((suit) => teams[suit].score === maxScore);
  return { leader: tied[0] ?? null, tied };
}

export function PhotoshootView({
  state,
  dispatch,
  isStageMode,
  cleanPhotoMode = false,
  onToggleCleanPhoto,
}: PhotoshootViewProps) {
  const scoreboard = getScoreboardChampion(state.teams);
  const championSuit: SuitId =
    state.photoshootChampionOverride ?? scoreboard.leader ?? state.photoshootSuit;
  const activeSuitMeta = SUIT_META[state.photoshootSuit];
  const championMeta = SUIT_META[championSuit];
  const championScore = state.teams[championSuit].score;

  return (
    <section className="relative w-full min-h-[calc(100vh-2rem)] flex items-center justify-center px-6 py-10 overflow-hidden">
      {/* Decorative Snowflakes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden opacity-30"
      >
        <span className="absolute top-10 left-[10%] text-3xl text-[#FBF7EE]">
          ❄
        </span>
        <span className="absolute top-20 right-[14%] text-4xl text-[#D4AF37]">
          ✦
        </span>
        <span className="absolute bottom-16 left-[18%] text-4xl text-[#D4AF37]">
          ✦
        </span>
        <span className="absolute bottom-12 right-[12%] text-3xl text-[#FBF7EE]">
          ❄
        </span>
      </div>

      {/* Compact Floating Preset Selector (Host Mode Only) */}
      {!isStageMode && !cleanPhotoMode && (
        <div className="fixed top-6 left-6 z-40 rounded-2xl bg-black/75 backdrop-blur-md border border-[#D4AF37]/40 p-3 flex flex-col gap-2.5 shadow-2xl max-w-xs">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#D4AF37] font-bold">
              Backdrop Preset
            </p>
            {onToggleCleanPhoto && (
              <button
                type="button"
                onClick={onToggleCleanPhoto}
                title="Hide host controls for clean photo (Esc to exit)"
                className="rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2 py-0.5 text-[11px] font-bold text-[#F5C542] transition hover:bg-[#D4AF37]/30 cursor-pointer"
              >
                Clean Photo
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {PRESET_OPTIONS.map((preset) => {
              const isActive = state.photoshootPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'SET_PHOTOSHOOT_PRESET', preset: preset.id })
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer text-left ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#0D231B]'
                      : 'bg-white/10 text-[#FBF7EE]/80 hover:bg-white/20'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {state.photoshootPreset === 'suit-team' && (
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
                      ? 'bg-[#D4AF37]/30 border border-[#D4AF37] text-[#FBF7EE]'
                      : 'bg-white/5 text-[#FBF7EE]/65 hover:bg-white/15'
                  }`}
                >
                  {SUIT_META[suit].symbol}
                </button>
              ))}
            </div>
          )}

          {state.photoshootPreset === 'winning-team' && (
            <div className="flex flex-col gap-1.5 pt-1 border-t border-white/10">
              <div className="flex items-center justify-between gap-1">
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'SET_PHOTOSHOOT_CHAMPION_OVERRIDE', suit: null })
                  }
                  className={`px-2 py-1 rounded-md text-xs font-bold cursor-pointer ${
                    state.photoshootChampionOverride === null
                      ? 'bg-[#D4AF37]/30 border border-[#D4AF37] text-[#FBF7EE]'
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
                        ? 'bg-[#D4AF37]/30 border border-[#D4AF37] text-[#FBF7EE]'
                        : 'bg-white/5 text-[#FBF7EE]/65 hover:bg-white/15'
                    }`}
                  >
                    {SUIT_META[suit].symbol}
                  </button>
                ))}
              </div>
              {scoreboard.tied.length > 1 && state.photoshootChampionOverride === null && (
                <p className="text-[10px] text-[#D4AF37]/90">
                  Tie on scoreboard — pick suit or keep Auto
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* 1. All-Hands Generic */}
      {state.photoshootPreset === 'all-hands' && (
        <div className="w-full max-w-5xl rounded-[2.5rem] border-4 border-[#D4AF37]/60 bg-gradient-to-b from-[#13382B]/90 to-[#0B1F18]/95 p-10 md:p-16 text-center shadow-[0_0_80px_rgba(212,175,55,0.2)] flex flex-col items-center gap-6">
          <div className="text-5xl md:text-6xl">🎄</div>
          <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[#D4AF37] font-bold">
            Merry Christmas &amp; Happy Holidays
          </p>
          <h1
            className="text-5xl md:text-7xl font-bold text-[#FBF7EE] tracking-wide leading-tight"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            2026 iH Team Building
          </h1>
          <div className="flex items-center gap-5 pt-4">
            {SUITS.map((suit) => (
              <SuitBadge key={suit} suit={suit} size="lg" />
            ))}
          </div>
        </div>
      )}

      {/* 2. Winning Team Champion */}
      {state.photoshootPreset === 'winning-team' && (
        <div className="w-full max-w-5xl rounded-[2.5rem] border-4 border-[#D4AF37] bg-gradient-to-b from-[#1A3F30]/95 to-[#0B1F18]/95 p-10 md:p-16 text-center shadow-[0_0_90px_rgba(212,175,55,0.35)] flex flex-col items-center gap-5">
          <div className="text-6xl md:text-7xl">🏆</div>
          <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[#D4AF37] font-bold">
            Winning Team Champion • 總冠軍
          </p>
          <div className="flex items-center gap-4">
            <span className="text-4xl text-[#D4AF37]">🌿</span>
            <SuitBadge suit={championSuit} size="lg" />
            <span className="text-4xl text-[#D4AF37]">🌿</span>
          </div>
          <h1
            className="text-5xl md:text-7xl font-bold text-[#FBF7EE] tracking-wide"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Team {championMeta.name} {championMeta.zh}
          </h1>
          <p className="text-lg text-[#D4AF37]/90 font-semibold tracking-widest uppercase">
            2026 iH Team Building Champions{championScore > 0 ? ` • ${championScore} pts` : ''}
          </p>
        </div>
      )}

      {/* 3. Card-Suit Team Backdrop */}
      {state.photoshootPreset === 'suit-team' && (
        <div
          className="w-full max-w-5xl rounded-[2.5rem] border-4 border-[#D4AF37]/70 bg-gradient-to-b from-[#13382B]/90 to-[#0B1F18]/95 p-10 md:p-16 text-center flex flex-col items-center gap-6"
          style={{ boxShadow: `0 0 85px ${activeSuitMeta.glow}` }}
        >
          <p className="text-sm md:text-base uppercase tracking-[0.35em] text-[#D4AF37] font-bold">
            2026 iH Team Building
          </p>
          <div
            className="text-8xl md:text-9xl leading-none"
            style={{ color: activeSuitMeta.accent }}
          >
            {activeSuitMeta.symbol}
          </div>
          <h1
            className="text-5xl md:text-7xl font-bold text-[#FBF7EE] tracking-wide"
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
      {state.photoshootPreset === 'unique-gift' && (
        <div className="w-full max-w-5xl rounded-[2.5rem] border-4 border-[#D4AF37] bg-gradient-to-b from-[#203B2F]/95 to-[#0B1F18]/95 p-10 md:p-16 text-center shadow-[0_0_90px_rgba(212,175,55,0.3)] flex flex-col items-center gap-5">
          <div className="text-5xl md:text-6xl">🎁</div>
          <p className="text-sm md:text-base uppercase tracking-[0.3em] text-[#D4AF37] font-bold">
            Frank&apos;s Pick • Most Unique Gift • NT$500
          </p>
          <h1
            className="text-5xl md:text-7xl font-bold text-[#FBF7EE] tracking-wide"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            {state.uniqueGift.winnerName.trim() || 'Most Unique Gift Winner'}
          </h1>
          <p className="text-2xl md:text-3xl text-[#D4AF37] font-semibold">
            {state.uniqueGift.giftTitle.trim() || '2026 iH Holiday Exchange'}
          </p>
        </div>
      )}
    </section>
  );
}
