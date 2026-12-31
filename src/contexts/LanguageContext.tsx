"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { readStored, writeStored } from "@/lib/storage";

const translations = {
  en: {
    "nav-home": "Home", "a11y-phone-bar": "Shortcuts",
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
    "record-checked": "Checked", "record-due": "This may have changed. We last checked it on",
    "footer-tagline": "An independent, volunteer-maintained project. Not owned, operated or endorsed by the Municipal Government of Maddela.",
    "footer-news": "News",
    "footer-history": "History",
    "footer-sources": "Sources and map credits", "footer-privacy": "Privacy",
    "footer-accessibility": "Accessibility", "footer-sitemap": "All pages",
    "footer-faq": "Questions and answers", "footer-wrong": "Report a correction",
    "footer-contribute": "Source code", "footer-foundation": "BetterAurora",
    "footer-attribution-note": "Adapted from",
    "footer-disclaimer": "Independent community project. Not an official government website.",
    "footer-government": "Government", "footer-transparency": "Transparency", "footer-about": "About",
    "footer-town-officials": "Officials", "footer-barangays": "Barangays", "footer-ordinances": "Ordinances",
    "footer-budget": "Budget", "footer-projects": "Projects", "footer-statistics": "Statistics", "footer-data": "Open data",
    "info-not-official": "Not an official website of the Municipality of Maddela.", "info-independent-bold": "Independent community project.",
  },
  fil: {
    "nav-home": "Home", "a11y-phone-bar": "Mga shortcut",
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
    "record-checked": "Tiningnan noong", "record-due": "Maaaring nagbago na ito. Huli naming tiningnan noong",
    "footer-tagline": "Malayang proyekto ng mga boluntaryo. Hindi pag-aari, pinatatakbo o ineendorso ng Pamahalaang Bayan ng Maddela.",
    "footer-news": "Balita",
    "footer-history": "Kasaysayan",
    "footer-sources": "Mga sanggunian at map credit", "footer-privacy": "Privacy",
    "footer-accessibility": "Aksesibilidad", "footer-sitemap": "Lahat ng pahina",
    "footer-faq": "Mga tanong at sagot", "footer-wrong": "Mag-ulat ng mali",
    "footer-contribute": "Source code", "footer-foundation": "BetterAurora",
    "footer-attribution-note": "Hinango mula sa",
    "footer-disclaimer": "Malayang proyektong pangkomunidad. Hindi opisyal na website ng pamahalaan.",
    "footer-government": "Pamahalaan", "footer-transparency": "Transparency", "footer-about": "Tungkol",
    "footer-town-officials": "Mga opisyal", "footer-barangays": "Mga barangay", "footer-ordinances": "Mga ordinansa",
    "footer-budget": "Badyet", "footer-projects": "Mga proyekto", "footer-statistics": "Estadistika", "footer-data": "Bukas na datos",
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
