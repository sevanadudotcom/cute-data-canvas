import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, ShieldCheck, CheckCircle2, AlertCircle, Info, ExternalLink, Wrench } from "lucide-react";
import CitizenKnowledgeBase from "@/components/CitizenKnowledgeBase";
import { useLanguage } from "@/LanguageContext";
import { CITIZEN_GUIDES, ESEVA_GLOSSARY } from "@/data/citizen-guides";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { parseDeepLinkFromUrl, type GuideViewMode } from "@/lib/deep-link";
import { buildSeoHead } from "@/lib/seo";

export const Route = createFileRoute("/guides")({
  head: () =>
    buildSeoHead({
      title: "Citizen Guides & e-Service Handbooks | SewaNadu",
      description:
        "Step-by-step handbooks for Aadhaar updates, PAN-Aadhaar linkage, RTI filing, DigiLocker validity, Passport Seva, and Parivahan licences.",
      path: "/guides",
      type: "article",
      ogTitle: "Citizen Guides & Administrative Handbooks | SewaNadu",
      ogDescription:
        "Read practical manuals detailing statutory rules, document proofs, SLA timelines, and RTI escalation steps for Indian e-services.",
    }),
  component: GuidesPage,
});

function GuidesPage() {
  return (
    <ClientOnly fallback={<GuidesSSRPreRender />}>
      <GuidesWorkspace />
    </ClientOnly>
  );
}

