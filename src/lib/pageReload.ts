const listeners = new Set<() => void>();

export const pageReload = {
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  request(): void {
    for (const listener of [...listeners]) listener();
  },
};

export function isCurrentAddress(href: string): boolean {
  const target = new URL(href, window.location.origin);
  return target.pathname === window.location.pathname && target.search === window.location.search;
}
