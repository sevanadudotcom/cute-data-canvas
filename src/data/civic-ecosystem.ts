export type CivicMarketplaceId =
  | "needs"
  | "ideas"
  | "participation"
  | "action"
  | "accountability";

export type CivicSector =
  | "ROADS_MOBILITY"
  | "WATER_SANITATION"
  | "HEALTHCARE"
  | "EDUCATION"
  | "DIGITAL_SERVICES"
  | "ENVIRONMENT_PARKS"
  | "WELFARE_LIVELIHOOD";

export type GovernanceTier =
  | "MUNICIPAL_LOCAL_BODY"
  | "GRAM_PANCHAYAT"
  | "DISTRICT_ADMINISTRATION"
  | "STATE_DEPARTMENT"
  | "UNION_MINISTRY";

export type CivicStage =
  | "REPORTED"
  | "CONFIRMED"
  | "ROUTED"
  | "ACTION_PLAN"
  | "IN_PROGRESS"
  | "RESOLVED";

export type SourceAttribution = "PUBLIC_ILLUSTRATIVE" | "OFFICIAL_CHANNEL_REF";

export interface CivicNeed {
  id: string;
  title: string;
  description: string;
  sector: CivicSector;
  jurisdictionId: string;
  jurisdictionName: string;
  locality: string;
  responsibleTier: GovernanceTier;
  responsibleAuthority: string;
  officialPortalName: string;
  officialPortalUrl: string;
  statutorySla: string;
  stage: CivicStage;
  confirmations: number;
  groupedReports: number;
  createdAt: string;
  authorityNote?: string;
  actionPlan?: string;
  attribution: SourceAttribution;
  photoPreviewUrl?: string;
}

export interface CivicIdea {
  id: string;
  title: string;
  problemAddressed: string;
  proposal: string;
  sector: CivicSector;
  implementingTier: GovernanceTier;
  feasibilityNote: string;
  stakeholders: string[];
  endorsements: number;
  contributorLabel: string;
  createdAt: string;
  attribution: SourceAttribution;
}

export interface ConsultationSuggestion {
  id: string;
  stance: "SUPPORT_WITH_CHANGES" | "SAFETY_ACCESSIBILITY" | "ALTERNATIVE_DESIGN" | "QUESTION";
  summary: string;
  areaFocus: string;
  createdAt: string;
}

export interface PublicConsultation {
  id: string;
  title: string;
  proposingAuthority: string;
  jurisdictionName: string;
  sector: CivicSector;
  status: "OPEN_FOR_INPUT" | "UNDER_REVIEW" | "DECISION_PUBLISHED" | "IMPLEMENTATION_TRACKED";
  deadline: string;
  proposalSummary: string;
  officialConsultationUrl: string;
  officialConsultationLabel: string;
  publishedReasoning?: string;
  implementationMilestone?: string;
  attribution: SourceAttribution;
  suggestions: ConsultationSuggestion[];
}

export interface ActionGovernanceTierGuide {
  tier: GovernanceTier;
  title: string;
  mandate: string;
  examples: string[];
  officialChannels: { label: string; url: string }[];
  collaborationPathway: string;
}

export interface AccountabilityRecord {
  id: string;
  commitmentTitle: string;
  legalBasis: string;
  authorityLevel: string;
  statutoryDeadline: string;
  escalationPortal: string;
  escalationUrl: string;
  currentBenchmark: string;
  citizenVerificationAction: string;
}

export interface CivicIntelligenceReport {
  sector: CivicSector;
  responsibleTier: GovernanceTier;
  responsibleAuthority: string;
  applicableCharter: string;
  statutorySla: string;
  recommendedPortalName: string;
  recommendedPortalUrl: string;
  recommendedActionStep: string;
  suggestedIdeaAngle: string;
  privacySanitized: boolean;
  privacyWarnings: string[];
  sanitizedSummary: string;
  analysisMode: "ai" | "rules";
}

export const CIVIC_SECTOR_LABELS: Record<CivicSector, string> = {
  ROADS_MOBILITY: "Roads & Mobility",
  WATER_SANITATION: "Water & Sanitation",
  HEALTHCARE: "Primary Healthcare",
  EDUCATION: "Schools & Skill Centres",
  DIGITAL_SERVICES: "Certificates & e-Governance",
  ENVIRONMENT_PARKS: "Parks & Public Spaces",
  WELFARE_LIVELIHOOD: "Welfare & Livelihood",
};

