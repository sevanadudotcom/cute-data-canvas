import React, { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Landmark,
  Lightbulb,
  MapPin,
  MessageSquarePlus,
  Printer,
  RefreshCw,
  Scale,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  Upload,
} from "lucide-react";
import { JURISDICTIONS } from "@/services-data";
import { getApiUrl } from "@/lib/api";
import { getCivicStrings } from "@/data/civic-i18n";
import CivicBriefPrint from "@/components/CivicBriefPrint";
import StateGrievanceDirectorySection from "@/components/StateGrievanceDirectorySection";
import {
  ACCOUNTABILITY_COMMITMENTS,
  ACTION_TIERS,
  CIVIC_SECTOR_LABELS,
  CIVIC_STAGE_META,
  classifyCivicInputLocally,
  EXCHANGE_MATRIX,
  GOVERNANCE_TIER_LABELS,
  INITIAL_CIVIC_IDEAS,
  INITIAL_CIVIC_NEEDS,
  INITIAL_CONSULTATIONS,
  PLATFORM_LEVELS,
  sanitizeCivicText,
  type CivicIdea,
  type CivicIntelligenceReport,
  type CivicMarketplaceId,
  type CivicNeed,
  type CivicSector,
  type CivicStage,
  type ConsultationSuggestion,
  type GovernanceTier,
  type PublicConsultation,
} from "@/data/civic-ecosystem";

interface CivicInteractionHubProps {
  language?: string;
  citizenState?: string;
  initialMarketplace?: CivicMarketplaceId;
  onMarketplaceChange?: (marketplace: CivicMarketplaceId) => void;
  triggerToast?: (msg: string, type?: "success" | "info" | "error") => void;
}

const STORAGE_KEYS = {
  needs: "sewanadu_civic_needs_v1",
  ideas: "sewanadu_civic_ideas_v1",
  consultations: "sewanadu_civic_consultations_v1",
  confirmedIds: "sewanadu_civic_confirmed_v1",
  endorsedIds: "sewanadu_civic_endorsed_v1",
};

const STAGE_SEQUENCE: CivicStage[] = [
  "REPORTED",
  "CONFIRMED",
  "ROUTED",
  "ACTION_PLAN",
  "IN_PROGRESS",
  "RESOLVED",
];

const STANCE_LABELS: Record<ConsultationSuggestion["stance"], string> = {
  SUPPORT_WITH_CHANGES: "Support with Revisions",
  SAFETY_ACCESSIBILITY: "Safety & Accessibility",
  ALTERNATIVE_DESIGN: "Alternative Proposal",
  QUESTION: "Clarifying Question",
};

