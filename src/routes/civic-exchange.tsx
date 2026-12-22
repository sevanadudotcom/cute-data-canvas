import { useState } from "react";
import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, ArrowLeft, CheckCircle2, ClipboardCheck, ExternalLink, Info, Scale } from "lucide-react";
import CivicInteractionHub from "@/components/CivicInteractionHub";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import PWAInstallButton from "@/components/PWAInstallButton";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/LanguageContext";
import {
  ACCOUNTABILITY_COMMITMENTS,
  ACTION_TIERS,
  EXCHANGE_MATRIX,
  PLATFORM_LEVELS,
} from "@/data/civic-ecosystem";

export const Route = createFileRoute("/civic-exchange")({
  head: () => ({
    meta: [
      { title: "Civic Interaction Ecosystem — Government & Citizen Exchange | SewaNadu" },
      {
        name: "description",
        content:
          "A politically neutral, privacy-first Government–Citizen Interaction Layer spanning Needs, Ideas, Participation, Action, and Accountability across all 28 Indian States and 8 UTs.",
      },
      {
        property: "og:title",
        content: "Civic Interaction Ecosystem — Government & Citizen Exchange | SewaNadu",
      },
      {
        property: "og:description",
        content:
          "Exchange civic needs, practical public solutions, neighborhood consultations, authority routing, and statutory accountability without personal data collection.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://sewanadu.in/civic-exchange" },
      { property: "og:image", content: "https://sewanadu.in/og-image.png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://sewanadu.in/og-image.png" },
    ],
    links: [{ rel: "canonical", href: "/civic-exchange" }],
  }),
  component: CivicExchangePage,
});

function CivicExchangePage() {
  const { language, t } = useLanguage();

  return (
    <main className="institutional-theme min-h-screen bg-brand-cream-bg font-sans text-charcoal-900">
      <div className="flex h-1 select-none" aria-hidden="true">
        <span className="w-1/3 bg-[#FF671F]" title="Tiranga Kesari" />
        <span className="w-1/3 bg-white dark:bg-slate-200 border-y border-border-subtle/60" title="Tiranga White" />
        <span className="w-1/3 bg-[#046A38]" title="Tiranga Green" />
      </div>

      <header className="border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5"
            aria-label="SewaNadu home"
          >
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] text-amber-300 shadow-xs ring-1 ring-[#0A2E5C]/20 dark:ring-white/10">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" />
              </svg>
            </span>
            <span className="min-w-0">
              <span data-no-translate="true" className="block font-display text-base font-bold text-charcoal-900 whitespace-nowrap">
                SewaNadu <span className="text-xs font-bold text-brand-coral-text">सेवानाडु</span>
              </span>
              <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-charcoal-500">
                Civic Interaction Ecosystem
              </span>
            </span>
          </Link>

          <nav className="flex items-center gap-2" aria-label="Primary civic links">
            <Button variant="ghost" asChild className="hidden sm:inline-flex whitespace-nowrap">
              <Link to="/">
                <ArrowLeft />
                <span>{t("dock.services")}</span>
              </Link>
            </Button>
            <Button variant="ghost" asChild className="whitespace-nowrap">
              <Link to="/rti">
                <Scale />
                <span className="hidden sm:inline">{t("nav.rti_filing")}</span>
              </Link>
            </Button>
            <Button variant="ghost" asChild className="whitespace-nowrap">
              <Link to="/status">
                <ClipboardCheck />
                <span className="hidden sm:inline">{t("nav.track_status")}</span>
              </Link>
            </Button>
            <PWAInstallButton compact className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs font-semibold text-charcoal-900 hover:bg-brand-cream-dark whitespace-nowrap shrink-0 cursor-pointer" />
            <LanguageSwitcher compact className="ml-1" />
            <ThemeToggle variant="icon" language={language} className="ml-1" />
          </nav>
        </div>
      </header>

      <section className="border-b border-border-subtle bg-public-blue-soft">
        <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-3 text-xs text-charcoal-700 sm:px-6 lg:px-8">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-public-blue" />
          <p>
            <strong>Neutral Civic Bridge · Zero Personal Data Collected.</strong> Official{" "}
            <code>.gov.in</code> portals are always clearly separated from public or illustrative
            citizen entries. No government endorsement is implied without formal institutional
            integration.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-12">
        <ClientOnly fallback={<CivicExchangeSSRPreview />}>
          <CivicExchangeWorkspace />
        </ClientOnly>

        {/* Always-present SSR Editorial Reference for Search & AdSense */}
        <CivicExchangeEditorialCompendium />
      </div>
    </main>
  );
}

function CivicExchangeWorkspace() {
  const { language } = useLanguage();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info" | "error";
  } | null>(null);

  const triggerToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4000);
  };

  return (
    <>
      <CivicInteractionHub language={language} triggerToast={triggerToast} />
      {toast && <PageToast {...toast} />}
    </>
  );
}

function CivicExchangeSSRPreview() {
  return (
    <section className="rounded-2xl border border-border-subtle bg-brand-cream-card p-6 sm:p-8 space-y-4">
      <div className="text-xs font-mono text-brand-coral-text">
        Civic Interaction Layer · Level 1 Active Launch
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-bold text-charcoal-900">
        Government–Citizen Interaction Platform &amp; Five Civic Marketplaces
      </h1>
      <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed max-w-4xl">
        SewaNadu evolves beyond a one-way e-service checklist directory into a structured two-way
        civic interaction ecosystem. Citizens and public institutions exchange ground needs,
        practical solution ideas, public consultation feedback, clear authority routing, and
        statutory accountability records.
      </p>
    </section>
  );
}

