"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

const TABS = [
  { href: "/", key: "nav-home", icon: "bi-house" },
  { href: "/services", key: "nav-services", icon: "bi-file-earmark-text" },
  { href: "/barangays", key: "nav-barangays", icon: "bi-geo-alt" },
  { href: "/contact", key: "nav-contact", icon: "bi-telephone" },
] as const;

/** The four places people go most, under the thumb on a phone. The full menu and search stay at the top. */
export function PhoneBar() {
  const { language, t } = useLanguage();
  const pathname = usePathname();
  const isHere = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/barangays" && pathname.startsWith("/government/barangays")));
  return (
    <nav className="phone-bar" lang={language === "fil" ? "fil" : "en"} aria-label={t("a11y-phone-bar")}>
      {TABS.map(({ href, key, icon }) => (
        <Link key={href} href={href} aria-current={isHere(href) ? "page" : undefined}>
          <i className={`bi ${icon}`} aria-hidden="true" />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
