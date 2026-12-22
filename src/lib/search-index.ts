import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";

export interface SearchEntry {
  href: string;
  label: { en: string; fil: string };
  kind: "service" | "page" | "barangay";
  keywords: string;
}

const services: Omit<SearchEntry, "kind">[] = [
  { href: "/services/certificates", label: { en: "Get a birth or marriage certificate", fil: "Kumuha ng birth o marriage certificate" }, keywords: "death certificate civil registry vital records kapanganakan kasal kamatayan" },
  { href: "/services/business", label: { en: "Open or renew a business", fil: "Magbukas o mag-renew ng negosyo" }, keywords: "business permit license renewal trade negosyo lisensya" },
  { href: "/services/tax-payments", label: { en: "Pay property tax and fees", fil: "Magbayad ng amilyar at bayarin" }, keywords: "real property tax payment treasury amilyar ari-arian bayad" },
  { href: "/services/social-services", label: { en: "Ask for assistance", fil: "Humingi ng tulong" }, keywords: "social services welfare dswd philhealth sss senior pwd" },
  { href: "/services/health", label: { en: "See a doctor or clinic", fil: "Magpatingin sa doktor o klinika" }, keywords: "health hospital philhealth medicine birthing kalusugan ospital" },
  { href: "/services/agriculture", label: { en: "Get help for farmers", fil: "Tulong para sa magsasaka" }, keywords: "agriculture farm crop livestock magsasaka sakahan" },
  { href: "/services/infrastructure", label: { en: "Ask about a road or building", fil: "Magtanong tungkol sa kalsada o gusali" }, keywords: "infrastructure engineering public works" },
  { href: "/services/education", label: { en: "Find school support", fil: "Tulong sa pag-aaral" }, keywords: "education scholarship training paaralan" },
  { href: "/services/public-safety", label: { en: "Prepare for storms", fil: "Maghanda sa bagyo" }, keywords: "disaster public safety typhoon flood evacuation sakuna" },
  { href: "/services/environment", label: { en: "Waste and environment", fil: "Basura at kapaligiran" }, keywords: "garbage clearance trees" },
];

const pages: Omit<SearchEntry, "kind">[] = [
  { href: "/contact", label: { en: "Who to call", fil: "Sino ang tatawagan" }, keywords: "contact phone hotline emergency numbers email office telepono 911 143" },
  { href: "/government", label: { en: "Who runs Maddela", fil: "Sino ang namumuno sa Maddela" }, keywords: "government officials mayor vice council sangguniang bayan alkalde konsehal" },
  { href: "/government/officials", label: { en: "Council votes, May 2025", fil: "Mga boto sa konseho, Mayo 2025" }, keywords: "election results councilor halalan konsehal" },
  { href: "/government/barangay-officials", label: { en: "Barangay officials", fil: "Mga opisyal ng barangay" }, keywords: "captain kapitan kagawad sk punong barangay" },
  { href: "/barangays", label: { en: "All barangays and map", fil: "Lahat ng barangay at mapa" }, keywords: "atlas map population mapa" },
  { href: "/statistics", label: { en: "Statistics", fil: "Estadistika" }, keywords: "population age households homes water poverty growth census food prices rice electricity rain typhoon storm trees populasyon presyo bigas kuryente ulan bagyo" },
  { href: "/budget", label: { en: "Where the money goes", fil: "Saan napupunta ang pera" }, keywords: "budget transparency spending income procurement disclosure loan finance gastos national gaa bettergov people 2027 pambansa" },
  { href: "/projects", label: { en: "Public works map", fil: "Mapa ng mga proyekto" }, keywords: "projects infrastructure road bridge building flood control dpwh contract kalsada tulay" },
  { href: "/legislative", label: { en: "Ordinances and laws", fil: "Mga ordinansa at batas" }, keywords: "legislative resolution ordinance" },
  { href: "/legal-history", label: { en: "History of Maddela", fil: "Kasaysayan ng Maddela" }, keywords: "legal timeline quirino nagtipunan republic act kasaysayan" },
  { href: "/visit", label: { en: "Places to see", fil: "Mga pasyalan" }, keywords: "tourism tourist visit travel falls waterfall rapids governor caves eco park kimmalugong maria angela pedlisan busibos bantay aran festival panagsasalog food talon kuweba pasyal turismo pista" },
  { href: "/services", label: { en: "Which hall do you go to?", fil: "Saang hall ka pupunta?" }, keywords: "barangay hall municipal hall munisipyo clearance permit where saan" },
  { href: "/news", label: { en: "News and updates", fil: "Mga balita at update" }, keywords: "announcement balita" },
  { href: "/sources", label: { en: "Sources and verification", fil: "Mga sanggunian at beripikasyon" }, keywords: "evidence record" },
  { href: "/faq", label: { en: "Frequently asked questions", fil: "Mga madalas itanong" }, keywords: "help tanong" },
];

/** Built on the server so the civic records never ship to the browser. */
export function buildSearchIndex(): SearchEntry[] {
  const { barangays } = getRecord<{ barangays: { name: string }[] }>("barangay-dataset-2026q2").data;
  return [
    ...services.map((entry) => ({ ...entry, kind: "service" as const })),
    ...pages.map((entry) => ({ ...entry, kind: "page" as const })),
    ...barangays.map(({ name }) => ({
      href: `/government/barangays/${slugify(name)}`,
      label: { en: `Barangay ${name}`, fil: `Barangay ${name}` },
      kind: "barangay" as const,
      keywords: "",
    })),
  ];
}
