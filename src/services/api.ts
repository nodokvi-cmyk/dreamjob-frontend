import { isObject } from "@/lib/decode";
import { tokenStore } from "@/lib/token";

export const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export interface RequestOptions {
  method?: Method;
  body?: FormData | object;
  token?: string | null;
  signal?: AbortSignal;
  cache?: RequestCache;
  next?: { revalidate: number };
  headers?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | undefined;
  readonly details: string[];

  constructor(message: string, status: number, code?: string, details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const NETWORK_MESSAGE =
  "We couldn't reach GetDreamJob. Check your connection and try again.";

export const TOO_MANY_MESSAGE = "Too many attempts. Wait a minute and try again.";

function messagesFrom(data: unknown): string[] {
  if (!isObject(data)) return [];
  const { message } = data;
  if (typeof message === "string" && message.trim() !== "") return [message];
  if (Array.isArray(message)) {
    return message.filter(
      (part): part is string => typeof part === "string" && part.trim() !== "",
    );
  }
  return [];
}

const COOLDOWN_MESSAGE = /^Wait \d+ seconds?\b/;

export const DAILY_LIMIT_MESSAGE = "Too many requests today, try again tomorrow";

const DEFAULT_SERVER_ERROR = "Internal server error";

function messageFrom(messages: string[], status: number): string {
  if (status === 429) {
    if (messages.includes(DAILY_LIMIT_MESSAGE)) return DAILY_LIMIT_MESSAGE;
    const cooldown = messages.find((message) => COOLDOWN_MESSAGE.test(message));
    return cooldown ? `${cooldown}.` : TOO_MANY_MESSAGE;
  }
  if (status >= 500) {
    const sentence = messages.find((message) => message !== DEFAULT_SERVER_ERROR);
    return sentence ?? "Something went wrong on our side. Try again soon.";
  }
  if (messages.length > 0) return messages.join(". ");
  return `Request failed (${status})`;
}

function codeFrom(data: unknown): string | undefined {
  if (isObject(data) && typeof data.code === "string") return data.code;
  return undefined;
}

export function parseBody(text: string): unknown {
  if (text === "") return null;
  try {
    const data: unknown = JSON.parse(text);
    return data;
  } catch {
    return text;
  }
}

async function readBody(response: Response): Promise<unknown> {
  return parseBody(await response.text());
}

export function networkError(): ApiError {
  return new ApiError(NETWORK_MESSAGE, 0);
}

export const PASSWORD_SETUP_REQUIRED = "PASSWORD_SETUP_REQUIRED";

const passwordSetupListeners = new Set<() => void>();

export function onPasswordSetupRequired(listener: () => void): () => void {
  passwordSetupListeners.add(listener);
  return () => {
    passwordSetupListeners.delete(listener);
  };
}

const ACCOUNT_GONE_MESSAGE = "Permission denied";

const accountGoneListeners = new Set<(token: string) => void>();

export function onAccountGone(listener: (token: string) => void): () => void {
  accountGoneListeners.add(listener);
  return () => {
    accountGoneListeners.delete(listener);
  };
}

export function apiErrorFrom(status: number, data: unknown, sentToken: string | null = null): ApiError {
  const messages = messagesFrom(data);
  const details = status === 400 && messages.length > 1 ? messages : [];
  const code = codeFrom(data);
  if (status === 403 && code === PASSWORD_SETUP_REQUIRED) {
    for (const listener of passwordSetupListeners) listener();
  }
  if (status === 401 && sentToken && messages.includes(ACCOUNT_GONE_MESSAGE)) {
    for (const listener of accountGoneListeners) listener(sentToken);
  }
  return new ApiError(messageFrom(messages, status), status, code, details);
}

export function currentToken(token: string | null | undefined): string | null {
  return token === undefined ? tokenStore.get() : token;
}

export async function api<T>(
  path: string,
  parse: (data: unknown) => T,
  options: RequestOptions = {},
): Promise<T> {
  const { method = "GET", body, signal, cache, next } = options;
  const token = currentToken(options.token);
  const headers = new Headers({ Accept: "application/json" });
  if (token) headers.set("Authorization", `Bearer ${token}`);
  for (const [name, value] of Object.entries(options.headers ?? {})) headers.set(name, value);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let response: Response;
  let data: unknown;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: payload,
      signal,
      cache,
      next,
    });
    data = await readBody(response);
  } catch (error: unknown) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw networkError();
  }

  if (!response.ok) throw apiErrorFrom(response.status, data, token);
  return parse(data);
}

export function queryString(values: Record<string, string | number | undefined>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  return params.toString();
}
