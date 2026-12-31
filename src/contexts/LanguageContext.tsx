"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readStored, writeStored } from "@/lib/storage";

const translations = {
  en: {
    "nav-services": "Services", "nav-government": "Government", "nav-barangays": "Barangays",
    "nav-statistics": "Statistics", "nav-legislative": "Ordinances",
    "nav-budget": "Budget", "nav-projects": "Projects", "nav-contact": "Contact",
    "dropdown-all": "All services", "new-tab": "(opens in a new tab)",
    "dropdown-certificates": "Certificates", "dropdown-business": "Business",
    "dropdown-tax-payments": "Tax Payments", "dropdown-social-services": "Social Services",
    "dropdown-health": "Health", "dropdown-agriculture": "Agriculture",
    "dropdown-infrastructure": "Infrastructure", "dropdown-education": "Education",
    "dropdown-public-safety": "Public Safety", "dropdown-environment": "Environment",
    "info-bar-label": "Project status and emergency lines",
    "call-emergency": "Emergency", "call-red-cross": "Red Cross",
    "info-independent": "Independent project, not official",
    "skip-link": "Skip to main content",
    "a11y-open-nav": "Open navigation", "a11y-close-nav": "Close navigation",
    "a11y-main-nav": "Main navigation", "a11y-open-search": "Search the site",
    "text-larger": "Larger text", "lang-to-en": "EN, read in English", "lang-to-fil": "FIL, read in Filipino",
    "record-view-sources": "View sources",
    "record-group-label": "Sources:", "record-checked": "Checked", "record-due": "This may have changed. We last checked it on",
    "footer-tagline": "Independent, volunteer-maintained civic information for Maddela, Quirino.",
    "footer-explore": "Explore", "footer-news": "News and updates", "footer-officials": "Barangay officials",
    "footer-visit": "Places to see", "footer-history": "History of Maddela", "footer-population": "Population",
    "footer-quick-links": "About this site", "footer-resources": "Resources",
    "footer-sources": "Check our sources", "footer-privacy": "Privacy Policy",
    "footer-accessibility": "Accessibility", "footer-sitemap": "All pages",
    "footer-terms": "Terms of Use", "footer-faq": "Frequently Asked Questions", "footer-wrong": "Something wrong?",
    "footer-security": "Report a security problem",
    "footer-open-data": "Open Data Philippines",
    "footer-foi": "Freedom of Information", "footer-cost-label": "Cost to the people of Maddela",
    "footer-contribute": "Contribute on GitHub", "footer-foundation": "BetterAurora",
    "footer-attribution-note": "Adapted from BetterAurora. Attribution does not imply endorsement.",
    "footer-disclaimer": "Independent community project, not an official government website.",
    "footer-government": "Government", "footer-transparency": "Transparency", "footer-about": "About",
    "footer-town-officials": "Municipal officials", "footer-barangays": "Barangays", "footer-ordinances": "Ordinances",
    "footer-budget": "Budget", "footer-projects": "Projects", "footer-statistics": "Statistics", "footer-data": "Open data downloads",
    "info-not-official": "Not an official website of the Municipality of Maddela.", "info-independent-bold": "Independent community project.",
  },
  fil: {
    "nav-services": "Serbisyo", "nav-government": "Pamahalaan", "nav-barangays": "Barangay",
    "nav-statistics": "Estadistika", "nav-legislative": "Ordinansa",
    "nav-budget": "Badyet", "nav-projects": "Proyekto", "nav-contact": "Contact",
    "dropdown-all": "Lahat ng serbisyo", "new-tab": "(magbubukas sa bagong tab)",
    "dropdown-certificates": "Mga Sertipiko", "dropdown-business": "Negosyo",
    "dropdown-tax-payments": "Pagbabayad ng Buwis", "dropdown-social-services": "Serbisyong Panlipunan",
    "dropdown-health": "Kalusugan", "dropdown-agriculture": "Agrikultura",
    "dropdown-infrastructure": "Imprastraktura", "dropdown-education": "Edukasyon",
    "dropdown-public-safety": "Kaligtasang Pampubliko", "dropdown-environment": "Kapaligiran",
    "info-bar-label": "Katayuan ng proyekto at mga linyang pang-emergency",
    "call-emergency": "Emergency", "call-red-cross": "Red Cross",
    "info-independent": "Malayang proyekto, hindi opisyal",
    "skip-link": "Dumiretso sa pangunahing nilalaman",
    "a11y-open-nav": "Buksan ang menu", "a11y-close-nav": "Isara ang menu",
    "a11y-main-nav": "Pangunahing menu", "a11y-open-search": "Maghanap sa site",
    "text-larger": "Mas malaking letra", "lang-to-en": "EN, basahin sa Ingles", "lang-to-fil": "FIL, basahin sa Filipino",
    "record-view-sources": "Tingnan ang mga sanggunian",
    "record-group-label": "Mga sanggunian:", "record-checked": "Tiningnan noong", "record-due": "Maaaring nagbago na ito. Huli naming tiningnan noong",
    "footer-tagline": "Impormasyon tungkol sa Maddela, Quirino. Gawa ng mga volunteer, hindi ng pamahalaan.",
    "footer-explore": "Tuklasin", "footer-news": "Mga balita at update", "footer-officials": "Mga opisyal ng barangay",
    "footer-visit": "Mga pasyalan", "footer-history": "Kasaysayan ng Maddela", "footer-population": "Populasyon",
    "footer-quick-links": "Tungkol sa site", "footer-resources": "Mga Mapagkukunan",
    "footer-sources": "Suriin ang mga sanggunian", "footer-privacy": "Patakaran sa Privacy",
    "footer-accessibility": "Aksesibilidad", "footer-sitemap": "Lahat ng pahina",
    "footer-terms": "Mga Tuntunin ng Paggamit", "footer-faq": "Mga Madalas Itanong", "footer-wrong": "May mali ba?",
    "footer-security": "Mag-ulat ng problema sa seguridad",
    "footer-open-data": "Open Data Philippines",
    "footer-foi": "Kalayaan sa Impormasyon", "footer-cost-label": "Binayaran ng mga taga-Maddela para sa site na ito",
    "footer-contribute": "Mag-ambag sa GitHub", "footer-foundation": "BetterAurora",
    "footer-attribution-note": "Hinango mula sa BetterAurora. Hindi ibig sabihin nito na ineendorso nila ang proyektong ito.",
    "footer-disclaimer": "Malayang proyektong pangkomunidad, hindi opisyal na website ng pamahalaan.",
    "footer-government": "Pamahalaan", "footer-transparency": "Transparency", "footer-about": "Tungkol",
    "footer-town-officials": "Mga opisyal ng munisipyo", "footer-barangays": "Mga barangay", "footer-ordinances": "Mga ordinansa",
    "footer-budget": "Badyet", "footer-projects": "Mga proyekto", "footer-statistics": "Estadistika", "footer-data": "I-download ang data",
    "info-not-official": "Hindi opisyal na website ng Munisipyo ng Maddela.", "info-independent-bold": "Malayang proyektong pangkomunidad.",
  },
} as const;

type Language = keyof typeof translations;
type TranslationKey = keyof typeof translations.en;

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  largeText: boolean;
  setLargeText: (large: boolean) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [largeText, setLargeTextState] = useState(false);

  useEffect(() => {
    const savedLanguage = readStored("bettermaddela_language");
    if (savedLanguage === "en" || savedLanguage === "fil") {
      setLanguageState(savedLanguage);
    }
    setLargeTextState(readStored("bettermaddela_text") === "large");
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // The choice lives on <html> so every rem on the site grows with it.
  useEffect(() => {
    document.documentElement.classList.toggle("text-large", largeText);
  }, [largeText]);

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    writeStored("bettermaddela_language", nextLanguage);
  };

  const setLargeText = (large: boolean) => {
    setLargeTextState(large);
    writeStored("bettermaddela_text", large ? "large" : null);
  };

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    setLanguage,
    largeText,
    setLargeText,
    t: (key) => translations[language][key] ?? translations.en[key],
  }), [language, largeText]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
