export type AppTab =
  | "services"
  | "eligibility"
  | "guides"
  | "lockers"
  | "chatbot"
  | "faq"
  | "legal-hub"
  | "sitemap"
  | "discussions"
  | "civic";

export type ServiceCategoryId =
  | "ALL"
  | "POPULAR"
  | "IDENTITY"
  | "HEALTH"
  | "AGRICULTURE"
  | "FINANCE"
  | "EDUCATION"
  | "WELFARE"
  | "LAND"
  | "LABOUR"
  | "SAVED";

export type DossierSubSection =
  | "overview"
  | "documents"
  | "centers"
  | "procedure"
  | "support";

export type FaqCategoryId = "all" | "documents" | "status" | "locker" | "general";

export type LegalSectionId =
  | "about"
  | "privacy"
  | "terms"
  | "cookies"
  | "disclaimer"
  | "rules";

export type GuideViewMode = "guides" | "glossary";

export interface DeepLinkState {
  tab: AppTab;
  serviceId: string | null;
  dossierSection: DossierSubSection;
  serviceCategory: ServiceCategoryId;
  faqCategory: FaqCategoryId;
  faqItemId: string | null;
  legalSection: LegalSectionId;
  guideView: GuideViewMode;
  guideId: string | null;
  stateSubSection: string | null;
}

export const VALID_APP_TABS: readonly AppTab[] = [
  "services",
  "eligibility",
  "guides",
  "lockers",
  "chatbot",
  "faq",
  "legal-hub",
  "sitemap",
  "discussions",
  "civic",
] as const;

export const VALID_SERVICE_CATEGORIES: readonly ServiceCategoryId[] = [
  "ALL",
  "POPULAR",
  "IDENTITY",
  "HEALTH",
  "AGRICULTURE",
  "FINANCE",
  "EDUCATION",
  "WELFARE",
  "LAND",
  "LABOUR",
  "SAVED",
] as const;

export const VALID_DOSSIER_SECTIONS: readonly DossierSubSection[] = [
  "overview",
  "documents",
  "centers",
  "procedure",
  "support",
] as const;

export const VALID_FAQ_CATEGORIES: readonly FaqCategoryId[] = [
  "all",
  "documents",
  "status",
  "locker",
  "general",
] as const;

export const VALID_LEGAL_SECTIONS: readonly LegalSectionId[] = [
  "about",
  "privacy",
  "terms",
  "cookies",
  "disclaimer",
  "rules",
] as const;

export const DEFAULT_DEEP_LINK_STATE: DeepLinkState = {
  tab: "services",
  serviceId: null,
  dossierSection: "overview",
  serviceCategory: "ALL",
  faqCategory: "all",
  faqItemId: null,
  legalSection: "about",
  guideView: "guides",
  guideId: null,
  stateSubSection: null,
};

export function normalizeAppTab(raw?: string | null): AppTab | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if ((VALID_APP_TABS as readonly string[]).includes(cleaned)) {
    return cleaned as AppTab;
  }
  if (cleaned === "legal") return "legal-hub";
  if (cleaned === "faqs") return "faq";
  if (cleaned === "ai" || cleaned === "assistant") return "chatbot";
  if (cleaned === "directory") return "services";
  if (cleaned === "civic-exchange" || cleaned === "bridge" || cleaned === "marketplace") return "civic";
  return null;
}

export function normalizeServiceCategory(raw?: string | null): ServiceCategoryId | null {
  if (!raw) return null;
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z_]/g, "");
  if ((VALID_SERVICE_CATEGORIES as readonly string[]).includes(cleaned)) {
    return cleaned as ServiceCategoryId;
  }
  const slug = raw.trim().toLowerCase();
  const aliases: Record<string, ServiceCategoryId> = {
    all: "ALL",
    "all-services": "ALL",
    popular: "POPULAR",
    trending: "POPULAR",
    identity: "IDENTITY",
    "identity-civil": "IDENTITY",
    health: "HEALTH",
    medical: "HEALTH",
    agriculture: "AGRICULTURE",
    farming: "AGRICULTURE",
    finance: "FINANCE",
    financial: "FINANCE",
    tax: "FINANCE",
    utility: "FINANCE",
    education: "EDUCATION",
    scholarships: "EDUCATION",
    welfare: "WELFARE",
    social: "WELFARE",
    land: "LAND",
    property: "LAND",
    "land-property": "LAND",
    labour: "LABOUR",
    labor: "LABOUR",
    transport: "LABOUR",
    "labour-transport": "LABOUR",
    saved: "SAVED",
    bookmarks: "SAVED",
  };
  return aliases[slug] || null;
}

