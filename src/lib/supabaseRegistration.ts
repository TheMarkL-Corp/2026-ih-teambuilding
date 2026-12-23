/// <reference types="vite/client" />
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { EmployeeRecord, SuitId } from '../types/event';

export const DEFAULT_SUPABASE_URL = 'https://cuofibuynortnsagzuwv.supabase.co';
export const DEFAULT_SUPABASE_PUBLISHABLE_KEY =
  'sb_publishable_MwkGRqu9eHJ4zxwWDEte8A_6ykiwuDM';

const VALID_SUITS: ReadonlySet<string> = new Set(['spades', 'hearts', 'diamonds', 'clubs']);

export type CheckInSyncStatus = 'connecting' | 'connected' | 'error';

export interface CheckInSyncState {
  status: CheckInSyncStatus;
  lastSyncedAt: string | null;
  error: string | null;
}

export interface RegistrationRow {
  employee_id: string;
  english_name: string;
  chinese_name: string | null;
  display_name: string;
  suit: string | null;
  checked_in_at: string | null;
  sort_order?: number;
}

const REGISTRATION_COLUMNS =
  'employee_id, english_name, chinese_name, display_name, suit, checked_in_at, sort_order';

export function getSupabaseConfig(): { url: string; key: string } {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim() || DEFAULT_SUPABASE_URL;
  const key =
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY;
  return { url, key };
}

let sharedClient: SupabaseClient | null = null;

export function getSharedSupabaseClient(): SupabaseClient {
  if (!sharedClient) {
    const { url, key } = getSupabaseConfig();
    sharedClient = createClient(url, key);
  }
  return sharedClient;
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

export function mapRegistrationRow(row: RegistrationRow): EmployeeRecord {
  const suit = normalizeSuit(row.suit);
  const checkedIn = suit !== null;
  return {
    employeeId: String(row.employee_id ?? '').trim(),
    englishName: String(row.english_name ?? '').trim(),
    chineseName: String(row.chinese_name ?? '').trim(),
    displayName: String(row.display_name ?? '').trim(),
    org: '',
    checkedIn,
    suit,
    checkedInAt: checkedIn && row.checked_in_at ? String(row.checked_in_at) : null,
  };
}

export function buildCoordinatorShareUrl(): string {
  if (typeof window === 'undefined') {
    return '?mode=checkin';
  }
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('mode', 'checkin');
  return url.toString();
}

export async function fetchRegistrations(
  client: SupabaseClient
): Promise<EmployeeRecord[]> {
  const { data, error } = await client
    .from('registrations')
    .select(REGISTRATION_COLUMNS)
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(error.message || 'Failed to load registrations from Supabase.');
  }

  return (data ?? []).map((row) => mapRegistrationRow(row as RegistrationRow));
}

export async function updateEmployeeCheckIn(
  client: SupabaseClient,
  employeeId: string,
  suit: SuitId,
  checkedInAt: string
): Promise<EmployeeRecord> {
  const { data, error } = await client
    .from('registrations')
    .update({
      suit,
      checked_in_at: checkedInAt,
      updated_at: checkedInAt,
    })
    .eq('employee_id', employeeId)
    .select(REGISTRATION_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to save check-in to Supabase.');
  }

  return mapRegistrationRow(data as RegistrationRow);
}

export async function clearEmployeeCheckIn(
  client: SupabaseClient,
  employeeId: string
): Promise<EmployeeRecord> {
  const now = new Date().toISOString();
  const { data, error } = await client
    .from('registrations')
    .update({
      suit: null,
      checked_in_at: null,
      updated_at: now,
    })
    .eq('employee_id', employeeId)
    .select(REGISTRATION_COLUMNS)
    .single();

  if (error || !data) {
    throw new Error(error?.message || 'Failed to undo check-in in Supabase.');
  }

  return mapRegistrationRow(data as RegistrationRow);
}

interface UseSupabaseCheckInSyncOptions {
  enabled: boolean;
  onEmployeesSynced: (employees: EmployeeRecord[]) => void;
  onEmployeeRowUpdated: (employee: EmployeeRecord) => void;
}

