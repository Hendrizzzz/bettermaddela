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

  return (
    <footer className="site-footer" lang={language === "fil" ? "fil" : "en"}>
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Link href="/" aria-label="BetterMaddela home">
              <Logo dark />
            </Link>
            <p>{t("footer-tagline")}</p>
          </div>

          <nav className="footer-column" aria-label={t("footer-explore")}>
            <h2 className="footer-heading">{t("footer-explore")}</h2>
            <ul>
              <li><Link href="/news">{t("footer-news")}</Link></li>
              <li><Link href="/government/barangay-officials">{t("footer-officials")}</Link></li>
              <li><Link href="/population">{t("footer-population")}</Link></li>
              <li><Link href="/visit">{t("footer-visit")}</Link></li>
              <li><Link href="/legal-history">{t("footer-history")}</Link></li>
              <li><Link href="/sources">{t("footer-sources")}</Link></li>
            </ul>
          </nav>

          <nav className="footer-column" aria-label={t("footer-quick-links")}>
            <h2 className="footer-heading">{t("footer-quick-links")}</h2>
            <ul>
              <li><Link href="/faq">{t("footer-faq")}</Link></li>
              <li><Link href="/faq#wrong">{t("footer-wrong")}</Link></li>
              <li><Link href="/accessibility">{t("footer-accessibility")}</Link></li>
              <li><Link href="/privacy">{t("footer-privacy")}</Link></li>
              <li><Link href="/terms">{t("footer-terms")}</Link></li>
              <li><Link href="/security">{t("footer-security")}</Link></li>
              <li><Link href="/sitemap">{t("footer-sitemap")}</Link></li>
            </ul>
          </nav>

          <div className="footer-column">
            <h2 className="footer-heading">{t("footer-resources")}</h2>
            <ul>
              {away("https://data.gov.ph", t("footer-open-data"))}
              {away("https://www.foi.gov.ph/", t("footer-foi"))}
              {away("https://github.com/Hendrizzzz/bettermaddela", t("footer-contribute"))}
              {away("https://github.com/Jayke770/betteraurora", t("footer-foundation"))}
            </ul>
            <p>{t("footer-attribution-note")}</p>
          </div>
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
