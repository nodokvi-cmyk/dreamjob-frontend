"use client";

import { ArrowRightIcon, LogOutIcon, MenuIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { Logo } from "@/components/layout/StationMark";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import {
  accountMenu,
  companyNotice,
  companyNoticeHref,
  companySignUpHref,
  displayName,
  isActive,
  primaryNav,
  roleLabel,
  type NavLink,
} from "@/lib/account";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import type { Session } from "@/types";

export function SiteHeader() {
  return (
    <Suspense fallback={<HeaderBar pathname="" />}>
      <CurrentHeader />
    </Suspense>
  );
}

function CurrentHeader() {
  return <HeaderBar pathname={usePathname()} />;
}

const BAR_BREAKPOINTS = {
  visitor: { show: "min-[55rem]:flex", hide: "min-[55rem]:hidden" },
  admin: { show: "min-[68rem]:flex", hide: "min-[68rem]:hidden" },
  company: { show: "min-[86rem]:flex", hide: "min-[86rem]:hidden" },
  user: { show: "min-[95rem]:flex", hide: "min-[95rem]:hidden" },
} as const;

function barBreakpoint(session: Session | null) {
  if (!session) return BAR_BREAKPOINTS.visitor;
  if (session.accountRole === "admin") return BAR_BREAKPOINTS.admin;
  if (session.accountRole === "company") return BAR_BREAKPOINTS.company;
  return BAR_BREAKPOINTS.user;
}

function HeaderBar({ pathname }: { pathname: string }) {
  const { status, session, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }
  const nav = primaryNav(session);
  const bar = barBreakpoint(session);
  const closeMenu = () => setMenuOpen(false);
  const bell =
    session && session.accountRole !== "admin" && !session.account.passwordSetupRequired
      ? { accountId: session.accountId, role: session.accountRole }
      : null;
  const compact = bell !== null;

  return (
    <header className="sticky top-0 z-40 border-b-4 border-line-scarlet bg-enamel text-on-enamel">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-on-enamel focus:px-3 focus:py-2 focus:text-enamel"
      >
        Skip to content
      </a>
      <div
        className={cn(
          "mx-auto flex h-16 w-full max-w-7xl items-center gap-6 px-4 sm:px-6 lg:px-8",
          compact && "max-[22.5rem]:gap-2",
        )}
      >
        <Link href={routes.home} className="rounded-md text-on-enamel" aria-label="GetDreamJob home">
          <Logo compact={compact} />
        </Link>

        <nav aria-label="Main" className={cn("hidden h-full items-stretch gap-1", bar.show)}>
          {nav.map((link) => {
            const active = isActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex items-center whitespace-nowrap px-2.5 transit-label text-[0.95rem] text-on-enamel-muted transition-colors hover:text-on-enamel",
                  "after:absolute after:inset-x-2.5 after:bottom-0 after:h-[3px] after:rounded-full after:bg-line-green after:opacity-0 after:transition-opacity",
                  active && "text-on-enamel after:opacity-100",
                )}
              >
                {link.icon ? <link.icon aria-hidden className="mr-2 hidden size-4 shrink-0 xl:block" /> : null}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className={cn("ml-auto flex items-center gap-2 sm:gap-3", compact && "max-[22.5rem]:gap-1")}>
          <ThemeToggle />
          {bell ? (
            <NotificationBell key={bell.accountId} accountId={bell.accountId} role={bell.role} />
          ) : null}

          <div className={cn("hidden items-center gap-3", bar.show)}>
            {status === "loading" || status === "error" ? (
              <span aria-hidden className="h-10 w-44 animate-pulse rounded-lg bg-enamel-raised" />
            ) : session ? (
              <AccountMenu session={session} onSignOut={signOut} />
            ) : (
              <>
                <Button asChild variant="onEnamel">
                  <Link href={routes.signIn}>Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href={companySignUpHref}>
                    Post a vacancy
                    <ArrowRightIcon aria-hidden />
                  </Link>
                </Button>
              </>
            )}
          </div>

          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="onEnamel" size="icon" className={bar.hide}>
                <MenuIcon aria-hidden className="size-5" />
                <span className="sr-only">Open menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(22rem,88vw)] gap-0 border-enamel-seam bg-enamel p-0 text-on-enamel [&_[data-slot=sheet-close]]:text-on-enamel [&_[data-slot=sheet-close]]:hover:bg-enamel-raised"
            >
              <SheetHeader className="border-b-4 border-line-scarlet px-5 py-4">
                <SheetTitle className="text-on-enamel">
                  <Logo />
                </SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
              </SheetHeader>

              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain">
                <nav aria-label="Mobile" className="flex flex-col px-3 py-4">
                  {nav.map((link) => (
                    <MobileLink
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      icon={link.icon}
                      active={isActive(pathname, link.href)}
                      onNavigate={closeMenu}
                    />
                  ))}
                </nav>

                <div className="mt-auto border-t border-enamel-seam px-5 py-5">
                  {session ? (
                    <div className="flex flex-col gap-4">
                      <div>
                        <p className="truncate text-base font-semibold">{displayName(session)}</p>
                        <p className="text-sm text-on-enamel-muted">{roleLabel(session)}</p>
                        {companyNotice(session) ? (
                          <Link
                            href={companyNoticeHref(session)}
                            onClick={closeMenu}
                            className="mt-2 flex items-center gap-2 rounded-sm text-sm text-line-amber"
                          >
                            <span aria-hidden className="size-2 rounded-full bg-line-amber" />
                            {companyNotice(session)}
                          </Link>
                        ) : null}
                      </div>
                      <div className="flex flex-col">
                        {accountMenu(session).map((link) => (
                          <MobileLink
                            key={link.href}
                            href={link.href}
                            label={link.label}
                            active={isActive(pathname, link.href)}
                            onNavigate={closeMenu}
                          />
                        ))}
                      </div>
                      <Button variant="onEnamel" className="mt-4 justify-start" onClick={signOut}>
                        <LogOutIcon aria-hidden />
                        Sign out
                      </Button>
                    </div>
                  ) : status === "anonymous" ? (
                    <div className="flex flex-col gap-3">
                      <Button asChild size="lg">
                        <Link href={companySignUpHref} onClick={closeMenu}>
                          Post a vacancy
                          <ArrowRightIcon aria-hidden />
                        </Link>
                      </Button>
                      <Button asChild variant="onEnamel" size="lg">
                        <Link href={routes.signIn} onClick={closeMenu}>
                          Sign in
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <span aria-hidden className="block h-12 animate-pulse rounded-lg bg-enamel-raised" />
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

function MobileLink({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon?: NavLink["icon"];
  active: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-3 rounded-lg px-2 py-3 transit-label text-lg text-on-enamel-muted transition-colors hover:bg-enamel-raised hover:text-on-enamel",
        active && "text-on-enamel",
      )}
    >
      {Icon ? (
        <Icon aria-hidden className={cn("size-5 shrink-0", active && "text-line-green")} />
      ) : (
        <span
          aria-hidden
          className={cn(
            "size-3 rounded-full border-2 border-on-enamel-muted",
            active && "border-line-green bg-line-green",
          )}
        />
      )}
      {label}
    </Link>
  );
}