export const GOVERNANCE_TIER_LABELS: Record<GovernanceTier, string> = {
  MUNICIPAL_LOCAL_BODY: "Municipal Corporation / Nagar Panchayat",
  GRAM_PANCHAYAT: "Gram Panchayat / Block Samiti",
  DISTRICT_ADMINISTRATION: "District Collectorate / Sub-Divisional Office",
  STATE_DEPARTMENT: "State Government Department",
  UNION_MINISTRY: "Central Ministry / Statutory Authority",
};

export const CIVIC_STAGE_META: Record<
  CivicStage,
  { label: string; step: number; description: string }
> = {
  REPORTED: {
    label: "Reported",
    step: 1,
    description: "Privacy-checked civic issue drafted by a resident.",
  },
  CONFIRMED: {
    label: "Confirmed Locally",
    step: 2,
    description: "Multiple residents verified the same ground reality.",
  },
  ROUTED: {
    label: "Official Channel Mapped",
    step: 3,
    description: "Matched to the designated authority tier and .gov.in portal.",
  },
  ACTION_PLAN: {
    label: "Action Plan Published",
    step: 4,
    description: "Departmental scope, inspection note, or timeline recorded.",
  },
  IN_PROGRESS: {
    label: "Work In Progress",
    step: 5,
    description: "Field rectification or administrative review underway.",
  },
  RESOLVED: {
    label: "Outcome Recorded",
    step: 6,
    description: "Resolution verified or escalated under RTSA / RTI Act 2005.",
  },
};

export const EXCHANGE_MATRIX = [
  {
    dimension: "Information",
    citizenContributes: "Local ground realities, damaged infrastructure locations, and service bottlenecks.",
    governmentContributes: "Verified circulars, official .gov.in links, statutory eligibility, and schedules.",
  },
  {
    dimension: "Needs",
    citizenContributes: "Prioritized community demands, repeated ward-level complaints, and access gaps.",
    governmentContributes: "Targeted public schemes, repair allocations, and administrative interventions.",
  },
  {
    dimension: "Ideas",
    citizenContributes: "Practical neighborhood fixes, accessibility inputs, and domain-expert proposals.",
    governmentContributes: "Technical feasibility notes, pilot clearances, and published design revisions.",
  },
  {
    dimension: "Participation",
    citizenContributes: "Structured opinions on parks, transport routes, budgets, and service design.",
    governmentContributes: "Pre-implementation consultations, public hearings, and reasoning summaries.",
  },
  {
    dimension: "Accountability",
    citizenContributes: "Follow-up status checks, RTSA escalation notices, and Section 6(1) RTI requests.",
    governmentContributes: "Published action plans, response SLAs, inspection logs, and completion proof.",
  },
];

export const PLATFORM_LEVELS = [
  {
    level: "Level 1 — Active Launch",
    title: "Citizen–Government Communication & Routing",
    summary:
      "Privacy-safe civic issue drafting, AI-assisted authority tier matching, verified .gov.in portal routing, statutory SLA transparency, and RTI follow-up tools.",
    activeNow: true,
  },
  {
    level: "Level 2 — Structured Participation",
    title: "Consultations, Proposals & Priority Grouping",
    summary:
      "Structured neighborhood consultations (parks, roads, e-District usability), community confirmation of shared local issues, and feasibility idea exchange.",
    activeNow: true,
  },
  {
    level: "Level 3 — Open Civic Ecosystem",
    title: "Verified Institutional Two-Way Collaboration",
    summary:
      "API-ready data structures enabling willing municipal bodies, Gram Panchayats, RWAs, and civil engineers to publish verified responses alongside citizen voices.",
    activeNow: false,
  },
];

