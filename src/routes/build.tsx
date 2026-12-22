import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckSquare,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GitFork,
  Languages,
  LayoutGrid,
  Lightbulb,
  Link2,
  Pencil,
  Pin,
  PinOff,
  Play,
  Plus,
  Printer,
  Search,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  Wrench,
  X,
} from "lucide-react";
import CivicWidgetBuilder, {
  createInitialWidgetDraft,
  type WidgetDraftState,
} from "@/components/CivicWidgetBuilder";
import CivicWidgetRenderer from "@/components/CivicWidgetRenderer";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import ToolBriefPrint from "@/components/ToolBriefPrint";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/LanguageContext";
import { buildSeoHead } from "@/lib/seo";
import {
  buildToolEmbedCode,
  buildToolShareUrl,
  buildWidgetEmbedCode,
  buildWidgetShareUrl,
  decodeToolFromToken,
  decodeWidgetFromToken,
  sanitizeWidgetBlocks,
} from "@/lib/tool-share";
import { JURISDICTIONS } from "@/services-data";
import { sanitizeCivicText } from "@/data/civic-ecosystem";
import {
  BUILDER_STORAGE_KEY,
  extractTemplateFields,
  INNOVATION_CHALLENGES,
  OPEN_API_OPTIONS,
  sanitizeExternalUrl,
  STARTER_PROPOSALS,
  STARTER_TOOLS,
  STARTER_WIDGETS,
  TOOL_CATEGORIES,
  WIDGET_HOME_EVENT,
  type BuiltCivicTool,
  type CivicBuilderBundle,
  type CivicWidget,
  type InnovationChallenge,
  type InnovationProposal,
  type ToolCategory,
  type ToolKind,
} from "@/data/civic-builder";

export const Route = createFileRoute("/build")({
  head: () =>
    buildSeoHead({
      title: "Civic Builder Studio & Innovation Lab | SewaNadu",
      description:
        "Create runnable civic checklists, templates, and product listings on SewaNadu, explore open innovation challenges, and share tool bundles.",
      path: "/build",
      ogTitle: "Civic Builder Studio & Innovation Lab | SewaNadu",
      ogDescription:
        "Build, test, add, and share citizen-focused tools and civic innovation proposals on SewaNadu's zero-PII open infrastructure.",
    }),
  component: BuildStudioPage,
});

type StudioTab = "catalog" | "widgets" | "create" | "innovation" | "share";

interface StoredState {
  tools: BuiltCivicTool[];
  proposals: InnovationProposal[];
  endorsedIds: string[];
  widgets: CivicWidget[];
}

function loadStoredState(): StoredState {
  if (typeof window === "undefined") {
    return { tools: [], proposals: [], endorsedIds: [], widgets: [] };
  }
  try {
    const raw = window.localStorage.getItem(BUILDER_STORAGE_KEY);
    if (!raw) return { tools: [], proposals: [], endorsedIds: [], widgets: [] };
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      tools: Array.isArray(parsed.tools) ? parsed.tools : [],
      proposals: Array.isArray(parsed.proposals) ? parsed.proposals : [],
      endorsedIds: Array.isArray(parsed.endorsedIds) ? parsed.endorsedIds : [],
      widgets: Array.isArray(parsed.widgets) ? parsed.widgets : [],
    };
  } catch {
    return { tools: [], proposals: [], endorsedIds: [], widgets: [] };
  }
}

function kindLabel(kind: ToolKind): string {
  if (kind === "checklist") return "Checklist Tool";
  if (kind === "template") return "Template Generator";
  return "Registered App / Product";
}

