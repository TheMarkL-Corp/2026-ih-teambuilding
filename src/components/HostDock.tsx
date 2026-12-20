import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  ExternalLink,
  HelpCircle,
  Maximize2,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { SegmentConfig, SegmentId } from '../types/event';

interface HostDockProps {
  isStageMode?: boolean;
  dockVisible: boolean;
  segments: SegmentConfig[];
  activeSegmentId: SegmentId;
  muted: boolean;
  clockVisible: boolean;
  onPrevSegment: () => void;
  onNextSegment: () => void;
  onSelectSegment: (segmentId: SegmentId) => void;
  onToggleSegment: (segmentId: SegmentId) => void;
  onToggleMute: () => void;
  onToggleClock: () => void;
  onToggleFullscreen: () => void;
  onResetEvent: () => void;
}

/**
 * Collapsible bottom host control bar. Hidden in Stage mode or when `dockVisible` is false.
 */
export function HostDock({
  isStageMode = false,
  dockVisible,
  segments,
  activeSegmentId,
  muted,
  clockVisible,
  onPrevSegment,
  onNextSegment,
  onSelectSegment,
  onToggleSegment,
  onToggleMute,
  onToggleClock,
  onToggleFullscreen,
  onResetEvent,
}: HostDockProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [popupBlockedNotice, setPopupBlockedNotice] = useState(false);
  const pillsRef = useRef<HTMLDivElement | null>(null);
  const activePillRef = useRef<HTMLButtonElement | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    activePillRef.current?.scrollIntoView?.({
      inline: 'center',
      behavior: 'smooth',
      block: 'nearest',
    });
  }, [activeSegmentId]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (isStageMode || !dockVisible) {
    return null;
  }

  const enabledSegments = segments.filter((segment) => segment.enabled);
  const activeIndex = enabledSegments.findIndex((s) => s.id === activeSegmentId);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex !== -1 && activeIndex < enabledSegments.length - 1;
  const stepNumber = activeIndex >= 0 ? activeIndex + 1 : 1;

  const scrollPills = (delta: number) => {
    pillsRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  const handlePopOutStage = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('mode', 'stage');
    const win = window.open(url.toString(), 'ih-teambuilding-stage', 'noopener,noreferrer');
    if (!win) {
      setPopupBlockedNotice(true);
      window.setTimeout(() => setPopupBlockedNotice(false), 4500);
    } else {
      setPopupBlockedNotice(false);
    }
  };

  const handleResetClick = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
      resetTimerRef.current = window.setTimeout(() => {
        setConfirmReset(false);
        resetTimerRef.current = null;
      }, 6000);
      return;
    }
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
    setConfirmReset(false);
    onResetEvent();
  };

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[min(96vw,1120px)] -translate-x-1/2">
      {/* Friendly popup-blocked notice */}
      {popupBlockedNotice && (
        <div
          role="status"
          className="mb-2 rounded-xl border border-[#F5C542]/50 bg-[#071A14]/95 px-4 py-2 text-center text-xs font-medium text-[#F5C542] shadow-lg backdrop-blur-md"
        >
          Popup blocked by browser. Please allow popups or{' '}
          <a
            href="?mode=stage"
            target="_blank"
            rel="noreferrer"
            className="font-bold underline hover:text-white"
          >
            Open Stage Tab
          </a>
          .
        </div>
      )}

      {/* Keyboard Shortcuts popover */}
      {shortcutsOpen && !collapsed && (
        <div className="mb-2 rounded-2xl border border-[#F5C542]/35 bg-[#071A14]/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#F5C542]">
              Keyboard Shortcuts
            </h3>
            <button
              type="button"
              onClick={() => setShortcutsOpen(false)}
              className="rounded-lg px-2 py-0.5 text-xs text-white/70 hover:bg-white/10 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
            {[
              ['← / →', 'Prev / Next'],
              ['H', 'Toggle Dock'],
              ['C', 'Clock'],
              ['M', 'Mute'],
              ['F', 'Fullscreen'],
              ['Space / 1 / 2', 'Drone Race'],
            ].map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5"
              >
                <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#F5C542]">
                  {key}
                </kbd>
                <span className="text-white/85">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Manage Games popover */}
      {manageOpen && !collapsed && (
        <div className="mb-2 rounded-2xl border border-[#F5C542]/35 bg-[#071A14]/95 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wider uppercase text-[#F5C542]">
              Manage Games &amp; Segments
            </h3>
            <button
              type="button"
              onClick={() => setManageOpen(false)}
              className="rounded-lg px-2 py-0.5 text-xs text-white/70 hover:bg-white/10 hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {segments.map((segment) => (
              <label
                key={segment.id}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs hover:border-[#F5C542]/40"
              >
                <input
                  type="checkbox"
                  checked={segment.enabled}
                  onChange={() => onToggleSegment(segment.id)}
                  className="h-3.5 w-3.5 accent-[#F5C542]"
                />
                <span className="truncate font-medium text-white/90">{segment.title}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Main Dock Bar */}
      <div className="rounded-2xl border border-[#F5C542]/35 bg-[#071A14]/90 px-3 py-2.5 shadow-2xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-2">
          {/* Left: Prev / Next + Collapse */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? 'Expand host dock' : 'Collapse host dock'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white"
            >
              {collapsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onPrevSegment}
              disabled={!hasPrev}
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>

            <button
              type="button"
              onClick={onNextSegment}
              disabled={!hasNext}
              className="inline-flex items-center gap-1 rounded-xl border border-[#F5C542]/45 bg-[#F5C542]/15 px-2.5 py-1.5 text-xs font-semibold text-[#F5C542] hover:bg-[#F5C542]/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            <span
              aria-label="Segment step"
              className="px-1.5 font-mono text-[11px] font-semibold tabular-nums text-white/70"
            >
              {stepNumber} / {enabledSegments.length}
            </span>
          </div>

          {/* Center: Quick segment switcher pills with scroll controls & edge fade */}
          {!collapsed && (
            <div className="flex min-w-0 flex-1 items-center gap-1">
              <button
                type="button"
                onClick={() => scrollPills(-200)}
                aria-label="Scroll segments left"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="relative min-w-0 flex-1">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-gradient-to-r from-[#071A14]/90 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 bg-gradient-to-l from-[#071A14]/90 to-transparent"
                />
                <div
                  ref={pillsRef}
                  className="no-scrollbar flex items-center gap-1.5 overflow-x-auto px-3 py-0.5"
                >
                  {enabledSegments.map((segment) => {
                    const isActive = segment.id === activeSegmentId;
                    return (
                      <button
                        key={segment.id}
                        ref={isActive ? activePillRef : null}
                        type="button"
                        onClick={() => onSelectSegment(segment.id)}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isActive
                            ? 'bg-[#F5C542] text-[#071A14] shadow-sm'
                            : 'border border-white/15 bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        {segment.title}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => scrollPills(200)}
                aria-label="Scroll segments right"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-white/75 hover:bg-white/15 hover:text-white"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Right: Host utilities */}
          <div className="flex items-center gap-1.5">
            {!collapsed && (
              <button
                type="button"
                onClick={() => setManageOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
                  manageOpen
                    ? 'border-[#F5C542] bg-[#F5C542]/20 text-[#F5C542]'
                    : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Manage Games</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleMute}
              title="Toggle Mute (M)"
              aria-label="Toggle Mute (M)"
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-semibold ${
                muted
                  ? 'border-[#D9383A]/60 bg-[#D9383A]/20 text-[#FF8A8C]'
                  : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
              }`}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              <span className="hidden md:inline">M</span>
            </button>

            <button
              type="button"
              onClick={onToggleClock}
              title="Toggle Corner Clock (C)"
              aria-label="Toggle Corner Clock (C)"
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-semibold ${
                clockVisible
                  ? 'border-[#F5C542]/50 bg-[#F5C542]/15 text-[#F5C542]'
                  : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span className="hidden md:inline">C</span>
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              title="Toggle Fullscreen (F)"
              aria-label="Toggle Fullscreen (F)"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2 text-xs font-semibold text-white/85 hover:bg-white/15"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="hidden md:inline">F</span>
            </button>

            {!collapsed && (
              <button
                type="button"
                onClick={() => {
                  setShortcutsOpen((prev) => !prev);
                  setManageOpen(false);
                }}
                title="Keyboard Shortcuts"
                aria-label="Keyboard Shortcuts"
                className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2 text-xs font-semibold transition ${
                  shortcutsOpen
                    ? 'border-[#F5C542] bg-[#F5C542]/20 text-[#F5C542]'
                    : 'border-white/15 bg-white/5 text-white/85 hover:bg-white/15'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span className="hidden xl:inline">Shortcuts</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePopOutStage}
              title="Pop-out Stage (?mode=stage)"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#F5C542]/40 bg-[#F5C542]/15 px-2.5 text-xs font-semibold text-[#F5C542] hover:bg-[#F5C542]/25"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Stage</span>
            </button>

            <button
              type="button"
              onClick={handleResetClick}
              title="Reset Event"
              className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-xs font-semibold transition ${
                confirmReset
                  ? 'border-[#D9383A] bg-[#D9383A] text-white'
                  : 'border-[#D9383A]/45 bg-[#D9383A]/15 text-[#FF8A8C] hover:bg-[#D9383A]/30'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{confirmReset ? 'Confirm?' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
