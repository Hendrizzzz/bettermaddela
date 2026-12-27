// Service names in both languages, shared by the services route family and the XML sitemap.

export const serviceCategories = {
  certificates: {
    title: { en: "Get a birth or marriage certificate", fil: "Kumuha ng birth o marriage certificate" },
    icon: "bi bi-file-earmark-text",
    label: { en: "Certificates", fil: "Mga certificate" },
    description: "Who to see in Maddela for a birth, marriage or death record, and what a PSA copy costs online.",
  },
  business: {
    title: { en: "Open or renew a business", fil: "Magbukas o mag-renew ng negosyo" },
    icon: "bi bi-shop",
    label: { en: "Business", fil: "Negosyo" },
    description: "Which hall to visit first for a business permit in Maddela, and when business tax is due.",
  },
  "tax-payments": {
    title: { en: "Pay property tax and fees", fil: "Magbayad ng amilyar at iba pang singil" },
    icon: "bi bi-cash-coin",
    label: { en: "Taxes", fil: "Buwis" },
    description: "Who takes property and business tax in Maddela, and the four dates to pay by.",
  },
  health: {
    title: { en: "See a doctor or clinic", fil: "Magpatingin sa doktor o klinika" },
    icon: "bi bi-heart-pulse",
    label: { en: "Health", fil: "Kalusugan" },
    description: "The hospital, clinics and birthing homes in Maddela on PhilHealth’s lists, and what care each one gives.",
  },
  "social-services": {
    title: { en: "Ask for assistance", fil: "Humingi ng tulong" },
    icon: "bi bi-people",
    label: { en: "Assistance", fil: "Tulong" },
    description: "Help for seniors, persons with disability and families in Maddela: who to see, what to bring and how much.",
  },
  education: {
    title: { en: "Find school support", fil: "Humanap ng tulong sa pag-aaral" },
    icon: "bi bi-mortarboard",
    label: { en: "School", fil: "Pag-aaral" },
    description: "DepEd school dates and who to ask about help with school in Maddela.",
  },
  agriculture: {
    title: { en: "Get help for farmers", fil: "Tulong para sa magsasaka" },
    icon: "bi bi-flower1",
    label: { en: "Farming", fil: "Pagsasaka" },
    description: "Who to see in Maddela for help with crops, and who can get free crop insurance.",
  },
  "public-safety": {
    title: { en: "Prepare for storms", fil: "Maghanda sa bagyo" },
    icon: "bi bi-shield-check",
    label: { en: "Safety", fil: "Kaligtasan" },
    description: "Call 911, check the official PAGASA warning, and look up the hazards near your home.",
  },
  infrastructure: {
    title: { en: "Ask about a road or building", fil: "Magtanong tungkol sa kalsada o gusali" },
    icon: "bi bi-cone-striped",
    label: { en: "Roads and buildings", fil: "Kalsada at gusali" },
    description: "Who to tell in Maddela about a road, a water line, a building permit or lost power.",
  },
  environment: {
    title: { en: "Waste and environment", fil: "Basura at kapaligiran" },
    icon: "bi bi-recycle",
    label: { en: "Environment", fil: "Kapaligiran" },
    description: "Who to ask about garbage in Maddela, and the town’s land seen from above.",
  },
} as const;
