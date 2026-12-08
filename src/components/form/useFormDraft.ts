"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { formDraft, sameDraft, type FormDraftKey, type FormDraftKind } from "@/lib/formDraft";

interface FormDraftOptions<T> {
  kind: FormDraftKind;
  itemId: string | null;
  updatedAt: string | null;
  fresh: () => T;
  parse: (data: unknown) => T | null;
}

export function useFormDraft<T extends object>({ kind, itemId, updatedAt, fresh, parse }: FormDraftOptions<T>) {
  const { session } = useAuth();
  const accountId = session?.accountId ?? null;
  const [start] = useState(() => {
    const blank = fresh();
    const restored = accountId ? formDraft.read({ kind, accountId, itemId, updatedAt }, parse) : null;
    return { blank, restored };
  });
  const [draft, setDraft] = useState<T>(start.restored ?? start.blank);
  const [restored, setRestored] = useState(start.restored !== null);

  const keyFor = (id: string): FormDraftKey => ({ kind, accountId: id, itemId, updatedAt });

  useEffect(() => {
    if (!accountId) return;
    const key: FormDraftKey = { kind, accountId, itemId, updatedAt };
    if (sameDraft(draft, start.blank)) formDraft.clear(key);
    else formDraft.save(key, draft);
  }, [draft, start.blank, accountId, kind, itemId, updatedAt]);

  function forget() {
    if (accountId) formDraft.clear(keyFor(accountId));
    setRestored(false);
  }

  function discard() {
    forget();
    setDraft(start.blank);
  }

  return { draft, setDraft, restored, discard, forget };
}
