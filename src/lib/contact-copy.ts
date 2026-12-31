// Words for /contact, in both languages. Names and numbers come from the records.

export const contactCopy = {
  en: {
    title: "Contact", crumb: "Contact", emergency: "Emergency hotlines", nineTitle: "National emergency hotline", nine: "Police, fire, medical, disaster", cross: "Philippine Red Cross", crossNote: "Emergency hotline", offices: "Other offices",
    free: "911 is free, day and night. You can speak Ilocano or Tagalog.",
    deaf: "We have not confirmed that 911 takes texts. If you cannot hear or speak, ask someone near you to call.",
    local: "Direct numbers for Maddela’s police, fire and rescue teams are not confirmed, so they are left out. This website cannot take emergency calls.",
    town: "Municipal offices", townNote: "This email is in a June 2026 government paper. We have no confirmed phone number.",
    power: "Electricity", powerNote: "For lost power and bills. In danger, call 911.",
    province: "Province of Quirino", provinceFor: "The Governor’s office and other offices at the Capitol", provinceNote: (date: string) => `From the province’s own pages, ${date}.`,
    national: "National agencies", cashBring: "What to bring for cash help", nationalFor: "DSWD and Red Cross numbers, and where to find PhilHealth and SSS", nationalNote: (date: string) => `From agency pages, ${date}.`,
    mistake: "See something wrong?", mistakeNote: "BetterMaddela is run by volunteers. Corrections are reviewed against public records before they are published.", report: "Report a correction", aboutYou: "Ask to change information about you",
    check: "Checking a figure yourself?", psa: "PSA record for Maddela", zip: "PHLPost ZIP codes", sources: "All our sources",
  },
  fil: {
    title: "Contact", crumb: "Contact", emergency: "Mga numerong pang-emergency", nineTitle: "Pambansang emergency hotline", nine: "Pulis, bumbero, medikal, sakuna", cross: "Philippine Red Cross", crossNote: "Emergency hotline", offices: "Iba pang opisina",
    free: "Libre ang 911, araw at gabi. Puwede kang mag-Ilocano o mag-Tagalog.",
    deaf: "Hindi pa namin tiyak kung tumatanggap ng text ang 911. Kung hindi ka makarinig o makapagsalita, makiusap sa taong malapit sa iyo na siya ang tumawag sa 911.",
    local: "Hindi pa namin nakukumpirma ang direktang numero ng pulis, bumbero at rescue ng Maddela, kaya wala ito rito. Hindi tumatanggap ng tawag sa emergency ang website na ito.",
    town: "Mga opisina ng munisipyo", townNote: "Nasa papel ng gobyerno noong Hunyo 2026 ang email na ito. Wala pa kaming tiyak na numero ng telepono.",
    power: "Kuryente", powerNote: "Para sa brownout at bill. Kung may panganib, tumawag sa 911.",
    province: "Lalawigan ng Quirino", provinceFor: "Ang opisina ng Gobernador at iba pang opisina sa Kapitolyo", provinceNote: (date: string) => `Mula sa mga pahina ng lalawigan, ${date}.`,
    national: "Mga pambansang ahensya", cashBring: "Dadalhin para sa tulong na pera", nationalFor: "Mga numero ng DSWD at Red Cross, at kung nasaan ang PhilHealth at SSS", nationalNote: (date: string) => `Mula sa mga pahina ng ahensya, ${date}.`,
    mistake: "May nakita kang mali?", mistakeNote: "Mga boluntaryo ang nagpapatakbo ng BetterMaddela. Sinusuri sa mga pampublikong talaan ang bawat pagtatama bago ilathala.", report: "Ipaalam ang pagtatama", aboutYou: "Ipatama o ipaalis ang detalye tungkol sa iyo",
    check: "Gusto mong suriin ang isang numero?", psa: "PSA record ng Maddela", zip: "Mga ZIP code ng PHLPost", sources: "Lahat ng aming sanggunian",
  },
};

/** The small words in front of a number in a printed contact line. */
export const lineWords: Record<string, string> = {
  "Front desk": "Front desk", Email: "Email", "DSWD hotline": "DSWD hotline", Globe: "Globe", Trunkline: "Trunkline",
  "Blood donation/request": "Dugo, magbigay o humiling", Welfare: "Welfare", "First aid training": "Pagsasanay sa first aid",
};
