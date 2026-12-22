import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { TopBar, type EmergencyLine } from "@/components/TopBar";
import { getRecord } from "@/data/civic";
import { buildSearchIndex } from "@/lib/search-index";
import { SITE_URL } from "@/lib/site";
import { LanguageProvider } from "@/contexts/LanguageContext";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BetterMaddela",
    template: "%s | BetterMaddela",
  },
  description:
    "Independent, source-linked civic information about Maddela, Quirino.",
  openGraph: {
    type: "website",
    siteName: "BetterMaddela",
    locale: "en_PH",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
  },
};

// Emergency numbers come only from the reviewed national-emergency-hotlines-2026
// record; getRecord throws when it is absent, so nothing unreviewed can render.
const emergencyLines: EmergencyLine[] = getRecord<{ entries: { details: string }[] }>(
  "national-emergency-hotlines-2026",
).data.entries.flatMap(({ details }): EmergencyLine[] => {
  if (details === "911") return [{ number: details, kind: "national" }];
  if (details === "143") return [{ number: details, kind: "red-cross" }];
  return [];
});
const searchIndex = buildSearchIndex();

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.1/font/bootstrap-icons.css"
        />
        <link rel="stylesheet" href="/assets/css/system.css" />
        <link rel="stylesheet" href="/assets/css/pages.css" />
        <link rel="stylesheet" href="/assets/css/viz.css" />
      </head>
      <body>
        <LanguageProvider>
          <SkipLink />
          <TopBar lines={emergencyLines} />
          <SiteHeader searchIndex={searchIndex} />
          <main id="main-content" tabIndex={-1}>{children}</main>
          <SiteFooter />
        </LanguageProvider>
      </body>
    </html>
  );
}