export function normalizeDossierSection(raw?: string | null): DossierSubSection | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if ((VALID_DOSSIER_SECTIONS as readonly string[]).includes(cleaned)) {
    return cleaned as DossierSubSection;
  }
  const aliases: Record<string, DossierSubSection> = {
    agency: "overview",
    eligibility: "overview",
    docs: "documents",
    document: "documents",
    checklist: "documents",
    center: "centers",
    finder: "centers",
    wizard: "procedure",
    steps: "procedure",
    guide: "procedure",
    form: "procedure",
    apply: "procedure",
    webform: "procedure",
    helpline: "support",
    help: "support",
  };
  return aliases[cleaned] || null;
}

export function normalizeFaqCategory(raw?: string | null): FaqCategoryId | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if ((VALID_FAQ_CATEGORIES as readonly string[]).includes(cleaned)) {
    return cleaned as FaqCategoryId;
  }
  const aliases: Record<string, FaqCategoryId> = {
    "all-topics": "all",
    docs: "documents",
    document: "documents",
    "documents-ekyc": "documents",
    ekyc: "documents",
    hurdles: "status",
    tracking: "status",
    digilocker: "locker",
    qr: "locker",
    inquiries: "general",
  };
  return aliases[cleaned] || null;
}

export function normalizeLegalSection(raw?: string | null): LegalSectionId | null {
  if (!raw) return null;
  const cleaned = raw.trim().toLowerCase();
  if ((VALID_LEGAL_SECTIONS as readonly string[]).includes(cleaned)) {
    return cleaned as LegalSectionId;
  }
  if (cleaned === "cookie" || cleaned === "cookie-policy") return "cookies";
  if (cleaned === "privacy-policy") return "privacy";
  if (cleaned === "terms-and-conditions") return "terms";
  return null;
}

export function getShareOrigin(): string {
  if (typeof window === "undefined") {
    return "https://sewanadu.in";
  }
  const isCapacitor =
    window.location.protocol === "capacitor:" ||
    (window.location.hostname === "localhost" && !window.location.port);
  return isCapacitor ? "https://sewanadu.in" : window.location.origin;
}

