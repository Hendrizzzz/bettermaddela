"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FocusEvent, type MouseEvent } from "react";
import { Logo } from "@/components/Logo";
import { ReadingControls } from "@/components/ReadingControls";
import { SiteSearch } from "@/components/SiteSearch";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";

const serviceLinks = [
  ["/services/certificates", "dropdown-certificates"],
  ["/services/business", "dropdown-business"],
  ["/services/tax-payments", "dropdown-tax-payments"],
  ["/services/social-services", "dropdown-social-services"],
  ["/services/health", "dropdown-health"],
  ["/services/agriculture", "dropdown-agriculture"],
  ["/services/infrastructure", "dropdown-infrastructure"],
  ["/services/education", "dropdown-education"],
  ["/services/public-safety", "dropdown-public-safety"],
  ["/services/environment", "dropdown-environment"],
] as const;

/** While the phone menu is open the page behind it neither scrolls nor takes focus. */
function holdPage(held: boolean) {
  document.body.classList.toggle("mobile-menu-open", held);
  document.querySelectorAll("#main-content, .site-footer").forEach((part) => part.toggleAttribute("inert", held));
}

function isMobileNavigation() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 1247px)").matches;
}

const navLinks = [
  ["/government", "nav-government"],
  ["/barangays", "nav-barangays"],
  ["/budget", "nav-budget"],
  ["/projects", "nav-projects"],
  ["/legislative", "nav-legislative"],
  ["/statistics", "nav-statistics"],
  ["/contact", "nav-contact"],
] as const;

export function SiteHeader({ searchIndex }: { searchIndex: SearchEntry[] }) {
  const pathname = usePathname();
  const { language, t } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const servicesRef = useRef<HTMLAnchorElement>(null);
  const searchRef = useRef<HTMLDialogElement>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
    setServicesOpen(false);
    holdPage(false);
  }, []);

  const openMenu = useCallback(() => {
    holdPage(true);
    setMobileMenuOpen(true);
  }, []);

  /** A chosen link closes the menu, also when it leads to the page already open. */
  function leave() {
    (isMobileNavigation() ? toggleRef : servicesRef).current?.focus({ preventScroll: true });
    closeMenu();
  }

  // On a phone the first tap opens the list of services and the second one goes to the page.
  function chooseServices(event: MouseEvent<HTMLAnchorElement>) {
    if (!isMobileNavigation() || servicesOpen) return leave();
    event.preventDefault();
    setServicesOpen(true);
  }

  // On a computer the list opens for a pointer or the keyboard.
  const showServices = (open: boolean) => { if (!isMobileNavigation()) setServicesOpen(open); };

  useEffect(() => {
    closeMenu();
    searchRef.current?.close();
  }, [pathname, closeMenu]);

  // The field mounts with the dialog so it always opens empty and focused.
  useEffect(() => {
    if (searchOpen) searchRef.current?.showModal();
  }, [searchOpen]);

  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || (!mobileMenuOpen && !servicesOpen)) return;
      if (mobileMenuOpen) toggleRef.current?.focus({ preventScroll: true });
      else if (navRef.current?.contains(document.activeElement)) servicesRef.current?.focus({ preventScroll: true });
      closeMenu();
    }

    function handleOutsideClick(event: globalThis.MouseEvent) {
      const target = event.target as Node;
      if (
        mobileMenuOpen && navRef.current && !navRef.current.contains(target) &&
        toggleRef.current && !toggleRef.current.contains(target)
      ) closeMenu();
    }

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("click", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("click", handleOutsideClick);
    };
  }, [closeMenu, mobileMenuOpen, servicesOpen]);

  useEffect(() => {
    function handleResize() {
      if (!isMobileNavigation()) closeMenu();
    }

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      holdPage(false);
    };
  }, [closeMenu]);

  return (
    <header className="site-header" lang={language === "fil" ? "fil" : "en"}>
      <div className="container header-inner">
        <div className="logo-container">
          <Link href="/" aria-label="BetterMaddela home">
            <Logo />
          </Link>
        </div>

        <button ref={toggleRef} type="button" className="icon-btn mobile-menu-toggle" aria-controls="primary-navigation" aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? t("a11y-close-nav") : t("a11y-open-nav")} onClick={() => (mobileMenuOpen ? closeMenu() : openMenu())}>
          <i className={`bi ${mobileMenuOpen ? "bi-x-lg" : "bi-list"}`} aria-hidden="true" />
        </button>

        <nav ref={navRef} id="primary-navigation" className={`main-nav ${mobileMenuOpen ? "active" : ""}`} aria-label={t("a11y-main-nav")}>
          <ReadingControls className="reading--menu" />
          <ul>
            <li
              className={`has-dropdown ${servicesOpen ? "dropdown-open" : ""}`}
              onMouseEnter={() => showServices(true)}
              onMouseLeave={() => showServices(false)}
              onFocus={() => showServices(true)}
              onBlur={(event: FocusEvent) => { if (!event.currentTarget.contains(event.relatedTarget)) showServices(false); }}
            >
              <Link ref={servicesRef} href="/services" className={pathname.startsWith("/services") ? "active" : ""} aria-haspopup="true" aria-expanded={servicesOpen} onClick={chooseServices}>{t("nav-services")} <i className="bi bi-chevron-down nav-caret" aria-hidden="true" /></Link>
              <ul className="dropdown-menu">
                <li className="dropdown-all"><Link href="/services" onClick={leave}>{t("dropdown-all")}</Link></li>
                {serviceLinks.map(([href, key]) => <li key={href}><Link href={href} onClick={leave}>{t(key)}</Link></li>)}
              </ul>
            </li>
            {navLinks.map(([href, key]) => {
              const current = pathname.startsWith(href) || (href === "/barangays" && pathname.startsWith("/government/barangays"));
              const active = current && !(href === "/government" && pathname.startsWith("/government/barangays"));
              return (
                <li key={href}>
                  <Link href={href} className={active ? "active" : ""} aria-current={active ? "page" : undefined} onClick={() => { if (isMobileNavigation()) leave(); }}>{t(key)}</Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-btn" aria-label={t("a11y-open-search")} aria-haspopup="dialog" onClick={() => setSearchOpen(true)}>
            <i className="bi bi-search" aria-hidden="true" />
          </button>
          {/* Without scripts these controls do nothing, so a plain link takes their place. */}
          <noscript>
            <style>{".mobile-menu-toggle, .header-actions .icon-btn, .reading, .search, .sat > .field, .weather-loading > div { display: none !important; }"}</style>
            <a className="text-link" href="/sitemap">All pages</a>
          </noscript>
        </div>
      </div>

      <dialog
        ref={searchRef}
        className="search-dialog"
        aria-label={t("a11y-open-search")}
        onClose={() => setSearchOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        {searchOpen && <SiteSearch index={searchIndex} id="header-search" autoFocus onDone={() => searchRef.current?.close()} />}
      </dialog>
    </header>
  );
}
