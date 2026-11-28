export type Theme = "light" | "dark";

export type ThemeChoice = Theme | "system";

export const THEME_CHOICES = ["light", "dark", "system"] as const satisfies readonly ThemeChoice[];

export const THEME_CHOICE_LABELS: Record<ThemeChoice, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export const THEME_KEY = "theme";

export const THEME_SCRIPT = `(function(){try{var m=window.matchMedia("(prefers-color-scheme: dark)");var a=function(){var s=null;try{s=localStorage.getItem("${THEME_KEY}");}catch(e){}var d=s==="dark"||s==="light"?s==="dark":m.matches;document.documentElement.classList.toggle("dark",d);};a();m.addEventListener("change",a);}catch(e){}})();`;

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function storedThemeChoice(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {}
  return "system";
}

export function applyThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === "system") window.localStorage.removeItem(THEME_KEY);
    else window.localStorage.setItem(THEME_KEY, choice);
  } catch {}
  const theme = choice === "system" ? systemTheme() : choice;
  document.documentElement.classList.toggle("dark", theme === "dark");
}
