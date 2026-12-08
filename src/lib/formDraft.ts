import { isObject, type JsonObject } from "@/lib/decode";

export function draftText(source: JsonObject, key: string): string | null {
  const value = source[key];
  return typeof value === "string" ? value : null;
}

export function draftList(source: JsonObject, key: string): string[] | null {
  const value: unknown = source[key];
  if (!Array.isArray(value)) return null;
  const items = value.filter((item): item is string => typeof item === "string");
  return items.length === value.length ? items : null;
}

export function draftChoice<T extends string>(source: JsonObject, key: string, allowed: readonly T[]): T | null {
  const value = source[key];
  return allowed.find((option) => option === value) ?? null;
}

export function draftChoices<T extends string>(source: JsonObject, key: string, allowed: readonly T[]): T[] | null {
  const items = draftList(source, key);
  if (items === null) return null;
  const picked = items.filter((item): item is T => allowed.some((option) => option === item));
  return picked.length === items.length ? picked : null;
}

export function sameDraft(a: object, b: object): boolean {
  return JSON.stringify(a, Object.keys(a).sort()) === JSON.stringify(b, Object.keys(b).sort());
}

export type FormDraftKind = "vacancy" | "publication";

export interface FormDraftKey {
  kind: FormDraftKind;
  accountId: string;
  itemId: string | null;
  updatedAt: string | null;
}

const PREFIX = "dreamjob.formDraft.";

function storageKey({ kind, accountId, itemId }: FormDraftKey): string {
  return `${PREFIX}${kind}.${accountId}.${itemId ?? "new"}`;
}

function remove(name: string) {
  try {
    window.sessionStorage.removeItem(name);
  } catch {}
}

export const formDraft = {
  read<T>(key: FormDraftKey, parse: (data: unknown) => T | null): T | null {
    const name = storageKey(key);
    let data: unknown;
    try {
      const raw = window.sessionStorage.getItem(name);
      if (raw === null) return null;
      data = JSON.parse(raw);
    } catch {
      remove(name);
      return null;
    }
    const updatedAt = isObject(data) ? data.updatedAt : undefined;
    const draft = isObject(data) && updatedAt === key.updatedAt ? parse(data.draft) : null;
    if (draft === null) remove(name);
    return draft;
  },
  save(key: FormDraftKey, draft: object) {
    try {
      window.sessionStorage.setItem(storageKey(key), JSON.stringify({ updatedAt: key.updatedAt, draft }));
    } catch {}
  },
  clear(key: FormDraftKey) {
    remove(storageKey(key));
  },
  clearAll() {
    try {
      const names: string[] = [];
      for (let index = 0; index < window.sessionStorage.length; index += 1) {
        const name = window.sessionStorage.key(index);
        if (name?.startsWith(PREFIX)) names.push(name);
      }
      for (const name of names) remove(name);
    } catch {}
  },
};