export function sanitizeCivicText(raw: string): {
  cleaned: string;
  warnings: string[];
  hadPii: boolean;
} {
  const warnings: string[] = [];
  let cleaned = raw;

  // Mask email addresses
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(cleaned)) {
    cleaned = cleaned.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[REDACTED-EMAIL]");
    warnings.push("Email address removed to protect citizen privacy.");
  }

  // Mask Aadhaar-like 12-digit sequences (spaced or unspaced)
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(cleaned)) {
    cleaned = cleaned.replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[REDACTED-ID]");
    warnings.push("12-digit ID pattern removed automatically.");
  }

  // Mask Indian 10-digit mobile numbers
  if (/(?:\+91[\s-]?)?\b[6-9]\d{9}\b/.test(cleaned)) {
    cleaned = cleaned.replace(/(?:\+91[\s-]?)?\b[6-9]\d{9}\b/g, "[REDACTED-PHONE]");
    warnings.push("Mobile number removed for zero-PII protection.");
  }

  // Mask PAN card pattern
  if (/\b[A-Z]{5}\d{4}[A-Z]\b/.test(cleaned)) {
    cleaned = cleaned.replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, "[REDACTED-PAN]");
    warnings.push("PAN identifier pattern removed.");
  }

  return {
    cleaned,
    warnings,
    hadPii: warnings.length > 0,
  };
}

