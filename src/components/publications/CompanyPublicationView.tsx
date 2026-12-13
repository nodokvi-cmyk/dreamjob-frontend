"use client";

import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StaleAlert } from "@/components/admin/StaleAlert";
import { FileButtons } from "@/components/applications/ApplicationFiles";
import { InvitationLabel } from "@/components/board/BoardCard";
import { useLoad } from "@/components/dashboard/useLoad";
import { FormAlert } from "@/components/form/FormAlert";
import { GateMessage } from "@/components/guards/GateStates";
import { CancelInvitation } from "@/components/invitations/CancelInvitation";
import { InviteButton } from "@/components/invitations/InviteButton";
import { AccountPhoto } from "@/components/profile/AccountPhoto";
import { Notice } from "@/components/profile/SaveRow";
import { useAction } from "@/components/profile/useAction";
import { PublicationSkeleton, PublicationView } from "@/components/publications/PublicationView";
import { ResultsError } from "@/components/vacancies/ListStates";
import { companyGap, type CompanyGap } from "@/lib/account";
import { applicantsHref } from "@/lib/applicantQuery";
import { NOT_APPROVED, authorName, boardReturn } from "@/lib/board";
import { quotaText } from "@/lib/invitations";
import { formError } from "@/lib/errors";
import { routes, userHref } from "@/lib/routes";
import { formatDate } from "@/lib/vacancy";
import { ApiError } from "@/services/api";
import { getInvitationQuota } from "@/services/invitations.service";
import { getCompanyPublication, getPublicationFile } from "@/services/publications.service";
import type { CurrentCompany } from "@/types";

function NotApproved({ gap = null }: { gap?: CompanyGap | null }) {
  if (gap === "plan") {
    return (
      <GateMessage
        title="Choose a plan to finish setting up"
        body="Approved companies can open job seekers' publications and invite them. Choosing a plan is the last step before our team can review your company."
        action={{ label: "Choose a plan", href: routes.billing }}
      />
    );
  }
  if (gap === "details") {
    return (
      <GateMessage
        title="Complete your company profile"
        body="Approved companies can open job seekers' publications and invite them. Add your company name and description, then choose a plan, so our team can review your company."
        action={{ label: "Complete your profile", href: routes.profile }}
      />
    );
  }
  return (
    <GateMessage
      title="Waiting for admin approval"
      body="Approved companies can open job seekers' publications and invite them. Our team reviews your company soon."
      action={{ label: "Back to dashboard", href: routes.dashboard }}
    />
  );
}

export function CompanyPublicationView({ id, account }: { id: string; account: CurrentCompany }) {
  if (!account.approved) return <NotApproved gap={companyGap(account)} />;
  return <CompanyPublication id={id} />;
}

