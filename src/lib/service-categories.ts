// Service-category copy shared by the services route family and the XML sitemap.

export const serviceCategories = {
  certificates: {
    title: "Get a birth or marriage certificate",
    icon: "bi bi-file-earmark-text",
    label: "Certificates",
    description: "Information about civil registration and requests for local certificates or records.",
  },
  business: {
    title: "Open or renew a business",
    icon: "bi bi-shop",
    label: "Business",
    description: "Information related to local business registration, permits, trade, and enterprise support.",
  },
  "tax-payments": {
    title: "Pay property tax and fees",
    icon: "bi bi-cash-coin",
    label: "Taxation",
    description: "General information related to local taxes, assessments, and government payment categories.",
  },
  health: {
    title: "See a doctor or clinic",
    icon: "bi bi-heart-pulse",
    label: "Health",
    description: "General information about local public-health programs and facilities.",
  },
  "social-services": {
    title: "Ask for assistance",
    icon: "bi bi-people",
    label: "Social Services",
    description: "Information about social-welfare programs and assistance categories.",
  },
  education: {
    title: "Find school support",
    icon: "bi bi-mortarboard",
    label: "Education",
    description: "Information related to education, training, and scholarship opportunities.",
  },
  agriculture: {
    title: "Get help for farmers",
    icon: "bi bi-flower1",
    label: "Agriculture",
    description: "Information for farmers, growers, livestock raisers, and agriculture-related livelihoods.",
  },
  "public-safety": {
    title: "Prepare for storms",
    icon: "bi bi-shield-check",
    label: "Public Safety",
    description: "General preparedness, safety, and disaster-risk information.",
  },
  infrastructure: {
    title: "Ask about a road or building",
    icon: "bi bi-cone-striped",
    label: "Infrastructure",
    description: "Information related to local public works, facilities, roads, and project updates.",
  },
  environment: {
    title: "Waste and environment",
    icon: "bi bi-recycle",
    label: "Environment",
    description: "Information related to local environmental management and natural resources.",
  },
} as const;
