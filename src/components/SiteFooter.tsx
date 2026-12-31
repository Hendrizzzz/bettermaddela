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
        <nav className="footer-main" aria-label="Footer">
          <div className="footer-brand">
            <Link href="/">
              <Logo dark />
            </Link>
            <p>{t("footer-tagline")}</p>
          </div>

          <div className="footer-column">
            <h2 className="footer-heading">{t("footer-government")}</h2>
            <ul>
              {to("/government", t("footer-town-officials"))}
              {to("/barangays", t("footer-barangays"))}
              {to("/legislative", t("footer-ordinances"))}
              {to("/legal-history", t("footer-history"))}
              {to("/news", t("footer-news"))}
            </ul>
          </div>

          <div className="footer-column">
            <h2 className="footer-heading">{t("footer-transparency")}</h2>
            <ul>
              {to("/budget", t("footer-budget"))}
              {to("/projects", t("footer-projects"))}
              {to("/statistics", t("footer-statistics"))}
              {to("/open-data", t("footer-data"))}
              {to("/sources", t("footer-sources"))}
            </ul>
          </div>

          <div className="footer-column">
            <h2 className="footer-heading">{t("footer-about")}</h2>
            <ul>
              {to("/faq", t("footer-faq"))}
              {to("/contact#corrections", t("footer-wrong"))}
              {to("/accessibility", t("footer-accessibility"))}
              {to("/privacy", t("footer-privacy"))}
              {to("/sitemap", t("footer-sitemap"))}
              {away("https://github.com/Hendrizzzz/bettermaddela", t("footer-contribute"))}
            </ul>
          </div>
        </nav>

        <div className="footer-bottom">
          <strong>{t("footer-disclaimer")}</strong>
          <span className="print-only" suppressHydrationWarning>{SITE_URL.replace("https://", "")}{pathname}</span>
          <span>{t("footer-attribution-note")} <a href="https://github.com/Jayke770/betteraurora" target="_blank" rel="noopener noreferrer">{t("footer-foundation")}<span className="sr-only"> {t("new-tab")}</span></a>. MIT, CC BY 4.0.</span>
        </div>
      </div>
    </footer>
  );
}
