// Words for the service pages, in both languages. Facts, names, dates and prices come from the records.

export type Language = "en" | "fil";

const format = (value: string, language: Language, year: boolean) =>
  new Intl.DateTimeFormat(language === "fil" ? "fil-PH" : "en-PH", { day: "numeric", month: "long", ...(year && { year: "numeric" }), timeZone: "Asia/Manila" })
    .format(new Date(`${value}T00:00:00+08:00`));
export const longDate = (value: string, language: Language) => format(value, language, true);
export const shortDate = (value: string, language: Language) => format(value, language, false);
export const peso = (value: number) => `₱${value.toLocaleString("en-PH")}`;

export const serviceCopy = {
  en: {
    home: "Home", services: "Services", hall: "Municipal hall, Poblacion Norte", free: "Free",
    calendarNote: "The town council may change these dates.",
    other: "Something else?", officials: "Find your barangay officials", mayorEmail: "Mayor’s office email:", from: "to",
    place: {
      directions: "Get directions", map: "See on map", hallName: "Municipal hall", mapAlt: (name: string) => `Street map showing where ${name} is. Opens directions.`,
      mine: "Your barangay", choose: "Choose your barangay", see: (name: string) => `See ${name}`,
    },
    certificates: {
      go: "Go to the civil registrar", for: "For births, marriages and deaths recorded in Maddela.",
      unknown: "The town’s fee, papers to bring and office hours are not confirmed yet.",
      online: "Or have a PSA copy delivered", delivered: "delivered",
      view: (price: string) => `${price} to view online only`, order: (name: string) => `Order at ${name}`,
      note: "Price of one birth, marriage or death certificate. Before you buy the online copy, ask if the office accepts one.",
      others: "Other papers", barangay: "Barangay papers", barangayFor: "Go to your barangay hall.",
      id: "National ID", idUnknown: "The list does not say what to bring.", idList: "See the official list",
      nbi: "NBI clearance", nbiGo: "Apply online, choose a branch and day, then pay. Then go to", nbiHours: "NBI does not list its opening hours.", firstJob: "First job? The clearance is free", firstJobGo: "Use NBI’s page for first-time job seekers. Also bring:", firstJobButton: "Apply for free", nbiButton: "Apply online",
      nbiQuiet: (date: string) => `NBI starts a new system on ${date}. Its online application is closed for now, and the steps and fee may change.`, nbiNotice: "Read NBI’s notice", nbiNew: "NBI has a new system. Check the steps and fee there first.",
    },
    business: {
      first: "First, your barangay hall", firstFor: "Get the barangay clearance.", then: "Then, the mayor’s office", thenFor: "Get the business permit.",
      tax: "Pay business tax by", next: "Next business tax date:", parts: "Paying in four parts?", ask: "Ask the municipal treasurer.", allDates: "See all tax dates",
      over: "The next tax dates are not here yet. Ask the municipal treasurer.",
      unknown: "Fees, the full list of papers and office hours are not confirmed yet.",
    },
    tax: {
      go: "Go to the municipal treasurer", property: "Property tax", propertyLaw: "National law sets these dates.",
      business: "Business tax", businessRule: (first: string) => `Pay it all by ${first}, or one part by each date.`,
      money: "Where the money goes", moneyNote: "What the town earns and spends",
      unknown: "Office hours and ways to pay are not confirmed yet.",
    },
    health: {
      danger: "Life in danger? Call 911", places: "Places on the PhilHealth list", beds: (count: number) => `${count} beds`, public: "Government", private: "Private",
      until: (date: string) => `Listed until ${date}`, undated: "no current end date",
      ended: (year: number, checked: string) => `On PhilHealth’s ${year} list. The next list was not out when we checked on ${checked}.`,
      note: "An end date does not mean a place has closed. Ask before you go.",
      checkups: (date: string) => `From ${date}, a public YAKAP clinic may not add a charge to your check-up if you are registered there.`,
      checkupsNow: "A public YAKAP clinic may not add a charge to your check-up if you are registered there.",
      unknown: "Phone numbers and opening hours are not confirmed yet.",
      need: "What do you need?", all: "All", count: (count: number) => `${count} ${count === 1 ? "place" : "places"}`,
      fromAbove: (name: string) => `Barangay ${name} from above. The exact spot is not confirmed.`,
      pictureAlt: (name: string) => `Barangay ${name} seen from space, with its boundary drawn in white`,
      pictures: "Pictures from above, November 17, 2026.",
      notOpen: "We could not confirm this center is still open. Check before you travel.",
      askPhilHealth: "Ask PhilHealth",
    },
    social: {
      danger: "In danger? Free call", dswd: "DSWD office in Quirino", jumps: { seniors: "Seniors", pwd: "PWD", cash: "Cash help", insurance: "PhilHealth and SSS" },
      go: "Go to the social welfare office", for: "For families, children, seniors and persons with disability.",
      seniors: "Money for seniors", monthly: "a month from DSWD, if all of these are true:", gift: "for your birthday at", ask: "Ask the social welfare office or the senior citizens office (OSCA).",
      monthBring: "Bring for the monthly money", whereFile: "Ask the municipal social welfare office where to file.", giftBring: "Bring for the birthday gift",
      pwd: "Persons with disability", pwdFor: "Ask the social welfare office about the PWD ID and benefits. The steps and papers are not confirmed yet.",
      cash: "Cash help from DSWD", cashFor: "The office is in Cabarroguis. A social worker decides who gets help and how much.", takes: "Allow",
      pick: "What is it for?", always: "Always bring",
      study: "For the case study report, ask a social worker at the municipal social welfare office or the hospital.",
      insurance: "PhilHealth and SSS", insuranceNote: "Neither lists a branch in Quirino. These are in Santiago City.",
      home: "Hurt or threatened at home? Call 911, or go to the social welfare office at the municipal hall.",
      unknown: "The municipal office’s hours and phone number are not confirmed yet. Call DSWD before you travel to Cabarroguis.",
    },
    education: {
      go: "Ask at your school", for: "For enrollment, papers and scholarships.", dates: (years: string) => `School dates, ${years}`, back: "Classes start again",
      over: "Dates for the next school year are not here yet.", note: "A private school may follow its own dates. A storm or a local holiday can stop classes.",
      help: "Help with school costs", helpNote: "DSWD cash help and what to bring",
      unknown: "We have not confirmed a town scholarship. Ask at the municipal hall.",
    },
    agriculture: {
      go: "Go to the agriculture office", insurance: "Free crop insurance", farm: (small: string, big: number) => `Covers ${small} square meters to ${big} hectares for each farmer or household`, registry: "Listed in the government’s farmer registry (RSBSA)",
      covers: "It covers:", ask: "Ask the agriculture office how to join. The insurance office, PCIC, has a branch in Santiago City.",
      rules: (year: number) => `${year} rules. Ask about ${year + 1}.`, over: "These were the 2026 rules. Ask if they are still the same.",
      prices: "Rice and food prices", pricesNote: "What food costs in Quirino now and a year ago", rain: "Storms and rain by month", rainNote: "When the wet months usually come",
      unknown: "Free seeds, fertilizer and office hours are not confirmed yet.",
    },
    storms: {
      warnings: "See the official warnings", pagasa: "PAGASA rain and storm warnings", pagasaNote: "Northern Luzon, Maddela included", hazard: "Is my house at risk?", hazardNote: "Flood, landslide and earthquake map, HazardHunterPH",
      centers: "Ask now where to evacuate", centersFor: "We have no confirmed list of evacuation centers. Ask your barangay or the municipal hall before a storm, not during it.",
      past: "Storms in Maddela", pastNote: "Which ones drove families from home",
    },
    roads: {
      barangay: "Barangay road or water line", barangayFor: "Tell your barangay hall.", town: "Town road, bridge or building permit", townFor: "Go to the municipal engineer.",
      power: "No electricity", powerFor: "Call the QUIRELCO Maddela branch.", works: "Not sure which office? See listed projects", worksNote: "Only projects in our records are listed",
      unknown: "Building permit fees, papers and office hours are not confirmed yet.",
    },
    waste: {
      go: "Garbage? Ask your barangay hall", for: "By law, collecting garbage is a barangay job.", land: "The land from above", landNote: "Trees, farms and rivers",
      unknown: "Collection days and the town’s waste rules are not confirmed yet.",
    },
    directory: {
      title: "What do you need to do?", note: "Town fees and papers are not confirmed yet. Ask the office first.", which: "Which hall do you go to?",
      barangayHall: "Your barangay hall", townHall: "The municipal hall", inTown: "In Poblacion Norte", elsewhere: "Somewhere else", elsewhereFor: "National offices and clinics",
      vote: ["Register to vote", "Comelec office in Maddela"], insurance: ["PhilHealth or SSS", "Santiago City"], cash: ["DSWD cash help", "Cabarroguis"], id: ["National ID", "Cabarroguis"], doctor: ["See a doctor", "Hospital or clinic"],
      law: "The law gives the first two lists to these offices.",
      register: "Register to vote until", registerGo: "Go to the Comelec office in Maddela,",
      unsure: (first: string, last: string, day: string, hearing: string) => `Closed for the holidays from ${first} to ${last}, but reports disagree on ${day}. That is the last day to apply for the ${hearing} hearing. Email first.`,
      closed: (last: string, next: string) => `Closed for the holidays through ${last}. Applications for the next hearing count from ${next}.`,
      ended: (date: string) => `Voter registration ended on ${date}`, questions: "Questions:",
    },
  },
  fil: {
    home: "Home", services: "Mga serbisyo", hall: "Munisipyo, Poblacion Norte", free: "Libre",
    other: "Iba ba ang kailangan mo?", officials: "Hanapin ang mga opisyal ng barangay mo", mayorEmail: "Email ng opisina ng mayor:", from: "hanggang",
    calendarNote: "Maaaring baguhin ng konseho ng bayan ang mga petsang ito.",
    place: {
      directions: "Paano pumunta", map: "Tingnan sa mapa", hallName: "Munisipyo", mapAlt: (name: string) => `Mapa ng kalye kung nasaan ang ${name}. Bubukas ang direksyon.`,
      mine: "Barangay mo", choose: "Piliin ang barangay mo", see: (name: string) => `Tingnan ang ${name}`,
    },
    certificates: {
      go: "Pumunta sa civil registrar", for: "Para sa kapanganakan, kasal at kamatayan na nakarehistro sa Maddela.",
      unknown: "Hindi pa namin nakukumpirma ang bayad sa munisipyo, ang mga dadalhin at ang oras ng opisina.",
      online: "O magpa-deliver ng kopya mula sa PSA", delivered: "kasama ang delivery",
      view: (price: string) => `${price} kung online lang titingnan`, order: (name: string) => `Umorder sa ${name}`,
      note: "Presyo ng isang birth, marriage o death certificate. Bago bumili ng online na kopya, itanong kung tinatanggap ito ng opisina.",
      others: "Iba pang papeles", barangay: "Papeles mula sa barangay", barangayFor: "Pumunta sa barangay hall ninyo.",
      id: "National ID", idUnknown: "Hindi nakasulat sa listahan kung ano ang dadalhin.", idList: "Tingnan ang opisyal na listahan",
      nbi: "NBI clearance", nbiGo: "Mag-apply online, pumili ng branch at araw, saka magbayad. Tapos pumunta sa", nbiHours: "Walang nakasulat na oras sa listahan ng NBI.", firstJob: "Unang trabaho? Libre ang clearance", firstJobGo: "Gamitin ang page ng NBI para sa first-time job seeker. Dalhin din ang:", firstJobButton: "Mag-apply nang libre", nbiButton: "Mag-apply online",
      nbiQuiet: (date: string) => `May bagong sistema ang NBI simula ${date}. Sarado muna ang online application nito, at puwedeng magbago ang mga hakbang at bayad.`, nbiNotice: "Basahin ang paunawa ng NBI", nbiNew: "May bagong sistema ang NBI. Tingnan muna roon ang mga hakbang at bayad.",
    },
    business: {
      first: "Una, sa barangay hall ninyo", firstFor: "Kumuha ng barangay clearance.", then: "Sunod, sa opisina ng mayor", thenFor: "Kumuha ng business permit.",
      tax: "Bayaran ang business tax hanggang", next: "Susunod na petsa ng business tax:", parts: "Hahatiin sa apat?", ask: "Magtanong sa municipal treasurer.", allDates: "Tingnan ang lahat ng petsa ng buwis",
      over: "Wala pa rito ang mga susunod na petsa. Magtanong sa municipal treasurer.",
      unknown: "Hindi pa namin nakukumpirma ang mga bayad, ang buong listahan ng papeles at ang oras ng opisina.",
    },
    tax: {
      go: "Pumunta sa municipal treasurer", property: "Amilyar", propertyLaw: "Batas ng bansa ang nagtakda ng mga petsang ito.",
      business: "Business tax", businessRule: (first: string) => `Bayaran nang buo hanggang ${first}. Kung hulugan, bayaran ang bawat hulog bago lumampas ang petsa nito.`,
      money: "Saan napupunta ang pera", moneyNote: "Ang kinikita at ginagastos ng bayan",
      unknown: "Hindi pa namin nakukumpirma ang oras ng opisina at ang mga paraan ng pagbabayad.",
    },
    health: {
      danger: "Nanganganib ang buhay? Tumawag sa 911", places: "Mga nasa listahan ng PhilHealth", beds: (count: number) => `${count} kama`, public: "Sa gobyerno", private: "Pribado",
      until: (date: string) => `Nasa listahan hanggang ${date}`, undated: "walang nakasulat kung hanggang kailan",
      ended: (year: number, checked: string) => `Nasa listahan ng PhilHealth para sa ${year}. Wala pa ang susunod na listahan nang tingnan namin noong ${checked}.`,
      note: "Hindi ibig sabihin ng petsa na sarado na ang lugar. Magtanong muna bago pumunta.",
      checkups: (date: string) => `Mula ${date}, bawal nang magdagdag ng singil sa check-up mo ang pampublikong YAKAP clinic kung doon ka nakarehistro.`,
      checkupsNow: "Bawal magdagdag ng singil sa check-up mo ang pampublikong YAKAP clinic kung doon ka nakarehistro.",
      unknown: "Hindi pa namin nakukumpirma ang mga numero ng telepono at ang oras na bukas sila.",
      need: "Ano ang kailangan mo?", all: "Lahat", count: (count: number) => `${count} lugar`,
      fromAbove: (name: string) => `Barangay ${name} mula sa itaas. Hindi pa tiyak ang eksaktong puwesto.`,
      pictureAlt: (name: string) => `Barangay ${name} mula sa kalawakan, may puting guhit ang hangganan`,
      pictures: "Mga larawan mula sa itaas, Nobyembre 17, 2026.",
      notOpen: "Hindi namin tiyak kung bukas pa ang center na ito. Alamin muna bago bumiyahe.",
      askPhilHealth: "Magtanong sa PhilHealth",
    },
    social: {
      danger: "Nasa panganib? Libreng tawag", dswd: "Opisina ng DSWD sa Quirino", jumps: { seniors: "Senior", pwd: "PWD", cash: "Tulong na pera", insurance: "PhilHealth at SSS" },
      go: "Pumunta sa social welfare office", for: "Para sa pamilya, bata, senior at may kapansanan.",
      seniors: "Pera para sa senior", monthly: "bawat buwan mula sa DSWD, kung totoo ang lahat ng ito:", gift: "sa kaarawan mo sa edad na", ask: "Magtanong sa social welfare office o sa opisina ng senior citizens (OSCA).",
      monthBring: "Dalhin para sa buwanang pera", whereFile: "Itanong sa social welfare office ng munisipyo kung saan mag-a-apply.", giftBring: "Dalhin para sa regalo sa kaarawan",
      pwd: "May kapansanan", pwdFor: "Magtanong sa social welfare office tungkol sa PWD ID at mga benepisyo. Hindi pa namin nakukumpirma ang mga hakbang at papeles.",
      cash: "Tulong na pera mula sa DSWD", cashFor: "Nasa Cabarroguis ang opisina. Social worker ang nagpapasya kung sino ang tutulungan at kung magkano.", takes: "Maglaan ng",
      pick: "Para saan ito?", always: "Laging dalhin",
      study: "Para sa case study report, lumapit sa social worker ng social welfare office sa munisipyo o ng ospital.",
      insurance: "PhilHealth at SSS", insuranceNote: "Wala silang nakalistang opisina sa Quirino. Nasa Santiago City ang mga ito.",
      home: "Sinasaktan o pinagbabantaan sa bahay? Tumawag sa 911, o pumunta sa social welfare office sa munisipyo.",
      unknown: "Hindi pa namin nakukumpirma ang oras at telepono ng opisina sa munisipyo. Tawagan muna ang DSWD bago bumiyahe sa Cabarroguis.",
    },
    education: {
      go: "Magtanong sa paaralan ninyo", for: "Para sa enrollment, papeles at scholarship.", dates: (years: string) => `Mga petsa sa paaralan, ${years}`, back: "Balik klase",
      over: "Wala pa rito ang mga petsa ng susunod na school year.", note: "Puwedeng iba ang petsa sa pribadong paaralan. Puwede ring walang pasok dahil sa bagyo o lokal na holiday.",
      help: "Tulong sa gastos sa pag-aaral", helpNote: "Tulong na pera mula sa DSWD at ang mga dadalhin",
      unknown: "Hindi pa namin nakukumpirma kung may scholarship ang bayan. Magtanong sa munisipyo.",
    },
    agriculture: {
      go: "Pumunta sa agriculture office", insurance: "Libreng crop insurance", farm: (small: string, big: number) => `Sakop ang ${small} metro kuwadrado hanggang ${big} ektarya sa bawat magsasaka o pamilya`, registry: "Nakalista sa rehistro ng gobyerno ng mga magsasaka (RSBSA)",
      covers: "Sakop nito:", ask: "Itanong sa agriculture office kung paano sumali. May opisina sa Santiago City ang PCIC, ang nagbibigay ng insurance.",
      rules: (year: number) => `Patakaran ng ${year}. Itanong ang para sa ${year + 1}.`, over: "Patakaran ito noong 2026. Itanong kung ganito pa rin.",
      prices: "Presyo ng bigas at pagkain", pricesNote: "Presyo sa Quirino ngayon at noong isang taon", rain: "Bagyo at ulan bawat buwan", rainNote: "Kung kailan karaniwang maulan",
      unknown: "Hindi pa namin nakukumpirma ang tungkol sa libreng binhi, abono at oras ng opisina.",
    },
    storms: {
      warnings: "Tingnan ang opisyal na babala", pagasa: "Babala ng PAGASA sa ulan at bagyo", pagasaNote: "Northern Luzon, kasama ang Maddela", hazard: "Delikado ba sa bahay ko?", hazardNote: "Mapa ng baha, guho ng lupa at lindol, HazardHunterPH",
      centers: "Alamin na ngayon kung saan lilikas", centersFor: "Wala pa kaming tiyak na listahan ng evacuation center. Magtanong sa barangay o munisipyo bago ang bagyo, hindi habang bumabagyo.",
      past: "Mga bagyo sa Maddela", pastNote: "Alin ang nagpalikas ng mga pamilya",
    },
    roads: {
      barangay: "Kalsada o linya ng tubig ng barangay", barangayFor: "Sabihin sa barangay hall ninyo.", town: "Kalsada o tulay ng bayan, o building permit", townFor: "Pumunta sa municipal engineer.",
      power: "Walang kuryente", powerFor: "Tumawag sa QUIRELCO Maddela branch.", works: "Hindi sigurado sa opisina? Tingnan ang mga proyekto", worksNote: "Mga proyektong nasa aming talaan lang ang nakalista",
      unknown: "Hindi pa namin nakukumpirma ang bayad at papeles sa building permit at ang oras ng opisina.",
    },
    waste: {
      go: "Basura? Magtanong sa barangay hall", for: "Ayon sa batas, trabaho ng barangay ang mangolekta ng basura.", land: "Ang lupa mula sa itaas", landNote: "Mga puno, bukid at ilog",
      unknown: "Hindi pa namin nakukumpirma ang araw ng koleksyon at ang mga patakaran ng bayan sa basura.",
    },
    directory: {
      title: "Ano ang kailangan mong gawin?", note: "Hindi pa namin nakukumpirma ang mga bayad at papeles sa munisipyo. Magtanong muna sa opisina.", which: "Saang hall ka pupunta?",
      barangayHall: "Barangay hall ninyo", townHall: "Munisipyo", inTown: "Sa Poblacion Norte", elsewhere: "Sa ibang lugar", elsewhereFor: "Mga pambansang opisina at klinika",
      vote: ["Magparehistro para bumoto", "Comelec sa Maddela"], insurance: ["PhilHealth o SSS", "Santiago City"], cash: ["Tulong na pera ng DSWD", "Cabarroguis"], id: ["National ID", "Cabarroguis"], doctor: ["Magpatingin sa doktor", "Ospital o klinika"],
      law: "Ayon sa batas, tungkulin ng mga opisinang ito ang nasa unang dalawang listahan.",
      register: "Magparehistro para bumoto hanggang", registerGo: "Pumunta sa Comelec sa Maddela,",
      unsure: (first: string, last: string, day: string, hearing: string) => `Sarado dahil sa holiday mula ${first} hanggang ${last}, pero magkaiba ang mga balita tungkol sa ${day}. Iyon ang huling araw ng pag-a-apply para sa pagdinig ng Comelec sa ${hearing}. Mag-email muna.`,
      closed: (last: string, next: string) => `Sarado dahil sa holiday hanggang ${last}. Para sa susunod na pagdinig ng Comelec ang mga aplikasyon mula ${next}.`,
      ended: (date: string) => `Natapos ang pagpaparehistro ng botante noong ${date}`, questions: "May tanong?",
    },
  },
};

export type ServiceCopy = (typeof serviceCopy)["en"];
