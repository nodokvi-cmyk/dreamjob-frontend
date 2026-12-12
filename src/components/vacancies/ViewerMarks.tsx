"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useHydrated } from "@/components/vacancies/useHydrated";
import { useAuth } from "@/context/AuthContext";
import { apiSearch } from "@/lib/vacancyQuery";
import { getVacancyForViewer, listVacanciesForViewer } from "@/services/vacancies.service";
import type { VacancyQuery, ViewerMarks } from "@/types";

export type Viewer = "loading" | "anonymous" | "user" | "other";

export type MarksSource =
  | { kind: "list"; query: VacancyQuery; take: number }
  | { kind: "detail"; id: string }
  | { kind: "none" };

type MarksMap = ReadonlyMap<string, ViewerMarks>;

interface Keyed {
  key: string;
  map: MarksMap;
}

interface Patch {
  patch: Partial<ViewerMarks>;
  stamp: number;
}

interface PatchKeyed {
  key: string;
  map: ReadonlyMap<string, Patch>;
}

interface ViewerMarksValue {
  viewer: Viewer;
  ready: boolean;
  marksFor: (id: string, fallback: ViewerMarks) => ViewerMarks;
  update: (id: string, patch: Partial<ViewerMarks>) => void;
}

const ViewerMarksContext = createContext<ViewerMarksValue | null>(null);

function marksOf(item: ViewerMarks & { id: string }): [string, ViewerMarks] {
  return [
    item.id,
    { companyApproved: item.companyApproved, myApplication: item.myApplication, isBookmarked: item.isBookmarked },
  ];
}

function sourceKey(source: MarksSource): string {
  if (source.kind === "list") return `list:${apiSearch(source.query, source.take)}`;
  if (source.kind === "detail") return `detail:${source.id}`;
  return "none";
}

async function loadMarks(source: MarksSource, signal: AbortSignal): Promise<MarksMap> {
  if (source.kind === "list") {
    const page = await listVacanciesForViewer(source.query, source.take, signal);
    return new Map(page.items.map(marksOf));
  }
  if (source.kind === "detail") {
    return new Map([marksOf(await getVacancyForViewer(source.id, signal))]);
  }
  return new Map();
}

function dropBefore(current: PatchKeyed | null, stamp: number): PatchKeyed | null {
  if (!current) return null;
  const kept = new Map([...current.map].filter(([, entry]) => entry.stamp > stamp));
  return kept.size === current.map.size ? current : { key: current.key, map: kept };
}

export function ViewerMarksProvider({ source, children }: { source: MarksSource; children: ReactNode }) {
  const { status, session } = useAuth();
  const hydrated = useHydrated();
  const viewer: Viewer =
    !hydrated || status === "loading"
      ? "loading"
      : status === "anonymous"
        ? "anonymous"
        : status === "authenticated" && session?.accountRole === "user"
          ? "user"
          : "other";
  const accountId = viewer === "user" && session ? session.accountId : null;
  const key = accountId && source.kind !== "none" ? `${accountId}|${sourceKey(source)}` : null;

  const [loaded, setLoaded] = useState<Keyed | null>(null);
  const [overrides, setOverrides] = useState<PatchKeyed | null>(null);
  const stamp = useRef(0);
  const run = useEffectEvent(loadMarks);
  const currentSource = useEffectEvent(() => source);

  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const startedAt = stamp.current;
    run(currentSource(), controller.signal).then(
      (map) => {
        setLoaded({ key, map });
        setOverrides((current) => dropBefore(current, startedAt));
      },
      () => {
        if (!controller.signal.aborted) setLoaded({ key, map: new Map() });
      },
    );
    return () => controller.abort();
  }, [key]);

  const loadedMap = key && loaded?.key === key ? loaded.map : null;
  const overrideKey = key ?? "anonymous";
  const overrideMap = overrides?.key === overrideKey ? overrides.map : null;
  const ready = viewer !== "loading" && (viewer !== "user" || source.kind === "none" || loadedMap !== null);

  const marksFor = useCallback(
    (id: string, fallback: ViewerMarks): ViewerMarks => ({
      ...fallback,
      ...loadedMap?.get(id),
      ...overrideMap?.get(id)?.patch,
    }),
    [loadedMap, overrideMap],
  );

  const update = useCallback(
    (id: string, patch: Partial<ViewerMarks>) => {
      stamp.current += 1;
      const now = stamp.current;
      setOverrides((current) => {
        const base = current?.key === overrideKey ? current.map : new Map<string, Patch>();
        const next = new Map(base);
        const previous = next.get(id);
        next.set(id, { patch: { ...previous?.patch, ...patch }, stamp: now });
        return { key: overrideKey, map: next };
      });
    },
    [overrideKey],
  );

  const value = useMemo(() => ({ viewer, ready, marksFor, update }), [viewer, ready, marksFor, update]);

  return <ViewerMarksContext value={value}>{children}</ViewerMarksContext>;
}

export function useViewerMarks(): ViewerMarksValue {
  const value = use(ViewerMarksContext);
  if (!value) throw new Error("useViewerMarks needs a ViewerMarksProvider");
  return value;
}