export default function CivicInteractionHub({
  language = "en",
  citizenState,
  initialMarketplace = "needs",
  onMarketplaceChange,
  triggerToast,
}: CivicInteractionHubProps) {
  const s = useMemo(() => getCivicStrings(language), [language]);
  const [printNeed, setPrintNeed] = useState<CivicNeed | null>(null);

  const [activeMarketplace, setActiveMarketplace] =
    useState<CivicMarketplaceId>(initialMarketplace);

  // Sync if caller overrides initialMarketplace
  useEffect(() => {
    setActiveMarketplace(initialMarketplace);
  }, [initialMarketplace]);

  // Clean up printing class after browser print dialog closes
  useEffect(() => {
    const handleAfterPrint = () => {
      document.body.classList.remove("printing-prep-sheet");
      setPrintNeed(null);
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => window.removeEventListener("afterprint", handleAfterPrint);
  }, []);

  const switchMarketplace = (next: CivicMarketplaceId) => {
    setActiveMarketplace(next);
    onMarketplaceChange?.(next);
  };

  // Device-local persistence (Zero server DB, Zero PII collection)
  const [needs, setNeeds] = useState<CivicNeed[]>(INITIAL_CIVIC_NEEDS);
  const [ideas, setIdeas] = useState<CivicIdea[]>(INITIAL_CIVIC_IDEAS);
  const [consultations, setConsultations] =
    useState<PublicConsultation[]>(INITIAL_CONSULTATIONS);
  const [confirmedNeedIds, setConfirmedNeedIds] = useState<string[]>([]);
  const [endorsedIdeaIds, setEndorsedIdeaIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedNeeds = localStorage.getItem(STORAGE_KEYS.needs);
      if (savedNeeds) {
        const parsed = JSON.parse(savedNeeds);
        if (Array.isArray(parsed) && parsed.length > 0) setNeeds(parsed);
      }
      const savedIdeas = localStorage.getItem(STORAGE_KEYS.ideas);
      if (savedIdeas) {
        const parsed = JSON.parse(savedIdeas);
        if (Array.isArray(parsed) && parsed.length > 0) setIdeas(parsed);
      }
      const savedConsults = localStorage.getItem(STORAGE_KEYS.consultations);
      if (savedConsults) {
        const parsed = JSON.parse(savedConsults);
        if (Array.isArray(parsed) && parsed.length > 0) setConsultations(parsed);
      }
      const savedConfirmed = localStorage.getItem(STORAGE_KEYS.confirmedIds);
      if (savedConfirmed) {
        const parsed = JSON.parse(savedConfirmed);
        if (Array.isArray(parsed)) setConfirmedNeedIds(parsed);
      }
      const savedEndorsed = localStorage.getItem(STORAGE_KEYS.endorsedIds);
      if (savedEndorsed) {
        const parsed = JSON.parse(savedEndorsed);
        if (Array.isArray(parsed)) setEndorsedIdeaIds(parsed);
      }
    } catch {
      // Fallback cleanly to seeded civic models
    }
  }, []);

  const persistNeeds = (next: CivicNeed[]) => {
    setNeeds(next);
    try {
      localStorage.setItem(STORAGE_KEYS.needs, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const persistIdeas = (next: CivicIdea[]) => {
    setIdeas(next);
    try {
      localStorage.setItem(STORAGE_KEYS.ideas, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  const persistConsultations = (next: PublicConsultation[]) => {
    setConsultations(next);
    try {
      localStorage.setItem(STORAGE_KEYS.consultations, JSON.stringify(next));
    } catch {
      // ignore storage quota
    }
  };

  // Needs Marketplace state & composer
  const [needSectorFilter, setNeedSectorFilter] = useState<"ALL" | CivicSector>("ALL");
  const [needJurisdictionFilter, setNeedJurisdictionFilter] = useState<string>("ALL");
  const [showNeedComposer, setShowNeedComposer] = useState<boolean>(false);

  const [draftTitle, setDraftTitle] = useState("");
  const [draftLocality, setDraftLocality] = useState("");
  const [draftJurisdiction, setDraftJurisdiction] = useState(() => {
    const matched = JURISDICTIONS.find(
      (j) => j.name.toLowerCase() === (citizenState || "").toLowerCase(),
    );
    return matched?.id || "karnataka";
  });
  const [draftSector, setDraftSector] = useState<CivicSector>("ROADS_MOBILITY");
  const [draftDescription, setDraftDescription] = useState("");
  const [draftPhotoPreview, setDraftPhotoPreview] = useState<string | undefined>(undefined);
  const [analyzingIssue, setAnalyzingIssue] = useState(false);
  const [intelReport, setIntelReport] = useState<CivicIntelligenceReport | null>(null);

  // Ideas Marketplace composer state
  const [showIdeaComposer, setShowIdeaComposer] = useState(false);
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaProblem, setIdeaProblem] = useState("");
  const [ideaProposal, setIdeaProposal] = useState("");
  const [ideaSector, setIdeaSector] = useState<CivicSector>("ROADS_MOBILITY");
  const [ideaTier, setIdeaTier] = useState<GovernanceTier>("MUNICIPAL_LOCAL_BODY");
  const [ideaFeasibility, setIdeaFeasibility] = useState("");

  // Participation Marketplace state
  const [activeConsultationId, setActiveConsultationId] = useState<string>(
    INITIAL_CONSULTATIONS[0].id,
  );
  const [consultStance, setConsultStance] =
    useState<ConsultationSuggestion["stance"]>("SUPPORT_WITH_CHANGES");
  const [consultFocus, setConsultFocus] = useState("");
  const [consultSummary, setConsultSummary] = useState("");

  // Architecture / Exchange view toggle
  const [showArchitectureGuide, setShowArchitectureGuide] = useState(false);

  const notify = (msg: string, type: "success" | "info" | "error" = "success") => {
    triggerToast?.(msg, type);
  };

  const filteredNeeds = useMemo(() => {
    return needs.filter((item) => {
      if (needSectorFilter !== "ALL" && item.sector !== needSectorFilter) return false;
      if (
        needJurisdictionFilter !== "ALL" &&
        item.jurisdictionId !== needJurisdictionFilter
      ) {
        return false;
      }
      return true;
    });
  }, [needs, needSectorFilter, needJurisdictionFilter]);

  // Live Civic Intelligence analytics across active records
  const intelligenceMetrics = useMemo(() => {
    const totalConfirmations = needs.reduce((acc, n) => acc + n.confirmations, 0);
    const totalGrouped = needs.reduce((acc, n) => acc + n.groupedReports, 0);
    const activeActionPlans = needs.filter((n) =>
      ["ACTION_PLAN", "IN_PROGRESS", "RESOLVED"].includes(n.stage),
    ).length;
    const totalConsultationInputs = consultations.reduce(
      (acc, c) => acc + c.suggestions.length,
      0,
    );

    const sectorCounts = (Object.keys(CIVIC_SECTOR_LABELS) as CivicSector[]).map((sec) => ({
      sector: sec,
      label: CIVIC_SECTOR_LABELS[sec],
      count: needs.filter((n) => n.sector === sec).length,
    }));

    return {
      totalNeeds: needs.length,
      totalIdeas: ideas.length,
      totalConfirmations,
      totalGrouped,
      activeActionPlans,
      totalConsultationInputs,
      sectorCounts: sectorCounts.filter((s) => s.count > 0),
    };
  }, [needs, ideas, consultations]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please select an image file (JPG, PNG, or WebP).", "error");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      notify("Please choose a photo under 2 MB for local preview.", "info");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDraftPhotoPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeDraft = async () => {
    const combined = `${draftTitle.trim()}. ${draftDescription.trim()}`.trim();
    if (combined.length < 12) {
      notify("Describe the civic issue and location in at least 12 characters first.", "info");
      return;
    }

    const jurObj = JURISDICTIONS.find((j) => j.id === draftJurisdiction);
    const jurisdictionName = jurObj?.name || "All India";

    setAnalyzingIssue(true);
    try {
      const resp = await fetch(getApiUrl("/api/eseva/civic-analyze"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: combined,
          jurisdictionName,
          sector: draftSector,
          language,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.report) {
          setIntelReport(data.report);
          if (data.report.privacySanitized) {
            notify(
              "Personal identifiers were automatically redacted for privacy.",
              "info",
            );
          }
          setAnalyzingIssue(false);
          return;
        }
      }
    } catch {
      // Fallback transparently to deterministic local classifier
    }

    const fallback = classifyCivicInputLocally(combined, jurisdictionName, draftSector);
    setIntelReport(fallback);
    if (fallback.privacySanitized) {
      notify("Personal identifiers were automatically redacted for privacy.", "info");
    }
    setAnalyzingIssue(false);
  };

  const handlePublishNeed = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeCivicText(draftTitle.trim());
    const cleanDesc = sanitizeCivicText(draftDescription.trim());
    const cleanLocality = sanitizeCivicText(draftLocality.trim());

    if (cleanTitle.cleaned.length < 6 || cleanDesc.cleaned.length < 12) {
      notify("Enter a clear civic issue title and description.", "error");
      return;
    }

    const jurObj = JURISDICTIONS.find((j) => j.id === draftJurisdiction);
    const jurisdictionName = jurObj?.name || "All India";
    const report =
      intelReport ||
      classifyCivicInputLocally(
        `${cleanTitle.cleaned}. ${cleanDesc.cleaned}`,
        jurisdictionName,
        draftSector,
      );

    const newNeed: CivicNeed = {
      id: `need-local-${Date.now()}`,
      title: cleanTitle.cleaned,
      description: cleanDesc.cleaned,
      sector: draftSector,
      jurisdictionId: draftJurisdiction,
      jurisdictionName,
      locality: cleanLocality.cleaned || `${jurisdictionName} Local Ward / Block`,
      responsibleTier: report.responsibleTier,
      responsibleAuthority: report.responsibleAuthority,
      officialPortalName: report.recommendedPortalName,
      officialPortalUrl: report.recommendedPortalUrl,
      statutorySla: report.statutorySla,
      stage: "ROUTED",
      confirmations: 1,
      groupedReports: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      actionPlan: report.recommendedActionStep,
      attribution: "PUBLIC_ILLUSTRATIVE",
      photoPreviewUrl: draftPhotoPreview,
    };

    persistNeeds([newNeed, ...needs]);
    setDraftTitle("");
    setDraftLocality("");
    setDraftDescription("");
    setDraftPhotoPreview(undefined);
    setIntelReport(null);
    setShowNeedComposer(false);
    notify(
      "Added to your local Civic Needs workspace & mapped to official authority channel.",
      "success",
    );
  };

  const handleConfirmNeed = (id: string) => {
    const already = confirmedNeedIds.includes(id);
    const nextConfirmed = already
      ? confirmedNeedIds.filter((item) => item !== id)
      : [...confirmedNeedIds, id];
    setConfirmedNeedIds(nextConfirmed);
    try {
      localStorage.setItem(STORAGE_KEYS.confirmedIds, JSON.stringify(nextConfirmed));
    } catch {
      // ignore
    }

    const nextNeeds = needs.map((n) => {
      if (n.id !== id) return n;
      const nextStage: CivicStage =
        !already && n.stage === "REPORTED" ? "CONFIRMED" : n.stage;
      return {
        ...n,
        confirmations: Math.max(1, n.confirmations + (already ? -1 : 1)),
        stage: nextStage,
      };
    });
    persistNeeds(nextNeeds);
  };

  const handleAdvanceNeedStage = (id: string) => {
    const nextNeeds = needs.map((n) => {
      if (n.id !== id) return n;
      const idx = STAGE_SEQUENCE.indexOf(n.stage);
      const nextIdx = (idx + 1) % STAGE_SEQUENCE.length;
      return { ...n, stage: STAGE_SEQUENCE[nextIdx] };
    });
    persistNeeds(nextNeeds);
    notify("Updated issue resolution tracking stage.", "info");
  };

  const handleCopyOfficialBrief = (need: CivicNeed) => {
    const brief = [
      `PUBLIC CIVIC REPRESENTATION BRIEF (Privacy-Safe · No PII)`,
      `Issue: ${need.title}`,
      `Location / Ward: ${need.locality} (${need.jurisdictionName})`,
      `Sector: ${CIVIC_SECTOR_LABELS[need.sector]}`,
      `Mapped Authority: ${need.responsibleAuthority}`,
      `Statutory SLA Reference: ${need.statutorySla}`,
      `Description: ${need.description}`,
      `Suggested Next Step: ${need.actionPlan || "Inspect site and publish repair timeline."}`,
      `Submit via official portal: ${need.officialPortalUrl}`,
    ].join("\n");

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(brief).then(
        () => notify("Official grievance brief copied. Paste into the .gov.in portal.", "success"),
        () => notify("Copy failed — select and copy text manually.", "error"),
      );
    }
  };

  const handlePrintBrief = (need: CivicNeed) => {
    setPrintNeed(need);
    notify(s.briefToast, "info");
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        document.body.classList.add("printing-prep-sheet");
        window.print();
        // Fallback cleanup for browsers that skip afterprint
        window.setTimeout(() => {
          document.body.classList.remove("printing-prep-sheet");
        }, 1200);
      }, 60);
    });
  };

  const handlePublishIdea = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = sanitizeCivicText(ideaTitle.trim());
    const cleanProblem = sanitizeCivicText(ideaProblem.trim());
    const cleanProposal = sanitizeCivicText(ideaProposal.trim());
    const cleanFeasibility = sanitizeCivicText(ideaFeasibility.trim());

    if (cleanTitle.cleaned.length < 6 || cleanProposal.cleaned.length < 12) {
      notify("Enter a solution title and concrete implementation proposal.", "error");
      return;
    }

    const newIdea: CivicIdea = {
      id: `idea-local-${Date.now()}`,
      title: cleanTitle.cleaned,
      problemAddressed: cleanProblem.cleaned || "Local public service delivery gap.",
      proposal: cleanProposal.cleaned,
      sector: ideaSector,
      implementingTier: ideaTier,
      feasibilityNote:
        cleanFeasibility.cleaned || "Designed for low-cost citizen-institution collaboration.",
      stakeholders: ["Citizens", "Local Body", "Domain Volunteers"],
      endorsements: 1,
      contributorLabel: "Citizen Solution Draft (Local Device)",
      createdAt: new Date().toISOString().slice(0, 10),
      attribution: "PUBLIC_ILLUSTRATIVE",
    };

    persistIdeas([newIdea, ...ideas]);
    setIdeaTitle("");
    setIdeaProblem("");
    setIdeaProposal("");
    setIdeaFeasibility("");
    setShowIdeaComposer(false);
    notify("Civic solution added to the Ideas Marketplace.", "success");
  };

  const handleEndorseIdea = (id: string) => {
    const already = endorsedIdeaIds.includes(id);
    const nextEndorsed = already
      ? endorsedIdeaIds.filter((item) => item !== id)
      : [...endorsedIdeaIds, id];
    setEndorsedIdeaIds(nextEndorsed);
    try {
      localStorage.setItem(STORAGE_KEYS.endorsedIds, JSON.stringify(nextEndorsed));
    } catch {
      // ignore
    }

    const nextIdeas = ideas.map((idea) =>
      idea.id === id
        ? { ...idea, endorsements: Math.max(1, idea.endorsements + (already ? -1 : 1)) }
        : idea,
    );
    persistIdeas(nextIdeas);
  };

  const handleSubmitConsultationInput = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSummary = sanitizeCivicText(consultSummary.trim());
    const cleanFocus = sanitizeCivicText(consultFocus.trim());

    if (cleanSummary.cleaned.length < 10) {
      notify("Write a constructive suggestion (at least 10 characters).", "error");
      return;
    }

    const nextSuggestion: ConsultationSuggestion = {
      id: `cs-local-${Date.now()}`,
      stance: consultStance,
      areaFocus: cleanFocus.cleaned || "General Civic Feedback",
      summary: cleanSummary.cleaned,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const nextConsultations = consultations.map((c) =>
      c.id === activeConsultationId
        ? { ...c, suggestions: [nextSuggestion, ...c.suggestions] }
        : c,
    );
    persistConsultations(nextConsultations);
    setConsultFocus("");
    setConsultSummary("");
    notify("Your structured consultation input was added locally.", "success");
  };

  const activeConsultation =
    consultations.find((c) => c.id === activeConsultationId) || consultations[0];

  const marketplaceTabs: {
    id: CivicMarketplaceId;
    label: string;
    shortDesc: string;
  }[] = [
    { id: "needs", label: s.tabs.needs.label, shortDesc: s.tabs.needs.shortDesc },
    { id: "ideas", label: s.tabs.ideas.label, shortDesc: s.tabs.ideas.shortDesc },
    {
      id: "participation",
      label: s.tabs.participation.label,
      shortDesc: s.tabs.participation.shortDesc,
    },
    { id: "action", label: s.tabs.action.label, shortDesc: s.tabs.action.shortDesc },
    {
      id: "accountability",
      label: s.tabs.accountability.label,
      shortDesc: s.tabs.accountability.shortDesc,
    },
  ];

  return (
    <div className="space-y-8 font-sans text-charcoal-900">
      <CivicBriefPrint need={printNeed} strings={s} />

      {/* 1. Political Neutrality, Zero-PII & Non-Affiliation Charter */}
      <section className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl" data-no-translate="true">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-brand-coral-text">
              <span>{s.eyebrow}</span>
              <span aria-hidden="true">·</span>
              <span>{s.level1}</span>
              <span aria-hidden="true">·</span>
              <span>{s.level3}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              {s.heroTitle}
            </h2>
            <p className="text-sm text-charcoal-700 leading-relaxed max-w-2xl">
              {s.heroDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0" data-no-translate="true">
            <button
              type="button"
              onClick={() => setShowArchitectureGuide((prev) => !prev)}
              className="px-4 py-2 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-xs font-semibold text-charcoal-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {showArchitectureGuide ? s.hideBlueprint : s.showBlueprint}
            </button>
            <a
              href="https://pgportal.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{s.officialCpgrams}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Strict Source & Privacy Separation Strip */}
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-border-subtle text-xs"
          data-no-translate="true"
        >
          <div className="space-y-1">
            <div className="font-semibold text-charcoal-900 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-india-green shrink-0" />
              <span>{s.pillarZeroPiiTitle}</span>
            </div>
            <p className="text-charcoal-500 leading-relaxed">{s.pillarZeroPiiDesc}</p>
          </div>

          <div className="space-y-1">
            <div className="font-semibold text-charcoal-900 flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-public-blue shrink-0" />
              <span>{s.pillarVerifiedTitle}</span>
            </div>
            <p className="text-charcoal-500 leading-relaxed">{s.pillarVerifiedDesc}</p>
          </div>

          <div className="space-y-1">
            <div className="font-semibold text-charcoal-900 flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-brand-coral-text shrink-0" />
              <span>{s.pillarNeutralTitle}</span>
            </div>
            <p className="text-charcoal-500 leading-relaxed">{s.pillarNeutralDesc}</p>
          </div>
        </div>
      </section>

      {/* Expandable Two-Way Exchange & Level 1 -> Level 3 Roadmap */}
      {showArchitectureGuide && (
        <section className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-7 space-y-6">
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-brand-coral-text">
              Platform Architecture · Staged Rollout
            </div>
            <h3 className="font-display text-xl font-bold text-charcoal-900">
              What Citizens &amp; Government Exchange Across Five Dimensions
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-charcoal-500">
                  <th className="py-2.5 pr-4 font-semibold">Exchange</th>
                  <th className="py-2.5 pr-4 font-semibold">Citizen &amp; Community Contributes</th>
                  <th className="py-2.5 font-semibold">Government &amp; Institution Contributes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {EXCHANGE_MATRIX.map((row) => (
                  <tr key={row.dimension}>
                    <td className="py-3 pr-4 font-semibold text-charcoal-900 whitespace-nowrap">
                      {row.dimension}
                    </td>
                    <td className="py-3 pr-4 text-charcoal-700 leading-relaxed">
                      {row.citizenContributes}
                    </td>
                    <td className="py-3 text-charcoal-700 leading-relaxed">
                      {row.governmentContributes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {PLATFORM_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className="p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-1.5"
              >
                <div className="text-xs font-mono text-brand-coral-text">
                  {lvl.level}
                </div>
                <div className="font-display font-bold text-sm text-charcoal-900">
                  {lvl.title}
                </div>
                <p className="text-xs text-charcoal-500 leading-relaxed">{lvl.summary}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Civic Intelligence Summary Strip */}
      <section
        aria-label="Civic Intelligence Overview"
        data-no-translate="true"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="p-4 rounded-2xl border border-border-subtle bg-brand-cream-card space-y-1">
          <div className="text-xs text-charcoal-500">{s.statNeeds}</div>
          <div className="text-2xl font-display font-bold text-charcoal-900 tabular-nums">
            {intelligenceMetrics.totalNeeds}
          </div>
          <div className="text-xs text-charcoal-500 tabular-nums">
            {intelligenceMetrics.totalGrouped} {s.statGroupedSuffix}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-border-subtle bg-brand-cream-card space-y-1">
          <div className="text-xs text-charcoal-500">{s.statConfirmations}</div>
          <div className="text-2xl font-display font-bold text-charcoal-900 tabular-nums">
            {intelligenceMetrics.totalConfirmations}
          </div>
          <div className="text-xs text-charcoal-500">{s.statConfirmationsSub}</div>
        </div>

        <div className="p-4 rounded-2xl border border-border-subtle bg-brand-cream-card space-y-1">
          <div className="text-xs text-charcoal-500">{s.statIdeas}</div>
          <div className="text-2xl font-display font-bold text-charcoal-900 tabular-nums">
            {intelligenceMetrics.totalIdeas}
          </div>
          <div className="text-xs text-charcoal-500 tabular-nums">
            {intelligenceMetrics.totalConsultationInputs} {s.statConsultNotesSuffix}
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-border-subtle bg-brand-cream-card space-y-1">
          <div className="text-xs text-charcoal-500">{s.statActionPlans}</div>
          <div className="text-2xl font-display font-bold text-india-green tabular-nums">
            {intelligenceMetrics.activeActionPlans}
          </div>
          <div className="text-xs text-charcoal-500">{s.statActionPlansSub}</div>
        </div>
      </section>

      {/* 3. Five Interconnected Marketplaces Segmented Navigation */}
      <div
        role="tablist"
        aria-label="Five Interconnected Civic Marketplaces"
        data-no-translate="true"
        className="flex flex-wrap gap-1.5 p-1.5 rounded-xl border border-border-subtle bg-brand-cream-dark"
      >
        {marketplaceTabs.map((tab) => {
          const active = activeMarketplace === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => switchMarketplace(tab.id)}
              className={`flex-1 min-w-[130px] px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                active
                  ? "bg-brand-cream-card text-charcoal-900 shadow-xs"
                  : "text-charcoal-600 hover:text-charcoal-900"
              }`}
            >
              <div className="text-xs font-bold whitespace-nowrap">
                {tab.label} {s.marketplaceSuffix}
              </div>
              <div className="text-[11px] text-charcoal-500 whitespace-nowrap">{tab.shortDesc}</div>
            </button>
          );
        })}
      </div>

      {/* ================================================================= */}
      {/* MARKETPLACE 1: NEEDS MARKETPLACE                                  */}
      {/* ================================================================= */}
      {activeMarketplace === "needs" && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" data-no-translate="true">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-charcoal-900">
                {s.needsHeading}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-500">{s.needsDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowNeedComposer((prev) => !prev)}
              className="px-4 py-2.5 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>{showNeedComposer ? s.closeComposer : s.reportNeed}</span>
            </button>
          </div>

          {/* Interactive Level-1 Civic Issue Composer + AI Civic Intelligence Classifier */}
          {showNeedComposer && (
            <form
              onSubmit={handlePublishNeed}
              className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-6 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-border-subtle">
                <div>
                  <h4 className="font-display text-base font-bold text-charcoal-900">
                    Draft a Privacy-Safe Civic Issue &amp; Route to Official Channels
                  </h4>
                  <p className="text-xs text-charcoal-500">
                    Do not enter your name, Aadhaar, PAN, or phone number. Location should be a
                    public landmark, ward, or village name.
                  </p>
                </div>
                <span className="text-xs font-mono text-india-green whitespace-nowrap">
                  PII Guard Active
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-charcoal-700">
                    State / Union Territory
                  </label>
                  <select
                    value={draftJurisdiction}
                    onChange={(e) => setDraftJurisdiction(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none focus:border-public-blue"
                  >
                    {JURISDICTIONS.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-charcoal-700">
                    Civic Sector
                  </label>
                  <select
                    value={draftSector}
                    onChange={(e) => setDraftSector(e.target.value as CivicSector)}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none focus:border-public-blue"
                  >
                    {(Object.keys(CIVIC_SECTOR_LABELS) as CivicSector[]).map((sec) => (
                      <option key={sec} value={sec}>
                        {CIVIC_SECTOR_LABELS[sec]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-charcoal-700">
                    Public Locality / Ward / Landmark
                  </label>
                  <input
                    type="text"
                    value={draftLocality}
                    onChange={(e) => setDraftLocality(e.target.value)}
                    placeholder="e.g. Ward 7, Near Primary School Road"
                    className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none focus:border-public-blue"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-charcoal-700">
                  Issue Summary Headline
                </label>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g. Broken stormwater grate and deep potholes on Town Main Road"
                  className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none focus:border-public-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-charcoal-700">
                  Ground Reality Description &amp; Public Impact
                </label>
                <textarea
                  rows={3}
                  required
                  value={draftDescription}
                  onChange={(e) => setDraftDescription(e.target.value)}
                  placeholder="Describe the duration, affected commuters/residents, and exact public impact..."
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg p-3 text-xs text-charcoal-900 outline-none focus:border-public-blue"
                />
              </div>

              {/* Optional On-Device Photo Preview (Never uploaded to external server) */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-xs font-medium text-charcoal-700 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Attach On-Device Photo Preview (Optional)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAnalyzeDraft}
                    disabled={analyzingIssue}
                    className="px-4 py-2 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-xs font-semibold text-charcoal-900 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    {analyzingIssue ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-brand-coral-text" />
                    )}
                    <span>
                      {analyzingIssue ? "Analyzing..." : "Analyze & Route Authority"}
                    </span>
                  </button>

                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Add to Needs Workspace
                  </button>
                </div>
              </div>

              {draftPhotoPreview && (
                <div className="flex items-center gap-4 p-3 rounded-xl border border-border-subtle bg-brand-cream-bg">
                  <img
                    src={draftPhotoPreview}
                    alt="On-device civic issue preview"
                    className="w-20 h-14 object-cover rounded-lg border border-border-subtle"
                  />
                  <div className="text-xs text-charcoal-600 flex-1">
                    Stored locally in your browser preview only. Attach directly when filing on the
                    official municipal or CPGRAMS portal.
                  </div>
                  <button
                    type="button"
                    onClick={() => setDraftPhotoPreview(undefined)}
                    className="text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Civic Intelligence Routing Output */}
              {intelReport && (
                <div className="rounded-xl border border-border-subtle bg-public-blue-soft p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display font-bold text-sm text-charcoal-900">
                      Civic Intelligence Authority Routing
                    </span>
                    <span className="font-mono text-public-blue">
                      {intelReport.analysisMode === "ai" ? "AI-Assisted Routing" : "Statutory Rule Engine"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <span className="text-charcoal-500 block">Mapped Authority Tier</span>
                      <strong className="text-charcoal-900">
                        {GOVERNANCE_TIER_LABELS[intelReport.responsibleTier]}
                      </strong>
                      <div className="text-charcoal-700 mt-0.5">
                        {intelReport.responsibleAuthority}
                      </div>
                    </div>
                    <div>
                      <span className="text-charcoal-500 block">Statutory Charter &amp; SLA</span>
                      <strong className="text-charcoal-900">{intelReport.statutorySla}</strong>
                      <div className="text-charcoal-700 mt-0.5">
                        {intelReport.applicableCharter}
                      </div>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2">
                    <span className="text-charcoal-700">
                      <strong>Recommended Action:</strong> {intelReport.recommendedActionStep}
                    </span>
                    <a
                      href={intelReport.recommendedPortalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline whitespace-nowrap"
                    >
                      <span>{intelReport.recommendedPortalName}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* Filter Bar */}
          <div
            data-no-translate="true"
            className="flex flex-wrap items-center gap-3 p-3.5 rounded-xl border border-border-subtle bg-brand-cream-card"
          >
            <select
              aria-label="Filter needs by sector"
              value={needSectorFilter}
              onChange={(e) => setNeedSectorFilter(e.target.value as "ALL" | CivicSector)}
              className="h-9 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs font-medium text-charcoal-900 outline-none"
            >
              <option value="ALL">{s.allSectors}</option>
              {(Object.keys(CIVIC_SECTOR_LABELS) as CivicSector[]).map((sec) => (
                <option key={sec} value={sec}>
                  {s.sectors[sec]}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter needs by State or Union Territory"
              value={needJurisdictionFilter}
              onChange={(e) => setNeedJurisdictionFilter(e.target.value)}
              className="h-9 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs font-medium text-charcoal-900 outline-none"
            >
              <option value="ALL">{s.allStates}</option>
              {JURISDICTIONS.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.name}
                </option>
              ))}
            </select>

            <span className="ml-auto text-xs text-charcoal-500 tabular-nums">
              {s.showingCountPrefix} {filteredNeeds.length} {s.showingCountSuffix}
            </span>
          </div>

          {/* Needs Cards */}
          <div className="space-y-4">
            {filteredNeeds.map((need) => {
              const isConfirmed = confirmedNeedIds.includes(need.id);
              const stageInfo = CIVIC_STAGE_META[need.stage];
              return (
                <article
                  key={need.id}
                  className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-500">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-brand-coral-text" data-no-translate="true">
                        {s.sectors[need.sector]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{need.jurisdictionName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{need.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span data-no-translate="true">{s.illustrativeInput}</span>
                    </div>
                    <span className="font-mono text-public-blue tabular-nums" data-no-translate="true">
                      {s.stageLabel} {stageInfo.step}/6 · {s.stages[need.stage]}
                    </span>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 space-y-2">
                      <h4 className="font-display text-lg font-bold text-charcoal-900">
                        {need.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                        {need.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500 pt-1">
                        <MapPin className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
                        <span>{need.locality}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums" data-no-translate="true">
                          {need.groupedReports} {s.similarGrouped}
                        </span>
                      </div>
                    </div>

                    {need.photoPreviewUrl && (
                      <img
                        src={need.photoPreviewUrl}
                        alt={need.title}
                        className="w-full md:w-44 h-28 object-cover rounded-xl border border-border-subtle shrink-0"
                      />
                    )}
                  </div>

                  {/* Mapped Official Channel vs Action Plan */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3.5 rounded-xl border border-border-subtle bg-brand-cream-bg text-xs">
                    <div className="space-y-1">
                      <div className="font-semibold text-charcoal-900" data-no-translate="true">
                        {s.mappedAuthority}
                      </div>
                      <div className="text-charcoal-700">{need.responsibleAuthority}</div>
                      <div className="text-charcoal-500">SLA: {need.statutorySla}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-semibold text-charcoal-900" data-no-translate="true">
                        {s.actionPlanTitle}
                      </div>
                      <div className="text-charcoal-700 leading-relaxed">
                        {need.actionPlan || stageInfo.description}
                      </div>
                    </div>
                  </div>

                  {/* 6-Step Progress Bar */}
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1" data-no-translate="true">
                    {STAGE_SEQUENCE.map((st, idx) => {
                      const reached = idx + 1 <= stageInfo.step;
                      return (
                        <div key={st} className="space-y-1">
                          <div
                            className={`h-1.5 rounded-full ${
                              reached ? "bg-india-green" : "bg-border-subtle"
                            }`}
                          />
                          <div
                            className={`text-[10px] truncate ${
                              reached ? "text-charcoal-900 font-semibold" : "text-charcoal-400"
                            }`}
                          >
                            {s.stages[st]}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Interactive Controls */}
                  <div
                    data-no-translate="true"
                    className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleConfirmNeed(need.id)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors tabular-nums ${
                          isConfirmed
                            ? "bg-india-green-soft border-india-green text-india-green"
                            : "bg-brand-cream-bg border-border-subtle text-charcoal-800 hover:bg-brand-cream-dark"
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>
                          {isConfirmed ? s.confirmed : s.confirmIssue} ({need.confirmations})
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyOfficialBrief(need)}
                        className="px-3 py-1.5 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-xs font-semibold text-charcoal-800 inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>{s.copyBrief}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePrintBrief(need)}
                        className="px-3 py-1.5 rounded-lg border border-public-blue/30 bg-public-blue-soft hover:bg-public-blue/15 text-xs font-semibold text-public-blue inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{s.printBrief}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAdvanceNeedStage(need.id)}
                        className="px-3 py-1.5 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-xs font-semibold text-charcoal-700 cursor-pointer"
                      >
                        {s.updateStage}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                      <Link
                        to="/rti"
                        className="text-brand-coral-text hover:underline inline-flex items-center gap-1"
                      >
                        <Scale className="w-3.5 h-3.5" />
                        <span>{s.rtiFollowUp}</span>
                      </Link>
                      <a
                        href={need.officialPortalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-public-blue hover:underline inline-flex items-center gap-1"
                      >
                        <span>
                          {s.submitOn} {need.officialPortalName}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MARKETPLACE 2: IDEAS MARKETPLACE                                  */}
      {/* ================================================================= */}
      {activeMarketplace === "ideas" && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" data-no-translate="true">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-charcoal-900">
                {s.ideasHeading}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-500">{s.ideasDesc}</p>
            </div>
            <button
              type="button"
              onClick={() => setShowIdeaComposer((prev) => !prev)}
              className="px-4 py-2.5 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <Lightbulb className="w-4 h-4" />
              <span>{showIdeaComposer ? s.closeIdeaForm : s.proposeIdea}</span>
            </button>
          </div>

          {showIdeaComposer && (
            <form
              onSubmit={handlePublishIdea}
              className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-6 space-y-4"
            >
              <h4 className="font-display text-base font-bold text-charcoal-900">
                Submit a Public Improvement Proposal (Zero-PII)
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-charcoal-700">Sector</label>
                  <select
                    value={ideaSector}
                    onChange={(e) => setIdeaSector(e.target.value as CivicSector)}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none"
                  >
                    {(Object.keys(CIVIC_SECTOR_LABELS) as CivicSector[]).map((sec) => (
                      <option key={sec} value={sec}>
                        {CIVIC_SECTOR_LABELS[sec]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-charcoal-700">
                    Implementing Authority Tier
                  </label>
                  <select
                    value={ideaTier}
                    onChange={(e) => setIdeaTier(e.target.value as GovernanceTier)}
                    className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none"
                  >
                    {(Object.keys(GOVERNANCE_TIER_LABELS) as GovernanceTier[]).map((tier) => (
                      <option key={tier} value={tier}>
                        {GOVERNANCE_TIER_LABELS[tier]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-charcoal-700">
                  Solution Title
                </label>
                <input
                  type="text"
                  required
                  value={ideaTitle}
                  onChange={(e) => setIdeaTitle(e.target.value)}
                  placeholder="e.g. Ward-level QR maintenance log for public streetlights"
                  className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-charcoal-700">
                  Problem Addressed
                </label>
                <input
                  type="text"
                  value={ideaProblem}
                  onChange={(e) => setIdeaProblem(e.target.value)}
                  placeholder="What ground bottleneck does this fix?"
                  className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-charcoal-700">
                  Proposed Solution &amp; Mechanism
                </label>
                <textarea
                  rows={3}
                  required
                  value={ideaProposal}
                  onChange={(e) => setIdeaProposal(e.target.value)}
                  placeholder="Explain how citizens and the local office can implement this practically..."
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg p-3 text-xs text-charcoal-900 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-charcoal-700">
                  Feasibility &amp; Resource Note
                </label>
                <input
                  type="text"
                  value={ideaFeasibility}
                  onChange={(e) => setIdeaFeasibility(e.target.value)}
                  placeholder="Cost, volunteers, or existing department staff required"
                  className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 text-xs text-charcoal-900 outline-none"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold cursor-pointer"
                >
                  Publish Civic Proposal
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ideas.map((idea) => {
              const endorsed = endorsedIdeaIds.includes(idea.id);
              return (
                <article
                  key={idea.id}
                  className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500" data-no-translate="true">
                      <span className="font-semibold text-brand-coral-text">
                        {s.sectors[idea.sector]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{s.tiers[idea.implementingTier]}</span>
                    </div>
                    <h4 className="font-display text-base font-bold text-charcoal-900">
                      {idea.title}
                    </h4>
                    <p className="text-xs text-charcoal-500 leading-relaxed">
                      <strong data-no-translate="true">{s.problemLabel}</strong>{" "}
                      {idea.problemAddressed}
                    </p>
                    <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                      {idea.proposal}
                    </p>
                    <div className="p-3 rounded-xl border border-border-subtle bg-brand-cream-bg text-xs text-charcoal-700">
                      <strong data-no-translate="true">{s.feasibilityLabel}</strong>{" "}
                      {idea.feasibilityNote}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-charcoal-500">
                      <span data-no-translate="true">{s.partnersLabel}</span>{" "}
                      {idea.stakeholders.join(" · ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleEndorseIdea(idea.id)}
                      data-no-translate="true"
                      className={`px-3 py-1.5 rounded-lg border font-semibold inline-flex items-center gap-1.5 cursor-pointer tabular-nums ${
                        endorsed
                          ? "bg-public-blue-soft border-public-blue text-public-blue"
                          : "bg-brand-cream-bg border-border-subtle text-charcoal-800 hover:bg-brand-cream-dark"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>
                        {endorsed ? s.endorsed : s.supportIdea} ({idea.endorsements})
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MARKETPLACE 3: PARTICIPATION MARKETPLACE                          */}
      {/* ================================================================= */}
      {activeMarketplace === "participation" && (
        <section className="space-y-6">
          <div className="space-y-1" data-no-translate="true">
            <h3 className="font-display text-xl font-bold text-charcoal-900">
              {s.participationHeading}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal-500">{s.participationDesc}</p>
          </div>

          {/* Consultation Selector */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {consultations.map((item) => {
              const selected = item.id === activeConsultation.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveConsultationId(item.id)}
                  className={`p-4 rounded-2xl border text-left transition-colors cursor-pointer space-y-2 ${
                    selected
                      ? "border-public-blue bg-public-blue-soft"
                      : "border-border-subtle bg-brand-cream-card hover:bg-brand-cream-dark"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-500">
                    <span>{CIVIC_SECTOR_LABELS[item.sector]}</span>
                    <span className="font-mono text-public-blue tabular-nums">
                      {item.suggestions.length} citizen input
                      {item.suggestions.length === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="font-display text-base font-bold text-charcoal-900">
                    {item.title}
                  </div>
                  <div className="text-xs text-charcoal-500">{item.proposingAuthority}</div>
                </button>
              );
            })}
          </div>

          {/* Active Consultation Dossier */}
          {activeConsultation && (
            <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-6 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-border-subtle">
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-500">
                    <span>{activeConsultation.jurisdictionName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeConsultation.deadline}</span>
                    <span aria-hidden="true">·</span>
                    <span>Illustrative Public Consultation Model</span>
                  </div>
                  <h4 className="font-display text-xl font-bold text-charcoal-900">
                    {activeConsultation.title}
                  </h4>
                  <p className="text-sm text-charcoal-700 leading-relaxed">
                    {activeConsultation.proposalSummary}
                  </p>
                </div>

                <a
                  href={activeConsultation.officialConsultationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-xs font-semibold text-public-blue whitespace-nowrap shrink-0"
                >
                  <span>{activeConsultation.officialConsultationLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Reasoning & Implementation Monitoring */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-1">
                  <div className="font-semibold text-charcoal-900">
                    Consultation Lifecycle &amp; Reasoning
                  </div>
                  <p className="text-charcoal-700 leading-relaxed">
                    {activeConsultation.publishedReasoning}
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-1">
                  <div className="font-semibold text-charcoal-900">
                    Implementation &amp; Citizen Monitoring Plan
                  </div>
                  <p className="text-charcoal-700 leading-relaxed">
                    {activeConsultation.implementationMilestone}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Existing Suggestions */}
                <div className="lg:col-span-7 space-y-3">
                  <h5 className="font-display text-sm font-bold text-charcoal-900 tabular-nums">
                    Structured Citizen Inputs ({activeConsultation.suggestions.length})
                  </h5>
                  <div className="space-y-3">
                    {activeConsultation.suggestions.map((sug) => (
                      <div
                        key={sug.id}
                        className="p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-charcoal-500">
                          <span className="font-semibold text-public-blue">
                            {STANCE_LABELS[sug.stance]} · {sug.areaFocus}
                          </span>
                          <span className="font-mono tabular-nums">{sug.createdAt}</span>
                        </div>
                        <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                          {sug.summary}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add Consultation Suggestion Form */}
                <form
                  onSubmit={handleSubmitConsultationInput}
                  className="lg:col-span-5 p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-3"
                >
                  <h5 className="font-display text-sm font-bold text-charcoal-900">
                    Add Your Consultation Feedback
                  </h5>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-charcoal-700">
                      Input Category
                    </label>
                    <select
                      value={consultStance}
                      onChange={(e) =>
                        setConsultStance(e.target.value as ConsultationSuggestion["stance"])
                      }
                      className="h-9 w-full rounded-lg border border-border-subtle bg-brand-cream-card px-2.5 text-xs text-charcoal-900 outline-none"
                    >
                      {(Object.keys(STANCE_LABELS) as ConsultationSuggestion["stance"][]).map(
                        (st) => (
                          <option key={st} value={st}>
                            {STANCE_LABELS[st]}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-charcoal-700">
                      Specific Focus Area
                    </label>
                    <input
                      type="text"
                      value={consultFocus}
                      onChange={(e) => setConsultFocus(e.target.value)}
                      placeholder="e.g. Wheelchair ramps, Solar lights, Drainage"
                      className="h-9 w-full rounded-lg border border-border-subtle bg-brand-cream-card px-2.5 text-xs text-charcoal-900 outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-charcoal-700">
                      Constructive Suggestion (No Personal Data)
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={consultSummary}
                      onChange={(e) => setConsultSummary(e.target.value)}
                      placeholder="Share a practical design improvement, safety concern, or question..."
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-card p-2.5 text-xs text-charcoal-900 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold cursor-pointer"
                  >
                    Submit Feedback Locally
                  </button>
                </form>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* MARKETPLACE 4: ACTION MARKETPLACE                                 */}
      {/* ================================================================= */}
      {activeMarketplace === "action" && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4" data-no-translate="true">
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-charcoal-900">
                {s.actionHeading}
              </h3>
              <p className="text-xs sm:text-sm text-charcoal-500">{s.actionDesc}</p>
            </div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border-subtle bg-brand-cream-card hover:bg-brand-cream-dark text-xs font-semibold text-public-blue whitespace-nowrap shrink-0"
            >
              <span>{s.browseDossiers}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {ACTION_TIERS.map((tier) => (
              <article
                key={tier.tier}
                className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <h4 className="font-display text-base font-bold text-charcoal-900">
                    {tier.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-charcoal-700 leading-relaxed">
                    {tier.mandate}
                  </p>
                  <div className="space-y-1 text-xs text-charcoal-500">
                    <div className="font-semibold text-charcoal-800" data-no-translate="true">
                      {s.scopeLabel}
                    </div>
                    <ul className="list-disc list-inside space-y-1">
                      {tier.examples.map((ex) => (
                        <li key={ex}>{ex}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl border border-border-subtle bg-brand-cream-bg text-xs text-charcoal-700">
                    <strong data-no-translate="true">{s.collabLabel}</strong>{" "}
                    {tier.collaborationPathway}
                  </div>
                </div>

                <div className="pt-3 border-t border-border-subtle flex flex-wrap gap-3 text-xs font-semibold">
                  {tier.officialChannels.map((ch) => (
                    <a
                      key={ch.url}
                      href={ch.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-public-blue hover:underline"
                    >
                      <span>{ch.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* All 36 States & UTs Official Grievance, CM Helpline & e-District Directory */}
          <div data-no-translate="true">
            <StateGrievanceDirectorySection strings={s} />
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* MARKETPLACE 5: ACCOUNTABILITY MARKETPLACE                         */}
      {/* ================================================================= */}
      {activeMarketplace === "accountability" && (
        <section className="space-y-6">
          <div className="space-y-1" data-no-translate="true">
            <h3 className="font-display text-xl font-bold text-charcoal-900">
              {s.accountabilityHeading}
            </h3>
            <p className="text-xs sm:text-sm text-charcoal-500">{s.accountabilityDesc}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {ACCOUNTABILITY_COMMITMENTS.map((rec) => (
              <article
                key={rec.id}
                className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="text-xs font-mono text-brand-coral-text">{rec.legalBasis}</div>
                  <h4 className="font-display text-base font-bold text-charcoal-900">
                    {rec.commitmentTitle}
                  </h4>
                  <div className="text-xs text-charcoal-700 space-y-1.5">
                    <div>
                      <strong>Responsible Desk:</strong> {rec.authorityLevel}
                    </div>
                    <div>
                      <strong>Statutory Window:</strong> {rec.statutoryDeadline}
                    </div>
                    <div>
                      <strong>Benchmark:</strong> {rec.currentBenchmark}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-border-subtle space-y-2 text-xs">
                  <div className="text-charcoal-500">{rec.citizenVerificationAction}</div>
                  <a
                    href={rec.escalationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline"
                  >
                    <span>Open {rec.escalationPortal}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Direct Statutory Accountability Action Row */}
          <div
            data-no-translate="true"
            className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <h4 className="font-display text-base font-bold text-charcoal-900">
                {s.escalateTitle}
              </h4>
              <p className="text-xs text-charcoal-600">{s.escalateDesc}</p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                to="/rti"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-public-blue hover:bg-public-blue-hover text-on-primary text-xs font-semibold whitespace-nowrap"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>{s.draftRti}</span>
              </Link>
              <Link
                to="/status"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark text-charcoal-900 text-xs font-semibold whitespace-nowrap"
              >
                <ClipboardCheck className="w-3.5 h-3.5" />
                <span>{s.statusGuide}</span>
              </Link>
            </div>
          </div>

          {/* All 36 States & UTs Statutory RTSA & Appeal Directory */}
          <div data-no-translate="true">
            <StateGrievanceDirectorySection strings={s} />
          </div>
        </section>
      )}
    </div>
  );
}