function GuidesWorkspace() {
  const { language } = useLanguage();
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);
  const [guideView, setGuideView] = useState<GuideViewMode>(() => {
    if (typeof window === "undefined") return "guides";
    return parseDeepLinkFromUrl(window.location.href, { tab: "guides" }).guideView;
  });
  const [selectedGuideId, setSelectedGuideId] = useState<string>(() => {
    if (typeof window === "undefined") return CITIZEN_GUIDES[0].id;
    return (
      parseDeepLinkFromUrl(window.location.href, { tab: "guides" }).guideId ||
      CITIZEN_GUIDES[0].id
    );
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromHash = () => {
      const parsed = parseDeepLinkFromUrl(window.location.href, { tab: "guides" });
      setGuideView(parsed.guideView);
      if (parsed.guideId) {
        setSelectedGuideId(parsed.guideId);
      }
    };
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  const syncGuideHash = (view: GuideViewMode, guideId: string) => {
    if (typeof window === "undefined") return;
    const nextHash = view === "glossary" ? "#glossary" : `#${encodeURIComponent(guideId)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(
        null,
        "",
        `${window.location.pathname}${window.location.search}${nextHash}`,
      );
    }
  };

  const triggerToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  return (
    <div className="institutional-theme min-h-dvh bg-brand-cream-bg text-charcoal-900 font-sans flex flex-col">
      <div className="flex h-1 select-none" aria-hidden="true">
        <span className="w-1/3 bg-[#FF671F]" />
        <span className="w-1/3 bg-white dark:bg-slate-200 border-y border-border-subtle/60" />
        <span className="w-1/3 bg-[#046A38]" />
      </div>

      {/* Top Bar */}
      <header className="border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 font-display font-bold text-charcoal-900 text-base">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] text-amber-300 shadow-xs">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span data-no-translate="true">SewaNadu</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-brand-cream-dark text-charcoal-700 hidden sm:inline">
              Citizen Guides
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/build"
              aria-label="Builder Studio"
              className="inline-flex items-center gap-1.5 rounded-lg border border-public-blue/30 bg-public-blue-soft px-2.5 py-1.5 text-xs font-bold text-public-blue hover:bg-public-blue hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Builder Studio</span>
            </Link>
            <LanguageSwitcher compact />
            <ThemeToggle variant="icon" language={language} className="!h-8 !w-8" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-card px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-brand-cream-dark transition-colors shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Directory</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Guides Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-8">
        <CitizenKnowledgeBase
          language={language}
          triggerToast={triggerToast}
          activeView={guideView}
          onViewChange={(nextView) => {
            setGuideView(nextView);
            syncGuideHash(nextView, selectedGuideId);
          }}
          selectedGuideId={selectedGuideId}
          onGuideChange={(nextId) => {
            setSelectedGuideId(nextId);
            syncGuideHash("guides", nextId);
          }}
        />
        {toast && <PageToast {...toast} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-brand-cream-card py-8 text-xs text-charcoal-500 text-center">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 SewaNadu. Independent Citizen e-Governance Reference &amp; Educational Guide.</p>
          <div className="flex justify-center gap-4 text-charcoal-700 font-medium">
            <Link to="/about" className="hover:underline">About</Link>
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            <Link to="/disclaimer" className="hover:underline">Disclaimer</Link>
            <Link to="/contact" className="hover:underline">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function PageToast({ message, type }: { message: string; type: "success" | "info" | "error" }) {
  const Icon = type === "success" ? CheckCircle2 : type === "error" ? AlertCircle : Info;
  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-border-subtle bg-brand-cream-card p-4 text-xs font-semibold text-charcoal-900 shadow-xl"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-public-blue" />
      <span>{message}</span>
    </div>
  );
}

function GuidesSSRPreRender() {
  return (
    <main className="min-h-screen bg-brand-cream-bg p-6 sm:p-8 max-w-5xl mx-auto space-y-10 text-charcoal-700 font-sans">
      <header className="space-y-2 border-b border-border-subtle pb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-brand-coral-text uppercase">
          <BookOpen className="w-3.5 h-3.5" /> Editorial Knowledge Base
        </span>
        <h1 className="text-3xl font-display font-extrabold text-charcoal-900">
          Indian Citizen e-Service Manuals &amp; Statutory Handbooks
        </h1>
        <p className="text-sm text-charcoal-500 leading-relaxed max-w-3xl">
          Comprehensive, statutory-grounded reference handbooks detailing legal acts, application procedures, SLA deadlines, alternative proofs, and RTI escalation paths across Indian central and state portals.
        </p>
        <nav className="flex flex-wrap items-center gap-4 pt-2 text-xs font-semibold text-charcoal-700">
          <Link to="/" className="hover:text-charcoal-900">Directory</Link>
          <Link to="/build" className="text-public-blue hover:underline">Builder Studio</Link>
          <Link to="/developers" className="hover:text-charcoal-900">Open API</Link>
          <Link to="/civic-exchange" className="hover:text-charcoal-900">Civic Exchange</Link>
        </nav>
      </header>

      <div className="space-y-8">
        {CITIZEN_GUIDES.map((guide) => (
          <article
            key={guide.id}
            className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-5"
          >
            <div className="space-y-1.5 border-b border-border-subtle pb-4">
              <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono font-bold uppercase text-brand-coral-text">
                <span>{guide.categoryLabel}</span>
                <span>·</span>
                <span className="text-charcoal-500">{guide.readTime}</span>
                <span>·</span>
                <span className="text-charcoal-500">Updated {guide.lastUpdated}</span>
              </div>
              <h2 className="text-xl font-display font-bold text-charcoal-900">{guide.title}</h2>
              <p className="text-sm text-charcoal-700 leading-relaxed">{guide.summary}</p>
              <p className="text-xs font-mono text-charcoal-500">
                Statutory Basis: {guide.statutoryBasis}
              </p>
            </div>

            <div className="space-y-4">
              {guide.sections.map((section) => (
                <section key={section.heading} className="space-y-2">
                  <h3 className="text-base font-bold text-charcoal-900">{section.heading}</h3>
                  {section.content.map((para) => (
                    <p key={para} className="text-sm text-charcoal-700 leading-relaxed">
                      {para}
                    </p>
                  ))}
                  {section.checklist && section.checklist.length > 0 && (
                    <ul className="list-disc list-inside space-y-1 text-xs text-charcoal-700 pl-1">
                      {section.checklist.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  )}
                  {section.tips && section.tips.length > 0 && (
                    <div className="p-3 bg-brand-cream-bg rounded-xl border border-border-subtle space-y-1">
                      {section.tips.map((tip) => (
                        <p key={tip} className="text-xs text-charcoal-700 leading-relaxed">
                          <strong>Citizen Advisory:</strong> {tip}
                        </p>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>

            {guide.faqs.length > 0 && (
              <section className="space-y-2 pt-3 border-t border-border-subtle">
                <h3 className="text-sm font-bold text-charcoal-900 uppercase font-mono">
                  Frequently Asked Questions
                </h3>
                <div className="space-y-2.5">
                  {guide.faqs.map((faq) => (
                    <div key={faq.question} className="space-y-1">
                      <h4 className="text-xs font-bold text-charcoal-900">{faq.question}</h4>
                      <p className="text-xs text-charcoal-600 leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <div className="pt-2 text-xs">
              <a
                href={guide.officialPortal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-public-blue hover:underline"
              >
                <span>Official Portal: {guide.officialPortalName}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>

      <section className="space-y-4 pt-6 border-t border-border-subtle">
        <h2 className="text-2xl font-display font-bold text-charcoal-900">
          Indian Administrative &amp; Statutory Glossary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ESEVA_GLOSSARY.map((item) => (
            <div
              key={item.term}
              className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-1.5"
            >
              <span className="text-[10px] font-mono font-bold uppercase text-brand-coral-text">
                {item.category}
              </span>
              <h3 className="text-sm font-bold text-charcoal-900">{item.term}</h3>
              <p className="text-xs text-charcoal-700 leading-relaxed">{item.definition}</p>
              <p className="text-[11px] font-mono text-charcoal-500">
                Reference: {item.statutoryContext}
              </p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
