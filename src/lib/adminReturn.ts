import { routes } from "@/lib/routes";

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

function listReturn(key: string, path: string) {
  const isListHref = (value: string) => value === path || value.startsWith(`${path}?`);
  return {
    remember(href: string) {
      if (isListHref(href)) write(key, href);
    },
    href(): string {
      const stored = read(key);
      return stored !== null && isListHref(stored) ? stored : path;
    },
  };
}

export const adminPublicationReturn = listReturn("dreamjob.adminPublicationList", routes.adminPublications);

export const adminVacancyReturn = {
  ...listReturn("dreamjob.adminVacancyList", routes.adminVacancies),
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
