"use client";

import { CircleStopIcon, EyeIcon, PencilIcon, Trash2Icon, UsersIcon } from "lucide-react";
import Link from "next/link";
import { ConfirmDialog } from "@/components/dashboard/ConfirmDialog";
import { ExtendVacancy } from "@/components/dashboard/ExtendVacancy";
import { SubmitVacancy } from "@/components/dashboard/SubmitVacancy";
import { Button } from "@/components/ui/button";
import { applicantsPath, editVacancyHref, ownVacancyHref } from "@/lib/routes";
import { canClose, formatDay } from "@/lib/vacancy";
import { canEdit, canExtend, canSubmit, draftDatePassed, staleVacancyMessage, wasPublished } from "@/lib/vacancyLifecycle";
import { ApiError } from "@/services/api";
import { closeVacancy, deleteVacancy } from "@/services/vacancies.service";
import type { CurrentCompany, OwnVacancy } from "@/types";

interface VacancyActionsProps {
  vacancy: Pick<
    OwnVacancy,
    | "id"
    | "title"
    | "status"
    | "deadline"
    | "photos"
    | "firstPublishedAt"
    | "isRejected"
    | "isInReview"
    | "freeWindowEndsAt"
    | "applicantCount"
    | "newApplicants"
  >;
  now: number;
  account: CurrentCompany;
  showPreview?: boolean;
  onClosed: () => void;
  onDeleted: () => void;
  onUpdated: (message: string) => void;
  onStale: (message: string) => void;
}

export function VacancyActions({
  vacancy,
  now,
  account,
  showPreview = true,
  onClosed,
  onDeleted,
  onUpdated,
  onStale,
}: VacancyActionsProps) {
  const editable = canEdit(vacancy);
  const approved = account.approved;
  const title = vacancy.title;
  const applicantCount = vacancy.applicantCount ?? 0;
  const newApplicants = vacancy.newApplicants ?? 0;
  const paymentProcessing = () => onUpdated(`Your payment for “${title}” is being processed. It may take a moment to show here.`);

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canSubmit(vacancy) && !draftDatePassed(vacancy, now) ? (
        <SubmitVacancy
          vacancy={vacancy}
          account={account}
          onSubmitted={() => onUpdated(`“${title}” is sent for review.`)}
          onPaymentProcessing={paymentProcessing}
          onStale={onStale}
        />
      ) : null}
      {canExtend(vacancy) ? (
        <ExtendVacancy
          vacancy={vacancy}
          account={account}
          now={now}
          onExtended={(day, creditUsed) =>
            onUpdated(`“${title}” now closes on ${formatDay(day)}.${creditUsed ? " 1 credit was used." : ""}`)
          }
          onPaymentProcessing={paymentProcessing}
          onStale={onStale}
        />
      ) : null}
      {wasPublished(vacancy) ? (
        <div className="flex items-center gap-1.5">
          <Button asChild variant="outline" size="sm">
            <Link
              href={applicantsPath(vacancy.id)}
              aria-label={`Applicants for ${title}${applicantCount > 0 ? `, ${applicantCount}` : ""}`}
            >
              <UsersIcon aria-hidden />
              Applicants
              {applicantCount > 0 ? <span className="tabular font-bold">{applicantCount}</span> : null}
            </Link>
          </Button>
          {newApplicants > 0 ? (
            <span className="transit-label inline-flex h-7 items-center rounded-full bg-line-scarlet px-2.5 text-[0.8rem] text-white">
              {newApplicants} new
            </span>
          ) : null}
        </div>
      ) : null}
      {showPreview ? (
        <Button asChild variant="outline" size="sm">
          <Link href={ownVacancyHref(vacancy.id)} aria-label={`Preview ${title}`}>
            <EyeIcon aria-hidden />
            Preview
          </Link>
        </Button>
      ) : null}
      {editable ? (
        approved ? (
          <Button asChild variant="outline" size="sm">
            <Link href={editVacancyHref(vacancy.id)} aria-label={`Edit ${title}`}>
              <PencilIcon aria-hidden />
              Edit
            </Link>
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            disabled
            aria-label={`Edit ${title}, paused until your company is approved`}
            title="Editing is paused until your company is approved"
          >
            <PencilIcon aria-hidden />
            Edit
          </Button>
        )
      ) : null}
      {canClose(vacancy, now) ? (
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="sm" aria-label={`Close ${title}`}>
              <CircleStopIcon aria-hidden />
              Close
            </Button>
          }
          title="Close this vacancy?"
          description={
            <p>
              <span className="font-semibold text-foreground">{title}</span> leaves the vacancy list
              right away, and its page shows it as closed. Invitations that haven&apos;t been answered yet
              are cancelled. A closed vacancy can&apos;t be reopened or edited.
            </p>
          }
          confirmLabel="Close vacancy"
          pendingLabel="Closing"
          cancelLabel="Keep it live"
          icon={<CircleStopIcon aria-hidden />}
          onConfirm={async () => {
            try {
              await closeVacancy(vacancy.id);
            } catch (failure: unknown) {
              const message = staleVacancyMessage(failure, title);
              if (message === null) throw failure;
              onStale(message);
              return;
            }
            onClosed();
          }}
        />
      ) : null}
      <ConfirmDialog
        trigger={
          <Button variant="destructive" size="sm" aria-label={`Delete ${title}`}>
            <Trash2Icon aria-hidden />
            Delete
          </Button>
        }
        title="Delete this vacancy?"
        description={
          <p>
            <span className="font-semibold text-foreground">{title}</span>
            {vacancy.photos.length > 0
              ? ` and its ${vacancy.photos.length === 1 ? "photo are" : `${vacancy.photos.length} photos are`} deleted for good.`
              : " is deleted for good."}{" "}
            {vacancy.firstPublishedAt
              ? "Every application and bookmark for it is deleted too, so job seekers no longer see these applications. Unanswered invitations for it are cancelled. "
              : null}
            It can&apos;t be undone. {deleteRefund(vacancy)}
          </p>
        }
        confirmLabel="Delete for good"
        pendingLabel="Deleting"
        cancelLabel="Keep it"
        tone="danger"
        icon={<Trash2Icon aria-hidden />}
        onConfirm={async () => {
          try {
            await deleteVacancy(vacancy.id);
          } catch (failure: unknown) {
            if (failure instanceof ApiError && failure.status === 409) {
              onStale(failure.message);
              return;
            }
            if (!(failure instanceof ApiError && failure.status === 404)) throw failure;
          }
          onDeleted();
        }}
      />
    </div>
  );
}

function deleteRefund(vacancy: Pick<OwnVacancy, "status" | "firstPublishedAt" | "isRejected">): string {
  if (vacancy.status === "notSubmitted") return "Deleting a draft costs nothing.";
  if (vacancy.firstPublishedAt) return "No credit or payment comes back.";
  if (vacancy.isRejected) return "No credit or payment comes back. Its credit was already returned when it was rejected.";
  if (vacancy.status === "pending" || vacancy.status === "expired") return "The credit it used may come back to you.";
  return "No credit or payment comes back.";
}
