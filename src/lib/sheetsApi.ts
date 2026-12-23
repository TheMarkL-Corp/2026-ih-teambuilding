/// <reference types="vite/client" />
import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_GOOGLE_SHEET_URL } from '../data/employees';
import type { EmployeeRecord, SuitId } from '../types/event';

export const SHEETS_API_URL_STORAGE_KEY = 'ih-teambuilding-2026-sheets-api-url';

const VALID_SUITS: ReadonlySet<string> = new Set(['spades', 'hearts', 'diamonds', 'clubs']);

export type CheckInSyncStatus = 'unconfigured' | 'syncing' | 'connected' | 'error';

export interface CheckInSyncState {
  status: CheckInSyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
  apiUrl: string;
  sheetUrl: string;
}

/**
 * Normalizes a suit string to one of the 4 allowed SuitId values, or null.
 */
export function normalizeSuit(value: unknown): SuitId | null {
  if (typeof value !== 'string') return null;
  const normalized = value.trim().toLowerCase();
  if (VALID_SUITS.has(normalized)) {
    return normalized as SuitId;
  }
  return null;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function getSheetsApiUrl(): string {
  if (typeof window !== 'undefined') {
    const fromQuery = new URLSearchParams(window.location.search).get('api')?.trim();
    if (fromQuery && isValidHttpUrl(fromQuery)) {
      try {
        window.localStorage.setItem(SHEETS_API_URL_STORAGE_KEY, fromQuery);
      } catch {
        // Ignore storage errors
      }
      return fromQuery;
    }

    try {
      const stored = window.localStorage.getItem(SHEETS_API_URL_STORAGE_KEY)?.trim();
      if (stored && isValidHttpUrl(stored)) {
        return stored;
      }
    } catch {
      // Ignore storage errors
    }
  }

  const fromEnv = import.meta.env.VITE_SHEETS_API_URL?.trim();
  return fromEnv && isValidHttpUrl(fromEnv) ? fromEnv : '';
}

export function setSheetsApiUrl(url: string): string {
  const trimmed = url.trim();
  if (typeof window !== 'undefined') {
    try {
      if (trimmed) {
        window.localStorage.setItem(SHEETS_API_URL_STORAGE_KEY, trimmed);
      } else {
        window.localStorage.removeItem(SHEETS_API_URL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }
  return trimmed;
}

export function buildCoordinatorShareUrl(apiUrl: string): string {
  if (typeof window === 'undefined') {
    return apiUrl ? `?mode=checkin&api=${encodeURIComponent(apiUrl)}` : '?mode=checkin';
  }
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('mode', 'checkin');
  if (apiUrl.trim()) {
    url.searchParams.set('api', apiUrl.trim());
  }
  return url.toString();
}

function sanitizeEmployees(rawList: unknown): EmployeeRecord[] {
  if (!Array.isArray(rawList)) {
    throw new Error('Invalid employees payload from Google Sheet.');
  }

  return rawList.map((item) => {
    const row = (item ?? {}) as Record<string, unknown>;
    const employeeId = String(row.employeeId ?? '').trim();
    const englishName = String(row.englishName ?? '').trim();
    const chineseName = String(row.chineseName ?? '').trim();
    const displayName =
      String(row.displayName ?? '').trim() ||
      (chineseName ? `${englishName} （${chineseName}）` : englishName);
    const org = String(row.org ?? '').trim();
    const suit = normalizeSuit(row.suit);
    const checkedIn = suit !== null;
    const checkedInAt =
      checkedIn && row.checkedInAt ? String(row.checkedInAt).trim() : null;

    return {
      employeeId,
      englishName,
      chineseName,
      displayName,
      org,
      checkedIn,
      suit,
      checkedInAt,
    };
  });
}

interface SheetApiResponse {
  ok?: boolean;
  employees?: unknown;
  error?: string;
}

export async function fetchEmployeesFromSheet(
  apiUrl: string,
  signal?: AbortSignal
): Promise<EmployeeRecord[]> {
  const separator = apiUrl.includes('?') ? '&' : '?';
  const url = `${apiUrl}${separator}_t=${Date.now()}`;
  const response = await fetch(url, {
    method: 'GET',
    cache: 'no-store',
    signal,
  });

  if (!response.ok) {
    throw new Error(`Sheet request failed (${response.status})`);
  }

  const data = (await response.json()) as SheetApiResponse;
  if (!data || data.ok === false) {
    throw new Error(data?.error || 'Google Sheet returned an error.');
  }

  return sanitizeEmployees(data.employees);
}

async function postSheetAction(
  apiUrl: string,
  payload: Record<string, unknown>
): Promise<EmployeeRecord[]> {
  const response = await fetch(apiUrl, {
    method: 'POST',
    // Use text/plain so browsers skip CORS OPTIONS preflight against Apps Script
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Sheet update failed (${response.status})`);
  }

  const data = (await response.json()) as SheetApiResponse;
  if (!data || data.ok === false) {
    throw new Error(data?.error || 'Google Sheet rejected the update.');
  }

  return sanitizeEmployees(data.employees);
}

export function postCheckInToSheet(
  apiUrl: string,
  employeeId: string,
  suit: SuitId,
  checkedInAt: string
): Promise<EmployeeRecord[]> {
  return postSheetAction(apiUrl, {
    action: 'checkin',
    employeeId,
    suit,
    checkedInAt,
  });
}

export function postUncheckInToSheet(
  apiUrl: string,
  employeeId: string
): Promise<EmployeeRecord[]> {
  return postSheetAction(apiUrl, {
    action: 'uncheckin',
    employeeId,
  });
}

interface UseCheckInSyncOptions {
  enabled: boolean;
  pollIntervalMs?: number;
  onEmployeesSynced: (employees: EmployeeRecord[]) => void;
}

export function useCheckInSync({
  enabled,
  pollIntervalMs = 2500,
  onEmployeesSynced,
}: UseCheckInSyncOptions) {
  const [apiUrl, setApiUrlState] = useState<string>(() => getSheetsApiUrl());
  const [status, setStatus] = useState<CheckInSyncStatus>(() =>
    getSheetsApiUrl() ? 'syncing' : 'unconfigured'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSyncedRef = useRef(onEmployeesSynced);
  onSyncedRef.current = onEmployeesSynced;

  const pendingWritesRef = useRef(0);
  const requestSeqRef = useRef(0);

  const refreshNow = useCallback(async () => {
    if (!apiUrl) {
      setStatus('unconfigured');
      setError(null);
      return;
    }

    const seq = ++requestSeqRef.current;
    try {
      const employees = await fetchEmployeesFromSheet(apiUrl);
      // Do not overwrite an in-flight local write or a newer response
      if (pendingWritesRef.current > 0 || seq !== requestSeqRef.current) {
        return;
      }
      onSyncedRef.current(employees);
      setStatus('connected');
      setError(null);
      setLastSyncedAt(new Date().toISOString());
    } catch (err) {
      if (seq !== requestSeqRef.current) return;
      setStatus('error');
      setError(err instanceof Error ? err.message : 'Unable to sync with Google Sheet.');
    }
  }, [apiUrl]);

  useEffect(() => {
    if (!apiUrl) {
      setStatus('unconfigured');
      return;
    }
    if (!enabled) {
      return;
    }

    setStatus((prev) => (prev === 'connected' ? prev : 'syncing'));
    void refreshNow();

    const intervalId = window.setInterval(() => {
      void refreshNow();
    }, pollIntervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [apiUrl, enabled, pollIntervalMs, refreshNow]);

  const updateApiUrl = useCallback((nextUrl: string) => {
    const saved = setSheetsApiUrl(nextUrl);
    setApiUrlState(saved);
    setError(null);
    setStatus(saved ? 'syncing' : 'unconfigured');
  }, []);

  const submitCheckIn = useCallback(
    async (employeeId: string, suit: SuitId, checkedInAt: string) => {
      if (!apiUrl) return;
      pendingWritesRef.current += 1;
      setStatus('syncing');
      try {
        const employees = await postCheckInToSheet(apiUrl, employeeId, suit, checkedInAt);
        requestSeqRef.current += 1;
        onSyncedRef.current(employees);
        setStatus('connected');
        setError(null);
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to save check-in to Sheet.');
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    },
    [apiUrl]
  );

  const submitUncheckIn = useCallback(
    async (employeeId: string) => {
      if (!apiUrl) return;
      pendingWritesRef.current += 1;
      setStatus('syncing');
      try {
        const employees = await postUncheckInToSheet(apiUrl, employeeId);
        requestSeqRef.current += 1;
        onSyncedRef.current(employees);
        setStatus('connected');
        setError(null);
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to undo check-in in Sheet.');
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    },
    [apiUrl]
  );

  const syncState: CheckInSyncState = {
    status,
    lastSyncedAt,
    error,
    apiUrl,
    sheetUrl: DEFAULT_GOOGLE_SHEET_URL,
  };

  return {
    syncState,
    refreshNow,
    updateApiUrl,
    submitCheckIn,
    submitUncheckIn,
  };
}
