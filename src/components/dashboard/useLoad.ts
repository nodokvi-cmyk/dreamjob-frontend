"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { ApiError } from "@/services/api";

type Settled<T> =
  | { key: string; revision: number; ok: true; data: T }
  | { key: string; revision: number; ok: false; error: unknown };

export type LoadState<T> =
  | { status: "loading" }
  | { status: "ready"; data: T; refreshing: boolean }
  | { status: "failed"; error: unknown; refreshing: boolean };

function refused(error: unknown): boolean {
  return error instanceof ApiError && error.status >= 400 && error.status < 500 && error.status !== 429;
}

export function useLoad<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [{ revision, soft }, setRequest] = useState({ revision: 0, soft: false });
  const [settled, setSettled] = useState<Settled<T> | null>(null);
  const run = useEffectEvent(load);

  useEffect(() => {
    const controller = new AbortController();
    run(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return;
        setSettled({ key, revision, ok: true, data });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        setSettled((current) =>
          soft && current !== null && current.ok && current.key === key && !refused(error)
            ? { ...current, revision }
            : { key, revision, ok: false, error },
        );
      },
    );
    return () => controller.abort();
  }, [key, revision, soft]);

  const reload = useCallback(() => setRequest((current) => ({ revision: current.revision + 1, soft: false })), []);
  const reloadSoftly = useCallback(() => setRequest((current) => ({ revision: current.revision + 1, soft: true })), []);

  const fresh = settled !== null && settled.key === key;
  const refreshing = !fresh || settled.revision !== revision;
  let state: LoadState<T>;
  if (settled === null) state = { status: "loading" };
  else if (settled.ok) state = { status: "ready", data: settled.data, refreshing };
  else if (fresh) state = { status: "failed", error: settled.error, refreshing };
  else state = { status: "loading" };

  return { state, reload, reloadSoftly };
}
