import type { AuthRole, TokenPayload } from "@/types";

const TOKEN_KEY = "token";
const SKEW_KEY = "tokenClockSkew";
const AUTH_ROLES: readonly AuthRole[] = ["user", "admin", "company"];
const OBJECT_ID = /^[a-f0-9]{24}$/i;

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function read(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function readSkew(): number {
  try {
    const skew = Number(window.localStorage.getItem(SKEW_KEY));
    return Number.isFinite(skew) ? skew : 0;
  } catch {
    return 0;
  }
}

export function localExpiry(payload: TokenPayload): number {
  return payload.exp * 1000 + readSkew();
}

export const tokenStore = {
  get(): string | null {
    if (typeof window === "undefined") return null;
    return read();
  },
  set(token: string): boolean {
    const issuedAt = decodeToken(token)?.iat;
    let saved = false;
    try {
      if (issuedAt === undefined) window.localStorage.removeItem(SKEW_KEY);
      else window.localStorage.setItem(SKEW_KEY, String(Date.now() - issuedAt * 1000));
      window.localStorage.setItem(TOKEN_KEY, token);
      saved = true;
    } catch {}
    emit();
    return saved;
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(SKEW_KEY);
    } catch {}
    emit();
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
      if (event.key === TOKEN_KEY || event.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
};

function base64UrlDecode(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeToken(token: string): TokenPayload | null {
  const segment = token.split(".")[1];
  if (!segment) return null;
  try {
    const data: unknown = JSON.parse(base64UrlDecode(segment));
    if (typeof data !== "object" || data === null) return null;
    if (!("accountId" in data) || !("accountRole" in data) || !("exp" in data)) {
      return null;
    }
    const { accountId, accountRole, exp } = data;
    const iat = "iat" in data && typeof data.iat === "number" ? data.iat : undefined;
    const role = AUTH_ROLES.find((option) => option === accountRole);
    if (typeof accountId !== "string" || !OBJECT_ID.test(accountId)) return null;
    if (role === undefined || typeof exp !== "number") return null;
    return iat === undefined
      ? { accountId, accountRole: role, exp }
      : { accountId, accountRole: role, exp, iat };
  } catch {
    return null;
  }
}
