import type { SuitId } from '../types/event';

interface SuitBadgeProps {
  suit: SuitId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showLabel?: boolean;
  className?: string;
}

const SUIT_META: Record<
  SuitId,
  {
    symbol: string;
    label: string;
    colorClass: string;
    bgClass: string;
    borderClass: string;
  }
> = {
  spades: {
    symbol: '♠',
    label: 'Spades 黑桃',
    colorClass: 'text-slate-100',
    bgClass: 'bg-slate-800/75',
    borderClass: 'border-slate-400/40',
  },
  hearts: {
    symbol: '♥',
    label: 'Hearts 愛心',
    colorClass: 'text-[#FF5C62]',
    bgClass: 'bg-[#D9383A]/20',
    borderClass: 'border-[#D9383A]/55',
  },
  diamonds: {
    symbol: '♦',
    label: 'Diamonds 菱形',
    colorClass: 'text-[#F5C542]',
    bgClass: 'bg-[#F5C542]/15',
    borderClass: 'border-[#F5C542]/50',
  },
  clubs: {
    symbol: '♣',
    label: 'Clubs 梅花',
    colorClass: 'text-emerald-300',
    bgClass: 'bg-emerald-500/15',
    borderClass: 'border-emerald-400/45',
  },
};

const SIZE_CLASSES: Record<
  'sm' | 'md' | 'lg' | 'xl',
  { badge: string; symbol: string; label: string }
> = {
  sm: {
    badge: 'px-2.5 py-1 gap-1.5 rounded-full',
    symbol: 'text-sm',
    label: 'text-xs font-semibold',
  },
  md: {
    badge: 'px-3.5 py-1.5 gap-2 rounded-full',
    symbol: 'text-lg',
    label: 'text-sm font-semibold',
  },
  lg: {
    badge: 'px-4 py-2 gap-2.5 rounded-2xl',
    symbol: 'text-2xl',
    label: 'text-lg sm:text-xl font-bold',
  },
  xl: {
    badge: 'px-5 py-3 gap-3 rounded-2xl',
    symbol: 'text-3xl sm:text-4xl',
    label: 'text-xl sm:text-2xl font-bold',
  },
};

/**
 * Reusable card-suit emblem with English + Chinese label and suit accent styling.
 */
export function SuitBadge({
  suit,
  size = 'md',
  showLabel = true,
  className = '',
}: SuitBadgeProps) {
  const meta = SUIT_META[suit];
  const sizing = SIZE_CLASSES[size];

  return (
    <span
      className={`inline-flex items-center border backdrop-blur-sm ${meta.bgClass} ${meta.borderClass} ${sizing.badge} ${className}`}
    >
      <span aria-hidden="true" className={`leading-none ${meta.colorClass} ${sizing.symbol}`}>
        {meta.symbol}
      </span>
      {showLabel && (
        <span className={`tracking-wide text-white/95 ${sizing.label}`}>{meta.label}</span>
      )}
    </span>
  );
}
