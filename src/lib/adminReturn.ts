import { routes } from "@/lib/routes";

const LIST_KEY = "dreamjob.adminVacancyList";
const NOTICE_KEY = "dreamjob.adminVacancyNotice";

function read(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {}
}

function remove(key: string) {
  try {
    window.sessionStorage.removeItem(key);
  } catch {}
}

function isListHref(value: string): boolean {
  return value === routes.adminVacancies || value.startsWith(`${routes.adminVacancies}?`);
}

export const adminVacancyReturn = {
  remember(href: string) {
    if (isListHref(href)) write(LIST_KEY, href);
  },
  href(): string {
    const stored = read(LIST_KEY);
    return stored !== null && isListHref(stored) ? stored : routes.adminVacancies;
  },
  leaveNotice(message: string) {
    write(NOTICE_KEY, message);
  },
  notice(): string | null {
    return read(NOTICE_KEY);
  },
  clearNotice() {
    remove(NOTICE_KEY);
  },
};
