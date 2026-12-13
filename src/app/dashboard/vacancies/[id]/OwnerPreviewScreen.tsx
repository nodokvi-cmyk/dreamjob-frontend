"use client";

import { ArrowRightIcon, ExternalLinkIcon, PencilIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StaleAlert } from "@/components/admin/StaleAlert";
import { useRefocus } from "@/components/admin/useRefocus";
import { OwnerLoadError, useOwnVacancy } from "@/components/dashboard/OwnerStates";
import { VacancyActions } from "@/components/dashboard/VacancyActions";
import { LifecycleTrack, StatusBadge } from "@/components/dashboard/VacancyStatus";
import { GateSpinner } from "@/components/guards/GateStates";
import { Notice } from "@/components/profile/SaveRow";
import { useAction } from "@/components/profile/useAction";
import { VacancyDetailSkeleton, VacancyDetailView } from "@/components/vacancies/VacancyDetail";
import { useAuth } from "@/context/AuthContext";
import { dashboardNotice } from "@/lib/dashboardNotice";
import { companyHref, editVacancyHref, routes, vacancyHref } from "@/lib/routes";
import { earliestExtendDay, formatDate, formatDateTime, tbilisiDay } from "@/lib/vacancy";
import {
  DRAFT_DATE_PASSED_NOTE,
  DRAFT_HINT,
  EXTEND_FIRST_NOTE,
  canEdit,
  draftDatePassed,
  freeWindowPausedNote,
  needsExtendToEdit,
  rejectedEditNote,
  wasPublished,
} from "@/lib/vacancyLifecycle";
import type { CurrentCompany, OwnVacancy } from "@/types";

const STATUS_COPY: Record<OwnVacancy["status"], string> = {
  notSubmitted: "Only you can see this draft. Submit it to send it for review.",
  pending: "Only you can see this page while our team reviews it.",
  published: "It's live. Seekers find it in the vacancy list and see this page.",
  rejected: "Only you can see this page. Change its text or photos and save to send it back for review.",
  closed: "It's off the vacancy list. Its public page shows it as closed.",
  expired: "Its closing date has passed, so it's off the vacancy list.",
};

const REJECTED_DRAFT_COPY = "Only you can see this page. Change its text or photos, then submit it again to send it for review.";

function statusCopy(vacancy: OwnVacancy, now: number): string {
  if (draftDatePassed(vacancy, now)) return "Only you can see this draft.";
  if (vacancy.status === "rejected" && !wasPublished(vacancy)) return REJECTED_DRAFT_COPY;
  if (vacancy.status === "expired" && vacancy.isRejected) {
    return "It was rejected, and its closing date has passed. Only you can see this page.";
  }
  if (vacancy.status === "expired" && vacancy.isInReview) {
    return wasPublished(vacancy)
      ? "It was waiting for review when its closing date passed. Our team can review it once you extend it."
      : "It was waiting for review when its closing date passed. Our team can review it once you edit it and set a new closing date.";
  }
  return STATUS_COPY[vacancy.status];
}

export function OwnerPreviewScreen({ id }: { id: string }) {
  const { session } = useAuth();
  if (!session || session.accountRole !== "company") return <GateSpinner />;
  return <OwnerPreview id={id} accountId={session.accountId} account={session.account} />;
}

