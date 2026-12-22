export type ToolKind = "checklist" | "template" | "app";

export type ToolCategory =
  | "Document Helper"
  | "Grievance & RTI"
  | "Welfare & Eligibility"
  | "Local Info & Routing"
  | "Language & Voice"
  | "Civic Analytics";

export interface BuiltCivicTool {
  id: string;
  kind: ToolKind;
  title: string;
  summary: string;
  category: ToolCategory;
  targetAudience: string;
  jurisdictionName: string;
  officialPortalUrl?: string;
  appUrl?: string;
  repoUrl?: string;
  apisUsed: string[];
  /** Checklist items when kind === "checklist" */
  checklistItems?: string[];
  feeNote?: string;
  slaNote?: string;
  /** Template text with [Placeholder] tokens when kind === "template" */
  templateBody?: string;
  templateFields?: string[];
  createdAt: string;
  source: "starter" | "user";
  piiVerified: boolean;
}

export interface InnovationChallenge {
  id: string;
  title: string;
  problem: string;
  category: ToolCategory;
  impactArea: string;
  suggestedKind: ToolKind;
  suggestedApis: string[];
  starterHint: string;
}

export interface InnovationProposal {
  id: string;
  title: string;
  problem: string;
  solution: string;
  targetCommunity: string;
  category: ToolCategory;
  openLayers: string[];
  jurisdictionName: string;
  createdAt: string;
  source: "starter" | "user";
  endorsed: boolean;
}

export type WidgetAccent = "blue" | "green" | "saffron" | "slate";

export type WidgetDensity = "compact" | "standard";

export type WidgetBlockType =
  | "notice"
  | "checklist"
  | "lookup"
  | "contacts"
  | "sla_metric"
  | "steps";

export interface WidgetNoticeBlock {
  id: string;
  type: "notice";
  tone: "info" | "advisory" | "deadline";
  heading: string;
  body: string;
}

export interface WidgetChecklistBlock {
  id: string;
  type: "checklist";
  heading: string;
  items: string[];
}

export interface WidgetLookupBlock {
  id: string;
  type: "lookup";
  heading: string;
  defaultQuery: string;
  placeholder: string;
  maxResults: number;
}

export interface WidgetContactItem {
  label: string;
  value: string;
  url?: string;
}

export interface WidgetContactsBlock {
  id: string;
  type: "contacts";
  heading: string;
  items: WidgetContactItem[];
}

export interface WidgetMetricItem {
  label: string;
  value: string;
}

export interface WidgetSlaMetricBlock {
  id: string;
  type: "sla_metric";
  heading: string;
  metrics: WidgetMetricItem[];
}

export interface WidgetStepItem {
  title: string;
  detail: string;
}

export interface WidgetStepsBlock {
  id: string;
  type: "steps";
  heading: string;
  steps: WidgetStepItem[];
}

export type WidgetBlock =
  | WidgetNoticeBlock
  | WidgetChecklistBlock
  | WidgetLookupBlock
  | WidgetContactsBlock
  | WidgetSlaMetricBlock
  | WidgetStepsBlock;

export interface CivicWidget {
  id: string;
  title: string;
  subtitle: string;
  category: ToolCategory;
  jurisdictionName: string;
  accent: WidgetAccent;
  density: WidgetDensity;
  blocks: WidgetBlock[];
  pinnedToStudio: boolean;
  pinnedToHome: boolean;
  createdAt: string;
  source: "starter" | "user";
  piiVerified: boolean;
}

export interface CivicBuilderBundle {
  schema: "sewanadu-builder-bundle/v1";
  exportedAt: string;
  tools: BuiltCivicTool[];
  proposals: InnovationProposal[];
  widgets?: CivicWidget[];
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Document Helper",
  "Grievance & RTI",
  "Welfare & Eligibility",
  "Local Info & Routing",
  "Language & Voice",
  "Civic Analytics",
];

export const OPEN_API_OPTIONS: string[] = [
  "GET /api/public/eseva/services",
  "GET /api/public/eseva/jurisdictions",
  "GET /api/public/eseva/guides",
  "POST /api/public/eseva/civic-analyze",
  "POST /api/public/eseva/translate-batch",
  "GET /api/public/eseva/openapi.json",
];

