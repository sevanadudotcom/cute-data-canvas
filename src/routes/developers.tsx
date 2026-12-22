import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Download,
  Globe2,
  Layers,
  Play,
  Scale,
  ShieldCheck,
  Terminal,
  Wrench,
} from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/LanguageContext";
import { buildSeoHead } from "@/lib/seo";
import { officialServicesList, JURISDICTIONS } from "@/services-data";
import { STATE_GRIEVANCE_DIRECTORY } from "@/data/state-grievance-directory";
import { CITIZEN_GUIDES, ESEVA_GLOSSARY } from "@/data/citizen-guides";

export const Route = createFileRoute("/developers")({
  head: () =>
    buildSeoHead({
      title: "Open Civic Infrastructure & Developer API | SewaNadu",
      description:
        "Build public-interest apps on SewaNadu's free, zero-PII JSON APIs covering Indian e-services, 36-state grievance portals, guides, and OpenAPI 3.1.",
      path: "/developers",
      ogTitle: "Build on SewaNadu — Open Civic Digital Public Infrastructure",
      ogDescription:
        "Free, no-API-key-required open JSON registries, civic issue routing, and OpenAPI 3.1 specification for developers, NGOs, and civic builders.",
    }),
  component: DevelopersPage,
});

type EndpointId =
  | "manifest"
  | "services"
  | "jurisdictions"
  | "guides"
  | "civic-analyze"
  | "openapi";

type SnippetLang = "curl" | "js" | "python";

interface EndpointSpec {
  id: EndpointId;
  method: "GET" | "POST";
  path: string;
  label: string;
  summary: string;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: "manifest",
    method: "GET",
    path: "/api/public/eseva/manifest",
    label: "Manifest",
    summary: "Live dataset counts, supported languages, and endpoint discovery index.",
  },
  {
    id: "services",
    method: "GET",
    path: "/api/public/eseva/services",
    label: "e-Services",
    summary: "Search and filter central and state citizen services with documents, fees, and official links.",
  },
  {
    id: "jurisdictions",
    method: "GET",
    path: "/api/public/eseva/jurisdictions",
    label: "36 States & UTs",
    summary: "Jan Sunwai, CM Helpline, RTSA acts, and e-District desk portals across India.",
  },
  {
    id: "guides",
    method: "GET",
    path: "/api/public/eseva/guides",
    label: "Citizen Guides",
    summary: "Bilingual operational handbooks and e-Seva administrative glossary terms.",
  },
  {
    id: "civic-analyze",
    method: "POST",
    path: "/api/public/eseva/civic-analyze",
    label: "Civic Router",
    summary: "Stateless issue classifier that strips PII and returns authority tier, charter, and SLA.",
  },
  {
    id: "openapi",
    method: "GET",
    path: "/api/public/eseva/openapi.json",
    label: "OpenAPI 3.1",
    summary: "Machine-readable schema ready for Postman, SDK generators, and AI agents.",
  },
];

const DPI_LAYERS = [
  {
    number: "01",
    title: "Open Service Registries",
    detail:
      "Structured JSON schemas for central and state services — document proofs, statutory fees, SLA timelines, and verified .gov.in destinations.",
  },
  {
    number: "02",
    title: "Accountability & Grievance Routing",
    detail:
      "Coverage of all 28 States and 8 UTs mapping citizen needs to Jan Sunwai, CM Helplines, RTSA appeal authorities, and central CPGRAMS.",
  },
  {
    number: "03",
    title: "11-Language Localization Layer",
    detail:
      "Batch translation utilities supporting English, Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, and Odia.",
  },
  {
    number: "04",
    title: "Zero-PII Privacy Guardrail",
    detail:
      "Built-in stateless redaction removes phone numbers, emails, Aadhaar, and PAN patterns before processing — no logins or user tracking required.",
  },
  {
    number: "05",
    title: "Community-Built Applications",
    detail:
      "CORS-enabled endpoints let web apps, mobile tools, WhatsApp bots, NGO dashboards, and campus projects ship value directly to citizens.",
  },
];