function CompanyPublication({ id }: { id: string }) {
  const { state, reload, reloadSoftly } = useLoad(`company-publication:${id}`, (signal) =>
    getCompanyPublication(id, signal),
  );
  const quota = useLoad("quota", (signal) => getInvitationQuota(signal));
  const quotaValue = quota.state.status === "ready" ? quota.state.data : null;
  const [problem, setProblem] = useState<string | null>(null);
  const [stale, setStale] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const { notice, succeed } = useAction();

  const refresh = (message: string) => {
    setProblem(null);
    setStale(null);
    succeed(message);
    reload();
    quota.reload();
  };

  if (state.status === "loading") return <PublicationSkeleton />;
  if (state.status === "failed") {
    const { error } = state;
    if (error instanceof ApiError && error.status === 403 && error.message === NOT_APPROVED) return <NotApproved />;
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) {
      return (
        <GateMessage
          title={cancelled ? "Invitation cancelled" : "Publication not found"}
          body={
            cancelled
              ? "Your invitation is cancelled, and you can't open this publication anymore."
              : "It's no longer on the board. The job seeker may have closed it, hidden it or deleted it."
          }
          action={{ label: "Back to job seekers", href: boardReturn.href() }}
        />
      );
    }
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <ResultsError
          title="This publication didn't load"
          body={formError(error).message}
          onRetry={reload}
          retrying={state.refreshing}
        />
      </div>
    );
  }

  const publication = state.data;
  const { author } = publication;

  return (
    <PublicationView
      publication={publication}
      back={{ href: boardReturn.href(), label: "Job seekers" }}
      status={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <div className="flex min-w-0 items-center gap-3">
            <AccountPhoto src={author?.avatarUrl ?? ""} kind="user" alt="" size="sm" fit="cover" />
            {author ? (
              <Link href={userHref(author.id)} className="min-w-0 truncate font-medium underline-offset-4 hover:underline">
                {authorName(author)}
              </Link>
            ) : (
              <span className="text-muted-foreground">{authorName(null)}</span>
            )}
          </div>
          <InvitationLabel state={publication.invitation} />
        </div>
      }
      panel={
        <div className="flex flex-col gap-3">
          {publication.canInvite ? (
            <>
              <InviteButton
                publication={publication}
                quota={quotaValue}
                size="default"
                excludeVacancyId={publication.invitation === "declined" ? publication.invitedVacancyId : null}
                onInvited={() => {
                  setCancelled(false);
                  refresh("Invitation sent.");
                }}
                onFailed={() => {
                  reloadSoftly();
                  quota.reloadSoftly();
                }}
              />
              {quotaValue ? <p className="text-sm text-on-enamel-muted">{quotaText(quotaValue)}</p> : null}
            </>
          ) : null}
          {publication.invitation === "invited" && publication.invitationId ? (
            <>
              <p className="text-sm text-on-enamel-muted">Waiting for the job seeker to answer.</p>
              <CancelInvitation
                invitationId={publication.invitationId}
                onDone={() => {
                  setCancelled(true);
                  refresh("Invitation cancelled.");
                }}
                onStale={(message) => {
                  setStale(message);
                  reload();
                }}
              />
            </>
          ) : null}
          {publication.invitation === "accepted" && publication.invitedVacancyId !== null ? (
            <Link
              href={applicantsHref(publication.invitedVacancyId, {})}
              className="inline-flex items-center gap-1.5 font-semibold text-on-enamel underline-offset-4 hover:underline"
            >
              Accepted. Open the applicant list
              <ArrowRightIcon aria-hidden className="size-4" />
            </Link>
          ) : null}
          {publication.invitation === "accepted" && publication.invitedVacancyId === null ? (
            <p className="text-sm text-on-enamel-muted">The job seeker accepted, but you deleted that vacancy and its application.</p>
          ) : null}
          {publication.invitation === "declined" ? (
            <p className="text-sm text-on-enamel-muted">
              {publication.canInvite
                ? "The job seeker declined your invitation. You can invite them once more, to a different vacancy."
                : "The job seeker declined your invitation. You cannot invite this publication again."}
            </p>
          ) : null}
          {publication.invitation === "cancelled" ? (
            <p className="text-sm text-on-enamel-muted">
              {publication.canInvite
                ? "You cancelled your invitation. You can invite them once more."
                : "You cancelled your invitation. You cannot invite this publication again."}
            </p>
          ) : null}
        </div>
      }
      strip={
        <div className="flex max-w-3xl flex-col gap-4">
          <p className="text-[1.02rem] text-muted-foreground">
            {publication.expiresAt ? (
              <>
                Visible until <time dateTime={publication.expiresAt}>{formatDate(publication.expiresAt)}</time>.{" "}
              </>
            ) : null}
            {publication.invitation !== "accepted"
              ? "Email and phone stay private until the job seeker accepts an invitation."
              : publication.invitedVacancyId !== null
                ? "If they haven't withdrawn, their email and phone are on the applicant list."
                : null}
          </p>
          <div className="flex flex-col gap-2">
            <p className="transit-label text-[0.8rem] text-muted-foreground">Files</p>
            <div className="flex flex-wrap items-center gap-2">
              <FileButtons
                hasCv={publication.hasCv}
                hasCoverLetter={publication.hasCoverLetter}
                loadCv={() => getPublicationFile(publication.id, "cv")}
                loadCoverLetter={() => getPublicationFile(publication.id, "coverLetter")}
                onError={setProblem}
              />
              {publication.hasCv || publication.hasCoverLetter ? null : (
                <span className="text-sm text-muted-foreground">No CV or cover letter attached.</span>
              )}
            </div>
            {problem ? <FormAlert tone="error" message={problem} /> : null}
          </div>
          <StaleAlert message={stale} />
          <Notice message={notice} />
        </div>
      }
    />
  );
}

