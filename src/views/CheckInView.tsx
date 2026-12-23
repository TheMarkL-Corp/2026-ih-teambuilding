import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  RefreshCw,
  Search,
  Sparkles,
  Undo2,
  Users,
  X,
} from 'lucide-react';
import { SuitBadge } from '../components/SuitBadge';
import {
  DEFAULT_EMPLOYEES,
  DEFAULT_GOOGLE_SHEET_URL,
  SUIT_OPTIONS,
  filterEmployees,
} from '../data/employees';
import { buildCoordinatorShareUrl, type CheckInSyncState } from '../lib/sheetsApi';
import { playSound } from '../lib/sound';
import type { EmployeeRecord, SuitId } from '../types/event';

export interface CheckInViewProps {
  isStageMode?: boolean;
  isCoordinatorMode?: boolean;
  employees?: EmployeeRecord[];
  muted?: boolean;
  syncState?: CheckInSyncState;
  onCheckIn?: (employeeId: string, suit: SuitId) => void | Promise<void>;
  onUncheckIn?: (employeeId: string) => void | Promise<void>;
  onRefresh?: () => void | Promise<void>;
  onUpdateApiUrl?: (url: string) => void;
}

type RosterFilter = 'all' | 'pending' | 'checked-in' | SuitId;

const DEFAULT_SYNC_STATE: CheckInSyncState = {
  status: 'unconfigured',
  lastSyncedAt: null,
  error: null,
  apiUrl: '',
  sheetUrl: DEFAULT_GOOGLE_SHEET_URL,
};

const SUIT_BUTTON_STYLES: Record<SuitId, { idle: string; selected: string }> = {
  spades: {
    idle: 'border-slate-400/35 bg-slate-800/60 text-slate-100 hover:border-slate-300/70 hover:bg-slate-800/90',
    selected:
      'border-slate-100 bg-slate-700/95 text-white shadow-[0_0_20px_rgba(241,245,249,0.28)] ring-2 ring-slate-200/70',
  },
  hearts: {
    idle: 'border-[#D9383A]/45 bg-[#D9383A]/15 text-[#FF8A8C] hover:border-[#FF5C62] hover:bg-[#D9383A]/25',
    selected:
      'border-[#FF5C62] bg-[#D9383A]/40 text-white shadow-[0_0_20px_rgba(217,56,58,0.35)] ring-2 ring-[#FF5C62]/80',
  },
  diamonds: {
    idle: 'border-[#F5C542]/45 bg-[#F5C542]/12 text-[#F5C542] hover:border-[#F5C542] hover:bg-[#F5C542]/22',
    selected:
      'border-[#F5C542] bg-[#F5C542]/30 text-white shadow-[0_0_20px_rgba(245,197,66,0.35)] ring-2 ring-[#F5C542]/80',
  },
  clubs: {
    idle: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200 hover:border-emerald-300 hover:bg-emerald-500/25',
    selected:
      'border-emerald-300 bg-emerald-500/35 text-white shadow-[0_0_20px_rgba(52,211,153,0.3)] ring-2 ring-emerald-300/80',
  },
};

function sortCheckedInDesc(employees: EmployeeRecord[]): EmployeeRecord[] {
  return employees
    .filter((emp) => emp.checkedIn && emp.suit !== null)
    .sort((a, b) => {
      const timeA = a.checkedInAt ? Date.parse(a.checkedInAt) : 0;
      const timeB = b.checkedInAt ? Date.parse(b.checkedInAt) : 0;
      if (timeB !== timeA) return timeB - timeA;
      return a.englishName.localeCompare(b.englishName);
    });
}

function getSuitCounts(employees: EmployeeRecord[]): Record<SuitId, number> {
  const counts: Record<SuitId, number> = {
    spades: 0,
    hearts: 0,
    diamonds: 0,
    clubs: 0,
  };
  for (const emp of employees) {
    if (emp.checkedIn && emp.suit) {
      counts[emp.suit] += 1;
    }
  }
  return counts;
}