const APP_BLUEPRINTS: {
  title: string;
  audience: string;
  description: string;
  endpointId: EndpointId;
  usedEndpoints: string[];
}[] = [
  {
    title: "Panchayat & CSC Document Checklist Bot",
    audience: "Rural helpdesks · WhatsApp / Telegram builders",
    description:
      "Let citizens message a service name in their local language and immediately receive required documents, official fees, and the verified .gov.in portal link before visiting an office.",
    endpointId: "services",
    usedEndpoints: ["GET /services?q=", "POST /translate-batch"],
  },
  {
    title: "State Grievance & Escalation Navigator",
    audience: "Civic groups · Resident welfare associations",
    description:
      "Build a ward or district web tool that matches delayed applications with the exact State RTSA Act, helpline number, and official Jan Sunwai / CPGRAMS filing page.",
    endpointId: "jurisdictions",
    usedEndpoints: ["GET /jurisdictions", "POST /civic-analyze"],
  },
  {
    title: "First-Time Applicant Study & Rights Companion",
    audience: "Students · NGOs · Legal literacy educators",
    description:
      "Combine bilingual citizen handbooks and glossary terms into lightweight offline study apps helping families understand Aadhaar updates, DigiLocker validity, and RTI filings.",
    endpointId: "guides",
    usedEndpoints: ["GET /guides", "GET /services/{id}"],
  },
  {
    title: "Voice-First Local Issue Classifier",
    audience: "Accessibility builders · Hackathon teams",
    description:
      "Feed anonymized spoken or typed descriptions of street, water, or ration issues into the stateless civic router to suggest the responsible municipal, district, or state authority.",
    endpointId: "civic-analyze",
    usedEndpoints: ["POST /civic-analyze", "GET /openapi.json"],
  },
];

const DOWNLOADS = [
  {
    label: "Services Registry",
    file: "sewanadu-services.json",
    href: "/api/public/eseva/services",
    meta: `${officialServicesList.length} records`,
  },
  {
    label: "36-State Grievance Directory",
    file: "sewanadu-jurisdictions-36.json",
    href: "/api/public/eseva/jurisdictions",
    meta: `${STATE_GRIEVANCE_DIRECTORY.length} jurisdictions`,
  },
  {
    label: "Guides & Glossary",
    file: "sewanadu-guides.json",
    href: "/api/public/eseva/guides",
    meta: `${CITIZEN_GUIDES.length} guides · ${ESEVA_GLOSSARY.length} terms`,
  },
  {
    label: "OpenAPI 3.1 Specification",
    file: "sewanadu-openapi.json",
    href: "/api/public/eseva/openapi.json",
    meta: "Swagger / Postman ready",
  },
];

