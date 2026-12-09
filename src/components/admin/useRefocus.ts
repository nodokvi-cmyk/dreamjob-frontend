"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";

export function useRefocus<T extends HTMLElement = HTMLHeadingElement>(
  ready: boolean,
  preventScroll = false,
): [RefObject<T | null>, () => void] {
  const target = useRef<T | null>(null);
  const wanted = useRef(false);

  useEffect(() => {
    if (!ready || !wanted.current) return;
    wanted.current = false;
    const active = document.activeElement;
    if (!active || active === document.body || !document.body.contains(active)) {
      target.current?.focus({ preventScroll });
    }
  }, [ready, preventScroll]);

  const request = useCallback(() => {
    wanted.current = true;
  }, []);

  return [target, request];
}
