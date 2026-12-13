"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";

interface StatusRowProps {
  activeKey: string;
  children: ReactNode;
}

export function StatusRow({ activeKey, children }: StatusRowProps) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const row = ref.current;
    const active = row?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!row || !active) return;
    const rowBox = row.getBoundingClientRect();
    const box = active.getBoundingClientRect();
    if (box.left >= rowBox.left && box.right <= rowBox.right) return;
    row.scrollLeft += box.left + box.width / 2 - (rowBox.left + rowBox.width / 2);
  }, [activeKey]);

  return (
    <nav ref={ref} aria-label="Filter by status" className="-mx-4 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
      {children}
    </nav>
  );
}
