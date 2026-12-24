"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError } from "@/lib/api-client";

type State<T> = { path: string; data: T | null; error: ApiError | null; loading: boolean; fetchedAt: number };

/** Loads one GET endpoint. A failed refresh keeps the last data and reports the error beside it. */
export function useApi<T>(path: string) {
  const [state, setState] = useState<State<T>>({ path, data: null, error: null, loading: true, fetchedAt: 0 });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    api.get<T>(path, controller.signal).then(
      (data) => setState({ path, data, error: null, loading: false, fetchedAt: Date.now() }),
      (e) => {
        if (controller.signal.aborted) return;
        if (e instanceof ApiError && e.status === 401) return window.location.assign("/login");
        const error = e instanceof ApiError ? e : new ApiError("Something went wrong. Try again.", 0);
        setState((s) => ({
          path, error, loading: false,
          data: s.path === path ? s.data : null,
          fetchedAt: s.path === path ? s.fetchedAt : 0,
        }));
      },
    );
    return () => controller.abort();
  }, [path, tick]);

  const reload = useCallback(() => {
    setState((s) => ({ ...s, loading: true }));
    setTick((t) => t + 1);
  }, []);

  const current = state.path === path;
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: !current || state.loading,
    fetchedAt: state.fetchedAt,
    reload,
  };
}

/** Runs a write, tracking its busy and error state. Resolves to false when it fails. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useCallback(async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) window.location.assign("/login");
      setError(e instanceof ApiError ? e.message : "Something went wrong. Try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, run };
}