export const BUILDER_STORAGE_KEY = "sewanadu_civic_builder_v1";

/**
 * Accepts only safe http/https URLs to prevent javascript:/data: links.
 */
export function sanitizeExternalUrl(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * Extracts unique [Placeholder Name] fields from a template body.
 */
export function extractTemplateFields(body: string): string[] {
  const matches = body.matchAll(/\[([A-Za-z0-9 _\-/&()]{2,40})\]/g);
  const seen = new Set<string>();
  const fields: string[] = [];
  for (const m of matches) {
    const name = m[1].trim();
    if (name && !name.toUpperCase().startsWith("REDACTED") && !seen.has(name)) {
      seen.add(name);
      fields.push(name);
    }
  }
  return fields;
}

export const STARTER_TOOLS: BuiltCivicTool[] = [
  {
    id: "starter-aadhaar-camp-checklist",
    kind: "checklist",
    title: "Gram Panchayat Document Camp Checklist",
    summary:
      "Helps rural helpdesk volunteers and families verify all proofs before visiting an Aadhaar or revenue certificate camp.",
    category: "Document Helper",
    targetAudience: "Families, CSC & Panchayat volunteers",
    jurisdictionName: "All India",
    officialPortalUrl: "https://myaadhaar.uidai.gov.in/",
    apisUsed: ["GET /api/public/eseva/services", "POST /api/public/eseva/translate-batch"],
    checklistItems: [
      "Valid Proof of Identity (Voter ID, Passport, PAN, or Gazette photo certificate)",
      "Valid Proof of Address matching current residence (Electricity bill, Ration card, or Bank passbook)",
      "Birth certificate or SSLC marksheet (if updating Date of Birth)",
      "Existing acknowledgement slip if following up on a previous enrolment/update",
      "Keep mobile phone handy for official OTP strictly on the government counter",
    ],
    feeNote: "Demographic update: ₹50 at authorised centre (verify latest UIDAI fee schedule)",
    slaNote: "5–15 days (Demographic) · up to 30 days (Biometric)",
    createdAt: "2026-12-01",
    source: "starter",
    piiVerified: true,
  },
  {
    id: "starter-ward-delay-letter",
    kind: "template",
    title: "Civic Delay & RTSA Follow-Up Letter Generator",
    summary:
      "Generates a polite, anonymous follow-up representation citing statutory turnaround timelines for delayed local civic works or certificates.",
    category: "Grievance & RTI",
    targetAudience: "Residents, RWAs & ward committees",
    jurisdictionName: "All India",
    officialPortalUrl: "https://pgportal.gov.in/",
    apisUsed: ["GET /api/public/eseva/jurisdictions", "POST /api/public/eseva/civic-analyze"],
    templateBody: `To,\nThe Public Grievance / Appellate Officer,\n[Department or Municipal Office],\n[City / District / State]\n\nSubject: Request for status update regarding [Issue or Certificate Name] in [Ward or Locality]\n\nRespected Sir / Madam,\n\nThis is a polite citizen representation highlighting a delay regarding [Issue or Certificate Name] at [Ward or Locality], first noticed or submitted on [Submission Date].\n\nAs per the applicable Citizen Charter / State Right to Public Services Act, the expected resolution window is [Expected SLA Days]. Kindly review the matter and share the current status or expected completion timeline.\n\nNote: Personal identity documents and contact details are kept ready separately for submission strictly on the official government portal.\n\nRespectfully,\nConcerned Resident ([Ward or Locality])`,
    templateFields: [
      "Department or Municipal Office",
      "City / District / State",
      "Issue or Certificate Name",
      "Ward or Locality",
      "Submission Date",
      "Expected SLA Days",
    ],
    createdAt: "2026-12-01",
    source: "starter",
    piiVerified: true,
  },
  {
    id: "starter-rtsa-directory-blueprint",
    kind: "app",
    title: "State RTSA & Jan Sunwai Finder (Reference Blueprint)",
    summary:
      "Sample open-architecture web app showing how to combine SewaNadu's 36-state directory endpoint with local language UI labels.",
    category: "Local Info & Routing",
    targetAudience: "Developers, students & civic NGOs",
    jurisdictionName: "All India",
    officialPortalUrl: "https://pgportal.gov.in/",
    appUrl: "https://sewanadu.in/civic-exchange",
    apisUsed: ["GET /api/public/eseva/jurisdictions", "GET /api/public/eseva/openapi.json"],
    createdAt: "2026-12-01",
    source: "starter",
    piiVerified: true,
  },
];

export const INNOVATION_CHALLENGES: InnovationChallenge[] = [
  {
    id: "challenge-offline-pension-helper",
    title: "Offline-First Pension & Ration Renewal Helper",
    problem:
      "Senior citizens and rural families often travel twice to government offices because one supporting proof or renewal deadline was missed.",
    category: "Welfare & Eligibility",
    impactArea: "Senior citizens & rural households",
    suggestedKind: "checklist",
    suggestedApis: ["GET /api/public/eseva/services", "POST /api/public/eseva/translate-batch"],
    starterHint: "Build a printable checklist covering annual life certificate, ration e-KYC, and DBT bank passbook checks.",
  },
  {
    id: "challenge-land-record-explainer",
    title: "Plain-Language Land Record (7/12, Khatauni, Patta) Explainer",
    problem:
      "State land portals use dense revenue terminology that makes it hard for small farmers and first-time homebuyers to verify ownership or mutation status.",
    category: "Document Helper",
    impactArea: "Farmers & rural landowners",
    suggestedKind: "template",
    suggestedApis: ["GET /api/public/eseva/guides", "GET /api/public/eseva/services"],
    starterHint: "Create a zero-jargon request template or step checklist to apply for certified mutation extracts.",
  },
  {
    id: "challenge-ward-sla-tracker",
    title: "Neighbourhood Streetlight, Water & Drainage SLA Brief",
    problem:
      "Residents notice broken streetlights or blocked drains every day, yet struggle to document them cleanly with the right municipal authority and SLA.",
    category: "Grievance & RTI",
    impactArea: "Urban wards & town panchayats",
    suggestedKind: "template",
    suggestedApis: ["POST /api/public/eseva/civic-analyze", "GET /api/public/eseva/jurisdictions"],
    starterHint: "Draft a structured, PII-free complaint brief ready for Jan Sunwai, municipal portals, or Gram Sabha meetings.",
  },
  {
    id: "challenge-multilingual-rti-audio",
    title: "Regional-Language First-Time RTI Companion",
    problem:
      "Many citizens want to ask transparent questions about local school repairs, road contracts, or ration stock, but hesitate because RTI phrasing feels intimidating.",
    category: "Language & Voice",
    impactArea: "Students, journalists & local communities",
    suggestedKind: "app",
    suggestedApis: ["POST /api/public/eseva/translate-batch", "GET /api/public/eseva/guides"],
    starterHint: "Design a guided mobile or voice-friendly companion that generates clear Section 6(1) queries in local scripts.",
  },
];

export const STARTER_PROPOSALS: InnovationProposal[] = [
  {
    id: "proposal-school-scholarship-calendar",
    title: "State-by-State Scholarship & Exam Document Calendar",
    problem:
      "Students from low-income families frequently miss central and state scholarships because income/caste certificate processing takes 15–30 days.",
    solution:
      "An open tool that reads SewaNadu service SLA timelines and warns students 30 days ahead of scholarship deadlines with a single document checklist.",
    targetCommunity: "School & college students",
    category: "Welfare & Eligibility",
    openLayers: ["GET /api/public/eseva/services", "POST /api/public/eseva/translate-batch"],
    jurisdictionName: "All India",
    createdAt: "2026-12-01",
    source: "starter",
    endorsed: false,
  },
  {
    id: "proposal-hospital-desk-kiosk",
    title: "Low-Bandwidth Clinic & Pharmacy Scheme Desk",
    problem:
      "Patients visiting district hospitals often do not know if they qualify for ABHA ID, Ayushman Bharat PM-JAY, or Jan Aushadhi generic medicine support.",
    solution:
      "A single-screen kiosk app built on SewaNadu's static JSON download that works offline on basic tablets at health centres.",
    targetCommunity: "Patients & public health volunteers",
    category: "Civic Analytics",
    openLayers: ["GET /api/public/eseva/services", "GET /api/public/eseva/guides"],
    jurisdictionName: "All India",
    createdAt: "2026-12-01",
    source: "starter",
    endorsed: false,
  },
];

export const WIDGET_ACCENTS: { id: WidgetAccent; label: string; swatch: string }[] = [
  { id: "blue", label: "Civic Blue", swatch: "bg-public-blue" },
  { id: "green", label: "Service Green", swatch: "bg-[#046A38]" },
  { id: "saffron", label: "Alert Saffron", swatch: "bg-[#C2410C]" },
  { id: "slate", label: "Institutional", swatch: "bg-charcoal-800" },
];

export const WIDGET_BLOCK_META: {
  type: WidgetBlockType;
  label: string;
  description: string;
}[] = [
  {
    type: "notice",
    label: "Civic Notice",
    description: "Advisory banner, office timing, or deadline note",
  },
  {
    type: "sla_metric",
    label: "Fee & SLA Strip",
    description: "Key statutory figures like fee, turnaround, and escalation",
  },
  {
    type: "checklist",
    label: "Action Checklist",
    description: "Tickable document or readiness list with progress count",
  },
  {
    type: "steps",
    label: "Guided Steps",
    description: "Numbered workflow from preparation to submission",
  },
  {
    type: "lookup",
    label: "Live Service Lookup",
    description: "Real-time search connected to SewaNadu's Open API",
  },
  {
    type: "contacts",
    label: "Official Links & Helplines",
    description: "Verified portal links and public toll-free numbers",
  },
];

export function makeWidgetBlockId(prefix: WidgetBlockType): string {
  return `blk-${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createDefaultWidgetBlock(type: WidgetBlockType): WidgetBlock {
  const id = makeWidgetBlockId(type);
  switch (type) {
    case "notice":
      return {
        id,
        type: "notice",
        tone: "info",
        heading: "Public Desk Advisory",
        body: "Carry originals for counter verification only. Never share OTPs or Aadhaar numbers in public forms.",
      };
    case "checklist":
      return {
        id,
        type: "checklist",
        heading: "Documents to Prepare",
        items: [
          "Proof of Identity (Voter ID, Passport, or PAN)",
          "Proof of Address matching current residence",
          "Acknowledgement slip (if following up on an existing request)",
        ],
      };
    case "lookup":
      return {
        id,
        type: "lookup",
        heading: "Search Official Services",
        defaultQuery: "certificate",
        placeholder: "Type service name (e.g., ration, income, passport)...",
        maxResults: 4,
      };
    case "contacts":
      return {
        id,
        type: "contacts",
        heading: "Official Portals & Helplines",
        items: [
          {
            label: "National Portal of India",
            value: "services.india.gov.in",
            url: "https://services.india.gov.in/",
          },
          {
            label: "Central Grievance Desk (CPGRAMS)",
            value: "pgportal.gov.in",
            url: "https://pgportal.gov.in/",
          },
        ],
      };
    case "sla_metric":
      return {
        id,
        type: "sla_metric",
        heading: "Statutory Quick Facts",
        metrics: [
          { label: "Fee Range", value: "₹0 – ₹50" },
          { label: "Expected SLA", value: "15 Days" },
          { label: "Channel", value: "Online / CSC" },
        ],
      };
    case "steps":
      return {
        id,
        type: "steps",
        heading: "How to Proceed",
        steps: [
          {
            title: "Verify checklist",
            detail: "Confirm required proofs and current fee rules on the official portal.",
          },
          {
            title: "Submit on .gov.in",
            detail: "Apply online or at the authorised Gram Panchayat / e-District counter.",
          },
          {
            title: "Track acknowledgement",
            detail: "Keep the reference number safely to track SLA status or file an appeal.",
          },
        ],
      };
  }
}

export const STARTER_WIDGETS: CivicWidget[] = [
  {
    id: "starter-widget-grievance-desk",
    title: "Ward & Panchayat Grievance Quick Desk",
    subtitle:
      "Ready-to-embed citizen helpdesk combining SLA benchmarks, readiness checks, live service lookup, and verified grievance portals.",
    category: "Grievance & RTI",
    jurisdictionName: "All India",
    accent: "blue",
    density: "standard",
    pinnedToStudio: true,
    pinnedToHome: false,
    createdAt: "2026-12-15",
    source: "starter",
    piiVerified: true,
    blocks: [
      {
        id: "blk-w1-notice",
        type: "notice",
        tone: "advisory",
        heading: "Zero Personal Data Notice",
        body: "Use this desk only to prepare your grievance details. Submit personal proofs strictly on official government portals.",
      },
      {
        id: "blk-w1-sla",
        type: "sla_metric",
        heading: "Standard Escalation Benchmarks",
        metrics: [
          { label: "CPGRAMS Ack", value: "Instant" },
          { label: "First Review", value: "15–21 Days" },
          { label: "Filing Fee", value: "Free (₹0)" },
        ],
      },
      {
        id: "blk-w1-steps",
        type: "steps",
        heading: "Three-Step Filing Path",
        steps: [
          {
            title: "Identify the exact locality & department",
            detail: "Note ward number, pole/landmark, and civic category without sharing personal phone numbers in public summaries.",
          },
          {
            title: "Lodge grievance on CPGRAMS or State Jan Sunwai",
            detail: "Attach clear, non-personal photographs of the civic issue where helpful.",
          },
          {
            title: "Escalate if SLA is crossed",
            detail: "Use the acknowledgement number to file an appellate review under your State RTSA portal.",
          },
        ],
      },
      {
        id: "blk-w1-contacts",
        type: "contacts",
        heading: "Verified Grievance Portals",
        items: [
          {
            label: "CPGRAMS National Portal",
            value: "pgportal.gov.in",
            url: "https://pgportal.gov.in/",
          },
          {
            label: "National Consumer Helpline",
            value: "1915 (Toll-Free)",
            url: "https://consumerhelpline.gov.in/",
          },
        ],
      },
    ],
  },
  {
    id: "starter-widget-scheme-counter",
    title: "Village / CSC Service Lookup Counter",
    subtitle:
      "Embeddable live search widget powered directly by SewaNadu's Open API so citizens can discover fees, rules, and portals on any site.",
    category: "Local Info & Routing",
    jurisdictionName: "All India",
    accent: "green",
    density: "compact",
    pinnedToStudio: true,
    pinnedToHome: false,
    createdAt: "2026-12-15",
    source: "starter",
    piiVerified: true,
    blocks: [
      {
        id: "blk-w2-lookup",
        type: "lookup",
        heading: "Instant Public Service Search",
        defaultQuery: "pension",
        placeholder: "Search Aadhaar, ration, pension, income certificate...",
        maxResults: 4,
      },
      {
        id: "blk-w2-check",
        type: "checklist",
        heading: "Counter Visit Quick Check",
        items: [
          "Confirm latest fee chart before paying at an intermediary centre",
          "Always collect a printed acknowledgement receipt",
          "Verify certificate download directly via DigiLocker",
        ],
      },
    ],
  },
  {
    id: "starter-widget-blank-template",
    title: "Blank Civic Widget Canvas",
    subtitle: "Start from an empty canvas and add notice, checklist, step, lookup, SLA, or contact blocks.",
    category: "Document Helper",
    jurisdictionName: "All India",
    accent: "slate",
    density: "standard",
    pinnedToStudio: false,
    pinnedToHome: false,
    createdAt: "2026-12-15",
    source: "starter",
    piiVerified: true,
    blocks: [
      {
        id: "blk-w3-notice",
        type: "notice",
        tone: "info",
        heading: "Welcome to Your Civic Widget",
        body: "Use the Add Block buttons to assemble interactive checklists, live API searches, statutory timelines, and official links.",
      },
    ],
  },
];

export const WIDGET_HOME_EVENT = "sewanadu:widgets-updated";

