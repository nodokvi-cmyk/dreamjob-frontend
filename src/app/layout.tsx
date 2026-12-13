import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { CompanyNotice } from "@/components/layout/CompanyNotice";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { AuthProvider } from "@/context/AuthContext";
import { fontStacks, fontVariables } from "@/lib/fonts";
import { SITE_URL } from "@/lib/site";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: {
    default: "GetDreamJob · Jobs from verified employers in Georgia",
    template: "%s · GetDreamJob",
  },
  description:
    "Search vacancies across Georgia from employers our team has approved, with salary ranges right on the listing.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b1230" },
    { media: "(prefers-color-scheme: dark)", color: "#070c22" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fontVariables} h-full antialiased`}
      style={fontStacks}
    >
      <body className="flex min-h-full flex-col">
        <Script id="theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        <AuthProvider>
          <SiteHeader />
          <CompanyNotice />
          <main id="main" className="scroll-mt-17 flex min-h-[calc(100svh-4.25rem)] flex-1 flex-col">
            {children}
          </main>
          <SiteFooter />
          <ChatWidget />
        </AuthProvider>
      </body>
    </html>
  );
}
