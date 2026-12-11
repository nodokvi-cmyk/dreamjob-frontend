import {
  CHAT_TIMED_OUT,
  CHAT_TIMEOUT_MS,
  CHAT_TOO_FAST,
  chatStore,
  chatWindow,
  newEntryId,
  type ChatEntry,
} from "@/lib/chat";
import { formError } from "@/lib/errors";
import { ApiError, DAILY_LIMIT_MESSAGE } from "@/services/api";
import { sendChat } from "@/services/chat.service";

export type ChatOutcome =
  | { ok: true; entries: ChatEntry[] }
  | { ok: false; entries: ChatEntry[]; text: string; error: string };

interface ChatFailure {
  owner: string | null;
  text: string;
  error: string;
}

let running: { owner: string | null; done: Promise<ChatOutcome> } | null = null;
let failure: ChatFailure | null = null;
let unsent: { owner: string | null; text: string } | null = null;

function errorText(error: unknown, timedOut: boolean): string {
  if (timedOut) return CHAT_TIMED_OUT;
  if (error instanceof ApiError && error.status === 429) {
    return error.message === DAILY_LIMIT_MESSAGE ? error.message : CHAT_TOO_FAST;
  }
  if (error instanceof ApiError && error.status === 503) return error.message;
  return formError(error).message;
}

export function runningChat(owner: string | null): Promise<ChatOutcome> | null {
  return running !== null && running.owner === owner ? running.done : null;
}

export function lastChatFailure(owner: string | null): ChatFailure | null {
  return failure !== null && failure.owner === owner ? failure : null;
}

export function clearChatFailure() {
  failure = null;
}

export function unsentChat(owner: string | null): string | null {
  return unsent !== null && unsent.owner === owner ? unsent.text : null;
}

export function keepUnsentChat(owner: string | null, text: string) {
  unsent = text.trim() === "" ? null : { owner, text };
}

export function sendChatMessage(
  owner: string | null,
  previous: ChatEntry[],
  text: string,
): { next: ChatEntry[]; done: Promise<ChatOutcome> } {
  const next: ChatEntry[] = [...previous, { id: newEntryId(), role: "user", content: text, cards: [] }];
  chatStore.write(owner, next);
  failure = null;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);
  const done = sendChat(chatWindow(next), controller.signal)
    .then(
      (reply): ChatOutcome => ({
        ok: true,
        entries: [...next, { id: newEntryId(), role: "assistant", content: reply.reply, cards: reply.cards }],
      }),
      (caught: unknown): ChatOutcome => ({
        ok: false,
        entries: previous,
        text,
        error: errorText(caught, controller.signal.aborted),
      }),
    )
    .then((outcome) => {
      window.clearTimeout(timer);
      chatStore.write(owner, outcome.entries);
      if (!outcome.ok) failure = { owner, text: outcome.text, error: outcome.error };
      if (running?.done === done) running = null;
      return outcome;
    });
  running = { owner, done };
  return { next, done };
}