export function CheckInView({
  isStageMode = false,
  isCoordinatorMode = false,
  employees = DEFAULT_EMPLOYEES,
  muted = true,
  syncState = DEFAULT_SYNC_STATE,
  onCheckIn,
  onUncheckIn,
  onRefresh,
  onUpdateApiUrl,
}: CheckInViewProps) {
  // --- Shared derived state ---
  const totalCount = employees.length;
  const checkedInList = useMemo(() => sortCheckedInDesc(employees), [employees]);
  const checkedInCount = checkedInList.length;
  const suitCounts = useMemo(() => getSuitCounts(employees), [employees]);
  const progressPercent = totalCount > 0 ? Math.round((checkedInCount / totalCount) * 100) : 0;

  // --- Stage Mode: Real-time arrival spotlight & chime ---
  const seenCheckInsRef = useRef<Map<string, string> | null>(null);
  const [spotlightEmployee, setSpotlightEmployee] = useState<EmployeeRecord | null>(
    () => checkedInList[0] ?? null
  );

  useEffect(() => {
    if (seenCheckInsRef.current === null) {
      const initialMap = new Map<string, string>();
      for (const emp of checkedInList) {
        initialMap.set(emp.employeeId, emp.checkedInAt ?? '');
      }
      seenCheckInsRef.current = initialMap;
      if (checkedInList[0]) {
        setSpotlightEmployee(checkedInList[0]);
      }
      return;
    }

    const prevMap = seenCheckInsRef.current;
    const newlyArrived = checkedInList.filter((emp) => {
      const prevTs = prevMap.get(emp.employeeId);
      return prevTs === undefined || prevTs !== (emp.checkedInAt ?? '');
    });

    const nextMap = new Map<string, string>();
    for (const emp of checkedInList) {
      nextMap.set(emp.employeeId, emp.checkedInAt ?? '');
    }
    seenCheckInsRef.current = nextMap;

    if (newlyArrived.length > 0) {
      setSpotlightEmployee(newlyArrived[0]);
      if (isStageMode) {
        playSound('pointChime', muted);
      }
    } else if (
      spotlightEmployee &&
      !checkedInList.some((e) => e.employeeId === spotlightEmployee.employeeId)
    ) {
      setSpotlightEmployee(checkedInList[0] ?? null);
    } else if (!spotlightEmployee && checkedInList[0]) {
      setSpotlightEmployee(checkedInList[0]);
    }
  }, [checkedInList, isStageMode, muted, spotlightEmployee]);

  // --- Coordinator / Host Mode state ---
  const [query, setQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(null);
  const [selectedSuit, setSelectedSuit] = useState<SuitId | null>(null);
  const [rosterFilter, setRosterFilter] = useState<RosterFilter>('all');
  const [setupOpen, setSetupOpen] = useState(false);
  const [apiInput, setApiInput] = useState(syncState.apiUrl);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setApiInput(syncState.apiUrl);
  }, [syncState.apiUrl]);

  const selectedEmployee = useMemo(
    () => employees.find((e) => e.employeeId === selectedEmployeeId) ?? null,
    [employees, selectedEmployeeId]
  );

  const suggestions = useMemo(
    () => filterEmployees(employees, query, 8),
    [employees, query]
  );

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, suggestions.length]);

  const filteredRoster = useMemo(() => {
    if (rosterFilter === 'all') return employees;
    if (rosterFilter === 'pending') return employees.filter((e) => !e.checkedIn);
    if (rosterFilter === 'checked-in') return checkedInList;
    return employees.filter((e) => e.checkedIn && e.suit === rosterFilter);
  }, [employees, checkedInList, rosterFilter]);

  const handleSelectEmployee = (emp: EmployeeRecord) => {
    setSelectedEmployeeId(emp.employeeId);
    setSelectedSuit(emp.suit);
    setQuery(emp.displayName);
    setDropdownOpen(false);
  };

  const handleClearSelection = () => {
    setSelectedEmployeeId(null);
    setSelectedSuit(null);
    setQuery('');
    setDropdownOpen(false);
    searchInputRef.current?.focus();
  };

  const handleSubmitCheckIn = async () => {
    if (!selectedEmployee || !selectedSuit) return;
    const empId = selectedEmployee.employeeId;
    const empName = selectedEmployee.displayName;
    const suit = selectedSuit;
    const suitOption = SUIT_OPTIONS.find((s) => s.id === suit);

    playSound('pointChime', muted);
    setLastFeedback(
      `Checked in ${empName} → ${suitOption?.symbol ?? ''} ${suitOption?.name ?? suit}`
    );

    setSelectedEmployeeId(null);
    setSelectedSuit(null);
    setQuery('');
    setDropdownOpen(false);
    searchInputRef.current?.focus();

    await onCheckIn?.(empId, suit);
  };

  const handleCopyCoordinatorLink = async () => {
    const shareUrl = buildCoordinatorShareUrl(syncState.apiUrl);
    try {
      await navigator.clipboard?.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Fallback if clipboard API is unavailable
      setCopiedLink(false);
    }
  };

  // ============================================================================
  // STAGE DISPLAY MODE (?mode=stage)
  // ============================================================================
  if (isStageMode) {
    return (
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6">
        <header className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-300/80">
            Welcome · Registration &amp; Check-In
          </p>
          <h1
            className="mt-1 text-3xl font-bold tracking-wide text-[#F5C542] sm:text-5xl"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Checked-In Players
          </h1>
        </header>

        {/* Live Headcount Hero + Real-Time Name Spotlight */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Live Total Count */}
          <div className="flex flex-col justify-between rounded-3xl border border-[#F5C542]/45 bg-[#081A11]/90 p-6 shadow-2xl backdrop-blur-md lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                <Users className="h-4 w-4 text-[#F5C542]" />
                Players Checked In
              </span>
              <span className="rounded-full border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                LIVE
              </span>
            </div>

            <div className="my-5 flex items-baseline gap-3">
              <motion.span
                key={checkedInCount}
                initial={{ scale: 1.15, color: '#ffffff' }}
                animate={{ scale: 1, color: '#F5C542' }}
                transition={{ duration: 0.25 }}
                aria-label="Live checked-in count"
                className="font-mono text-6xl font-black tabular-nums text-[#F5C542] sm:text-7xl"
              >
                {checkedInCount}
              </motion.span>
              <span className="font-mono text-2xl font-bold text-emerald-200/75">
                / {totalCount}
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-emerald-950/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-[#F5C542] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Right: Real-Time Just Checked In Name Spotlight */}
          <div className="flex flex-col justify-center rounded-3xl border border-emerald-400/35 bg-[#081A11]/90 p-6 shadow-2xl backdrop-blur-md lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F5C542]">
              <Sparkles className="h-4 w-4" />
              Just Checked In · 歡迎報到
            </span>

            <AnimatePresence mode="wait">
              {spotlightEmployee ? (
                <motion.div
                  key={`${spotlightEmployee.employeeId}-${spotlightEmployee.checkedInAt ?? ''}`}
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28 }}
                  className="mt-4 rounded-2xl border border-[#F5C542]/45 bg-[#0F2E1E]/85 px-6 py-7 text-center"
                >
                  <div className="text-3xl font-black tracking-wide text-white sm:text-5xl">
                    {spotlightEmployee.englishName}
                    {spotlightEmployee.chineseName && (
                      <span className="ml-3 text-2xl font-bold text-[#F5C542] sm:text-4xl">
                        {spotlightEmployee.chineseName}
                      </span>
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="awaiting-checkin"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-emerald-400/30 bg-[#0F2E1E]/40 p-6 text-center"
                >
                  <p className="text-base font-semibold text-emerald-100/80">
                    Waiting for first player check-in…
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Checked-In Players Wall (Names Only) */}
        <div className="rounded-3xl border border-emerald-400/30 bg-[#081A11]/85 p-6 shadow-2xl backdrop-blur-md">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-200/90">
              All Checked-In Players ({checkedInCount})
            </h2>
          </div>

          {checkedInList.length === 0 ? (
            <p className="py-8 text-center text-sm text-emerald-200/65">
              No players checked in yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {checkedInList.map((emp) => (
                <div
                  key={emp.employeeId}
                  className="flex items-center justify-center rounded-2xl border border-emerald-400/30 bg-[#0F2E1E]/80 px-4 py-3 text-center shadow-sm"
                >
                  <span className="text-base font-bold text-white">
                    {emp.englishName}
                    {emp.chineseName && (
                      <span className="ml-1.5 text-sm font-semibold text-[#F5C542]">
                        {emp.chineseName}
                      </span>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // ============================================================================
  // HOST & COORDINATOR MODE (!isStageMode)
  // ============================================================================
  const syncBadge = (() => {
    switch (syncState.status) {
      case 'connected':
        return {
          label: 'Google Sheet Synced',
          classes: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
        };
      case 'syncing':
        return {
          label: 'Syncing Sheet…',
          classes: 'border-[#F5C542]/50 bg-[#F5C542]/15 text-[#F5C542]',
        };
      case 'error':
        return {
          label: 'Sheet Sync Error',
          classes: 'border-[#D9383A]/60 bg-[#D9383A]/20 text-[#FF8A8C]',
        };
      default:
        return {
          label: 'Local Mode (Connect Sheet)',
          classes: 'border-white/20 bg-white/10 text-white/80',
        };
    }
  })();

  return (
    <section
      className={`mx-auto flex w-full flex-col gap-5 px-4 py-4 ${
        isCoordinatorMode ? 'max-w-3xl pb-12 pt-6' : 'max-w-6xl'
      }`}
    >
      {/* Top Header & Sync Toolbar */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#F5C542]/30 bg-[#081A11]/85 px-5 py-4 shadow-xl backdrop-blur-md">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300/80">
            {isCoordinatorMode ? 'Coordinator Check-In Desk' : 'Registration · Host Controls'}
          </p>
          <h1
            className="mt-0.5 text-2xl font-bold tracking-wide text-[#F5C542] sm:text-3xl"
            style={{ fontFamily: 'Cinzel, serif' }}
          >
            Registration &amp; Check-In
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="rounded-xl border border-[#F5C542]/45 bg-[#F5C542]/15 px-3 py-1.5 font-mono text-sm font-bold text-[#F5C542]">
            {checkedInCount} / {totalCount} Checked In
          </div>

          <span
            title={syncState.error ?? undefined}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${syncBadge.classes}`}
          >
            <span className="h-2 w-2 rounded-full bg-current" />
            {syncBadge.label}
          </span>

          {syncState.apiUrl && (
            <button
              type="button"
              onClick={() => void onRefresh?.()}
              title="Refresh from Google Sheet"
              className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/15"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          )}

          <a
            href={syncState.sheetUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/15"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Sheet
          </a>

          <button
            type="button"
            onClick={() => void handleCopyCoordinatorLink()}
            className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25"
          >
            <Copy className="h-3.5 w-3.5" />
            {copiedLink ? 'Copied!' : 'Coordinator Link'}
          </button>

          <button
            type="button"
            onClick={() => setSetupOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-xl border border-[#F5C542]/40 bg-[#F5C542]/10 px-2.5 py-1.5 text-xs font-semibold text-[#F5C542] hover:bg-[#F5C542]/20"
          >
            <Link2 className="h-3.5 w-3.5" />
            Sheet Setup
          </button>
        </div>
      </header>

      {/* Optional Google Apps Script URL Configuration Drawer */}
      {setupOpen && (
        <div className="rounded-2xl border border-[#F5C542]/40 bg-[#081A11]/95 p-4 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#F5C542]">
              Google Apps Script Web App URL
            </h2>
            <button
              type="button"
              onClick={() => setSetupOpen(false)}
              className="rounded-lg px-2 py-0.5 text-xs text-white/70 hover:bg-white/10"
            >
              Close
            </button>
          </div>
          <p className="mt-1 text-xs text-emerald-100/75">
            Paste the deployed Apps Script Web App URL (
            <code className="text-[#F5C542]">https://script.google.com/macros/s/.../exec</code>
            ) from <code className="text-emerald-200">google-apps-script/Code.gs</code> to enable
            live two-way Google Sheet sync across all devices.
          </p>
          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateApiUrl?.(apiInput);
              setSetupOpen(false);
            }}
          >
            <input
              type="url"
              value={apiInput}
              onChange={(e) => setApiInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="min-w-0 flex-1 rounded-xl border border-white/20 bg-[#071A14] px-3 py-2 text-sm text-white placeholder:text-white/40"
            />
            <button
              type="submit"
              className="rounded-xl bg-[#F5C542] px-4 py-2 text-xs font-bold text-[#071A14] hover:bg-[#ffd45e]"
            >
              Save Connection
            </button>
          </form>
          {syncState.error && (
            <p className="mt-2 text-xs font-medium text-[#FF8A8C]">{syncState.error}</p>
          )}
        </div>
      )}

      {/* Quick Check-In Card: 3-4 Letter Autocomplete + 4 Suit Choices */}
      <div className="rounded-3xl border border-[#F5C542]/40 bg-[#081A11]/90 p-5 shadow-2xl backdrop-blur-md sm:p-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Step 1: Autocomplete Search */}
          <div className="relative lg:col-span-6">
            <label
              htmlFor="employee-autocomplete"
              className="mb-2 block text-xs font-bold uppercase tracking-wider text-emerald-200"
            >
              1. Search Employee (type 3–4 letters)
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-emerald-300/75" />
              <input
                ref={searchInputRef}
                id="employee-autocomplete"
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={dropdownOpen && suggestions.length > 0}
                aria-controls="employee-suggestions-list"
                value={query}
                onFocus={() => setDropdownOpen(true)}
                onBlur={() => {
                  // Delay closing so click/pointer events on options register cleanly
                  window.setTimeout(() => setDropdownOpen(false), 150);
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedEmployeeId(null);
                  setDropdownOpen(true);
                }}
                onKeyDown={(e) => {
                  if (!dropdownOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                    setDropdownOpen(true);
                    return;
                  }
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setHighlightedIndex((prev) =>
                      suggestions.length > 0 ? (prev + 1) % suggestions.length : 0
                    );
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setHighlightedIndex((prev) =>
                      suggestions.length > 0
                        ? (prev - 1 + suggestions.length) % suggestions.length
                        : 0
                    );
                  } else if (e.key === 'Enter' && dropdownOpen && suggestions[highlightedIndex]) {
                    e.preventDefault();
                    handleSelectEmployee(suggestions[highlightedIndex]);
                  } else if (e.key === 'Escape') {
                    setDropdownOpen(false);
                  }
                }}
                placeholder="Type 3–4 letters (e.g. Mar, Rya, 黃)..."
                className="w-full rounded-2xl border border-emerald-400/40 bg-[#071A14] py-3 pr-10 pl-10 text-base text-white placeholder:text-emerald-200/45 focus:border-[#F5C542] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={handleClearSelection}
                  aria-label="Clear employee search"
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Autocomplete Suggestions Dropdown */}
            {dropdownOpen && (
              <ul
                id="employee-suggestions-list"
                role="listbox"
                className="absolute z-30 mt-2 max-h-72 w-full overflow-y-auto rounded-2xl border border-[#F5C542]/45 bg-[#071A14]/98 p-1.5 shadow-2xl backdrop-blur-md"
              >
                {suggestions.length === 0 ? (
                  <li className="px-3 py-2.5 text-sm text-emerald-200/70">
                    No matching employees found.
                  </li>
                ) : (
                  suggestions.map((emp, idx) => {
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <li key={emp.employeeId} role="option" aria-selected={isHighlighted}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleSelectEmployee(emp);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left transition ${
                            isHighlighted
                              ? 'bg-[#F5C542]/20 text-white'
                              : 'text-white/90 hover:bg-white/10'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-white">
                              {emp.displayName}
                            </div>
                            <div className="truncate text-xs text-emerald-200/70">
                              {emp.org ? `${emp.org} · ${emp.employeeId}` : emp.employeeId}
                            </div>
                          </div>
                          {emp.checkedIn && emp.suit ? (
                            <SuitBadge suit={emp.suit} size="sm" showLabel />
                          ) : (
                            <span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-medium text-white/60">
                              Pending
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            )}

            {selectedEmployee && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-emerald-400/35 bg-[#0F2E1E]/80 px-3.5 py-2 text-xs">
                <div>
                  <span className="font-bold text-white">{selectedEmployee.displayName}</span>
                  <span className="ml-2 text-emerald-200/75">{selectedEmployee.org}</span>
                </div>
                {selectedEmployee.checkedIn && selectedEmployee.suit && (
                  <SuitBadge suit={selectedEmployee.suit} size="sm" showLabel />
                )}
              </div>
            )}
          </div>

          {/* Step 2: Picked Suit (Strictly 4 Choices Only) */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-emerald-200">
                2. Assign Picked Suit (4 Choices)
              </span>
              <div
                role="radiogroup"
                aria-label="Picked Suit"
                className="grid grid-cols-2 gap-2.5"
              >
                {SUIT_OPTIONS.map((suit) => {
                  const isSelected = selectedSuit === suit.id;
                  const style = SUIT_BUTTON_STYLES[suit.id];
                  return (
                    <button
                      key={suit.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedSuit(suit.id)}
                      className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition ${
                        isSelected ? style.selected : style.idle
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span aria-hidden="true" className="text-2xl leading-none">
                          {suit.symbol}
                        </span>
                        <span>
                          <span className="block text-sm font-bold">{suit.name}</span>
                          <span className="block text-[11px] opacity-85">{suit.zhName}</span>
                        </span>
                      </span>
                      <span className="rounded-full bg-black/25 px-2 py-0.5 font-mono text-xs font-bold tabular-nums">
                        {suitCounts[suit.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              {lastFeedback ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  {lastFeedback}
                </span>
              ) : (
                <span className="text-xs text-emerald-200/65">
                  Select an employee and one of the 4 suits.
                </span>
              )}

              <button
                type="button"
                disabled={!selectedEmployee || !selectedSuit}
                onClick={() => void handleSubmitCheckIn()}
                className="rounded-2xl bg-[#F5C542] px-6 py-3 text-sm font-black tracking-wide text-[#071A14] shadow-lg transition hover:bg-[#ffd45e] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {selectedEmployee?.checkedIn ? 'Update Suit' : 'Check In Player'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Roster Table */}
      <div className="rounded-3xl border border-emerald-400/25 bg-[#081A11]/85 p-5 shadow-xl backdrop-blur-md">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold uppercase tracking-wider text-emerald-100">
            Employee Roster ({filteredRoster.length})
          </h2>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `All (${totalCount})`],
                ['pending', `Pending (${totalCount - checkedInCount})`],
                ['checked-in', `Checked In (${checkedInCount})`],
                ['spades', `♠ ${suitCounts.spades}`],
                ['hearts', `♥ ${suitCounts.hearts}`],
                ['diamonds', `♦ ${suitCounts.diamonds}`],
                ['clubs', `♣ ${suitCounts.clubs}`],
              ] as Array<[RosterFilter, string]>
            ).map(([filterKey, label]) => (
              <button
                key={filterKey}
                type="button"
                onClick={() => setRosterFilter(filterKey)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  rosterFilter === filterKey
                    ? 'bg-[#F5C542] text-[#071A14]'
                    : 'border border-white/15 bg-white/5 text-white/80 hover:bg-white/15'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-96 divide-y divide-white/10 overflow-y-auto pr-1">
          {filteredRoster.map((emp) => (
            <div
              key={emp.employeeId}
              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-white">{emp.displayName}</div>
                <div className="text-xs text-emerald-200/70">
                  {emp.org ? `${emp.org} · ${emp.employeeId}` : emp.employeeId}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {emp.checkedIn && emp.suit ? (
                  <>
                    <SuitBadge suit={emp.suit} size="sm" showLabel />
                    <button
                      type="button"
                      onClick={() => void onUncheckIn?.(emp.employeeId)}
                      title="Undo check-in"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-white/80 hover:bg-white/15"
                    >
                      <Undo2 className="h-3 w-3" />
                      Undo
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectEmployee(emp);
                      searchInputRef.current?.focus();
                    }}
                    className="rounded-lg border border-[#F5C542]/40 bg-[#F5C542]/10 px-3 py-1 text-xs font-bold text-[#F5C542] hover:bg-[#F5C542]/25"
                  >
                    Select
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Court Floor Map Preview in Host Mode (preserves MAIN STAGE (FRONT) landmark) */}
      {!isCoordinatorMode && (
        <div className="rounded-3xl border border-emerald-400/25 bg-[#081A11]/80 p-5 shadow-xl backdrop-blur-md">
          <div className="mb-4 flex flex-col gap-2">
            <div className="w-full rounded-2xl border border-[#F5C542]/60 bg-[#F5C542]/15 px-4 py-2 text-center text-sm font-black tracking-[0.22em] text-[#F5C542]">
              ▲ MAIN STAGE (FRONT) ▲
            </div>
            <h2 className="text-center text-sm font-bold uppercase tracking-wider text-emerald-100/85">
              Court Floor Map · 球場分區圖
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SUIT_OPTIONS.map((suit) => (
              <div
                key={suit.id}
                className="flex flex-col items-center gap-2 rounded-2xl border border-emerald-500/25 bg-[#0F2E1E]/75 p-4 text-center"
              >
                <SuitBadge suit={suit.id} size="md" showLabel />
                <div className="font-mono text-lg font-black text-[#F5C542]">
                  {suitCounts[suit.id]} players
                </div>
                <div className="text-xs text-emerald-200/80">{suit.zone}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