function CivicExchangeEditorialCompendium() {
  const faqs = [
    {
      q: "How is this different from a traditional government services website?",
      a: "Traditional portals treat governance as one-way delivery where agencies publish forms and citizens submit applications. A Civic Interaction Layer supports continuous two-way exchange: citizens voice ground needs, co-design solutions, and monitor outcomes, while institutions communicate reasoning, action plans, and statutory timelines.",
    },
    {
      q: "Does SewaNadu collect personal data or imply government endorsement?",
      a: "No. Citizen drafts, issue confirmations, and consultation feedback remain on your device, and automatic PII redaction strips mobile numbers, emails, Aadhaar, and PAN patterns. Verified .gov.in portals are always clearly separated from public or illustrative contributions.",
    },
    {
      q: "Why design for Level 3 but launch with Level 1?",
      a: "Level 1 delivers immediate practical value today: routing local problems cleanly to Municipal, Panchayat, District, State, or Central portals with statutory SLA awareness. Structuring the five interconnected marketplaces from day one allows future institutional participation without rebuilding the architecture.",
    },
    {
      q: "Which official Indian civic platforms complement this ecosystem?",
      a: "CPGRAMS (pgportal.gov.in) handles central and state grievances, MyGov India (mygov.in) hosts national consultations, eGramSwaraj (egramswaraj.gov.in) tracks Gram Panchayat works, and RTI Online (rtionline.gov.in) enables statutory record disclosures under the RTI Act 2005.",
    },
  ];

  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: "Civic Interaction Ecosystem — SewaNadu",
        url: "https://sewanadu.in/civic-exchange",
        description:
          "Politically neutral Government–Citizen Interaction Layer spanning Needs, Ideas, Participation, Action, and Accountability across India.",
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };

  return (
    <article className="border-t border-border-subtle pt-10 space-y-10 text-charcoal-700 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
      />

      <div className="space-y-2 max-w-3xl">
        <div className="text-xs font-mono text-brand-coral-text">
          Architectural Foundation · Six Civic Pillars
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
          How the Two-Sided Civic Interaction Ecosystem Works
        </h2>
        <p className="text-sm text-charcoal-600 leading-relaxed">
          Built around six civic pillars—Public Voice, Government Communication, Public
          Participation, Issue Resolution, Collective Problem Solving, and Public Accountability—the
          platform connects local realities with India&apos;s four-tier administrative architecture.
        </p>
      </div>

      {/* Exchange Matrix */}
      <section className="rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-charcoal-900">
          Five Dimensions Exchanged Between Citizens and Institutions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {EXCHANGE_MATRIX.map((item) => (
            <div
              key={item.dimension}
              className="p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-2"
            >
              <div className="font-display font-bold text-sm text-charcoal-900">
                {item.dimension}
              </div>
              <p className="text-charcoal-700 leading-relaxed">
                <strong>Citizens contribute:</strong> {item.citizenContributes}
              </p>
              <p className="text-charcoal-600 leading-relaxed">
                <strong>Institutions contribute:</strong> {item.governmentContributes}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Level 1 to Level 3 + Tier Responsibility */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-charcoal-900">
            Staged Rollout: Level 1 Launch to Level 3 Ecosystem
          </h3>
          <div className="space-y-3">
            {PLATFORM_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className="p-4 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-1"
              >
                <div className="text-xs font-mono text-brand-coral-text">{lvl.level}</div>
                <div className="text-sm font-bold text-charcoal-900">{lvl.title}</div>
                <p className="text-xs text-charcoal-600 leading-relaxed">{lvl.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-charcoal-900">
            Four Governance Tiers &amp; Accountability Benchmarks
          </h3>
          <div className="space-y-3 text-xs">
            {ACTION_TIERS.map((tier) => (
              <div
                key={tier.tier}
                className="p-3.5 rounded-xl border border-border-subtle bg-brand-cream-bg space-y-1"
              >
                <div className="font-bold text-charcoal-900">{tier.title}</div>
                <p className="text-charcoal-600 leading-relaxed">{tier.mandate}</p>
              </div>
            ))}
            {ACCOUNTABILITY_COMMITMENTS.map((acc) => (
              <div
                key={acc.id}
                className="p-3.5 rounded-xl border border-border-subtle bg-brand-cream-bg flex flex-wrap items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-charcoal-900">{acc.commitmentTitle}</div>
                  <div className="text-charcoal-500">{acc.statutoryDeadline}</div>
                </div>
                <a
                  href={acc.escalationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline"
                >
                  <span>{acc.escalationPortal}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="space-y-4">
        <h3 className="font-display text-lg font-bold text-charcoal-900">
          Frequently Asked Questions About the Civic Interaction Ecosystem
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {faqs.map((faq) => (
            <div
              key={faq.q}
              className="p-5 rounded-2xl border border-border-subtle bg-brand-cream-card space-y-1.5"
            >
              <h4 className="text-sm font-bold text-charcoal-900">{faq.q}</h4>
              <p className="text-xs text-charcoal-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

function PageToast({
  message,
  type,
}: {
  message: string;
  type: "success" | "info" | "error";
}) {
  const Icon = type === "success" ? CheckCircle2 : type === "error" ? AlertCircle : Info;
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2 rounded-lg border border-border-subtle bg-brand-cream-card p-4 text-xs text-charcoal-900 shadow-xl"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-public-blue" />
      <span>{message}</span>
    </div>
  );
}