export function useSupabaseCheckInSync({
  enabled,
  onEmployeesSynced,
  onEmployeeRowUpdated,
}: UseSupabaseCheckInSyncOptions) {
  const isTestMode = import.meta.env.MODE === 'test';

  const [status, setStatus] = useState<CheckInSyncStatus>(
    isTestMode ? 'connected' : 'connecting'
  );
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSyncedRef = useRef(onEmployeesSynced);
  onSyncedRef.current = onEmployeesSynced;

  const onRowUpdatedRef = useRef(onEmployeeRowUpdated);
  onRowUpdatedRef.current = onEmployeeRowUpdated;

  const pendingWritesRef = useRef(0);
  const requestSeqRef = useRef(0);
  const wasDisconnectedRef = useRef(false);

  const refreshNow = useCallback(async () => {
    if (isTestMode) return;

    const seq = ++requestSeqRef.current;
    try {
      const client = getSharedSupabaseClient();
      const employees = await fetchRegistrations(client);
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
      setError(err instanceof Error ? err.message : 'Unable to sync with Supabase.');
    }
  }, [isTestMode]);

  useEffect(() => {
    if (!enabled || isTestMode) {
      return;
    }

    const client = getSharedSupabaseClient();
    setStatus('connecting');
    void refreshNow();

    const channel = client
      .channel('registrations-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'registrations' },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            void refreshNow();
            return;
          }
          const nextRow = payload.new as RegistrationRow | undefined;
          if (nextRow && nextRow.employee_id) {
            onRowUpdatedRef.current(mapRegistrationRow(nextRow));
            setStatus('connected');
            setError(null);
            setLastSyncedAt(new Date().toISOString());
          }
        }
      )
      .subscribe((channelStatus) => {
        if (channelStatus === 'SUBSCRIBED') {
          setStatus('connected');
          setError(null);
          if (wasDisconnectedRef.current) {
            wasDisconnectedRef.current = false;
            void refreshNow();
          }
        } else if (channelStatus === 'CHANNEL_ERROR' || channelStatus === 'TIMED_OUT') {
          wasDisconnectedRef.current = true;
          setStatus('error');
          setError('Realtime connection interrupted. Reconnecting…');
        }
      });

    const handleReconnect = () => {
      void refreshNow();
    };

    window.addEventListener('focus', handleReconnect);
    window.addEventListener('online', handleReconnect);

    // Lightweight reconciliation fallback for mobile browsers coming back from sleep
    const intervalId = window.setInterval(() => {
      if (pendingWritesRef.current === 0) {
        void refreshNow();
      }
    }, 15000);

    return () => {
      window.removeEventListener('focus', handleReconnect);
      window.removeEventListener('online', handleReconnect);
      window.clearInterval(intervalId);
      void client.removeChannel(channel);
    };
  }, [enabled, isTestMode, refreshNow]);

  const submitCheckIn = useCallback(
    async (employeeId: string, suit: SuitId, checkedInAt: string) => {
      if (isTestMode) return;
      pendingWritesRef.current += 1;
      try {
        const client = getSharedSupabaseClient();
        const updated = await updateEmployeeCheckIn(client, employeeId, suit, checkedInAt);
        requestSeqRef.current += 1;
        onRowUpdatedRef.current(updated);
        setStatus('connected');
        setError(null);
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to save check-in to Supabase.');
        void refreshNow();
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    },
    [isTestMode, refreshNow]
  );

  const submitUncheckIn = useCallback(
    async (employeeId: string) => {
      if (isTestMode) return;
      pendingWritesRef.current += 1;
      try {
        const client = getSharedSupabaseClient();
        const updated = await clearEmployeeCheckIn(client, employeeId);
        requestSeqRef.current += 1;
        onRowUpdatedRef.current(updated);
        setStatus('connected');
        setError(null);
        setLastSyncedAt(new Date().toISOString());
      } catch (err) {
        setStatus('error');
        setError(err instanceof Error ? err.message : 'Failed to undo check-in in Supabase.');
        void refreshNow();
      } finally {
        pendingWritesRef.current = Math.max(0, pendingWritesRef.current - 1);
      }
    },
    [isTestMode, refreshNow]
  );

  const syncState: CheckInSyncState = {
    status,
    lastSyncedAt,
    error,
  };

  return {
    syncState,
    refreshNow,
    submitCheckIn,
    submitUncheckIn,
  };
}
