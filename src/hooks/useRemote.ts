import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { ApiError, errorMessage } from '@/api/client';

interface Options {
  /** Re-fetch every N ms while the screen is focused and the app is in the foreground. */
  pollMs?: number;
  /** Skip fetching (for example until a required input exists). */
  enabled?: boolean;
}

export interface Remote<T> {
  data: T | undefined;
  error: string | null;
  /** True while the current inputs have no result yet (first load, changed inputs or a manual reload). */
  loading: boolean;
  /** True during pull-to-refresh. */
  refreshing: boolean;
  reload: () => void;
  refresh: () => void;
}

interface Settled<T> {
  key: string;
  data?: T;
  error: string | null;
}

/** Loads data when a screen opens or regains focus, with cancel-on-unmount, retry and optional polling. */
export function useRemote<T>(fetcher: (signal: AbortSignal) => Promise<T>, deps: unknown[], options: Options = {}): Remote<T> {
  const { pollMs, enabled = true } = options;
  const [version, setVersion] = useState(0);
  const key = `${JSON.stringify(deps)}|${version}`;
  const [settled, setSettled] = useState<Settled<T>>({ key: '', error: null });
  const [refreshing, setRefreshing] = useState(false);

  const fetcherRef = useRef(fetcher);
  const keyRef = useRef(key);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    fetcherRef.current = fetcher;
    keyRef.current = key;
  });

  const run = useCallback(async (forKey: string, mode: 'initial' | 'refresh' | 'silent') => {
    controller.current?.abort();
    const c = new AbortController();
    controller.current = c;
    if (mode === 'refresh') setRefreshing(true);
    try {
      const result = await fetcherRef.current(c.signal);
      if (c.signal.aborted) return;
      setSettled({ key: forKey, data: result, error: null });
    } catch (err) {
      if (c.signal.aborted || (err instanceof ApiError && err.message === 'Request cancelled')) return;
      // A failed background poll must not wipe a screen that already has data.
      if (mode === 'silent') return;
      setSettled((prev) => ({ key: forKey, data: prev.data, error: errorMessage(err) }));
    } finally {
      if (!c.signal.aborted) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void run(key, 'initial');
    return () => controller.current?.abort();
  }, [key, enabled, run]);

  // Refresh quietly whenever the screen comes back into view.
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      if (enabled) void run(keyRef.current, 'silent');
    }, [enabled, run]),
  );

  useFocusEffect(
    useCallback(() => {
      if (!pollMs || !enabled) return;
      const id = setInterval(() => {
        if (AppState.currentState === 'active') void run(keyRef.current, 'silent');
      }, pollMs);
      return () => clearInterval(id);
    }, [pollMs, enabled, run]),
  );

  const current = settled.key === key;
  return {
    data: settled.data,
    error: current ? settled.error : null,
    loading: enabled && !current,
    refreshing,
    reload: () => setVersion((v) => v + 1),
    refresh: () => void run(keyRef.current, 'refresh'),
  };
}
