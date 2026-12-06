"use client";

import { useLayoutEffect } from "react";
import ErrorPage from "@/app/error";
import { fontStacks, fontVariables } from "@/lib/fonts";
import { applyThemeChoice, storedThemeChoice } from "@/lib/theme";
import "./globals.css";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useLayoutEffect(() => {
    applyThemeChoice(storedThemeChoice());
  }, []);

  return (
    <html lang="en" suppressHydrationWarning className={`${fontVariables} h-full antialiased`} style={fontStacks}>
      <body className="flex min-h-full flex-col">
        <ErrorPage error={error} reset={reset} />
      </body>
    </html>
  );
}
