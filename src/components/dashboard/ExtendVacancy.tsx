"use client";

import { CalendarPlusIcon } from "lucide-react";
import { AlertDialog } from "radix-ui";
import { useId, useRef, useState } from "react";
import { usePaymentRecheck } from "@/components/dashboard/usePaymentRecheck";
import { FormAlert } from "@/components/form/FormAlert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { formError, type FormError } from "@/lib/errors";
import { addDays, earliestExtendDay, endOfTbilisiDay, formatDate, formatDay, isRealDay, tbilisiDay } from "@/lib/vacancy";
import { MAX_DEADLINE_DAYS } from "@/lib/vacancyForm";
import {
  approvalLostMessage,
  freeWindowPausedNote,
  goneMessage,
  isApprovalRefused,
  isPaymentProcessing,
  isPaymentStarting,
  NO_CASH_REFUNDS,
  staleVacancyMessage,
} from "@/lib/vacancyLifecycle";
import { ApiError } from "@/services/api";
import { extendVacancy, getOwnVacancy } from "@/services/vacancies.service";
import type { CurrentCompany, OwnVacancy } from "@/types";

type ExtendFields = Pick<OwnVacancy, "status" | "deadline" | "firstPublishedAt" | "freeWindowEndsAt" | "isRejected" | "isInReview">;

interface ExtendVacancyProps {
  vacancy: ExtendFields & Pick<OwnVacancy, "id" | "title">;
  account: Pick<CurrentCompany, "approved">;
  now: number;
  onExtended: (day: string, creditUsed: boolean) => void;
  onPaymentProcessing: () => void;
  onStale: (message: string) => void;
}

function extendLimits(vacancy: ExtendFields, now: number) {
  const today = tbilisiDay(now);
  const freeDay = vacancy.freeWindowEndsAt ? tbilisiDay(Date.parse(vacancy.freeWindowEndsAt)) : null;
  const pausedNote = freeWindowPausedNote(vacancy);
  const min = earliestExtendDay(vacancy.deadline, now);
  const windowOver = !pausedNote && freeDay !== null && freeDay <= today;
  return {
    min,
    max: addDays(freeDay !== null && freeDay > today ? freeDay : today, MAX_DEADLINE_DAYS),
    freeDay,
    pausedNote,
    windowOver,
    noFreeDate: !pausedNote && !windowOver && freeDay !== null && freeDay < min,
    closed: Date.parse(vacancy.deadline) <= now,
  };
}