function OwnerPreview({ id, accountId, account }: { id: string; accountId: string; account: CurrentCompany }) {
  const router = useRouter();
  const { state, reload } = useOwnVacancy(id, accountId);
  const { notice, succeed, reset } = useAction();
  const [stale, setStale] = useState<string | null>(null);
  const [stripRef, requestRefocus] = useRefocus<HTMLDivElement>(state.status === "ready" && !state.refreshing);

  if (state.status === "loading") return <VacancyDetailSkeleton />;
  if (state.status === "failed") {
    return <OwnerLoadError error={state.error} onRetry={reload} retrying={state.refreshing} />;
  }

  const { vacancy, now } = state.data;
  const publicPage =
    vacancy.status === "published" ||
    vacancy.status === "closed" ||
    (vacancy.status === "expired" && wasPublished(vacancy) && !vacancy.isRejected && !vacancy.isInReview);
  const pausedNote = freeWindowPausedNote(vacancy);

  return (
    <div className="flex flex-1 flex-col">
      <section aria-label="Your view of this vacancy" className="border-b border-border bg-background">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)] lg:items-start lg:gap-12 lg:px-8">
          <div ref={stripRef} tabIndex={-1} className="flex min-w-0 scroll-mt-24 flex-col gap-3 outline-none">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <StatusBadge status={vacancy.status} />
              {vacancy.status !== "rejected" && vacancy.isRejected ? <StatusBadge status="rejected" /> : null}
              <span className="text-sm text-muted-foreground">
                Updated <time dateTime={vacancy.updatedAt}>{formatDateTime(vacancy.updatedAt)}</time>
              </span>
            </div>
            <p className="max-w-[62ch] text-[1.02rem]">
              {statusCopy(vacancy, now)}{" "}
              {publicPage ? (
                <Link
                  href={vacancyHref(vacancy.id)}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1 font-semibold text-cobalt-ink hover:underline"
                >
                  Open public page
                  <ExternalLinkIcon aria-hidden className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </Link>
              ) : null}
            </p>
            {vacancy.status === "rejected" || vacancy.isRejected ? (
              <div className="flex max-w-[62ch] flex-col gap-2 rounded-[12px] border border-destructive/30 bg-destructive/5 px-4 py-3">
                <p className="text-[0.95rem]">
                  <span className="font-semibold">Our team&apos;s note: </span>
                  <span className="break-words whitespace-pre-line">
                    {vacancy.rejectionReason || "No reason was given."}
                  </span>
                </p>
                <p className="text-sm text-muted-foreground">
                  {needsExtendToEdit(vacancy) ? EXTEND_FIRST_NOTE : rejectedEditNote(vacancy)}
                </p>
                {account.approved && !needsExtendToEdit(vacancy) ? (
                  <Link
                    href={editVacancyHref(vacancy.id)}
                    className="inline-flex w-fit items-center gap-1.5 rounded-md transit-label text-sm text-cobalt-ink hover:underline"
                  >
                    {vacancy.firstPublishedAt ? "Edit and resubmit" : "Edit"}
                    <ArrowRightIcon aria-hidden className="size-4" />
                  </Link>
                ) : null}
              </div>
            ) : null}
            {vacancy.status === "notSubmitted" ? (
              <p className="max-w-[62ch] text-[0.95rem] text-muted-foreground">
                {draftDatePassed(vacancy, now) ? DRAFT_DATE_PASSED_NOTE : DRAFT_HINT}
              </p>
            ) : null}
            {needsExtendToEdit(vacancy) && !vacancy.isRejected ? (
              <p className="max-w-[62ch] text-[0.95rem] text-muted-foreground">
                Extend it first. Editing opens again after that.
              </p>
            ) : null}
            {pausedNote && vacancy.status !== "closed" ? (
              <p className="text-sm text-muted-foreground">{pausedNote}</p>
            ) : vacancy.freeWindowEndsAt &&
              vacancy.status !== "closed" &&
              tbilisiDay(Date.parse(vacancy.freeWindowEndsAt)) <= tbilisiDay(now) ? (
              <p className="text-sm text-muted-foreground">
                No free days are left: the free window ran until{" "}
                <time dateTime={vacancy.freeWindowEndsAt} className="font-medium text-foreground">
                  {formatDate(vacancy.freeWindowEndsAt)}
                </time>
                . Extending uses 1 credit right away, or opens a payment page if you have none.
              </p>
            ) : vacancy.freeWindowEndsAt &&
              vacancy.status !== "closed" &&
              tbilisiDay(Date.parse(vacancy.freeWindowEndsAt)) < earliestExtendDay(vacancy.deadline, now) ? (
              <p className="text-sm text-muted-foreground">
                No free date is left: the free window ends{" "}
                <time dateTime={vacancy.freeWindowEndsAt} className="font-medium text-foreground">
                  {formatDate(vacancy.freeWindowEndsAt)}
                </time>
                , before the earliest date you can pick. Any new date uses 1 credit right away, or opens a payment page if
                you have none.
              </p>
            ) : vacancy.freeWindowEndsAt && vacancy.status !== "closed" ? (
              <p className="text-sm text-muted-foreground">
                Free window ends about{" "}
                <time dateTime={vacancy.freeWindowEndsAt} className="font-medium text-foreground">
                  {formatDate(vacancy.freeWindowEndsAt)}
                </time>
                . Extending past it uses 1 credit right away, or opens a payment page if you have none.
              </p>
            ) : null}
            {!account.approved && canEdit(vacancy) ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <PencilIcon aria-hidden className="size-4 shrink-0" />
                Editing, submitting and extending are paused until our team approves your company.
              </p>
            ) : null}
            <div className="mt-1 flex flex-col gap-3">
              <VacancyActions
                vacancy={vacancy}
                now={now}
                account={account}
                showPreview={false}
                onClosed={() => {
                  setStale(null);
                  succeed("Vacancy closed.");
                  requestRefocus();
                  reload();
                }}
                onDeleted={() => {
                  dashboardNotice.leave(`“${vacancy.title}” is deleted.`);
                  router.push(routes.dashboard);
                }}
                onUpdated={(message) => {
                  setStale(null);
                  succeed(message);
                  requestRefocus();
                  reload();
                }}
                onStale={(message) => {
                  reset();
                  setStale(message);
                  requestRefocus();
                  reload();
                }}
              />
              <Notice message={notice} />
              <StaleAlert message={stale} />
            </div>
          </div>
          <div className="rounded-[17px] border border-border bg-card p-5">
            <LifecycleTrack status={vacancy.status} />
          </div>
        </div>
      </section>
      <VacancyDetailView
        vacancy={vacancy}
        now={now}
        back={{ href: routes.dashboard, label: "Dashboard" }}
        employer={{
          companyName: account.companyName,
          logoUrl: account.logoUrl,
          approved: account.approved,
          href: companyHref(account._id),
        }}
      />
    </div>
  );
}