export function parseDeepLinkFromUrl(
  inputUrl?: string,
  routeDefaults?: Partial<DeepLinkState>,
): DeepLinkState {
  const result: DeepLinkState = {
    ...DEFAULT_DEEP_LINK_STATE,
    ...routeDefaults,
  };

  let urlObj: URL | null = null;
  try {
    if (inputUrl) {
      urlObj = new URL(inputUrl, "https://sewanadu.in");
    } else if (typeof window !== "undefined") {
      urlObj = new URL(window.location.href);
    }
  } catch {
    return result;
  }

  if (!urlObj) return result;

  const pathSegments = urlObj.pathname
    .split("/")
    .filter(Boolean)
    .map((s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    });

  // 1. Path segments (SSR routes like /services/:id, /category/:id, /faq/:cat, /guides)
  if (pathSegments[0] === "services" && pathSegments[1]) {
    result.tab = "services";
    result.serviceId = pathSegments[1];
    const pathSection = normalizeDossierSection(pathSegments[2]);
    if (pathSection) {
      result.dossierSection = pathSection;
    }
  } else if (
    (pathSegments[0] === "category" || pathSegments[0] === "categories") &&
    pathSegments[1]
  ) {
    result.tab = "services";
    result.serviceId = null;
    result.serviceCategory = normalizeServiceCategory(pathSegments[1]) || "ALL";
  } else if (pathSegments[0] === "faq") {
    result.tab = "faq";
    result.serviceId = null;
    const cat = normalizeFaqCategory(pathSegments[1]);
    if (cat) {
      result.faqCategory = cat;
    } else if (pathSegments[1]?.startsWith("faq-")) {
      result.faqItemId = pathSegments[1];
    }
    if (pathSegments[2]) {
      result.faqItemId = pathSegments[2];
    }
  } else if (pathSegments[0] === "guides") {
    result.tab = "guides";
    result.serviceId = null;
    if (pathSegments[1] === "glossary") {
      result.guideView = "glossary";
    } else if (pathSegments[1]) {
      result.guideView = "guides";
      result.guideId = pathSegments[1];
    }
  } else if (pathSegments[0] === "legal" && pathSegments[1]) {
    result.tab = "legal-hub";
    result.legalSection = normalizeLegalSection(pathSegments[1]) || "about";
  }

  // 2. Legacy & explicit query parameters (?tab=...&service=...&category=...)
  const params = urlObj.searchParams;
  const tabParam = normalizeAppTab(params.get("tab"));
  if (tabParam) {
    result.tab = tabParam;
  }

  const serviceParam = params.get("service");
  if (serviceParam) {
    result.tab = "services";
    result.serviceId = serviceParam;
  }

  const faqCatParam = normalizeFaqCategory(params.get("faqCategory"));
  if (faqCatParam) {
    result.tab = "faq";
    result.faqCategory = faqCatParam;
  }

  const categoryParam = params.get("category");
  if (categoryParam) {
    if (result.tab === "faq") {
      result.faqCategory = normalizeFaqCategory(categoryParam) || result.faqCategory;
    } else {
      const normalizedCat = normalizeServiceCategory(categoryParam);
      if (normalizedCat) {
        result.tab = "services";
        result.serviceCategory = normalizedCat;
      }
    }
  }

  const sectionParam = params.get("section");
  if (sectionParam) {
    const legal = normalizeLegalSection(sectionParam);
    const dossier = normalizeDossierSection(sectionParam);
    if (result.tab === "legal-hub" && legal) {
      result.legalSection = legal;
    } else if (result.serviceId && dossier) {
      result.dossierSection = dossier;
    }
  }

  const subSectionParam = params.get("subSection");
  if (subSectionParam) {
    result.stateSubSection = subSectionParam;
    const dossier = normalizeDossierSection(subSectionParam);
    if (result.serviceId && dossier) {
      result.dossierSection = dossier;
    }
  }

  const guideParam = params.get("guide");
  if (guideParam) {
    result.tab = "guides";
    if (guideParam === "glossary") {
      result.guideView = "glossary";
    } else {
      result.guideView = "guides";
      result.guideId = guideParam;
    }
  }

  // 3. URL Hash Fragment (#/... path fragments OR #section anchor fragments)
  const rawHash = urlObj.hash.replace(/^#/, "").trim();
  if (rawHash) {
    if (rawHash.startsWith("/")) {
      const fragParts = rawHash
        .split("/")
        .filter(Boolean)
        .map((s) => {
          try {
            return decodeURIComponent(s);
          } catch {
            return s;
          }
        });

      const head = fragParts[0]?.toLowerCase();
      if (head === "category" || head === "categories") {
        result.tab = "services";
        result.serviceId = null;
        result.serviceCategory = normalizeServiceCategory(fragParts[1]) || "ALL";
      } else if (head === "services" || head === "service") {
        result.tab = "services";
        if (fragParts[1]) {
          result.serviceId = fragParts[1];
          result.dossierSection = normalizeDossierSection(fragParts[2]) || "overview";
        } else {
          result.serviceId = null;
        }
      } else if (head === "faq" || head === "faqs") {
        result.tab = "faq";
        result.serviceId = null;
        if (fragParts[1]) {
          const cat = normalizeFaqCategory(fragParts[1]);
          if (cat) {
            result.faqCategory = cat;
            if (fragParts[2]) {
              result.faqItemId = fragParts[2];
            }
          } else if (fragParts[1].startsWith("faq-")) {
            result.faqItemId = fragParts[1];
          }
        }
      } else if (head === "legal" || head === "legal-hub") {
        result.tab = "legal-hub";
        result.serviceId = null;
        result.legalSection = normalizeLegalSection(fragParts[1]) || "about";
      } else if (head === "guides") {
        result.tab = "guides";
        result.serviceId = null;
        if (fragParts[1] === "glossary") {
          result.guideView = "glossary";
        } else if (fragParts[1]) {
          result.guideView = "guides";
          result.guideId = fragParts[1];
        }
      } else if (head) {
        const mappedTab = normalizeAppTab(head);
        if (mappedTab) {
          result.tab = mappedTab;
          result.serviceId = null;
        }
      }
    } else {
      // Anchor-style fragment (#documents, #procedure, #glossary, #faq-2, #category-identity, etc.)
      const dossierSec = normalizeDossierSection(rawHash);
      if (dossierSec) {
        result.dossierSection = dossierSec;
      } else if (rawHash.toLowerCase().startsWith("category-")) {
        const cat = normalizeServiceCategory(rawHash.slice("category-".length));
        if (cat) {
          result.tab = "services";
          result.serviceId = null;
          result.serviceCategory = cat;
        }
      } else if (rawHash.toLowerCase().startsWith("faq-")) {
        // Check if it matches a category alias like faq-documents or an FAQ item id like faq-2
        const maybeCat = normalizeFaqCategory(rawHash.slice("faq-".length));
        result.tab = "faq";
        result.serviceId = null;
        if (maybeCat) {
          result.faqCategory = maybeCat;
        } else {
          result.faqItemId = rawHash;
        }
      } else if (rawHash.toLowerCase() === "glossary") {
        result.tab = "guides";
        result.guideView = "glossary";
      } else if (rawHash.toLowerCase().startsWith("guide-")) {
        result.tab = "guides";
        result.guideView = "guides";
        result.guideId = rawHash;
      } else if (result.tab === "faq") {
        const faqCat = normalizeFaqCategory(rawHash);
        if (faqCat) {
          result.faqCategory = faqCat;
        }
      } else if (result.tab === "legal-hub") {
        const legalSec = normalizeLegalSection(rawHash);
        if (legalSec) {
          result.legalSection = legalSec;
        }
      } else if (result.tab === "guides") {
        result.guideId = rawHash;
      }
    }
  }

  return result;
}

export function buildHashFragment(state: Partial<DeepLinkState>): string {
  const tab = state.tab || "services";

  if (tab === "services") {
    if (state.serviceId) {
      const sec = state.dossierSection;
      return sec && sec !== "overview"
        ? `#/services/${encodeURIComponent(state.serviceId)}/${sec}`
        : `#/services/${encodeURIComponent(state.serviceId)}`;
    }
    if (state.serviceCategory && state.serviceCategory !== "ALL") {
      return `#/category/${state.serviceCategory.toLowerCase()}`;
    }
    return "";
  }

  if (tab === "faq") {
    const cat = state.faqCategory && state.faqCategory !== "all" ? state.faqCategory : "all";
    if (state.faqItemId) {
      return `#/faq/${cat}/${encodeURIComponent(state.faqItemId)}`;
    }
    if (cat !== "all") {
      return `#/faq/${cat}`;
    }
    return "#/faq";
  }

  if (tab === "legal-hub") {
    const sec = state.legalSection || "about";
    return `#/legal/${sec}`;
  }

  if (tab === "guides") {
    if (state.guideView === "glossary") {
      return "#/guides/glossary";
    }
    if (state.guideId) {
      return `#/guides/${encodeURIComponent(state.guideId)}`;
    }
    return "#/guides";
  }

  return `#/${tab}`;
}

export function buildServiceShareUrl(
  serviceId: string,
  subSection?: DossierSubSection,
): string {
  const origin = getShareOrigin();
  const base = `${origin}/services/${encodeURIComponent(serviceId)}`;
  return subSection && subSection !== "overview" ? `${base}#${subSection}` : base;
}

export function buildCategoryShareUrl(categoryId: ServiceCategoryId | string): string {
  const origin = getShareOrigin();
  const normalized = normalizeServiceCategory(categoryId);
  if (!normalized || normalized === "ALL") {
    return `${origin}/`;
  }
  return `${origin}/category/${encodeURIComponent(normalized.toLowerCase())}`;
}

export function buildFaqShareUrl(
  categoryId?: FaqCategoryId | string,
  faqItemId?: string | null,
): string {
  const origin = getShareOrigin();
  const normalized = normalizeFaqCategory(categoryId) || "all";
  const base =
    normalized === "all"
      ? `${origin}/faq`
      : `${origin}/faq/${encodeURIComponent(normalized)}`;
  return faqItemId ? `${base}#${encodeURIComponent(faqItemId)}` : base;
}

export function buildGuidesShareUrl(
  view: GuideViewMode = "guides",
  guideId?: string | null,
): string {
  const origin = getShareOrigin();
  const base = `${origin}/guides`;
  if (view === "glossary") return `${base}#glossary`;
  return guideId ? `${base}#${encodeURIComponent(guideId)}` : base;
}

export function buildLegalShareUrl(section: LegalSectionId = "about"): string {
  const origin = getShareOrigin();
  if (section === "rules") {
    return `${origin}/#/legal/rules`;
  }
  return `${origin}/${section}`;
}

export function buildTabShareUrl(tab: AppTab, subSection?: string): string {
  const origin = getShareOrigin();
  if (tab === "services") {
    if (subSection) {
      const cat = normalizeServiceCategory(subSection);
      if (cat) return buildCategoryShareUrl(cat);
      return `${origin}/?subSection=${encodeURIComponent(subSection)}`;
    }
    return `${origin}/`;
  }
  if (tab === "faq") {
    return buildFaqShareUrl(subSection);
  }
  if (tab === "guides") {
    if (subSection === "glossary") return buildGuidesShareUrl("glossary");
    return buildGuidesShareUrl("guides", subSection);
  }
  if (tab === "legal-hub") {
    return buildLegalShareUrl(normalizeLegalSection(subSection) || "about");
  }
  if (tab === "civic") {
    return `${origin}/civic-exchange`;
  }
  return `${origin}/#/${tab}`;
}
