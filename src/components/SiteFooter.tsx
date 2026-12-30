"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { useLanguage } from "@/contexts/LanguageContext";
import { SITE_URL } from "@/lib/site";

export function SiteFooter() {
  const { language, t } = useLanguage();
  const pathname = usePathname();
  /** A link that leaves the site says so, to the eye and to a screen reader. */
  const away = (href: string, label: string) => (
    <li><a href={href} target="_blank" rel="noopener noreferrer">{label} <i className="bi bi-arrow-up-right" aria-hidden="true" /><span className="sr-only"> {t("new-tab")}</span></a></li>
  );
  const to = (href: string, label: string) => <li><Link href={href}>{label}</Link></li>;

  return (
    <footer className="site-footer" lang={language === "fil" ? "fil" : "en"}>
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" aria-label="BetterMaddela home">
              <Logo dark />
            </Link>
            <p>{t("footer-tagline")} {t("footer-attribution-note")}</p>
          </div>

          <nav className="footer-column" aria-label={t("footer-government")}>
            <h2 className="footer-heading">{t("footer-government")}</h2>
            <ul>
              {to("/government", t("footer-town-officials"))}
              {to("/government/barangay-officials", t("footer-officials"))}
              {to("/barangays", t("footer-barangays"))}
              {to("/legislative", t("footer-ordinances"))}
              {to("/legal-history", t("footer-history"))}
              {to("/news", t("footer-news"))}
            </ul>
          </nav>

          <nav className="footer-column" aria-label={t("footer-transparency")}>
            <h2 className="footer-heading">{t("footer-transparency")}</h2>
            <ul>
              {to("/budget", t("footer-budget"))}
              {to("/projects", t("footer-projects"))}
              {to("/statistics", t("footer-statistics"))}
              {to("/population", t("footer-population"))}
              {to("/sources#download", t("footer-data"))}
              {to("/sources", t("footer-sources"))}
              {away("https://www.foi.gov.ph/", t("footer-foi"))}
            </ul>
          </nav>

          <nav className="footer-column" aria-label={t("footer-about")}>
            <h2 className="footer-heading">{t("footer-about")}</h2>
            <ul>
              {to("/faq#wrong", t("footer-wrong"))}
              {to("/faq", t("footer-faq"))}
              {to("/visit", t("footer-visit"))}
              {to("/accessibility", t("footer-accessibility"))}
              {to("/privacy", t("footer-privacy"))}
              {to("/terms", t("footer-terms"))}
              {to("/security", t("footer-security"))}
              {to("/sitemap", t("footer-sitemap"))}
              {away("https://github.com/Hendrizzzz/bettermaddela", t("footer-contribute"))}
              {away("https://github.com/Jayke770/betteraurora", t("footer-foundation"))}
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <strong>{t("footer-disclaimer")}</strong>
          <span className="print-only" suppressHydrationWarning>{SITE_URL.replace("https://", "")}{pathname}</span>
          <span>{t("footer-cost-label")}: ₱0</span>
          <span>© BetterMaddela, MIT and CC BY 4.0</span>
        </div>
      </div>
    </footer>
  );
}