export function classifyCivicInputLocally(
  text: string,
  jurisdictionName = "All India / State Level",
  preferredSector?: CivicSector,
): CivicIntelligenceReport {
  const lower = text.toLowerCase();
  const privacy = sanitizeCivicText(text);

  let sector: CivicSector = preferredSector || "ROADS_MOBILITY";
  if (!preferredSector) {
    if (/(road|pothole|street|light|footpath|traffic|bus|drain|culvert|bridge)/.test(lower)) {
      sector = "ROADS_MOBILITY";
    } else if (/(water|sewage|garbage|waste|sanitation|toilet|pipe|tank|borewell)/.test(lower)) {
      sector = "WATER_SANITATION";
    } else if (/(hospital|clinic|phc|doctor|medicine|health|ambulance|ayushman)/.test(lower)) {
      sector = "HEALTHCARE";
    } else if (/(school|teacher|college|scholarship|hostel|anganwadi|classroom)/.test(lower)) {
      sector = "EDUCATION";
    } else if (/(park|tree|garden|playground|lake|pollution|noise|green)/.test(lower)) {
      sector = "ENVIRONMENT_PARKS";
    } else if (/(pension|ration|kisan|subsidy|dbt|allowance|housing|labour)/.test(lower)) {
      sector = "WELFARE_LIVELIHOOD";
    } else if (/(certificate|aadhaar|pan|passport|edistrict|portal|caste|income|mutation|land)/.test(lower)) {
      sector = "DIGITAL_SERVICES";
    }
  }

  let responsibleTier: GovernanceTier = "MUNICIPAL_LOCAL_BODY";
  let responsibleAuthority = `Municipal Corporation / Urban Local Body (${jurisdictionName})`;
  let applicableCharter = "State Municipal Act & Public Service Delivery Charter";
  let statutorySla = "7 to 15 working days (urban civic grievance norms)";
  let recommendedPortalName = "CPGRAMS & State Municipal Public Grievance Portal";
  let recommendedPortalUrl = "https://pgportal.gov.in/";
  let recommendedActionStep =
    "Capture ward number, landmark, and hazard severity without personal phone details, then log on the municipal portal or CPGRAMS.";
  let suggestedIdeaAngle =
    "Cluster repeated ward-level complaints with geo-landmarks so municipal engineering teams can schedule batch road or drain repairs.";

  if (/village|panchayat|gram|block|rural|mandi/.test(lower)) {
    responsibleTier = "GRAM_PANCHAYAT";
    responsibleAuthority = `Gram Panchayat & Block Development Office (${jurisdictionName})`;
    applicableCharter = "Panchayati Raj Citizen Charter & Gram Sabha Accountability Norms";
    statutorySla = "15 to 30 days under State Public Service Guarantee rules";
    recommendedPortalName = "eGramSwaraj & State Panchayati Raj Portal";
    recommendedPortalUrl = "https://egramswaraj.gov.in/";
    recommendedActionStep =
      "Place the need on the Gram Sabha agenda and record an official grievance reference via the State Jan Sunwai / CPGRAMS gateway.";
    suggestedIdeaAngle =
      "Publish village-wise work estimates and completion photos on the Gram Panchayat notice board and eGramSwaraj portal.";
  } else if (sector === "HEALTHCARE") {
    responsibleTier = "STATE_DEPARTMENT";
    responsibleAuthority = `District Chief Medical Officer & State Health Directorate (${jurisdictionName})`;
    applicableCharter = "Indian Public Health Standards (IPHS) & Clinical Establishment Norms";
    statutorySla = "48 hours for essential drug/emergency shortfalls; 15 days for facility audits";
    recommendedPortalName = "CPGRAMS / National Health Authority Grievance Portal";
    recommendedPortalUrl = "https://pgportal.gov.in/";
    recommendedActionStep =
      "Cite the exact PHC/CHC facility name and missing diagnostic or medicine category when escalating to the District Health Society.";
    suggestedIdeaAngle =
      "Establish a weekly public stock-availability board outside every PHC linked to the state drug procurement portal.";
  } else if (sector === "EDUCATION") {
    responsibleTier = "STATE_DEPARTMENT";
    responsibleAuthority = `District Education Officer / Department of School Education (${jurisdictionName})`;
    applicableCharter = "Right of Children to Free and Compulsory Education (RTE) Act, 2009";
    statutorySla = "15 to 30 days under State Education Grievance Redressal Rules";
    recommendedPortalName = "National Scholarship & Samagra Shiksha Portals";
    recommendedPortalUrl = "https://dsel.education.gov.in/";
    recommendedActionStep =
      "Include the UDISE school code or scholarship scheme name in your written representation to the Block/District Education Officer.";
    suggestedIdeaAngle =
      "Coordinate School Management Committee (SMC) quarterly infrastructure checklists with local engineers and parents.";
  } else if (sector === "DIGITAL_SERVICES") {
    responsibleTier = "DISTRICT_ADMINISTRATION";
    responsibleAuthority = `District e-Governance Society / Tehsildar / Central Nodal Agency (${jurisdictionName})`;
    applicableCharter = "State Right to Public Services Act (RTSA) / Citizen Charter";
    statutorySla = "7 to 30 statutory days (with right to First Appeal on delay)";
    recommendedPortalName = "National Government Services Portal & CPGRAMS";
    recommendedPortalUrl = "https://services.india.gov.in/";
    recommendedActionStep =
      "Use SewaNadu's document checklist first, then submit directly on the official .gov.in portal or escalate overdue ARNs via CPGRAMS or RTI.";
    suggestedIdeaAngle =
      "Publish automatic application bottleneck alerts when any Tehsil or e-District queue crosses 80% of its statutory RTSA SLA.";
  } else if (sector === "ENVIRONMENT_PARKS") {
    responsibleTier = "MUNICIPAL_LOCAL_BODY";
    responsibleAuthority = `Horticulture & Urban Planning Wing, Local Body (${jurisdictionName})`;
    applicableCharter = "AMRUT Green Space Guidelines & Urban Local Body Bye-Laws";
    statutorySla = "21 to 45 days for public consultation & maintenance works";
    recommendedPortalName = "MyGov India Citizen Consultation Platform";
    recommendedPortalUrl = "https://www.mygov.in/";
    recommendedActionStep =
      "Submit structured design, lighting, and wheelchair-accessibility suggestions before tender finalization.";
    suggestedIdeaAngle =
      "Form a neighborhood park stewardship group with senior citizens and schools for transparent quarterly upkeep audits.";
  } else if (sector === "WELFARE_LIVELIHOOD") {
    responsibleTier = "UNION_MINISTRY";
    responsibleAuthority = `Central / State Welfare & DBT Nodal Directorate (${jurisdictionName})`;
    applicableCharter = "NFSA / DBT Citizen Charter & Social Audit Rules";
    statutorySla = "15 to 30 days for beneficiary grievance disposal";
    recommendedPortalName = "CPGRAMS Central Grievance Redressal Portal";
    recommendedPortalUrl = "https://pgportal.gov.in/";
    recommendedActionStep =
      "Verify DBT NPCI bank-seeding status without sharing Aadhaar numbers publicly, and escalate rejected welfare claims via official grievance desks.";
    suggestedIdeaAngle =
      "Run monthly ward-level verification clinics where citizens check DBT mapping readiness before disbursement cycles.";
  }

  return {
    sector,
    responsibleTier,
    responsibleAuthority,
    applicableCharter,
    statutorySla,
    recommendedPortalName,
    recommendedPortalUrl,
    recommendedActionStep,
    suggestedIdeaAngle,
    privacySanitized: privacy.hadPii,
    privacyWarnings: privacy.warnings,
    sanitizedSummary: privacy.cleaned.trim() || "Public civic priority summary.",
    analysisMode: "rules",
  };
}

