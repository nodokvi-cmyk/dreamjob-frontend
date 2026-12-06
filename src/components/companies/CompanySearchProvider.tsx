"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useTransition, type ReactNode, type TransitionStartFunction } from "react";
import { companiesHref } from "@/lib/companyQuery";
import type { CompanyQuery } from "@/types";

interface CompanySearchValue {
  apply: (patch: CompanyQuery, start?: TransitionStartFunction) => void;
}

const CompanySearchContext = createContext<CompanySearchValue | null>(null);

export function useCompanySearch(): CompanySearchValue {
  const value = useContext(CompanySearchContext);
  if (!value) throw new Error("useCompanySearch must be used inside CompanySearchProvider");
  return value;
}

export function CompanySearchProvider({ query, children }: { query: CompanyQuery; children: ReactNode }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const target = useRef(query);

  useEffect(() => {
    target.current = query;
  }, [query]);

  const value: CompanySearchValue = {
    apply: (patch, start = startTransition) => {
      const next: CompanyQuery = { ...target.current, ...patch, page: undefined };
      target.current = next;
      start(() => {
        router.push(companiesHref(next), { scroll: false });
      });
    },
  };

  return <CompanySearchContext value={value}>{children}</CompanySearchContext>;
}
