const KEY = "dreamjob.dashboardNotice";

export const dashboardNotice = {
  leave(message: string) {
    try {
      window.sessionStorage.setItem(KEY, message);
    } catch {}
  },
  read(): string | null {
    try {
      return window.sessionStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  clear() {
    try {
      window.sessionStorage.removeItem(KEY);
    } catch {}
  },
};
