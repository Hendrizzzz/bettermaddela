import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";
import { spots } from "@/lib/visit";

export interface SearchEntry {
  href: string;
  label: { en: string; fil: string };
  kind: "service" | "page" | "barangay";
  keywords: string;
}

const leaders = (title: string) =>
  getRecord<{ leaders: { name: string; title: string }[] }>("maddela-officials-2025-term").data.leaders
    .filter((leader) => leader.title.includes(title)).map(({ name }) => name).join(" ");

const exOfficioNames = getRecord<{ seats: { name: string }[] }>("maddela-officials-exofficio-2026-report").data.seats
  .map(({ name }) => name).join(" ");

/** To add a page or a word, add it here. Use a word only when the page really answers it. The first entry wins a tie, so emergencies stay on top. */
const entries: SearchEntry[] = [
  { kind: "page", href: "/contact", label: { en: "Who to call, 911 and offices", fil: "Sino ang tatawagan, 911 at mga tanggapan" }, keywords: "help contact phone telephone number hotline emergency emergencies numbers email office telepono numero 911 143 police pulis fire sunog nasusunog bumbero bombero bfp pnp ambulance ambulansya rescue saklolo tulong tulungan agpatulong nahimatay hirap huminga makahinga hinihingal atake puso stroke nalulunod dumudugo nasaksak red cross accident aksidente flood baha disaster sakuna mdrrmo lost missing nawawala abuse abuso inaabuso violence karahasan vawc rape ginahasa ginagahasa panggagahasa hinahalay ginulpi ginugulpi binabantaan bugbog binubugbog sinasaktan saktan pananakit hurt beaten asawa husband wife threat banta pinagbabantaan deaf bingi crime krimen theft thief nakaw magnanakaw dswd pantawid 4ps governor provincial capitol" },
  { kind: "page", href: "/contact#power", label: { en: "No power? Call Quirelco", fil: "Walang kuryente? Tumawag sa Quirelco" }, keywords: "quirelco brownout blackout power outage no electricity walang ilaw kuryente" },

  { kind: "service", href: "/services/certificates", label: { en: "Get a birth or marriage certificate", fil: "Kumuha ng birth o marriage certificate" }, keywords: "copy death certificate certificates sertipiko civil registry registrar vital records psa nso born kapanganakan kasal kamatayan patay namatay dead nbi clearance" },
  { kind: "page", href: "/services/certificates#national-id", label: { en: "National ID", fil: "National ID" }, keywords: "philsys philid valid id" },
  { kind: "service", href: "/services/business", label: { en: "Open or renew a business", fil: "Magbukas o mag-renew ng negosyo" }, keywords: "mayors permit business license renewal trade negosyo lisensya bplo tindahan store" },
  { kind: "service", href: "/services/tax-payments", label: { en: "Pay property tax and fees", fil: "Magbayad ng amilyar at iba pang singil" }, keywords: "real property tax taxes payment pay treasury treasurer amilyar ari-arian bayad buwis buis lupa halaga zonal value values land tax bir square meter sqm capital gains estate donor" },
  { kind: "service", href: "/services/social-services", label: { en: "Ask for assistance", fil: "Humingi ng tulong" }, keywords: "social services welfare mswdo philhealth sss abuse abuso violence vawc bugbog binubugbog sinasaktan saktan pananakit asawa husband wife family pamilya" },
  { kind: "page", href: "/services/social-services#seniors", label: { en: "Money for seniors", fil: "Pera para sa senior" }, keywords: "senior seniors citizen elderly matanda osca social pension birthday gift centenarian lolo lola" },
  { kind: "page", href: "/services/social-services#pwd", label: { en: "Persons with disability", fil: "May kapansanan (PWD)" }, keywords: "pwd disability disabled id kapansanan" },
  { kind: "page", href: "/services/social-services#cash", label: { en: "Cash help from DSWD", fil: "Tulong na pera ng DSWD" }, keywords: "aics dswd ayuda cash bills burial libing pagpapalibing funeral patay namatay pamasahe" },
  // One need each. They come before the health page, so their words open the list already narrowed.
  { kind: "service", href: "/services/health#animal-bites", label: { en: "Animal bites", fil: "Kagat ng hayop" }, keywords: "dog bite bites kagat aso pusa rabies" },
  { kind: "service", href: "/services/health#giving-birth", label: { en: "Giving birth", fil: "Panganganak" }, keywords: "birth birthing manganak buntis pregnant maternity paanakan" },
  { kind: "service", href: "/services/health#dental-care", label: { en: "Dental care", fil: "Ngipin" }, keywords: "dental dentist dentista tooth teeth toothache bunot pustiso" },
  { kind: "service", href: "/services/health#medicines", label: { en: "Medicines", fil: "Gamot" }, keywords: "medicine medicines gamot reseta agas agasan" },
  { kind: "service", href: "/services/health#dialysis", label: { en: "Dialysis", fil: "Dialysis" }, keywords: "dialysis kidney" },
  { kind: "service", href: "/services/health#hospital-care", label: { en: "Hospital care", fil: "Ospital" }, keywords: "hospital ospital admit confine" },
  { kind: "service", href: "/services/health", label: { en: "See a doctor or clinic", fil: "Magpatingin sa doktor o klinika" }, keywords: "health philhealth kalusugan checkup sick may-sakit maysakit bakuna vaccine tb barangay health station bhs health center laboratory lab diagnostic rhu doh nhfr" },
  { kind: "service", href: "/services/agriculture", label: { en: "Get help for farmers", fil: "Tulong para sa magsasaka" }, keywords: "agriculture farm farming crop livestock magsasaka sakahan palay mais talon crop insurance pcic" },
  { kind: "service", href: "/services/infrastructure", label: { en: "Ask about a road or building", fil: "Magtanong tungkol sa kalsada o gusali" }, keywords: "infrastructure engineer engineering public works building permit daan bridge tulay broken road sira sirang kalsada" },
  { kind: "service", href: "/services/education", label: { en: "Find school support", fil: "Tulong sa pag-aaral" }, keywords: "education scholarship scholar student training paaralan iskolar eskwela estudyante mag-aaral elementarya enrollment school calendar pasukan schools elementary high school senior high deped learners" },
  { kind: "service", href: "/services/public-safety", label: { en: "Prepare for storms", fil: "Maghanda sa bagyo" }, keywords: "disaster public safety typhoon storm bagyo flood baha binaha layos layus evacuation evacuate lumikas paglikas likas bakwit sakuna pagasa warning hazard earthquake lindol landslide guho" },
  { kind: "service", href: "/services/environment", label: { en: "Waste and environment", fil: "Basura at kapaligiran" }, keywords: "garbage trash trees puno collection basura" },

  { kind: "page", href: "/services#vote", label: { en: "Register to vote", fil: "Magparehistro para bumoto" }, keywords: "comelec voter voters voting registration botante rehistro pagpaparehistro boto" },
  { kind: "page", href: "/services", label: { en: "Which hall do you go to?", fil: "Saang hall ka pupunta?" }, keywords: "barangay hall municipal hall munisipyo clearance permit where broken road sirang sira kalsada daan no water walang tubig danum line neighbor kapitbahay away dispute treasurer registrar engineer mayors office" },
  { kind: "page", href: "/government", label: { en: "Who runs Maddela", fil: "Sino ang namumuno sa Maddela" }, keywords: `government officials mayor vice council sangguniang bayan alkalde bise konsehal councilor abc sk federation ipmr ${leaders("Mayor")} ${exOfficioNames}` },
  { kind: "page", href: "/government/officials", label: { en: "Council votes, May 2025", fil: "Mga boto sa konseho, Mayo 2025" }, keywords: `election results councilor halalan konsehal ${leaders("Member")}` },
  { kind: "page", href: "/government/barangay-officials", label: { en: "Barangay officials", fil: "Mga opisyal ng barangay" }, keywords: "captain kapitan chairman kagawad sk youth kabataan punong barangay secretary treasurer kalihim council members" },
  { kind: "page", href: "/barangays", label: { en: "Barangays", fil: "Mga barangay" }, keywords: "all list atlas map population mapa" },
  { kind: "page", href: "/statistics", label: { en: "Statistics", fil: "Estadistika" }, keywords: "people population age households homes water poverty growth census food rain typhoon storm trees populasyon ulan bagyo tubig" },
  { kind: "page", href: "/statistics#prices", label: { en: "Rice and food prices", fil: "Presyo ng bigas at pagkain" }, keywords: "price cost eggs itlog chicken manok pork baboy fish isda tilapia bagas" },
  { kind: "page", href: "/statistics#power", label: { en: "How much higher is your light bill?", fil: "Gaano tumaas ang bayad sa ilaw?" }, keywords: "electricity electric rate bill singil" },
  { kind: "page", href: "/statistics#storms", label: { en: "Storms and rain in Maddela", fil: "Bagyo at ulan sa Maddela" }, keywords: "typhoon uwan" },
  { kind: "page", href: "/services/public-safety#weather", label: { en: "Weather now", fil: "Panahon ngayon" }, keywords: "forecast temperature rain ulan init today tomorrow bukas" },
  { kind: "page", href: "/budget", label: { en: "Where the money goes", fil: "Saan napupunta ang pera" }, keywords: "budget badyet transparency spending income procurement bidding disclosure loan utang finance gastos pondo national gaa bettergov people 2027 pambansa barangay finances barangay accounts coa" },
  { kind: "page", href: "/projects", label: { en: "Public works map", fil: "Mapa ng mga proyekto" }, keywords: "project projects infrastructure road bridge building flood control dpwh contract contractor kalsada tulay" },
  { kind: "page", href: "/legislative", label: { en: "Ordinances", fil: "Mga ordinansa" }, keywords: "legislative resolution laws batas town rules curfew minors videoke karaoke market days palengke helmet smoking sigarilyo speed limit junk food jeep jeepney tricycle traysikel fare" },
  { kind: "page", href: "/legal-history", label: { en: "History of Maddela", fil: "Kasaysayan ng Maddela" }, keywords: "legal timeline quirino nagtipunan republic act kasaysayan" },
  { kind: "page", href: "/visit", label: { en: "Places to see", fil: "Mga pasyalan" }, keywords: `tourism tourist visit travel waterfalls waterfall talon kweba kuweba cave ecotourism festival panagsasalog food pasyal turismo pista ${spots.map(({ name }) => name).join(" ")}` },
  { kind: "page", href: "/news", label: { en: "News and updates", fil: "Mga balita at update" }, keywords: "announcement balita" },
  { kind: "page", href: "/faq#wrong", label: { en: "Report a mistake on this site", fil: "Mag-ulat ng mali sa site na ito" }, keywords: "correction error wrong volunteer remove my name number personal details" },
  { kind: "page", href: "/privacy", label: { en: "Privacy", fil: "Patakaran sa Privacy" }, keywords: "privacy policy data cookies tracking" },
  { kind: "page", href: "/sources", label: { en: "Check our sources", fil: "Suriin ang mga sanggunian" }, keywords: "sources verification evidence record beripikasyon" },
  { kind: "page", href: "/faq", label: { en: "Questions and answers", fil: "Mga tanong at sagot" }, keywords: "faq frequently asked madalas itanong" },
];

/** Built on the server so the civic records never ship to the browser. */
export function buildSearchIndex(): SearchEntry[] {
  const { barangays } = getRecord<{ barangays: { name: string }[] }>("barangay-dataset-2026q2").data;
  return [
    ...entries,
    ...barangays.map(({ name }) => ({
      href: `/government/barangays/${slugify(name)}`,
      label: { en: `Barangay ${name}`, fil: `Barangay ${name}` },
      kind: "barangay" as const,
      keywords: "",
    })),
  ];
}