export const INITIAL_CIVIC_NEEDS: CivicNeed[] = [
  {
    id: "need-town-road-drain",
    title: "Damaged arterial road & open storm drain near Bus Stand Ward-4",
    description:
      "Deep waterlogged potholes along a 350-metre stretch near the town bus stand create daily hazards for school buses, two-wheelers, and pedestrians after rain.",
    sector: "ROADS_MOBILITY",
    jurisdictionId: "karnataka",
    jurisdictionName: "Karnataka",
    locality: "Ward 4 · Municipal Bus Stand Stretch (Illustrative Case)",
    responsibleTier: "MUNICIPAL_LOCAL_BODY",
    responsibleAuthority: "City Municipal Council — Engineering & Works Wing",
    officialPortalName: "Karnataka Integrated Public Grievance Redressal (iPGRS)",
    officialPortalUrl: "https://ipgrs.karnataka.gov.in/",
    statutorySla: "15 working days under Municipal Citizen Charter (Sakala norms)",
    stage: "ACTION_PLAN",
    confirmations: 42,
    groupedReports: 7,
    createdAt: "2026-12-08",
    authorityNote:
      "Template workflow showing how 7 similar local complaints cluster into one municipal corridor work item.",
    actionPlan:
      "1. Drain desilting & camber correction · 2. Cold-mix pothole patching before asphalt resurfacing · 3. Post-work photo verification.",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
  {
    id: "need-phc-diagnostics",
    title: "Evening lab sample collection & basic diagnostic timing gap at Rural PHC",
    description:
      "Working agricultural and daily-wage residents struggle to reach Primary Health Centres before 11 AM for routine blood and fever panel tests.",
    sector: "HEALTHCARE",
    jurisdictionId: "uttar-pradesh",
    jurisdictionName: "Uttar Pradesh",
    locality: "Block Primary Health Centre (Illustrative Case)",
    responsibleTier: "STATE_DEPARTMENT",
    responsibleAuthority: "Chief Medical Officer & National Health Mission State Unit",
    officialPortalName: "CPGRAMS Central & State Grievance Gateway",
    officialPortalUrl: "https://pgportal.gov.in/",
    statutorySla: "15 days under Public Health Service Charter",
    stage: "ROUTED",
    confirmations: 29,
    groupedReports: 5,
    createdAt: "2026-12-10",
    actionPlan:
      "Mapped to District Health Society review and staggered sample-drop window proposal.",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
  {
    id: "need-edistrict-rtsa-delay",
    title: "Delayed Income & Caste Certificate verification beyond 15-day RTSA window",
    description:
      "Scholarship and college admission applicants face bottlenecks when Tehsil field verification stalls beyond notified state service-guarantee timelines.",
    sector: "DIGITAL_SERVICES",
    jurisdictionId: "maharashtra",
    jurisdictionName: "Maharashtra",
    locality: "Taluka e-District Queue (Illustrative Case)",
    responsibleTier: "DISTRICT_ADMINISTRATION",
    responsibleAuthority: "Sub-Divisional Officer (SDO) / Tehsildar — Aaple Sarkar",
    officialPortalName: "Aaple Sarkar RTSA & CPGRAMS Portal",
    officialPortalUrl: "https://aaplesarkar.mahaonline.gov.in/",
    statutorySla: "15 days statutory guarantee under Maharashtra RTS Act 2015",
    stage: "CONFIRMED",
    confirmations: 64,
    groupedReports: 11,
    createdAt: "2026-12-11",
    actionPlan:
      "If SLA expires, citizens can file a First Appeal under State RTSA or seek status via RTI Section 6(1).",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
  {
    id: "need-panchayat-water-tap",
    title: "Irregular Jal Jeevan tap pressure & valve leakage in Gram Panchayat Cluster",
    description:
      "Tail-end households receive low-pressure water twice a week due to an uncalibrated main distribution valve and broken standpost.",
    sector: "WATER_SANITATION",
    jurisdictionId: "tamil-nadu",
    jurisdictionName: "Tamil Nadu",
    locality: "Panchayat Union Ward 2 (Illustrative Case)",
    responsibleTier: "GRAM_PANCHAYAT",
    responsibleAuthority: "Gram Panchayat Water Committee & Rural Water Supply Dept",
    officialPortalName: "Tamil Nadu Chief Minister's Cell / Mudhalvarin Mugavari",
    officialPortalUrl: "https://cmhelpline.tnega.org/",
    statutorySla: "7 to 14 days for pipeline leak rectification",
    stage: "IN_PROGRESS",
    confirmations: 35,
    groupedReports: 4,
    createdAt: "2026-12-06",
    actionPlan:
      "Valve pressure inspection scheduled alongside Village Water & Sanitation Committee (VWSC) audit.",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
];

export const INITIAL_CIVIC_IDEAS: CivicIdea[] = [
  {
    id: "idea-ward-road-audit",
    title: "Batch Ward Road Repairs Using Clustered Citizen Geo-Pins & Pre/Post Photos",
    problemAddressed:
      "Individual pothole complaints are often closed prematurely or patched inconsistently across adjacent streets.",
    proposal:
      "Group nearby resident reports within a 500-metre corridor into a single municipal work order requiring before-and-after daylight photos before marking Resolved.",
    sector: "ROADS_MOBILITY",
    implementingTier: "MUNICIPAL_LOCAL_BODY",
    feasibilityNote:
      "Zero new hardware needed; uses existing municipal junior engineer site visits and Ward Sabha checklists.",
    stakeholders: ["Residents", "Municipal Engineers", "School Transport Associations"],
    endorsements: 51,
    contributorLabel: "Civic Infrastructure Working Note",
    createdAt: "2026-12-09",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
  {
    id: "idea-senior-doorstep-kyc",
    title: "Monthly Panchayat & Ward Camp for Senior Citizen Jeevan Pramaan & DBT Checks",
    problemAddressed:
      "Elderly pensioners and rural citizens frequently make multiple failed trips over biometric mismatches and bank-Aadhaar seeding errors.",
    proposal:
      "Host a predictable first-Saturday half-day camp at every Gram Panchayat / Municipal Ward office combining DigiLocker, NPCI DBT check, and FaceRD authentication.",
    sector: "WELFARE_LIVELIHOOD",
    implementingTier: "GRAM_PANCHAYAT",
    feasibilityNote:
      "Aligns existing VLE, Bank Mitra, and Panchayat Secretary schedules without extra agency costs.",
    stakeholders: ["Senior Citizens", "Gram Panchayats", "Lead District Banks"],
    endorsements: 73,
    contributorLabel: "Welfare Delivery Design Proposal",
    createdAt: "2026-12-07",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
  {
    id: "idea-phc-display-board",
    title: "Public Essential-Medicine & Lab Availability Board Outside Every Primary Health Centre",
    problemAddressed:
      "Patients travel long distances unaware that a reagent or medicine is temporarily out of stock.",
    proposal:
      "Maintain a simple daily chalk/print status board at the PHC gate synced with the state drug supply dashboard and nearest Jan Aushadhi Kendra alternative.",
    sector: "HEALTHCARE",
    implementingTier: "STATE_DEPARTMENT",
    feasibilityNote:
      "High transparency impact at negligible cost; reduces wasted patient travel and private out-of-pocket spending.",
    stakeholders: ["Patients", "PHC Medical Officers", "Jan Aushadhi Kendras"],
    endorsements: 46,
    contributorLabel: "Public Health Access Note",
    createdAt: "2026-12-05",
    attribution: "PUBLIC_ILLUSTRATIVE",
  },
];

export const INITIAL_CONSULTATIONS: PublicConsultation[] = [
  {
    id: "consult-public-park",
    title: "Neighborhood Public Park & Barrier-Free Walking Track Redesign (Consultation Template)",
    proposingAuthority: "Municipal Parks & Urban Planning Wing (Illustrative Proposal Model)",
    jurisdictionName: "Urban Local Body Model · Pan-India",
    sector: "ENVIRONMENT_PARKS",
    status: "OPEN_FOR_INPUT",
    deadline: "Open Citizen Draft Exercise",
    proposalSummary:
      "Proposed layout converts a 1.8-acre unmaintained municipal plot into a neighborhood park featuring a 400m walking loop, shaded senior citizen seating, rainwater percolation pits, solar LED lighting, and an enclosed children's play area.",
    officialConsultationUrl: "https://www.mygov.in/",
    officialConsultationLabel: "Browse Live National Consultations on MyGov.in",
    publishedReasoning:
      "Demonstrates the 6-step two-way consultation lifecycle: Proposal -> Resident Discussion -> Design Suggestions -> Feedback Aggregation -> Published Reasoning -> Implementation Monitoring.",
    implementationMilestone:
      "Phase 1: Soil drainage & perimeter fencing check · Phase 2: Accessible ramp & solar lighting tender.",
    attribution: "PUBLIC_ILLUSTRATIVE",
    suggestions: [
      {
        id: "cs-1",
        stance: "SAFETY_ACCESSIBILITY",
        summary:
          "Ensure zero-step 1:12 gradient ramps at all gates and tactile paving along the outer loop for wheelchair and visually impaired visitors.",
        areaFocus: "Universal Accessibility",
        createdAt: "2026-12-09",
      },
      {
        id: "cs-2",
        stance: "SUPPORT_WITH_CHANGES",
        summary:
          "Plant native shade trees (Neem, Peepal, Jamun) rather than ornamental lawns to reduce summer water consumption.",
        areaFocus: "Water Conservation & Shade",
        createdAt: "2026-12-10",
      },
      {
        id: "cs-3",
        stance: "QUESTION",
        summary:
          "Who will inspect park gate timings and solar floodlight maintenance once construction finishes?",
        areaFocus: "Post-Handover Accountability",
        createdAt: "2026-12-11",
      },
    ],
  },
  {
    id: "consult-edistrict-multilingual",
    title: "11-Language Form Simplification & SMS Status Standard for State e-District Portals",
    proposingAuthority: "Citizen Usability & Digital Public Infrastructure Discussion Model",
    jurisdictionName: "All 28 States & 8 Union Territories",
    sector: "DIGITAL_SERVICES",
    status: "DECISION_PUBLISHED",
    deadline: "Continuous Public Review",
    proposalSummary:
      "Consultation on making income, caste, and residence application forms readable in regional mother tongues with plain-language deficiency alerts instead of cryptic rejection codes.",
    officialConsultationUrl: "https://www.mygov.in/group/digital-india/",
    officialConsultationLabel: "Digital India Engagement on MyGov.in",
    publishedReasoning:
      "Citizens overwhelmingly requested clear pre-submission document checklists and exact deficiency reasons in local languages so applications are not rejected for minor omissions.",
    implementationMilestone:
      "SewaNadu embeds 11-language checklists across 1,093 services as an open citizen reference layer.",
    attribution: "PUBLIC_ILLUSTRATIVE",
    suggestions: [
      {
        id: "cs-4",
        stance: "SUPPORT_WITH_CHANGES",
        summary:
          "Show exact RTSA officer designation and First Appellate Officer link right inside rejection or hold notices.",
        areaFocus: "Appeals Clarity",
        createdAt: "2026-12-04",
      },
    ],
  },
];

export const ACTION_TIERS: ActionGovernanceTierGuide[] = [
  {
    tier: "MUNICIPAL_LOCAL_BODY",
    title: "Tier 1A · Urban Local Bodies (Municipal Corporations / Councils)",
    mandate:
      "Town roads, streetlights, solid waste, stormwater drains, municipal parks, birth/death registration, and building permissions.",
    examples: [
      "Pothole & street lighting clusters",
      "Public park design & upkeep",
      "Drain desilting & waterlogging",
    ],
    officialChannels: [
      { label: "CPGRAMS Municipal Escalation", url: "https://pgportal.gov.in/" },
      { label: "Swachhata Urban Grievance", url: "https://swachh.city/" },
    ],
    collaborationPathway:
      "Residents + RWAs + Ward Engineers verify work orders and post-completion site status.",
  },
  {
    tier: "GRAM_PANCHAYAT",
    title: "Tier 1B · Rural Local Governance (Gram Panchayats & Block Samitis)",
    mandate:
      "Village roads, rural drinking water (JJM), street solar lamps, sanitation, MGNREGS asset selection, and Gram Sabha priorities.",
    examples: [
      "Tap water pressure & valve repairs",
      "Village drainage & school approach roads",
      "Gram Sabha social audits",
    ],
    officialChannels: [
      { label: "eGramSwaraj Citizen Portal", url: "https://egramswaraj.gov.in/" },
      { label: "Meri Panchayat Official Portal", url: "https://www.panchayat.gov.in/" },
    ],
    collaborationPathway:
      "Villagers + VWSC committees + Panchayat Secretaries track sanctioned works openly.",
  },
  {
    tier: "DISTRICT_ADMINISTRATION",
    title: "Tier 2 · District Collectorate, SDO & Tehsil Administration",
    mandate:
      "Income/caste/domicile certificates, land mutation (7/12, Khasra/Khatauni), disaster relief, and enforcement of State RTSA timelines.",
    examples: [
      "Overdue e-District certificate appeals",
      "Land boundary & mutation delays",
      "District grievance camps (Jan Sunwai)",
    ],
    officialChannels: [
      { label: "National Portal State Directory", url: "https://www.india.gov.in/my-government/state-union-territories-portals" },
      { label: "DigiLocker Official Repository", url: "https://www.digilocker.gov.in/" },
    ],
    collaborationPathway:
      "Applicants prepare verified checklists beforehand, reducing Tehsil back-and-forth.",
  },
  {
    tier: "UNION_MINISTRY",
    title: "Tier 3 · Central Ministries, Statutory Commissions & National Platforms",
    mandate:
      "Aadhaar (UIDAI), PAN (Income Tax), Passport (MEA), Parivahan (MoRTH), PM-Kisan, PM-JAY, RTI Online, and CPGRAMS oversight.",
    examples: [
      "Cross-state DBT or Aadhaar-NPCI issues",
      "Central Ministry CPGRAMS appeals",
      "Section 6(1) RTI transparency requests",
    ],
    officialChannels: [
      { label: "CPGRAMS Central Redressal", url: "https://pgportal.gov.in/" },
      { label: "RTI Online Central Portal", url: "https://rtionline.gov.in/" },
      { label: "MyGov Citizen Engagement", url: "https://www.mygov.in/" },
    ],
    collaborationPathway:
      "Citizens, domain experts, and institutions co-shape policy consultations and benchmark delivery.",
  },
];

export const ACCOUNTABILITY_COMMITMENTS: AccountabilityRecord[] = [
  {
    id: "acc-cpgrams",
    commitmentTitle: "Centralized Public Grievance Disposal SLA",
    legalBasis: "DARPG Central Grievance Guidelines",
    authorityLevel: "Central Ministries & Associated State Nodes",
    statutoryDeadline: "21 to 30 calendar days target disposal",
    escalationPortal: "pgportal.gov.in (CPGRAMS)",
    escalationUrl: "https://pgportal.gov.in/",
    currentBenchmark: "Written reasoned disposal + citizen feedback rating option",
    citizenVerificationAction: "Keep official registration number ready and check portal directly.",
  },
  {
    id: "acc-rtsa",
    commitmentTitle: "State Right to Public Services Guarantee (RTSA)",
    legalBasis: "State Public Service Guarantee Acts (Sakala / Aaple Sarkar / Lok Seva Guarantee)",
    authorityLevel: "District Tehsildar, SDO & Municipal Designated Officers",
    statutoryDeadline: "7 to 30 days depending on notified certificate/service",
    escalationPortal: "State RTS / e-District First Appellate Authority",
    escalationUrl: "https://services.india.gov.in/",
    currentBenchmark: "Provision for First & Second Appeal and compensatory penalties on delay",
    citizenVerificationAction: "Count working days from ARN receipt; file First Appeal if overdue.",
  },
  {
    id: "acc-rti",
    commitmentTitle: "Mandatory Public Record Disclosure & Action-Taken Replies",
    legalBasis: "Right to Information Act, 2005 (Sections 6(1), 7(1), 19(1), 20)",
    authorityLevel: "CPIO / SPIO of any Public Authority",
    statutoryDeadline: "30 days standard · 48 hours for life & personal liberty",
    escalationPortal: "rtionline.gov.in & Central/State Information Commissions",
    escalationUrl: "https://rtionline.gov.in/",
    currentBenchmark: "₹10 statutory fee (₹0 for BPL); up to ₹250/day penalty on willful refusal",
    citizenVerificationAction: "Draft an anonymous Section 6(1) follow-up using SewaNadu's RTI tool.",
  },
];
