"use client";

import { Fragment, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { pageReload } from "@/lib/pageReload";

export function FreshOnReturn({ children }: { children: ReactNode }) {
  const [round, setRound] = useState(0);

  useLayoutEffect(() => () => setRound((value) => value + 1), []);

  useEffect(() => pageReload.subscribe(() => setRound((value) => value + 1)), []);

  return <Fragment key={round}>{children}</Fragment>;
}