function DevelopersPage() {
  const { language } = useLanguage();
  const [selectedId, setSelectedId] = useState<EndpointId>("manifest");
  const [snippetLang, setSnippetLang] = useState<SnippetLang>("curl");
  const [queryText, setQueryText] = useState("aadhaar");
  const [categoryFilter, setCategoryFilter] = useState("IDENTITY");
  const [jurisdictionType, setJurisdictionType] = useState<"all" | "state" | "ut">("all");
  const [civicSample, setCivicSample] = useState(
    "Streetlights on Ward 14 main road have been non-functional for two weeks creating safety issues for commuters.",
  );
  const [civicState, setCivicState] = useState("Karnataka");
  const [responseText, setResponseText] = useState<string>("");
  const [responseMeta, setResponseMeta] = useState<{ status: number; ms: number; bytes: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const selectedEndpoint = ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];

  const requestPath = useMemo(() => {
    if (selectedId === "services") {
      const params = new URLSearchParams();
      if (queryText.trim()) params.set("q", queryText.trim());
      if (categoryFilter && categoryFilter !== "ALL") params.set("category", categoryFilter);
      params.set("limit", "5");
      return `/api/public/eseva/services?${params.toString()}`;
    }
    if (selectedId === "jurisdictions") {
      const params = new URLSearchParams();
      if (jurisdictionType !== "all") params.set("type", jurisdictionType);
      return params.toString()
        ? `/api/public/eseva/jurisdictions?${params.toString()}`
        : "/api/public/eseva/jurisdictions";
    }
    return selectedEndpoint.path;
  }, [selectedId, queryText, categoryFilter, jurisdictionType, selectedEndpoint.path]);

  const requestOrigin =
    typeof window !== "undefined" ? window.location.origin : "https://sewanadu.in";

  const postPayload = useMemo(
    () => ({
      text: civicSample.trim(),
      jurisdictionName: civicState,
      language: "en",
    }),
    [civicSample, civicState],
  );

  const codeSnippet = useMemo(() => {
    const fullUrl = `${requestOrigin}${requestPath}`;
    if (selectedEndpoint.method === "POST") {
      const jsonStr = JSON.stringify(postPayload, null, 2);
      if (snippetLang === "curl") {
        return `curl -X POST "${fullUrl}" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(postPayload)}'`;
      }
      if (snippetLang === "js") {
        return `const res = await fetch("${fullUrl}", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify(${jsonStr}),\n});\nconst data = await res.json();\nconsole.log(data);`;
      }
      return `import requests\n\nres = requests.post(\n    "${fullUrl}",\n    json=${jsonStr}\n)\nprint(res.json())`;
    }

    if (snippetLang === "curl") {
      return `curl "${fullUrl}"`;
    }
    if (snippetLang === "js") {
      return `const res = await fetch("${fullUrl}");\nconst data = await res.json();\nconsole.log(data);`;
    }
    return `import requests\n\nres = requests.get("${fullUrl}")\nprint(res.json())`;
  }, [requestOrigin, requestPath, selectedEndpoint.method, snippetLang, postPayload]);

  const runLiveRequest = async () => {
    setLoading(true);
    setError(null);
    const start = performance.now();
    try {
      const res = await fetch(requestPath, {
        method: selectedEndpoint.method,
        headers: selectedEndpoint.method === "POST" ? { "Content-Type": "application/json" } : undefined,
        body: selectedEndpoint.method === "POST" ? JSON.stringify(postPayload) : undefined,
      });
      const text = await res.text();
      const ms = Math.round(performance.now() - start);
      setResponseMeta({ status: res.status, ms, bytes: text.length });
      try {
        const parsed = JSON.parse(text);
        const pretty = JSON.stringify(parsed, null, 2);
        setResponseText(
          pretty.length > 18000
            ? `${pretty.slice(0, 18000)}\n\n... (preview truncated; download full JSON above)`
            : pretty,
        );
      } catch {
        setResponseText(text.slice(0, 12000));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach endpoint.");
      setResponseText("");
      setResponseMeta(null);
    } finally {
      setLoading(false);
    }
  };

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(codeSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
  };

  const loadBlueprintInExplorer = (endpointId: EndpointId) => {
    setSelectedId(endpointId);
    setResponseText("");
    setResponseMeta(null);
    const el = document.getElementById("api-explorer");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const devSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebAPI",
        name: "SewaNadu Open Civic Infrastructure API",
        url: "https://sewanadu.in/developers",
        documentation: "https://sewanadu.in/api/public/eseva/openapi.json",
        description:
          "Free, zero-PII public JSON infrastructure for building Indian civic and citizen-service applications.",
        provider: {
          "@type": "Organization",
          name: "SewaNadu Citizen Information Forum",
          url: "https://sewanadu.in",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "SewaNadu", item: "https://sewanadu.in/" },
          {
            "@type": "ListItem",
            position: 2,
            name: "Open Infrastructure & Developers",
            item: "https://sewanadu.in/developers",
          },
        ],
      },
    ],
  };

  return (
    <main className="institutional-theme min-h-screen bg-brand-cream-bg font-sans text-charcoal-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(devSchema) }}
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
              <Layers className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-display text-base font-bold text-charcoal-900">
                SewaNadu <span className="text-xs font-semibold text-brand-coral-text">सेवानाडु</span>
              </span>
              <span className="block truncate text-[11px] font-medium text-charcoal-500">
                Open Civic Infrastructure
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-2 sm:gap-4" aria-label="Primary links">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Directory
            </Link>
            <Link
              to="/build"
              aria-label="Builder Studio"
              className="inline-flex items-center gap-1.5 rounded-lg border border-public-blue/30 bg-public-blue-soft px-2.5 py-1.5 text-xs font-bold text-public-blue hover:bg-public-blue hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Builder Studio</span>
            </Link>
            <Link
              to="/civic-exchange"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 whitespace-nowrap"
            >
              Civic Exchange
            </Link>
            <Link
              to="/rti"
              className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 whitespace-nowrap"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              RTI Guide
            </Link>
            <LanguageSwitcher compact />
            <ThemeToggle variant="icon" language={language} />
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-16">
        {/* Hero */}
        <section className="max-w-4xl space-y-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-brand-coral-text">
            <span>Digital Public Infrastructure</span>
            <span aria-hidden="true" className="text-charcoal-400">·</span>
            <span>Open Read API</span>
            <span aria-hidden="true" className="text-charcoal-400">·</span>
            <span>No API Key Required</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-charcoal-900 leading-[1.12]">
            Open infrastructure for anyone building apps that help citizens.
          </h1>

          <p className="text-base sm:text-lg text-charcoal-700 leading-relaxed max-w-3xl">
            SewaNadu is more than a single website — it is an open, zero-personal-data foundation.
            Developers, students, NGOs, Panchayats, and civic teams can build WhatsApp bots,
            regional apps, voice assistants, and research dashboards directly on these live JSON
            registries.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              asChild
              className="bg-public-blue hover:bg-public-blue/90 text-white px-5 py-2.5"
            >
              <a href="#api-explorer">
                <Terminal className="h-4 w-4" aria-hidden="true" />
                Try the Live API
              </a>
            </Button>
            <Button variant="outline" asChild className="px-5 py-2.5">
              <Link to="/build">
                <Wrench className="h-4 w-4" aria-hidden="true" />
                Open Builder Studio
              </Link>
            </Button>
            <Button variant="outline" asChild className="px-5 py-2.5">
              <a href="/api/public/eseva/openapi.json" download="sewanadu-openapi.json">
                <Download className="h-4 w-4" aria-hidden="true" />
                OpenAPI 3.1 Spec
              </a>
            </Button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-border-subtle pt-6">
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-charcoal-900">
                {officialServicesList.length}
              </div>
              <div className="text-xs text-charcoal-600 mt-1">Cataloged e-Services</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-charcoal-900">
                {STATE_GRIEVANCE_DIRECTORY.length}
              </div>
              <div className="text-xs text-charcoal-600 mt-1">States &amp; UTs Mapped</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-charcoal-900">11</div>
              <div className="text-xs text-charcoal-600 mt-1">Indian Languages</div>
            </div>
            <div>
              <div className="font-mono text-2xl font-bold tabular-nums text-charcoal-900">0</div>
              <div className="text-xs text-charcoal-600 mt-1">Logins or Keys Needed</div>
            </div>
          </div>
        </section>

        {/* Live Interactive API Explorer */}
        <section id="api-explorer" className="scroll-mt-24 space-y-6">
          <div className="space-y-2 max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              Live Open API Explorer
            </h2>
            <p className="text-sm text-charcoal-600">
              Test every public endpoint directly against this server. All read endpoints send{" "}
              <code className="font-mono text-xs bg-brand-cream-card border border-border-subtle px-1.5 py-0.5 rounded">
                Access-Control-Allow-Origin: *
              </code>{" "}
              so browser apps, bots, and mobile clients can consume them immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Endpoint selector */}
            <div className="lg:col-span-4 space-y-2">
              {ENDPOINTS.map((ep) => {
                const active = ep.id === selectedId;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(ep.id);
                      setError(null);
                      setResponseText("");
                      setResponseMeta(null);
                    }}
                    className={`w-full text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                      active
                        ? "border-public-blue bg-brand-cream-card shadow-xs"
                        : "border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-card"
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span
                        className={`font-bold ${
                          ep.method === "POST"
                            ? "text-brand-coral-text"
                            : "text-[#046A38] dark:text-emerald-400"
                        }`}
                      >
                        {ep.method}
                      </span>
                      <span className="truncate text-charcoal-900 font-semibold">{ep.label}</span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-charcoal-500 truncate">
                      {ep.path}
                    </div>
                    <p className="mt-1.5 text-xs text-charcoal-600 leading-snug">{ep.summary}</p>
                  </button>
                );
              })}
            </div>

            {/* Request builder & live response */}
            <div className="lg:col-span-8 rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-4">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-charcoal-500">
                    {selectedEndpoint.method} Request URL
                  </div>
                  <code className="block truncate font-mono text-xs sm:text-sm font-semibold text-charcoal-900 mt-0.5">
                    {requestPath}
                  </code>
                </div>
                <Button
                  type="button"
                  onClick={runLiveRequest}
                  disabled={loading}
                  className="bg-public-blue hover:bg-public-blue/90 text-white shrink-0"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  {loading ? "Running..." : "Run Live Request"}
                </Button>
              </div>

              {/* Endpoint-specific inputs */}
              {selectedId === "services" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Search query (?q=)</span>
                    <input
                      type="text"
                      value={queryText}
                      onChange={(e) => setQueryText(e.target.value)}
                      placeholder="e.g. aadhaar, passport, farmer"
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Category (?category=)</span>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                    >
                      <option value="ALL">All Categories</option>
                      <option value="IDENTITY">IDENTITY</option>
                      <option value="FINANCE">FINANCE</option>
                      <option value="WELFARE">WELFARE</option>
                      <option value="HEALTH">HEALTH</option>
                      <option value="AGRICULTURE">AGRICULTURE</option>
                      <option value="EDUCATION">EDUCATION</option>
                      <option value="LAND">LAND</option>
                      <option value="LABOUR">LABOUR</option>
                    </select>
                  </label>
                </div>
              )}

              {selectedId === "jurisdictions" && (
                <div className="flex flex-wrap items-center gap-2">
                  {(["all", "state", "ut"] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setJurisdictionType(mode)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                        jurisdictionType === mode
                          ? "border-public-blue bg-public-blue text-white"
                          : "border-border-subtle bg-brand-cream-bg text-charcoal-700 hover:bg-brand-cream-dark"
                      }`}
                    >
                      {mode === "all"
                        ? "All 36 States & UTs"
                        : mode === "state"
                          ? "28 States"
                          : "8 Union Territories"}
                    </button>
                  ))}
                </div>
              )}

              {selectedId === "civic-analyze" && (
                <div className="space-y-3">
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                    <span>Sample anonymized civic issue</span>
                    <textarea
                      rows={3}
                      value={civicSample}
                      onChange={(e) => setCivicSample(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-charcoal-700 max-w-xs">
                    <span>State / UT context</span>
                    <select
                      value={civicState}
                      onChange={(e) => setCivicState(e.target.value)}
                      className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                    >
                      {JURISDICTIONS.map((j) => (
                        <option key={j.id} value={j.name}>
                          {j.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}

              {/* Ready-to-run code snippet */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1 rounded-lg bg-brand-cream-bg p-1 border border-border-subtle">
                    {(["curl", "js", "python"] as SnippetLang[]).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setSnippetLang(lang)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                          snippetLang === lang
                            ? "bg-brand-cream-card text-charcoal-900 shadow-xs"
                            : "text-charcoal-600 hover:text-charcoal-900"
                        }`}
                      >
                        {lang === "curl" ? "cURL" : lang === "js" ? "JavaScript" : "Python"}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={copySnippet}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-700 hover:text-charcoal-900 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#046A38]" aria-hidden="true" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        Copy snippet
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl bg-[#0A192F] p-4 font-mono text-xs text-slate-100 leading-relaxed">
                  <code>{codeSnippet}</code>
                </pre>
              </div>

              {/* Live Response */}
              {error && (
                <div className="rounded-xl border border-rose-300 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-4 py-3 text-xs text-rose-800 dark:text-rose-200">
                  {error}
                </div>
              )}

              {responseText && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-charcoal-600">
                    <span className="font-bold text-[#046A38] dark:text-emerald-400">
                      HTTP {responseMeta?.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{responseMeta?.ms} ms</span>
                    <span aria-hidden="true">·</span>
                    <span>{((responseMeta?.bytes ?? 0) / 1024).toFixed(1)} KB</span>
                  </div>
                  <pre className="max-h-96 overflow-auto rounded-xl border border-border-subtle bg-brand-cream-bg p-4 font-mono text-[11px] text-charcoal-900 leading-relaxed">
                    <code>{responseText}</code>
                  </pre>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Open Data Downloads */}
        <section className="space-y-5">
          <div className="space-y-1.5">
            <h2 className="font-display text-2xl font-bold text-charcoal-900">
              Direct Open Data Downloads
            </h2>
            <p className="text-sm text-charcoal-600">
              Bundle static snapshots directly inside offline mobile apps, community kiosks, or
              classroom projects.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DOWNLOADS.map((item) => (
              <a
                key={item.file}
                href={item.href}
                download={item.file}
                className="group flex flex-col justify-between rounded-xl border border-border-subtle bg-brand-cream-card p-5 transition-colors hover:border-public-blue"
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold text-charcoal-900 group-hover:text-public-blue transition-colors">
                    {item.label}
                  </div>
                  <div className="text-xs text-charcoal-500">{item.meta}</div>
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-public-blue">
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.file}</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* What People Can Build */}
        <section className="space-y-6">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              Applications You Can Build on This Infrastructure
            </h2>
            <p className="text-sm text-charcoal-600">
              Practical starting blueprints designed to create real everyday value for families,
              farmers, students, and neighborhoods.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {APP_BLUEPRINTS.map((bp) => (
              <article
                key={bp.title}
                className="flex flex-col justify-between rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-4"
              >
                <div className="space-y-2">
                  <div className="text-xs font-medium text-brand-coral-text">{bp.audience}</div>
                  <h3 className="font-display text-lg font-bold text-charcoal-900">{bp.title}</h3>
                  <p className="text-sm text-charcoal-600 leading-relaxed">{bp.description}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
                  <div className="font-mono text-[11px] text-charcoal-500">
                    {bp.usedEndpoints.join(" · ")}
                  </div>
                  <button
                    type="button"
                    onClick={() => loadBlueprintInExplorer(bp.endpointId)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-public-blue hover:underline cursor-pointer"
                  >
                    <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
                    Test endpoint
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 5-Layer Digital Public Infrastructure Stack */}
        <section className="space-y-6 border-t border-border-subtle pt-12">
          <div className="space-y-1.5 max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              Five-Layer Open Civic Architecture
            </h2>
            <p className="text-sm text-charcoal-600">
              How SewaNadu separates trusted public reference data from citizen-built applications.
            </p>
          </div>

          <div className="divide-y divide-border-subtle border-y border-border-subtle">
            {DPI_LAYERS.map((layer) => (
              <div
                key={layer.number}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 py-5"
              >
                <div className="md:col-span-4 flex items-baseline gap-3">
                  <span className="font-mono text-xs font-bold text-brand-coral-text">
                    {layer.number}.
                  </span>
                  <h3 className="font-display text-base font-bold text-charcoal-900">
                    {layer.title}
                  </h3>
                </div>
                <p className="md:col-span-8 text-sm text-charcoal-600 leading-relaxed">
                  {layer.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Open Building Principles */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-xl border border-border-subtle bg-brand-cream-card p-5 space-y-2">
            <ShieldCheck className="h-5 w-5 text-[#046A38] dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-charcoal-900">
              Zero Personal Data
            </h3>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Apps built on SewaNadu should never ask citizens for Aadhaar numbers, PAN numbers,
              OTPs, passwords, or bank details. Route submissions strictly to official{" "}
              <code className="font-mono">.gov.in</code> portals.
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-brand-cream-card p-5 space-y-2">
            <Globe2 className="h-5 w-5 text-public-blue" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-charcoal-900">
              Non-Partisan &amp; Independent
            </h3>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              SewaNadu is an independent public-interest platform with no government endorsement
              implied. Clearly separate community-built apps from official government portals.
            </p>
          </div>

          <div className="rounded-xl border border-border-subtle bg-brand-cream-card p-5 space-y-2">
            <Code2 className="h-5 w-5 text-brand-coral-text" aria-hidden="true" />
            <h3 className="font-display text-base font-bold text-charcoal-900">
              Open &amp; Attributed
            </h3>
            <p className="text-xs text-charcoal-600 leading-relaxed">
              Public read endpoints are free to integrate in web, mobile, and community tools with
              clear attribution to SewaNadu and links back to verified issuing department domains.
            </p>
          </div>
        </section>

        <footer className="border-t border-border-subtle pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-charcoal-500">
          <div>
            SewaNadu Open Civic Infrastructure · Independent, privacy-first public reference layer.
          </div>
          <div className="flex flex-wrap items-center gap-4 font-semibold text-charcoal-700">
            <Link to="/" className="hover:text-charcoal-900">
              Directory
            </Link>
            <Link to="/build" className="hover:text-charcoal-900">
              Builder Studio
            </Link>
            <Link to="/civic-exchange" className="hover:text-charcoal-900">
              Civic Exchange
            </Link>
            <Link to="/guides" className="hover:text-charcoal-900">
              Guides
            </Link>
            <Link to="/terms" className="hover:text-charcoal-900">
              Terms
            </Link>
            <Link to="/contact" className="hover:text-charcoal-900">
              Contact
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
