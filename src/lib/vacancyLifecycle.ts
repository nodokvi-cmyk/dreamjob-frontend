import { PLAN_INFO } from "@/lib/billing";
import { ApiError } from "@/services/api";
import type { CurrentCompany, OwnVacancy, Session } from "@/types";

type LifecycleVacancy = Pick<OwnVacancy, "status" | "firstPublishedAt">;

export const NO_CASH_REFUNDS = "Credits and payments are not refunded in cash.";

const PAYMENT_PROCESSING = "Payment is being processed, try again in a moment";

export const PAYMENT_RECHECK_MS = 2000;

export function isPaymentProcessing(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409 && error.message === PAYMENT_PROCESSING;
}

const PAYMENT_STARTING = "Another payment was just started, try again";

export function isPaymentStarting(error: unknown): boolean {
  return error instanceof ApiError && error.status === 409 && error.message === PAYMENT_STARTING;
}

export function isApprovalRefused(error: unknown): boolean {
  return error instanceof ApiError && error.status === 403;
}

export const APPROVAL_CHECK_MS = 10_000;

export function approvalLost(refresh: () => Promise<Session>): Promise<boolean> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), APPROVAL_CHECK_MS);
    refresh()
      .then(
        (session) => resolve(session.accountRole === "company" && !session.account.approved),
        () => resolve(false),
      )
      .finally(() => clearTimeout(timer));
  });
}

export function approvalLostMessage(action: "extending" | "submitting"): string {
  return `Your company is no longer approved, so ${action} is paused.`;
}

export function goneMessage(title: string): string {
  return `“${title}” no longer exists.`;
}

export function staleVacancyMessage(error: unknown, title: string): string | null {
  if (!(error instanceof ApiError)) return null;
  if (error.status === 404) return goneMessage(title);
  if (error.status === 400 || error.status === 409) return error.message;
  return null;
}

export function wasPublished(vacancy: Pick<OwnVacancy, "firstPublishedAt">): boolean {
  return Boolean(vacancy.firstPublishedAt);
}

export function freeWindowPausedNote(
  vacancy: Pick<OwnVacancy, "status" | "firstPublishedAt" | "isRejected" | "isInReview">,
): string | null {
  if (!vacancy.firstPublishedAt) return null;
  if (vacancy.status === "pending" || vacancy.isInReview) {
    return "The free period is paused during review, so it lasts longer than usual.";
  }
  if (vacancy.status === "rejected" || vacancy.isRejected) {
    return "The free period is paused while it is rejected, so it lasts longer than usual.";
  }
  return null;
}

export function canEdit(vacancy: LifecycleVacancy): boolean {
  if (vacancy.status === "closed") return false;
  return !(vacancy.status === "expired" && wasPublished(vacancy));
}

export function needsExtendToEdit(vacancy: LifecycleVacancy): boolean {
  return vacancy.status === "expired" && wasPublished(vacancy);
}

export function canSubmit(vacancy: LifecycleVacancy): boolean {
  return vacancy.status === "notSubmitted";
}

export const DRAFT_HINT = "Submit this vacancy to send it for review. It needs a closing date in the future.";
export const DRAFT_DATE_PASSED_NOTE = "Its closing date has passed. Change it before submitting.";

export function draftDatePassed(vacancy: Pick<OwnVacancy, "status" | "deadline">, now: number): boolean {
  return vacancy.status === "notSubmitted" && Date.parse(vacancy.deadline) <= now;
}

export function canExtend(vacancy: LifecycleVacancy): boolean {
  return wasPublished(vacancy) && vacancy.status !== "closed";
}

export type SpendKind = "plan" | "purchased" | "payment";

export interface Spend {
  kind: SpendKind;
  line: string;
}

export function spendFor(account: Pick<CurrentCompany, "plan" | "credits" | "purchasedCredits">): Spend {
  if (account.credits > 0) {
    return { kind: "plan", line: `This uses 1 plan credit. You have ${account.credits}.` };
  }
  if (account.purchasedCredits > 0) {
    return { kind: "purchased", line: `This uses 1 purchased credit. You have ${account.purchasedCredits}.` };
  }
  const price = account.plan ? PLAN_INFO[account.plan].vacancyUsd : PLAN_INFO.payAsYouPublish.vacancyUsd;
  return {
    kind: "payment",
    line: `You have no credits left, so you pay $${price} for this vacancy on a secure Stripe page.`,
  };
}

export const EXTEND_FIRST_NOTE = "Its closing date has passed. Extend it first, then edit it to send it back to review.";

export function rejectedEditNote(vacancy: Pick<OwnVacancy, "firstPublishedAt">): string {
  return wasPublished(vacancy)
    ? "Changing its text or photos sends it back to review for free."
    : "It was never published, so its credit was returned. Changing its text or photos turns it back into a draft: submit it again afterwards, which uses a credit or a payment. A new date alone keeps it rejected.";
}