function BuildStudioPage() {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState<StudioTab>("catalog");
  const [userTools, setUserTools] = useState<BuiltCivicTool[]>([]);
  const [userProposals, setUserProposals] = useState<InnovationProposal[]>([]);
  const [endorsedIds, setEndorsedIds] = useState<string[]>([]);
  const [userWidgets, setUserWidgets] = useState<CivicWidget[]>([]);
  const [widgetDraft, setWidgetDraft] = useState<WidgetDraftState>(() =>
    createInitialWidgetDraft(),
  );
  const [sharedWidget, setSharedWidget] = useState<CivicWidget | null>(null);
  const [showWidgetEmbedId, setShowWidgetEmbedId] = useState<string | null>(null);
  const [confirmDeleteWidgetId, setConfirmDeleteWidgetId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  // Catalog state
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | ToolCategory>("ALL");
  const [activeTool, setActiveTool] = useState<BuiltCivicTool | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Create Tool form state
  const [toolKind, setToolKind] = useState<ToolKind>("checklist");
  const [toolTitle, setToolTitle] = useState("");
  const [toolSummary, setToolSummary] = useState("");
  const [toolCategory, setToolCategory] = useState<ToolCategory>("Document Helper");
  const [toolAudience, setToolAudience] = useState("Citizens & community helpdesks");
  const [toolJurisdiction, setToolJurisdiction] = useState("All India");
  const [toolPortalUrl, setToolPortalUrl] = useState("https://services.india.gov.in/");
  const [toolAppUrl, setToolAppUrl] = useState("");
  const [toolRepoUrl, setToolRepoUrl] = useState("");
  const [toolApis, setToolApis] = useState<string[]>(["GET /api/public/eseva/services"]);
  const [toolChecklistRaw, setToolChecklistRaw] = useState(
    "Proof of Identity (Voter ID, Passport, or PAN)\nProof of Address matching current ward\nRecent passport-size photograph (if required)",
  );
  const [toolFeeNote, setToolFeeNote] = useState("");
  const [toolSlaNote, setToolSlaNote] = useState("15–30 days under State RTSA");
  const [toolTemplateBody, setToolTemplateBody] = useState(
    "To,\nThe Nodal Officer,\n[Department Name],\n[District / City]\n\nSubject: Request regarding [Service or Issue]\n\nRespected Sir / Madam,\n\nI am writing to politely highlight [Issue Description] in [Ward or Area]. Kindly share the current status and expected timeline.\n\nRespectfully,\nConcerned Citizen ([Ward or Area])",
  );
  const [privacyPledge, setPrivacyPledge] = useState(true);
  const [formFeedback, setFormFeedback] = useState<{
    type: "success" | "error" | "info";
    message: string;
    warnings?: string[];
  } | null>(null);

  // Innovation Lab form state
  const [propTitle, setPropTitle] = useState("");
  const [propProblem, setPropProblem] = useState("");
  const [propSolution, setPropSolution] = useState("");
  const [propCommunity, setPropCommunity] = useState("");
  const [propCategory, setPropCategory] = useState<ToolCategory>("Welfare & Eligibility");
  const [propJurisdiction, setPropJurisdiction] = useState("All India");
  const [propApis, setPropApis] = useState<string[]>(["GET /api/public/eseva/services"]);
  const [propFeedback, setPropFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Import/Export state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [bundleMessage, setBundleMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Share / Embed / Incoming shared link state
  const [sharedTool, setSharedTool] = useState<BuiltCivicTool | null>(null);
  const [embedMode, setEmbedMode] = useState(false);
  const [showEmbedForId, setShowEmbedForId] = useState<string | null>(null);
  const [shareCopiedKey, setShareCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    const loaded = loadStoredState();
    setUserTools(loaded.tools);
    setUserProposals(loaded.proposals);
    setEndorsedIds(loaded.endorsedIds);
    setUserWidgets(loaded.widgets);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("tool");
      const widgetToken = params.get("widget");
      const isEmbed = params.get("embed") === "1";
      setEmbedMode(isEmbed);
      if (token) {
        const decoded = decodeToolFromToken(token);
        if (decoded) {
          setSharedTool(decoded);
          setActiveTool(decoded);
        }
      }
      if (widgetToken) {
        const decodedWidget = decodeWidgetFromToken(widgetToken);
        if (decodedWidget) {
          setSharedWidget(decodedWidget);
          setWidgetDraft(createInitialWidgetDraft(decodedWidget));
          if (!isEmbed) {
            setActiveTab("widgets");
          }
        }
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        BUILDER_STORAGE_KEY,
        JSON.stringify({
          tools: userTools,
          proposals: userProposals,
          endorsedIds,
          widgets: userWidgets,
        }),
      );
      window.dispatchEvent(new CustomEvent(WIDGET_HOME_EVENT));
    } catch {
      // Storage quota full or disabled
    }
  }, [hydrated, userTools, userProposals, endorsedIds, userWidgets]);

  const allTools = useMemo(() => [...userTools, ...STARTER_TOOLS], [userTools]);
  const embeddedStudioWidgets = useMemo(
    () => [
      ...userWidgets.filter((w) => w.pinnedToStudio),
      ...STARTER_WIDGETS.filter((w) => w.pinnedToStudio),
    ],
    [userWidgets],
  );

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allTools.filter((tool) => {
      if (categoryFilter !== "ALL" && tool.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        tool.title.toLowerCase().includes(q) ||
        tool.summary.toLowerCase().includes(q) ||
        tool.targetAudience.toLowerCase().includes(q) ||
        tool.jurisdictionName.toLowerCase().includes(q)
      );
    });
  }, [allTools, searchQuery, categoryFilter]);

  const allProposals = useMemo(() => {
    const merged = [...userProposals, ...STARTER_PROPOSALS];
    return merged.map((p) => ({
      ...p,
      endorsed: endorsedIds.includes(p.id),
    }));
  }, [userProposals, endorsedIds]);

  const toggleApiSelection = (api: string, list: string[], setter: (v: string[]) => void) => {
    if (list.includes(api)) {
      setter(list.filter((item) => item !== api));
    } else {
      setter([...list, api]);
    }
  };

  const livePreviewTool: BuiltCivicTool = useMemo(() => {
    const items = toolChecklistRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    return {
      id: "preview",
      kind: toolKind,
      title: toolTitle.trim() || "Untitled Civic Tool",
      summary: toolSummary.trim() || "Describe how this tool helps citizens or local communities.",
      category: toolCategory,
      targetAudience: toolAudience.trim() || "General citizens",
      jurisdictionName: toolJurisdiction,
      officialPortalUrl: sanitizeExternalUrl(toolPortalUrl),
      appUrl: sanitizeExternalUrl(toolAppUrl),
      repoUrl: sanitizeExternalUrl(toolRepoUrl),
      apisUsed: toolApis,
      checklistItems: toolKind === "checklist" ? items : undefined,
      feeNote: toolFeeNote.trim() || undefined,
      slaNote: toolSlaNote.trim() || undefined,
      templateBody: toolKind === "template" ? toolTemplateBody : undefined,
      templateFields: toolKind === "template" ? extractTemplateFields(toolTemplateBody) : undefined,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      piiVerified: privacyPledge,
    };
  }, [
    toolKind,
    toolTitle,
    toolSummary,
    toolCategory,
    toolAudience,
    toolJurisdiction,
    toolPortalUrl,
    toolAppUrl,
    toolRepoUrl,
    toolApis,
    toolChecklistRaw,
    toolFeeNote,
    toolSlaNote,
    toolTemplateBody,
    privacyPledge,
  ]);

  const handleCreateTool = (e: React.FormEvent) => {
    e.preventDefault();
    setFormFeedback(null);

    if (toolTitle.trim().length < 4) {
      setFormFeedback({
        type: "error",
        message: "Please give your tool or product a clear name (at least 4 characters).",
      });
      return;
    }
    if (toolSummary.trim().length < 15) {
      setFormFeedback({
        type: "error",
        message: "Please add a short summary explaining how it helps people (at least 15 characters).",
      });
      return;
    }
    if (!privacyPledge) {
      setFormFeedback({
        type: "error",
        message: "Please confirm your tool follows the zero-personal-data safety pledge.",
      });
      return;
    }

    const items = toolChecklistRaw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (toolKind === "checklist" && items.length < 2) {
      setFormFeedback({
        type: "error",
        message: "Add at least 2 checklist items (one per line) so citizens can run it.",
      });
      return;
    }
    if (toolKind === "template" && toolTemplateBody.trim().length < 30) {
      setFormFeedback({
        type: "error",
        message: "Add a template body with [Placeholder] fields so citizens can generate drafts.",
      });
      return;
    }
    if (toolKind === "app" && toolAppUrl.trim() && !sanitizeExternalUrl(toolAppUrl)) {
      setFormFeedback({
        type: "error",
        message: "External app URL must start with https:// or http://.",
      });
      return;
    }

    // Automatic PII scrubbing across text fields
    const titleCheck = sanitizeCivicText(toolTitle.trim());
    const summaryCheck = sanitizeCivicText(toolSummary.trim());
    const templateCheck =
      toolKind === "template" ? sanitizeCivicText(toolTemplateBody) : { cleaned: "", warnings: [], hadPii: false };
    const warnings = Array.from(
      new Set([...titleCheck.warnings, ...summaryCheck.warnings, ...templateCheck.warnings]),
    );

    const newTool: BuiltCivicTool = {
      id: `user-tool-${Date.now()}`,
      kind: toolKind,
      title: titleCheck.cleaned,
      summary: summaryCheck.cleaned,
      category: toolCategory,
      targetAudience: sanitizeCivicText(toolAudience.trim() || "General citizens").cleaned,
      jurisdictionName: toolJurisdiction,
      officialPortalUrl: sanitizeExternalUrl(toolPortalUrl),
      appUrl: sanitizeExternalUrl(toolAppUrl),
      repoUrl: sanitizeExternalUrl(toolRepoUrl),
      apisUsed: toolApis.length > 0 ? toolApis : ["GET /api/public/eseva/services"],
      checklistItems:
        toolKind === "checklist" ? items.map((line) => sanitizeCivicText(line).cleaned) : undefined,
      feeNote: toolFeeNote.trim() ? sanitizeCivicText(toolFeeNote.trim()).cleaned : undefined,
      slaNote: toolSlaNote.trim() ? sanitizeCivicText(toolSlaNote.trim()).cleaned : undefined,
      templateBody: toolKind === "template" ? templateCheck.cleaned : undefined,
      templateFields:
        toolKind === "template" ? extractTemplateFields(templateCheck.cleaned) : undefined,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      piiVerified: true,
    };

    setUserTools((prev) => [newTool, ...prev]);
    setActiveTool(newTool);
    setToolTitle("");
    setToolSummary("");
    setToolAppUrl("");
    setToolRepoUrl("");
    setFormFeedback({
      type: "success",
      message: `"${newTool.title}" has been added to your platform catalog and is ready to run.`,
      warnings: warnings.length > 0 ? warnings : undefined,
    });
    setActiveTab("catalog");
  };

  const handleStartFromChallenge = (challenge: InnovationChallenge) => {
    setToolKind(challenge.suggestedKind);
    setToolTitle(challenge.title);
    setToolSummary(`${challenge.problem} ${challenge.starterHint}`);
    setToolCategory(challenge.category);
    setToolAudience(challenge.impactArea);
    setToolApis(challenge.suggestedApis);
    setFormFeedback({
      type: "info",
      message: `Pre-filled from innovation challenge: "${challenge.title}". Customise the details and click Add to Platform.`,
    });
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCreateProposal = (e: React.FormEvent) => {
    e.preventDefault();
    setPropFeedback(null);
    if (propTitle.trim().length < 5 || propProblem.trim().length < 15 || propSolution.trim().length < 15) {
      setPropFeedback({
        type: "error",
        message: "Please provide a clear title, problem statement, and proposed solution.",
      });
      return;
    }

    const proposal: InnovationProposal = {
      id: `user-prop-${Date.now()}`,
      title: sanitizeCivicText(propTitle.trim()).cleaned,
      problem: sanitizeCivicText(propProblem.trim()).cleaned,
      solution: sanitizeCivicText(propSolution.trim()).cleaned,
      targetCommunity: sanitizeCivicText(propCommunity.trim() || "All citizens").cleaned,
      category: propCategory,
      openLayers: propApis.length > 0 ? propApis : ["GET /api/public/eseva/services"],
      jurisdictionName: propJurisdiction,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      endorsed: true,
    };

    setUserProposals((prev) => [proposal, ...prev]);
    setEndorsedIds((prev) => (prev.includes(proposal.id) ? prev : [...prev, proposal.id]));
    setPropTitle("");
    setPropProblem("");
    setPropSolution("");
    setPropCommunity("");
    setPropFeedback({
      type: "success",
      message: `Innovation proposal "${proposal.title}" added locally. Export it from Share & Import to collaborate with others.`,
    });
  };

  const toggleEndorse = (id: string) => {
    setEndorsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const deleteUserTool = (id: string) => {
    setUserTools((prev) => prev.filter((t) => t.id !== id));
    if (activeTool?.id === id) setActiveTool(null);
    setConfirmDeleteId(null);
  };

  const deleteUserProposal = (id: string) => {
    setUserProposals((prev) => prev.filter((p) => p.id !== id));
  };

  const exportBundle = () => {
    const bundle: CivicBuilderBundle = {
      schema: "sewanadu-builder-bundle/v1",
      exportedAt: new Date().toISOString(),
      tools: userTools,
      proposals: userProposals,
      widgets: userWidgets,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "sewanadu-builder-bundle.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBundleMessage({
      type: "success",
      text: `Exported ${userTools.length} tool(s), ${userWidgets.length} widget(s), and ${userProposals.length} innovation proposal(s).`,
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBundleMessage(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as Partial<CivicBuilderBundle>;
      if (
        !Array.isArray(parsed.tools) &&
        !Array.isArray(parsed.proposals) &&
        !Array.isArray(parsed.widgets)
      ) {
        throw new Error("Invalid bundle format. Expected a SewaNadu builder JSON file.");
      }

      const incomingTools = (parsed.tools || [])
        .filter((t) => t && typeof t.title === "string" && typeof t.summary === "string")
        .map((t) => ({
          ...t,
          id: `imp-tool-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: sanitizeCivicText(t.title).cleaned,
          summary: sanitizeCivicText(t.summary).cleaned,
          officialPortalUrl: sanitizeExternalUrl(t.officialPortalUrl),
          appUrl: sanitizeExternalUrl(t.appUrl),
          repoUrl: sanitizeExternalUrl(t.repoUrl),
          source: "user" as const,
          piiVerified: true,
        }));

      const incomingProps = (parsed.proposals || [])
        .filter((p) => p && typeof p.title === "string" && typeof p.solution === "string")
        .map((p) => ({
          ...p,
          id: `imp-prop-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: sanitizeCivicText(p.title).cleaned,
          problem: sanitizeCivicText(p.problem || "").cleaned,
          solution: sanitizeCivicText(p.solution).cleaned,
          source: "user" as const,
          endorsed: false,
        }));

      const incomingWidgets: CivicWidget[] = (parsed.widgets || [])
        .filter((w) => w && typeof w.title === "string")
        .map((w) => ({
          ...w,
          id: `imp-widget-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: sanitizeCivicText(w.title).cleaned.slice(0, 140),
          subtitle: sanitizeCivicText(w.subtitle || "").cleaned.slice(0, 400),
          blocks: sanitizeWidgetBlocks(w.blocks),
          pinnedToStudio: Boolean(w.pinnedToStudio ?? true),
          pinnedToHome: Boolean(w.pinnedToHome ?? false),
          source: "user" as const,
          piiVerified: true,
        }));

      setUserTools((prev) => [...incomingTools, ...prev]);
      setUserProposals((prev) => [...incomingProps, ...prev]);
      setUserWidgets((prev) => [...incomingWidgets, ...prev]);
      setBundleMessage({
        type: "success",
        text: `Imported ${incomingTools.length} tool(s), ${incomingWidgets.length} widget(s), and ${incomingProps.length} proposal(s) safely with PII screening.`,
      });
    } catch (err) {
      setBundleMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Could not read JSON file.",
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const clearLocalData = () => {
    setUserTools([]);
    setUserProposals([]);
    setUserWidgets([]);
    setEndorsedIds([]);
    setActiveTool(null);
    setConfirmClearAll(false);
    setBundleMessage({
      type: "success",
      text: "Cleared all locally created tools, widgets, and proposals. Starter blueprints remain available.",
    });
  };

  const studioJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: "SewaNadu Civic Builder Studio & Innovation Lab",
        url: "https://sewanadu.in/build",
        applicationCategory: "GovernmentApplication",
        operatingSystem: "All",
        description:
          "Create, run, share, and propose zero-PII civic tools and public-interest products built on SewaNadu open infrastructure.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "SewaNadu", item: "https://sewanadu.in/" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Civic Builder Studio & Innovation Lab",
            item: "https://sewanadu.in/build",
          },
        ],
      },
    ],
  };

  const copyShareValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setShareCopiedKey(key);
      window.setTimeout(() => setShareCopiedKey(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const handleRemixTool = (tool: BuiltCivicTool) => {
    setToolKind(tool.kind);
    setToolTitle(
      tool.title.endsWith("(Adapted)") ? tool.title : `${tool.title} (Adapted)`,
    );
    setToolSummary(tool.summary);
    setToolCategory(tool.category);
    setToolAudience(tool.targetAudience);
    setToolJurisdiction(tool.jurisdictionName);
    setToolPortalUrl(tool.officialPortalUrl || "https://services.india.gov.in/");
    setToolAppUrl(tool.appUrl || "");
    setToolRepoUrl(tool.repoUrl || "");
    setToolApis(tool.apisUsed.length > 0 ? tool.apisUsed : ["GET /api/public/eseva/services"]);
    if (tool.kind === "checklist") {
      setToolChecklistRaw((tool.checklistItems || []).join("\n"));
      setToolFeeNote(tool.feeNote || "");
      setToolSlaNote(tool.slaNote || "");
    } else if (tool.kind === "template") {
      setToolTemplateBody(tool.templateBody || "");
    }
    setPrivacyPledge(true);
    setFormFeedback({
      type: "info",
      message: `Remixing "${tool.title}". Edit for your state, language, or community and click Add Tool to Platform.`,
    });
    setActiveTab("create");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const saveSharedCopyToStudio = (tool: BuiltCivicTool) => {
    const savedCopy: BuiltCivicTool = {
      ...tool,
      id: `user-tool-${Date.now()}`,
      source: "user",
      createdAt: new Date().toISOString().split("T")[0],
    };
    setUserTools((prev) => [savedCopy, ...prev]);
    setSharedTool(null);
    setActiveTool(savedCopy);
    setFormFeedback({
      type: "success",
      message: `Saved a copy of "${savedCopy.title}" to your Builder Studio.`,
    });
  };

  const handleSaveWidget = (widget: CivicWidget, warnings: string[]) => {
    setUserWidgets((prev) => {
      const exists = prev.some((w) => w.id === widget.id);
      if (exists) {
        return prev.map((w) => (w.id === widget.id ? widget : w));
      }
      return [widget, ...prev];
    });
    setSharedWidget(null);
    setWidgetDraft(createInitialWidgetDraft());
    const destNote = widget.pinnedToHome
      ? "Pinned to both Builder Studio and the SewaNadu Home Page Quick Desk."
      : widget.pinnedToStudio
        ? "Embedded live inside the Builder Studio Showcase."
        : "Saved locally inside your Builder Studio.";
    setFormFeedback({
      type: "success",
      message: `Saved widget "${widget.title}". ${destNote}`,
      warnings: warnings.length > 0 ? warnings : undefined,
    });
    setActiveTab("catalog");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleWidgetPinHome = (widget: CivicWidget) => {
    if (widget.source === "starter") {
      const cloned: CivicWidget = {
        ...widget,
        id: `user-widget-${Date.now()}`,
        source: "user",
        pinnedToStudio: true,
        pinnedToHome: true,
        createdAt: new Date().toISOString().split("T")[0],
      };
      setUserWidgets((prev) => [cloned, ...prev]);
      setFormFeedback({
        type: "success",
        message: `Pinned "${widget.title}" to the SewaNadu Home Page Quick Desk.`,
      });
      return;
    }
    setUserWidgets((prev) =>
      prev.map((w) => (w.id === widget.id ? { ...w, pinnedToHome: !w.pinnedToHome } : w)),
    );
  };

  const deleteUserWidget = (id: string) => {
    setUserWidgets((prev) => prev.filter((w) => w.id !== id));
    setConfirmDeleteWidgetId(null);
  };

  // Distraction-free standalone widget when embedded via <iframe src="/build?embed=1&widget=...">
  if (embedMode && sharedWidget) {
    return (
      <main className="institutional-theme min-h-screen bg-brand-cream-bg p-3 sm:p-4 font-sans text-charcoal-900">
        <div className="mx-auto max-w-2xl">
          <CivicWidgetRenderer
            widget={sharedWidget}
            footerSlot={
              <div className="flex flex-wrap items-center justify-between gap-2 text-charcoal-500">
                <span>Zero-PII Civic Widget · Built on SewaNadu</span>
                <a
                  href={buildWidgetShareUrl(sharedWidget)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-public-blue hover:underline"
                >
                  Edit &amp; Remix on SewaNadu
                </a>
              </div>
            }
          />
        </div>
      </main>
    );
  }

  // Distraction-free standalone tool when embedded via <iframe src="/build?embed=1&tool=...">
  if (embedMode && sharedTool) {
    return (
      <main className="institutional-theme min-h-screen bg-brand-cream-bg p-4 font-sans text-charcoal-900">
        <div className="mx-auto max-w-2xl rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-4">
          <div className="border-b border-border-subtle pb-3 space-y-1">
            <div className="text-[11px] font-medium text-brand-coral-text">
              {kindLabel(sharedTool.kind)} · {sharedTool.category} · {sharedTool.jurisdictionName}
            </div>
            <h1 className="font-display text-lg font-bold text-charcoal-900">
              {sharedTool.title}
            </h1>
            <p className="text-xs text-charcoal-600">{sharedTool.summary}</p>
          </div>
          <ToolRunner tool={sharedTool} />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-[11px] text-charcoal-500">
            <span>Zero-PII civic tool · Verify rules on official .gov.in portals</span>
            <a
              href={buildToolShareUrl(sharedTool)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-public-blue hover:underline"
            >
              Open &amp; Remix on SewaNadu
            </a>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="institutional-theme min-h-screen bg-brand-cream-bg font-sans text-charcoal-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(studioJsonLd) }}
      />

      <div className="flex h-1 select-none" aria-hidden="true">
        <span className="w-1/3 bg-[#FF671F]" />
        <span className="w-1/3 bg-white dark:bg-slate-200 border-y border-border-subtle/60" />
        <span className="w-1/3 bg-[#046A38]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur-md">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-public-blue text-white">
              <Wrench className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-bold text-charcoal-900">
                SewaNadu <span className="text-xs font-semibold text-brand-coral-text">सेवानाडु</span>
              </span>
              <span className="block truncate text-[11px] font-medium text-charcoal-500">
                Builder Studio &amp; Innovation Lab
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Studio navigation">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Directory
            </Link>
            <Link
              to="/developers"
              className="hidden md:inline-flex items-center text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 whitespace-nowrap"
            >
              Open API
            </Link>
            <Link
              to="/civic-exchange"
              className="hidden md:inline-flex items-center text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 whitespace-nowrap"
            >
              Civic Exchange
            </Link>
            <LanguageSwitcher compact />
            <ThemeToggle variant="icon" language={language} />
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 sm:px-6 lg:px-8 space-y-8">
        {/* Hero */}
        <section className="space-y-4 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-coral-text">
            <span>Co-Creation Workspace</span>
            <span aria-hidden="true" className="text-charcoal-400">·</span>
            <span>Privacy-First Local Storage</span>
            <span aria-hidden="true" className="text-charcoal-400">·</span>
            <span>Exportable JSON Bundles</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-charcoal-900 leading-tight">
            Build, add, and innovate civic tools directly on SewaNadu.
          </h1>

          <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed max-w-3xl">
            Create interactive document checklists, draft letter generators, or register your own
            open-source apps and products — plus propose new civic innovations. Your creations stay
            on this device with automatic PII screening, and can be exported as a JSON bundle to
            share with teams, NGOs, or communities.
          </p>
        </section>

        {/* Primary Tab Bar */}
        <div
          className="flex flex-wrap items-center gap-1 border-b border-border-subtle pb-3"
          role="tablist"
          aria-label="Builder Studio sections"
        >
          {(
            [
              { id: "catalog", label: `Tools & Products (${allTools.length})`, icon: CheckSquare },
              {
                id: "widgets",
                label: `Widget Builder (${embeddedStudioWidgets.length})`,
                icon: LayoutGrid,
              },
              { id: "create", label: "Create & Add Tool", icon: Plus },
              { id: "innovation", label: "Innovation Lab", icon: Lightbulb },
              { id: "share", label: "Share & Import", icon: Share2 },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-public-blue text-white"
                    : "text-charcoal-700 hover:bg-brand-cream-card hover:text-charcoal-900"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Catalog & Live Runner */}
        {activeTab === "catalog" && (
          <section className="space-y-6">
            {formFeedback && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs space-y-1 ${
                  formFeedback.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
                    : "border-border-subtle bg-brand-cream-card text-charcoal-800"
                }`}
              >
                <div className="font-semibold">{formFeedback.message}</div>
                {formFeedback.warnings?.map((w) => (
                  <div key={w} className="text-[11px] opacity-85">
                    Privacy check: {w}
                  </div>
                ))}
              </div>
            )}

            {/* Search & Category Filter */}
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tools, checklists, or communities..."
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-card pl-9 pr-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as "ALL" | ToolCategory)}
                  aria-label="Filter by category"
                  className="rounded-lg border border-border-subtle bg-brand-cream-card px-3 py-2 text-xs font-medium text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                >
                  <option value="ALL">All categories</option>
                  {TOOL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  onClick={() => setActiveTab("create")}
                  className="bg-public-blue hover:bg-public-blue/90 text-white shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add Tool
                </Button>
              </div>
            </div>

            {/* Active Tool Runner Panel */}
            {activeTool && (
              <div className="rounded-2xl border-2 border-public-blue/40 bg-brand-cream-card p-5 sm:p-6 space-y-4">
                {sharedTool && activeTool.id === sharedTool.id && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-public-blue/30 bg-public-blue-soft px-4 py-3 text-xs text-charcoal-900">
                    <span>
                      Opened from a shared link (<strong>zero personal data</strong>). You can run
                      it immediately, translate it, print a PDF brief, or save your own copy.
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => saveSharedCopyToStudio(sharedTool)}
                      className="bg-public-blue hover:bg-public-blue/90 text-white shrink-0"
                    >
                      Save Copy to Studio
                    </Button>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-border-subtle pb-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-coral-text">
                      <span>{kindLabel(activeTool.kind)}</span>
                      <span aria-hidden="true" className="text-charcoal-400">·</span>
                      <span>{activeTool.category}</span>
                      <span aria-hidden="true" className="text-charcoal-400">·</span>
                      <span>{activeTool.jurisdictionName}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold text-charcoal-900 mt-1">
                      {activeTool.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleRemixTool(activeTool)}
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-brand-cream-dark cursor-pointer"
                    >
                      <GitFork className="h-3.5 w-3.5" aria-hidden="true" />
                      Remix
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        copyShareValue(`link-${activeTool.id}`, buildToolShareUrl(activeTool))
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs font-semibold text-public-blue hover:bg-brand-cream-dark cursor-pointer"
                    >
                      {shareCopiedKey === `link-${activeTool.id}` ? (
                        <Check className="h-3.5 w-3.5 text-[#046A38]" aria-hidden="true" />
                      ) : (
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {shareCopiedKey === `link-${activeTool.id}` ? "Link Copied" : "Share Link"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setShowEmbedForId((prev) =>
                          prev === activeTool.id ? null : activeTool.id,
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-brand-cream-dark cursor-pointer"
                    >
                      <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Embed
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTool(null);
                        setShowEmbedForId(null);
                      }}
                      aria-label="Close runner"
                      className="rounded-lg p-1.5 text-charcoal-500 hover:bg-brand-cream-bg hover:text-charcoal-900 cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {showEmbedForId === activeTool.id && (
                  <div className="rounded-xl border border-border-subtle bg-brand-cream-bg p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-charcoal-800">
                        Embeddable iframe widget (paste on any school, Panchayat, NGO, or RWA site)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyShareValue(`embed-${activeTool.id}`, buildToolEmbedCode(activeTool))
                        }
                        className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline shrink-0 cursor-pointer"
                      >
                        {shareCopiedKey === `embed-${activeTool.id}` ? (
                          <Check className="h-3.5 w-3.5 text-[#046A38]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {shareCopiedKey === `embed-${activeTool.id}` ? "Copied" : "Copy code"}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg bg-[#0A192F] p-3 font-mono text-[11px] text-slate-100">
                      <code>{buildToolEmbedCode(activeTool)}</code>
                    </pre>
                  </div>
                )}

                <ToolRunner tool={activeTool} />
              </div>
            )}

            {/* Catalog Grid */}
            {filteredTools.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border-subtle bg-brand-cream-card p-8 text-center space-y-3">
                <p className="text-sm text-charcoal-600">
                  No tools match your current filter. Try clearing the search or create a new tool.
                </p>
                <Button type="button" variant="outline" onClick={() => { setSearchQuery(""); setCategoryFilter("ALL"); }}>
                  Clear filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTools.map((tool) => (
                  <article
                    key={tool.id}
                    className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-charcoal-500">
                        <span className="text-brand-coral-text font-semibold">
                          {kindLabel(tool.kind)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{tool.source === "starter" ? "Starter Blueprint" : "Added by You"}</span>
                      </div>
                      <h3 className="font-display text-base font-bold text-charcoal-900 leading-snug">
                        {tool.title}
                      </h3>
                      <p className="text-xs text-charcoal-600 leading-relaxed">{tool.summary}</p>
                      <div className="pt-1 text-[11px] text-charcoal-500">
                        {tool.category} · {tool.jurisdictionName} · {tool.targetAudience}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border-subtle pt-3">
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            setActiveTool(tool);
                            setShowEmbedForId(null);
                            window.scrollTo({ top: 180, behavior: "smooth" });
                          }}
                          className="bg-public-blue hover:bg-public-blue/90 text-white text-xs"
                        >
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          {tool.kind === "app" ? "Details" : "Run"}
                        </Button>
                        <button
                          type="button"
                          onClick={() => handleRemixTool(tool)}
                          title="Remix / adapt this tool"
                          className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-brand-cream-bg px-2 py-1.5 text-[11px] font-semibold text-charcoal-700 hover:bg-brand-cream-dark cursor-pointer"
                        >
                          <GitFork className="h-3 w-3" aria-hidden="true" />
                          Remix
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            copyShareValue(`card-${tool.id}`, buildToolShareUrl(tool))
                          }
                          aria-label={`Copy share link for ${tool.title}`}
                          title="Copy share link"
                          className="p-1.5 text-charcoal-500 hover:text-public-blue transition-colors cursor-pointer"
                        >
                          {shareCopiedKey === `card-${tool.id}` ? (
                            <Check className="h-3.5 w-3.5 text-[#046A38]" />
                          ) : (
                            <Link2 className="h-3.5 w-3.5" />
                          )}
                        </button>

                        {tool.source === "user" && (
                          confirmDeleteId === tool.id ? (
                            <div className="flex items-center gap-1.5 text-[11px]">
                              <button
                                type="button"
                                onClick={() => deleteUserTool(tool.id)}
                                className="font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="text-charcoal-500 hover:underline cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(tool.id)}
                              aria-label={`Remove ${tool.title}`}
                              className="p-1.5 text-charcoal-400 hover:text-rose-600 transition-colors cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Embedded Platform Widgets Showcase */}
            <div className="border-t border-border-subtle pt-8 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-semibold text-brand-coral-text">
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Embedded on SewaNadu</span>
                  </div>
                  <h2 className="font-display text-2xl font-bold text-charcoal-900">
                    Platform Civic Widgets ({embeddedStudioWidgets.length})
                  </h2>
                  <p className="text-xs text-charcoal-600">
                    Live assembled widgets running directly inside the platform. Edit any widget,
                    pin it to the SewaNadu homepage, or copy its iframe embed code.
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    setWidgetDraft(createInitialWidgetDraft());
                    setActiveTab("widgets");
                  }}
                  className="bg-public-blue hover:bg-public-blue/90 text-white shrink-0"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Assemble New Widget
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                {embeddedStudioWidgets.map((widget) => (
                  <div key={widget.id} className="space-y-2 flex flex-col">
                    <div className="flex-1">
                      <CivicWidgetRenderer
                        widget={widget}
                        footerSlot={
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-charcoal-500">
                              {widget.source === "starter" ? "Starter Widget" : "Built by You"}
                              {widget.pinnedToHome ? " · Pinned to Home" : ""}
                            </span>
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setWidgetDraft(createInitialWidgetDraft(widget));
                                  setActiveTab("widgets");
                                  window.scrollTo({ top: 0, behavior: "smooth" });
                                }}
                                className="inline-flex items-center gap-1 font-semibold text-charcoal-700 hover:text-public-blue cursor-pointer"
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleWidgetPinHome(widget)}
                                className="inline-flex items-center gap-1 font-semibold text-charcoal-700 hover:text-public-blue cursor-pointer"
                              >
                                {widget.pinnedToHome ? (
                                  <>
                                    <PinOff className="h-3 w-3" aria-hidden="true" /> Unpin Home
                                  </>
                                ) : (
                                  <>
                                    <Pin className="h-3 w-3" aria-hidden="true" /> Pin to Home
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  copyShareValue(
                                    `wlink-${widget.id}`,
                                    buildWidgetShareUrl(widget),
                                  )
                                }
                                className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline cursor-pointer"
                              >
                                {shareCopiedKey === `wlink-${widget.id}` ? (
                                  <Check className="h-3 w-3 text-[#046A38]" />
                                ) : (
                                  <Link2 className="h-3 w-3" />
                                )}
                                {shareCopiedKey === `wlink-${widget.id}` ? "Copied" : "Share"}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setShowWidgetEmbedId((prev) =>
                                    prev === widget.id ? null : widget.id,
                                  )
                                }
                                className="inline-flex items-center gap-1 font-semibold text-charcoal-700 hover:text-charcoal-900 cursor-pointer"
                              >
                                <Code2 className="h-3 w-3" />
                                Embed
                              </button>
                              {widget.source === "user" &&
                                (confirmDeleteWidgetId === widget.id ? (
                                  <span className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => deleteUserWidget(widget.id)}
                                      className="font-semibold text-rose-700 hover:underline cursor-pointer"
                                    >
                                      Confirm
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteWidgetId(null)}
                                      className="text-charcoal-500 hover:underline cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteWidgetId(widget.id)}
                                    aria-label={`Delete widget ${widget.title}`}
                                    className="text-charcoal-400 hover:text-rose-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                ))}
                            </div>
                          </div>
                        }
                      />
                    </div>

                    {showWidgetEmbedId === widget.id && (
                      <div className="rounded-xl border border-border-subtle bg-brand-cream-card p-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-semibold text-charcoal-800">
                            Iframe embed code for external sites
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copyShareValue(`wembed-${widget.id}`, buildWidgetEmbedCode(widget))
                            }
                            className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline cursor-pointer"
                          >
                            {shareCopiedKey === `wembed-${widget.id}` ? (
                              <Check className="h-3 w-3 text-[#046A38]" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            {shareCopiedKey === `wembed-${widget.id}` ? "Copied" : "Copy"}
                          </button>
                        </div>
                        <pre className="overflow-x-auto rounded-lg bg-[#0A192F] p-2.5 font-mono text-[10px] text-slate-100">
                          <code>{buildWidgetEmbedCode(widget)}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab: Interactive Civic Widget Builder */}
        {activeTab === "widgets" && (
          <section className="space-y-4">
            {sharedWidget && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-public-blue/30 bg-public-blue-soft px-4 py-3 text-xs text-charcoal-900">
                <span>
                  Loaded shared widget <strong>&ldquo;{sharedWidget.title}&rdquo;</strong> (zero
                  personal data). Customize any block below, then save to embed it on SewaNadu.
                </span>
                <button
                  type="button"
                  onClick={() => setSharedWidget(null)}
                  className="text-xs font-semibold text-public-blue hover:underline shrink-0 cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            )}

            <CivicWidgetBuilder
              draft={widgetDraft}
              onDraftChange={setWidgetDraft}
              onSaveWidget={handleSaveWidget}
              onResetDraft={() => {
                setSharedWidget(null);
                setWidgetDraft(createInitialWidgetDraft());
              }}
            />
          </section>
        )}

        {/* Tab 2: Create & Add Tool */}
        {activeTab === "create" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateTool}
              className="lg:col-span-7 rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-5"
            >
              <div className="space-y-1">
                <h2 className="font-display text-2xl font-bold text-charcoal-900">
                  Create &amp; Add a Civic Tool or Product
                </h2>
                <p className="text-xs text-charcoal-600">
                  Choose a builder mode below. Personal identifiers (phone, email, Aadhaar, PAN) are
                  automatically scrubbed before saving.
                </p>
              </div>

              {formFeedback && (
                <div
                  className={`rounded-xl border px-4 py-3 text-xs ${
                    formFeedback.type === "error"
                      ? "border-rose-300 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:border-rose-800 dark:text-rose-200"
                      : "border-public-blue/30 bg-public-blue-soft text-charcoal-900"
                  }`}
                >
                  {formFeedback.message}
                </div>
              )}

              {/* Mode Selector */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(
                  [
                    { id: "checklist", label: "Checklist Tool", desc: "Step-by-step proofs", icon: CheckSquare },
                    { id: "template", label: "Draft Generator", desc: "[Placeholder] letters", icon: FileText },
                    { id: "app", label: "External Product", desc: "Register web/bot app", icon: ExternalLink },
                  ] as const
                ).map((mode) => {
                  const Icon = mode.icon;
                  const active = toolKind === mode.id;
                  return (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setToolKind(mode.id)}
                      className={`text-left rounded-xl border p-3 transition-colors cursor-pointer ${
                        active
                          ? "border-public-blue bg-public-blue-soft"
                          : "border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-card"
                      }`}
                    >
                      <Icon className="h-4 w-4 text-public-blue mb-1.5" aria-hidden="true" />
                      <div className="text-xs font-bold text-charcoal-900">{mode.label}</div>
                      <div className="text-[11px] text-charcoal-500">{mode.desc}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1 text-xs font-semibold text-charcoal-700 sm:col-span-2">
                  <span>Tool or Product Name</span>
                  <input
                    type="text"
                    required
                    value={toolTitle}
                    onChange={(e) => setToolTitle(e.target.value)}
                    placeholder="e.g. Ration Card e-KYC Helper for Senior Citizens"
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-sm text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700 sm:col-span-2">
                  <span>How it helps people (Summary)</span>
                  <textarea
                    rows={2}
                    required
                    value={toolSummary}
                    onChange={(e) => setToolSummary(e.target.value)}
                    placeholder="Explain the problem it solves and who benefits most."
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>Category</span>
                  <select
                    value={toolCategory}
                    onChange={(e) => setToolCategory(e.target.value as ToolCategory)}
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  >
                    {TOOL_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>State / UT Scope</span>
                  <select
                    value={toolJurisdiction}
                    onChange={(e) => setToolJurisdiction(e.target.value)}
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  >
                    <option value="All India">All India</option>
                    {JURISDICTIONS.map((j) => (
                      <option key={j.id} value={j.name}>
                        {j.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>Who is this for?</span>
                  <input
                    type="text"
                    value={toolAudience}
                    onChange={(e) => setToolAudience(e.target.value)}
                    placeholder="e.g. Farmers, students, RWAs"
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>Official .gov.in reference URL</span>
                  <input
                    type="url"
                    value={toolPortalUrl}
                    onChange={(e) => setToolPortalUrl(e.target.value)}
                    placeholder="https://services.india.gov.in/"
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  />
                </label>
              </div>

              {toolKind === "checklist" && (
                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Checklist Steps (one item per line)</span>
                    <textarea
                      rows={5}
                      value={toolChecklistRaw}
                      onChange={(e) => setToolChecklistRaw(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs font-mono text-charcoal-900"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                      <span>Official fee note (optional)</span>
                      <input
                        type="text"
                        value={toolFeeNote}
                        onChange={(e) => setToolFeeNote(e.target.value)}
                        placeholder="e.g. Free on official portal"
                        className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                      <span>Expected SLA timeline (optional)</span>
                      <input
                        type="text"
                        value={toolSlaNote}
                        onChange={(e) => setToolSlaNote(e.target.value)}
                        placeholder="e.g. 15–30 days"
                        className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                      />
                    </label>
                  </div>
                </div>
              )}

              {toolKind === "template" && (
                <div className="space-y-2 border-t border-border-subtle pt-4">
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Template Body (wrap dynamic fields in [Square Brackets])</span>
                    <textarea
                      rows={8}
                      value={toolTemplateBody}
                      onChange={(e) => setToolTemplateBody(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs font-mono text-charcoal-900 leading-relaxed"
                    />
                  </label>
                  <p className="text-[11px] text-charcoal-500">
                    Detected fillable fields:{" "}
                    {extractTemplateFields(toolTemplateBody).length > 0
                      ? extractTemplateFields(toolTemplateBody).join(" · ")
                      : "None yet — add [Field Name] placeholders."}
                  </p>
                </div>
              )}

              {toolKind === "app" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border-subtle pt-4">
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Live App / Bot URL (https://)</span>
                    <input
                      type="url"
                      value={toolAppUrl}
                      onChange={(e) => setToolAppUrl(e.target.value)}
                      placeholder="https://your-civic-tool.example.org"
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Open-Source Repository URL (optional)</span>
                    <input
                      type="url"
                      value={toolRepoUrl}
                      onChange={(e) => setToolRepoUrl(e.target.value)}
                      placeholder="https://github.com/..."
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                    />
                  </label>
                </div>
              )}

              {/* SewaNadu API Dependencies */}
              <div className="space-y-2 border-t border-border-subtle pt-4">
                <div className="text-xs font-semibold text-charcoal-700">
                  SewaNadu Open APIs used
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {OPEN_API_OPTIONS.map((api) => {
                    const checked = toolApis.includes(api);
                    return (
                      <label
                        key={api}
                        className="flex items-center gap-2 text-[11px] font-mono text-charcoal-700 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleApiSelection(api, toolApis, setToolApis)}
                          className="rounded border-border-subtle text-public-blue"
                        />
                        <span className="truncate">{api}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-brand-cream-bg p-3 text-xs text-charcoal-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={privacyPledge}
                  onChange={(e) => setPrivacyPledge(e.target.checked)}
                  className="mt-0.5 rounded border-border-subtle"
                />
                <span>
                  I confirm this tool does not collect Aadhaar, PAN, OTPs, passwords, or private
                  citizen data, and keeps official government submission links clearly labelled.
                </span>
              </label>

              <Button
                type="submit"
                className="w-full sm:w-auto bg-public-blue hover:bg-public-blue/90 text-white px-6"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Tool to Platform
              </Button>
            </form>

            {/* Live Interactive Preview */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-border-subtle pb-3">
                <div className="text-xs font-semibold text-charcoal-700">Live Interactive Preview</div>
                <span className="text-[11px] text-charcoal-500">{kindLabel(livePreviewTool.kind)}</span>
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-charcoal-900">
                  {livePreviewTool.title}
                </h3>
                <p className="text-xs text-charcoal-600">{livePreviewTool.summary}</p>
              </div>
              <ToolRunner tool={livePreviewTool} />
            </aside>
          </section>
        )}

        {/* Tab 3: Innovation Lab */}
        {activeTab === "innovation" && (
          <section className="space-y-12">
            {/* Open Challenges */}
            <div className="space-y-5">
              <div className="space-y-1.5 max-w-3xl">
                <h2 className="font-display text-2xl font-bold text-charcoal-900">
                  Open Civic Innovation Challenges
                </h2>
                <p className="text-sm text-charcoal-600">
                  Pick a high-impact public problem below to pre-fill the Tool Builder and start
                  creating a practical solution right away.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {INNOVATION_CHALLENGES.map((challenge) => (
                  <article
                    key={challenge.id}
                    className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-4"
                  >
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-brand-coral-text">
                        {challenge.category} · {challenge.impactArea}
                      </div>
                      <h3 className="font-display text-lg font-bold text-charcoal-900">
                        {challenge.title}
                      </h3>
                      <p className="text-sm text-charcoal-600 leading-relaxed">
                        {challenge.problem}
                      </p>
                      <p className="text-xs text-charcoal-500 pt-1">
                        Starter idea: {challenge.starterHint}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                      <span className="font-mono text-[11px] text-charcoal-500">
                        {kindLabel(challenge.suggestedKind)}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleStartFromChallenge(challenge)}
                        className="bg-public-blue hover:bg-public-blue/90 text-white"
                      >
                        <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                        Build Tool for Challenge
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Submit Innovation Proposal + Community Proposals List */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start border-t border-border-subtle pt-10">
              <form
                onSubmit={handleCreateProposal}
                className="lg:col-span-5 rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-4"
              >
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-charcoal-900">
                    Propose a New Civic Innovation
                  </h3>
                  <p className="text-xs text-charcoal-600">
                    Share an idea for a tool, policy utility, or product that creates real value in
                    others&apos; lives.
                  </p>
                </div>

                {propFeedback && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      propFeedback.type === "error"
                        ? "border-rose-300 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                        : "border-emerald-300 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                    }`}
                  >
                    {propFeedback.message}
                  </div>
                )}

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>Innovation Title</span>
                  <input
                    type="text"
                    required
                    value={propTitle}
                    onChange={(e) => setPropTitle(e.target.value)}
                    placeholder="e.g. Flood-Season Shelter & Ration Desk Map"
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>Problem It Solves</span>
                  <textarea
                    rows={2}
                    required
                    value={propProblem}
                    onChange={(e) => setPropProblem(e.target.value)}
                    placeholder="Who faces this problem today and why is it hard?"
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>Proposed Product or Solution</span>
                  <textarea
                    rows={3}
                    required
                    value={propSolution}
                    onChange={(e) => setPropSolution(e.target.value)}
                    placeholder="Describe the tool, workflow, or public-interest product."
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Community Served</span>
                    <input
                      type="text"
                      value={propCommunity}
                      onChange={(e) => setPropCommunity(e.target.value)}
                      placeholder="e.g. Daily wage workers"
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Category</span>
                    <select
                      value={propCategory}
                      onChange={(e) => setPropCategory(e.target.value as ToolCategory)}
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                    >
                      {TOOL_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                  <span>State / UT Scope</span>
                  <select
                    value={propJurisdiction}
                    onChange={(e) => setPropJurisdiction(e.target.value)}
                    className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                  >
                    <option value="All India">All India</option>
                    {JURISDICTIONS.map((j) => (
                      <option key={j.id} value={j.name}>
                        {j.name}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-charcoal-700">Open Layers Used</div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {OPEN_API_OPTIONS.slice(0, 4).map((api) => (
                      <label key={api} className="flex items-center gap-2 text-[11px] font-mono text-charcoal-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={propApis.includes(api)}
                          onChange={() => toggleApiSelection(api, propApis, setPropApis)}
                        />
                        <span className="truncate">{api}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <Button type="submit" className="w-full bg-public-blue hover:bg-public-blue/90 text-white">
                  <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  Save Innovation Proposal
                </Button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <h3 className="font-display text-xl font-bold text-charcoal-900">
                  Innovation Pipeline ({allProposals.length})
                </h3>
                {allProposals.map((prop) => (
                  <article
                    key={prop.id}
                    className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-charcoal-500">
                          {prop.category} · {prop.jurisdictionName} ·{" "}
                          {prop.source === "starter" ? "Starter Concept" : "Added by You"}
                        </div>
                        <h4 className="font-display text-base font-bold text-charcoal-900">
                          {prop.title}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleEndorse(prop.id)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            prop.endorsed
                              ? "border-public-blue bg-public-blue-soft text-public-blue"
                              : "border-border-subtle bg-brand-cream-bg text-charcoal-700 hover:bg-brand-cream-dark"
                          }`}
                        >
                          <Bookmark className="h-3 w-3" aria-hidden="true" />
                          {prop.endorsed ? "Saved" : "Endorse"}
                        </button>
                        {prop.source === "user" && (
                          <button
                            type="button"
                            onClick={() => deleteUserProposal(prop.id)}
                            aria-label={`Delete ${prop.title}`}
                            className="p-1.5 text-charcoal-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-charcoal-600 leading-relaxed">
                      <strong>Problem:</strong> {prop.problem}
                    </p>
                    <p className="text-xs text-charcoal-700 leading-relaxed">
                      <strong>Solution:</strong> {prop.solution}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-[11px] text-charcoal-500">
                      <span>For: {prop.targetCommunity}</span>
                      <span className="font-mono">{prop.openLayers.slice(0, 2).join(" · ")}</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Tab 4: Share & Import Bundle */}
        {activeTab === "share" && (
          <section className="max-w-3xl space-y-6">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-bold text-charcoal-900">
                Export, Share &amp; Import Builder Bundles
              </h2>
              <p className="text-sm text-charcoal-600">
                Because SewaNadu stores zero personal data on external servers, your created tools
                and proposals stay private on your device. Export a clean JSON bundle to share with
                teammates, classrooms, NGOs, or open-source contributors.
              </p>
            </div>

            {bundleMessage && (
              <div
                className={`rounded-xl border px-4 py-3 text-xs ${
                  bundleMessage.type === "success"
                    ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                    : "border-rose-300 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200"
                }`}
              >
                {bundleMessage.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-3">
                <Download className="h-5 w-5 text-public-blue" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-charcoal-900">
                  Export Your Creations
                </h3>
                <p className="text-xs text-charcoal-600 leading-relaxed">
                  Download {userTools.length} custom tool(s), {userWidgets.length} civic widget(s),
                  and {userProposals.length} innovation proposal(s) as a portable JSON file.
                </p>
                <Button
                  type="button"
                  onClick={exportBundle}
                  className="bg-public-blue hover:bg-public-blue/90 text-white"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Bundle JSON
                </Button>
              </div>

              <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-3">
                <Upload className="h-5 w-5 text-[#046A38] dark:text-emerald-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-charcoal-900">
                  Import a Shared Bundle
                </h3>
                <p className="text-xs text-charcoal-600 leading-relaxed">
                  Install tools and proposals created by another community builder. Every imported
                  item passes automatic PII scrubbing.
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportFile}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Choose JSON Bundle
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-[#046A38] dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-xs text-charcoal-600 leading-relaxed">
                  Need programmatic access for a custom web, mobile, or WhatsApp product? Visit the{" "}
                  <Link to="/developers" className="font-semibold text-public-blue hover:underline">
                    Open API Developer Portal
                  </Link>{" "}
                  to test live endpoints and download the OpenAPI 3.1 spec.
                </div>
              </div>
              {confirmClearAll ? (
                <div className="flex items-center gap-2 text-xs shrink-0">
                  <button
                    type="button"
                    onClick={clearLocalData}
                    className="font-semibold text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    Confirm reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="text-charcoal-500 hover:underline cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="text-xs font-semibold text-charcoal-500 hover:text-rose-700 shrink-0 cursor-pointer"
                >
                  Clear local data
                </button>
              )}
            </div>
          </section>
        )}

        <footer className="border-t border-border-subtle pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-charcoal-500">
          <div>
            SewaNadu Civic Builder Studio · Independent, zero-personal-data co-creation workspace.
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-charcoal-700">
            <Link to="/" className="hover:text-charcoal-900">
              Directory
            </Link>
            <Link to="/developers" className="hover:text-charcoal-900">
              Open API
            </Link>
            <Link to="/civic-exchange" className="hover:text-charcoal-900">
              Civic Exchange
            </Link>
            <Link to="/guides" className="hover:text-charcoal-900">
              Guides
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

const RUNNER_LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "ta", label: "தமிழ் (Tamil)" },
  { code: "te", label: "తెలుగు (Telugu)" },
  { code: "bn", label: "বাংলা (Bengali)" },
  { code: "mr", label: "मराठी (Marathi)" },
  { code: "gu", label: "ગુજરાતી (Gujarati)" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ml", label: "മലയാളം (Malayalam)" },
  { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "or", label: "ଓଡ଼ିଆ (Odia)" },
];

/**
 * Interactive runtime that executes any Checklist, Template, or App entry live,
 * with 11-language translation and one-page printable PDF brief export.
 */
function ToolRunner({ tool }: { tool: BuiltCivicTool }) {
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [langCode, setLangCode] = useState("en");
  const [txMap, setTxMap] = useState<Record<string, string>>({});
  const [translating, setTranslating] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);

  useEffect(() => {
    setCheckedMap({});
    setFieldValues({});
    setCopied(false);
    setLangCode("en");
    setTxMap({});
    setPrintOpen(false);
  }, [tool.id, tool.kind]);

  useEffect(() => {
    if (!printOpen || typeof window === "undefined") return;
    const onAfterPrint = () => {
      document.body.classList.remove("printing-prep-sheet");
      setPrintOpen(false);
    };
    window.addEventListener("afterprint", onAfterPrint);
    document.body.classList.add("printing-prep-sheet");
    const timer = window.setTimeout(() => {
      window.print();
    }, 80);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", onAfterPrint);
      document.body.classList.remove("printing-prep-sheet");
    };
  }, [printOpen]);

  const tx = (orig: string): string => (langCode === "en" ? orig : txMap[orig] || orig);

  const handleTranslate = async (targetCode: string) => {
    setLangCode(targetCode);
    if (targetCode === "en") {
      setTxMap({});
      return;
    }
    const strings: string[] = [tool.title, tool.summary];
    if (tool.kind === "checklist") {
      strings.push(...(tool.checklistItems || []));
      if (tool.feeNote) strings.push(tool.feeNote);
      if (tool.slaNote) strings.push(tool.slaNote);
    } else if (tool.kind === "template" && tool.templateBody) {
      strings.push(tool.templateBody);
    }
    setTranslating(true);
    try {
      const res = await fetch("/api/public/eseva/translate-batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts: strings.slice(0, 50), targetLanguage: targetCode }),
      });
      if (res.ok) {
        const data = (await res.json()) as { translations?: Record<string, string> };
        setTxMap(data.translations || {});
      }
    } catch {
      // Keep original text if offline
    } finally {
      setTranslating(false);
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  const currentLangLabel =
    RUNNER_LANGUAGES.find((l) => l.code === langCode)?.label || "English";

  const toolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border-subtle">
      <div className="flex items-center gap-1.5 text-xs">
        <Languages className="h-3.5 w-3.5 text-charcoal-500 shrink-0" aria-hidden="true" />
        <select
          value={langCode}
          aria-label="Translate tool language"
          onChange={(e) => handleTranslate(e.target.value)}
          disabled={translating}
          className="rounded-md border border-border-subtle bg-brand-cream-bg px-2 py-1 text-[11px] font-semibold text-charcoal-900"
        >
          {RUNNER_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.label}
            </option>
          ))}
        </select>
        {translating && (
          <span className="text-[11px] text-charcoal-500">Translating…</span>
        )}
      </div>

      {(tool.kind === "checklist" || tool.kind === "template") && (
        <button
          type="button"
          onClick={() => setPrintOpen(true)}
          className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-brand-cream-bg px-2.5 py-1 text-[11px] font-semibold text-charcoal-800 hover:bg-brand-cream-dark cursor-pointer"
        >
          <Printer className="h-3 w-3" aria-hidden="true" />
          Print / PDF
        </button>
      )}
    </div>
  );

  if (tool.kind === "checklist") {
    const rawItems = tool.checklistItems || [];
    const items = rawItems.map(tx);
    const doneCount = rawItems.filter((_, i) => checkedMap[i]).length;
    const copyContent = `${tx(tool.title)}\n${items.map((item, i) => `${checkedMap[i] ? "[x]" : "[ ]"} ${item}`).join("\n")}`;

    return (
      <div className="space-y-4">
        {toolbar}

        <div className="flex items-center justify-between text-xs text-charcoal-600">
          <span>
            Progress: <strong className="text-charcoal-900">{doneCount}/{items.length}</strong> ready
          </span>
          <button
            type="button"
            onClick={() => copyText(copyContent)}
            className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy checklist"}
          </button>
        </div>

        <ul className="space-y-2">
          {items.map((item, idx) => (
            <li key={`${idx}-${rawItems[idx]?.slice(0, 12)}`}>
              <label className="flex items-start gap-2.5 rounded-lg border border-border-subtle bg-brand-cream-bg p-2.5 text-xs text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(checkedMap[idx])}
                  onChange={() => setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="mt-0.5 rounded border-border-subtle text-public-blue"
                />
                <span className={checkedMap[idx] ? "line-through text-charcoal-500" : ""}>{item}</span>
              </label>
            </li>
          ))}
        </ul>

        {(tool.feeNote || tool.slaNote || tool.officialPortalUrl) && (
          <div className="space-y-1 border-t border-border-subtle pt-3 text-[11px] text-charcoal-600">
            {tool.feeNote && (
              <div>
                <strong>Fee:</strong> {tx(tool.feeNote)}
              </div>
            )}
            {tool.slaNote && (
              <div>
                <strong>Timeline:</strong> {tx(tool.slaNote)}
              </div>
            )}
            {tool.officialPortalUrl && (
              <a
                href={tool.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline pt-1"
              >
                Open official portal
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        )}

        {printOpen && (
          <ToolBriefPrint
            tool={tool}
            translatedTitle={tx(tool.title)}
            translatedSummary={tx(tool.summary)}
            translatedItems={items}
            translatedFeeNote={tool.feeNote ? tx(tool.feeNote) : undefined}
            translatedSlaNote={tool.slaNote ? tx(tool.slaNote) : undefined}
            checkedMap={checkedMap}
            languageLabel={currentLangLabel}
          />
        )}
      </div>
    );
  }

  if (tool.kind === "template") {
    const fields = tool.templateFields || extractTemplateFields(tool.templateBody || "");
    const baseOutput = fields.reduce((acc, field) => {
      const value = fieldValues[field]?.trim();
      if (!value) return acc;
      return acc.split(`[${field}]`).join(sanitizeCivicText(value).cleaned);
    }, tool.templateBody || "");
    const displayOutput =
      langCode === "en" ? baseOutput : tx(tool.templateBody || "") || baseOutput;

    return (
      <div className="space-y-4">
        {toolbar}

        {fields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {fields.map((field) => (
              <label key={field} className="block space-y-1 text-[11px] font-semibold text-charcoal-700">
                <span>{field}</span>
                <input
                  type="text"
                  value={fieldValues[field] || ""}
                  onChange={(e) => setFieldValues((prev) => ({ ...prev, [field]: e.target.value }))}
                  placeholder={`Enter ${field}`}
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900"
                />
              </label>
            ))}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-charcoal-700">Generated Draft (PII-scrubbed)</span>
            <button
              type="button"
              onClick={() => copyText(displayOutput)}
              className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy draft"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-border-subtle bg-brand-cream-bg p-3 text-[11px] font-mono text-charcoal-900 leading-relaxed max-h-64 overflow-auto">
            {displayOutput}
          </pre>
        </div>

        {tool.officialPortalUrl && (
          <a
            href={tool.officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-public-blue hover:underline"
          >
            Submit on official portal
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}

        {printOpen && (
          <ToolBriefPrint
            tool={tool}
            translatedTitle={tx(tool.title)}
            translatedSummary={tx(tool.summary)}
            generatedDraft={displayOutput}
            languageLabel={currentLangLabel}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 text-xs text-charcoal-700">
      <div>
        <strong>Target community:</strong> {tool.targetAudience}
      </div>
      <div>
        <strong>Jurisdiction:</strong> {tool.jurisdictionName}
      </div>
      {tool.apisUsed.length > 0 && (
        <div>
          <strong>SewaNadu APIs used:</strong>
          <div className="mt-1 font-mono text-[11px] text-charcoal-600">
            {tool.apisUsed.join(" · ")}
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {tool.appUrl && (
          <a
            href={tool.appUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-public-blue px-3.5 py-2 font-semibold text-white hover:bg-public-blue/90"
          >
            Open App
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
        {tool.repoUrl && (
          <a
            href={tool.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-public-blue hover:underline"
          >
            Source Repository
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
        {tool.officialPortalUrl && (
          <a
            href={tool.officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-charcoal-700 hover:underline"
          >
            Official .gov.in Link
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>
    </div>
  );
}
