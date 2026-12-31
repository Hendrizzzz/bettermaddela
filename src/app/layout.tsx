import type { Metadata, Viewport } from "next";
import { PhoneBar } from "@/components/PhoneBar";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SkipLink } from "@/components/SkipLink";
import { OpenTarget } from "@/components/layout/OpenTarget";
import { Reveal } from "@/components/layout/Reveal";
import { TopBar, type EmergencyLine } from "@/components/TopBar";
import { getRecord } from "@/data/civic";
import { buildOrganizationJsonLd, serializeJsonLd } from "@/lib/data-exports";
import { buildSearchIndex } from "@/lib/search-index";
import { SITE_URL } from "@/lib/site";
import { LanguageProvider } from "@/contexts/LanguageContext";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "BetterMaddela, independent guide to Maddela, Quirino",
    template: "%s | BetterMaddela, independent site",
  },
  description:
    "Independent, source-linked civic information about Maddela, Quirino.",
  openGraph: {
    type: "website",
    siteName: "BetterMaddela",
    locale: "en_PH",
    // Each page gives its own address, so a shared link never points to the home page.
    url: "./",
  },
  alternates: { canonical: "./" },
  twitter: {
    card: "summary_large_image",
  },
};

// The page reaches under a phone's notch and home bar; system.css keeps the content clear of both.
// The browser's own bar takes the colour of the top bar.
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0f241f" };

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
          href="/assets/css/icons.css"
        />
        <link rel="stylesheet" href="/assets/css/system.css" />
        <link rel="stylesheet" href="/assets/css/pages.css" />
        <link rel="stylesheet" href="/assets/css/viz.css" />
        <link rel="stylesheet" href="/assets/css/print.css" media="print" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildOrganizationJsonLd()) }} />
      </head>
      <body>
        <LanguageProvider>
          <SkipLink />
          <TopBar lines={emergencyLines} />
          <SiteHeader searchIndex={searchIndex} />
          {/* Pages are written in English. A translated part sets lang={language} from useLanguage(). */}
          <main id="main-content" lang="en" tabIndex={-1}>{children}</main>
          <SiteFooter />
          <PhoneBar />
          <Reveal />
          <OpenTarget />
        </LanguageProvider>
      </body>
    </html>
  );
}