export function ExtendVacancy({ vacancy, account, now, onExtended, onPaymentProcessing, onStale }: ExtendVacancyProps) {
  const { refresh, session } = useAuth();
  const id = useId();
  const [fresh, setFresh] = useState<ExtendFields | null>(null);
  const [checking, setChecking] = useState(false);
  const request = useRef(0);
  const current = fresh ?? vacancy;
  const { min, max, freeDay, pausedNote, windowOver, noFreeDate, closed } = extendLimits(current, now);
  const [open, setOpen] = useState(false);
  const [day, setDay] = useState(min);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<FormError | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const pastWindow = !pausedNote && freeDay !== null && day > freeDay;
  const busy = pending || checking;
  const recheck = usePaymentRecheck(() => {
    void refresh().catch(() => undefined);
    setOpen(false);
    setError(null);
    onPaymentProcessing();
  });

  if (!account.approved) {
    return (
      <Button variant="outline" size="sm" disabled title="Extending is paused until your company is approved">
        <CalendarPlusIcon aria-hidden />
        Extend
      </Button>
    );
  }

  function loadFresh() {
    const accountId = session?.accountId;
    const ticket = ++request.current;
    setFresh(null);
    setDay(extendLimits(vacancy, now).min);
    if (!accountId) return;
    setChecking(true);
    getOwnVacancy(vacancy.id, accountId)
      .then((loaded) => {
        if (ticket !== request.current) return;
        setFresh(loaded);
        setDay(extendLimits(loaded, now).min);
      })
      .catch((caught: unknown) => {
        if (ticket !== request.current || !(caught instanceof ApiError && caught.status === 404)) return;
        setOpen(false);
        onStale(goneMessage(vacancy.title));
      })
      .finally(() => {
        if (ticket === request.current) setChecking(false);
      });
  }

  function handleOpenChange(next: boolean) {
    if (pending) return;
    setOpen(next);
    if (next) {
      setError(null);
      setFieldError(null);
      loadFresh();
    } else {
      request.current += 1;
      setChecking(false);
    }
  }

  async function confirm() {
    if (!isRealDay(day) || day < min || day > max) {
      setFieldError(`Choose a date from ${formatDay(min)} to ${formatDay(max)}.`);
      return;
    }
    setFieldError(null);
    setError(null);
    setPending(true);
    try {
      const accountId = session?.accountId;
      const before = accountId
        ? await getOwnVacancy(vacancy.id, accountId).then(
            (loaded) => loaded.freeWindowEndsAt,
            () => current.freeWindowEndsAt,
          )
        : current.freeWindowEndsAt;
      const result = await extendVacancy(vacancy.id, endOfTbilisiDay(day));
      if (result.status === "paymentRequired") {
        window.location.assign(result.checkoutUrl);
        return;
      }
      void refresh().catch(() => undefined);
      setOpen(false);
      onExtended(tbilisiDay(Date.parse(result.vacancy.deadline)), result.vacancy.freeWindowEndsAt !== before);
    } catch (caught: unknown) {
      if (isPaymentProcessing(caught)) {
        setError(formError(caught));
        recheck();
        return;
      }
      const message = isPaymentStarting(caught) ? null : staleVacancyMessage(caught, vacancy.title);
      if (message) {
        void refresh().catch(() => undefined);
        setOpen(false);
        onStale(message);
        return;
      }
      setError(formError(caught));
      if (isApprovalRefused(caught)) {
        void refresh().then(
          (next) => {
            if (next?.accountRole !== "company" || next.account.approved) return;
            setOpen(false);
            onStale(approvalLostMessage("extending"));
          },
          () => undefined,
        );
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={handleOpenChange}>
      <AlertDialog.Trigger asChild>
        <Button variant="outline" size="sm" aria-label={`Extend ${vacancy.title}`}>
          <CalendarPlusIcon aria-hidden />
          Extend
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-50 bg-enamel/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-[22px] border border-border bg-popover text-popover-foreground shadow-[0_24px_60px_-12px_rgb(7_12_34/0.45)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
          <div aria-hidden className="h-1.5 shrink-0 bg-line-green" />
          <div className="flex flex-col gap-5 p-6">
            <div className="flex flex-col gap-2">
              <AlertDialog.Title className="font-display text-2xl leading-none font-bold tracking-[-0.01em] uppercase">
                Move the deadline later
              </AlertDialog.Title>
              <AlertDialog.Description asChild>
                <div className="flex flex-col gap-2 text-muted-foreground">
                  <p>
                    {closed ? "It closed on " : "It closes on "}
                    <span className="font-medium text-foreground">{formatDate(current.deadline)}</span>.
                    {pausedNote
                      ? ` ${pausedNote}`
                      : windowOver && freeDay
                        ? ` No free days are left: the free window ran until ${formatDay(freeDay)}.`
                        : noFreeDate && freeDay
                          ? ` No free date is left: the free window ends ${formatDay(freeDay)}, before the earliest date you can pick.`
                          : freeDay
                          ? ` Extending is free until about ${formatDay(freeDay)}.`
                          : null}
                  </p>
                  <p>
                    {pausedNote
                      ? "A date past the free period uses 1 credit right away, or opens a payment page if you have none, and adds 60 days to the free window."
                      : windowOver
                        ? "Any new date uses 1 credit right away, or opens a payment page if you have none, and starts a new 60-day free window."
                        : noFreeDate
                          ? "Any new date uses 1 credit right away, or opens a payment page if you have none, and adds 60 days to the free window."
                          : "A date past that uses 1 credit right away, or opens a payment page if you have none, and adds 60 days to the free window."}
                  </p>
                </div>
              </AlertDialog.Description>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`${id}-day`}>New closing date</Label>
              <Input
                id={`${id}-day`}
                type="date"
                min={min}
                max={max}
                value={day}
                disabled={busy}
                onChange={(event) => setDay(event.target.value)}
                aria-invalid={fieldError ? true : undefined}
                aria-describedby={fieldError ? `${id}-error ${id}-note` : `${id}-note`}
                className="tabular sm:max-w-xs"
              />
              {fieldError ? (
                <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
                  {fieldError}
                </p>
              ) : null}
              <p id={`${id}-note`} className="text-sm text-muted-foreground">
                {checking
                  ? "Checking the latest dates…"
                  : pastWindow
                    ? "This date is past the free window, so it uses 1 credit right away, or opens a payment page if you have none."
                    : `Closes at the end of this day, Tbilisi time. Choose a date up to ${formatDay(max)}.`}
              </p>
            </div>
            <p className="text-sm text-muted-foreground">A paid extension is never refunded. {NO_CASH_REFUNDS}</p>
            {error ? <FormAlert tone="error" message={error.message} details={error.details} /> : null}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <AlertDialog.Cancel asChild>
                <Button type="button" variant="outline" disabled={pending}>
                  Cancel
                </Button>
              </AlertDialog.Cancel>
              <Button type="button" onClick={confirm} disabled={busy} aria-disabled={busy}>
                <CalendarPlusIcon aria-hidden />
                {pending ? "Extending" : checking ? "Checking" : "Extend"}
              </Button>
            </div>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
