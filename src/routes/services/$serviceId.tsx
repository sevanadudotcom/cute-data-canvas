import { useState, useMemo, useEffect } from "react";
import { createFileRoute, ClientOnly, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Info,
  Clock,
  IndianRupee,
  ExternalLink,
  FileText,
  Phone,
  ArrowRight,
  Wrench,
} from "lucide-react";
import ServiceDossier from "@/components/ServiceDossier";
import { useLanguage } from "@/LanguageContext";
import { officialServicesList, JURISDICTIONS } from "@/services-data";
import type { ESevaService } from "@/types";
import CookieConsentBanner from "@/components/CookieConsentBanner";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {
  parseDeepLinkFromUrl,
  type DossierSubSection,
} from "@/lib/deep-link";
import { buildServiceDossierKnowledge } from "@/lib/service-dossier-knowledge";
import { buildSeoHead } from "@/lib/seo";

function findServiceById(serviceId: string): ESevaService | undefined {
  return officialServicesList.find((s) => s.id === serviceId);
}

export const Route = createFileRoute("/services/$serviceId")({
  head: ({ params }) => {
    const service = findServiceById(params.serviceId);
    if (!service) {
      return {
        meta: [
          { title: "Service Not Found — SewaNadu" },
          {
            name: "description",
            content:
              "The requested citizen e-service could not be found in the SewaNadu directory.",
          },
          { name: "robots", content: "noindex, follow" },
        ],
      };
    }

    const feeText = service.fees === 0 ? "Free" : `₹${service.fees}`;
    const docsPreview = service.documentsRequired.slice(0, 3).join(", ");
    const desc = `${service.title}: required docs (${docsPreview}). Govt fee: ${feeText}. Timeline: ${service.processingTime}. Official .gov.in portal link.`;

    return buildSeoHead({
      title: `${service.title} — Docs, Fees & Portal | SewaNadu`,
      description: desc,
      path: `/services/${encodeURIComponent(service.id)}`,
      type: "article",
      ogTitle: `${service.title} — SewaNadu Citizen Dossier`,
      ogDescription: `${service.description} Govt fee: ${feeText}. Timeline: ${service.processingTime}.`,
    });
  },
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { serviceId } = Route.useParams();
  const service = useMemo(() => findServiceById(serviceId), [serviceId]);

  if (!service) {
    return <ServiceNotFoundState serviceId={serviceId} />;
  }

  return (
    <ClientOnly fallback={<ServiceSSRPreRender service={service} />}>
      <ServiceWorkspace service={service} />
    </ClientOnly>
  );
}

function ServiceWorkspace({ service }: { service: ESevaService }) {
  const { language, translateService, t } = useLanguage();
  const localizedService = useMemo(() => translateService(service), [service, translateService]);
  const navigate = useNavigate();
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info" | "error";
  } | null>(null);
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem("sewanadu_saved_services");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [dossierTab, setDossierTab] = useState<DossierSubSection>(() => {
    if (typeof window === "undefined") return "overview";
    return parseDeepLinkFromUrl(window.location.href, {
      tab: "services",
      serviceId: service.id,
    }).dossierSection;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    setDossierTab(
      parseDeepLinkFromUrl(window.location.href, {
        tab: "services",
        serviceId: service.id,
      }).dossierSection,
    );
  }, [service.id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const syncFromLocation = () => {
      const parsed = parseDeepLinkFromUrl(window.location.href, {
        tab: "services",
        serviceId: service.id,
      });
      setDossierTab(parsed.dossierSection);
    };
    window.addEventListener("hashchange", syncFromLocation);
    window.addEventListener("popstate", syncFromLocation);
    return () => {
      window.removeEventListener("hashchange", syncFromLocation);
      window.removeEventListener("popstate", syncFromLocation);
    };
  }, [service.id]);

  const handleSubTabChange = (nextTab: DossierSubSection) => {
    setDossierTab(nextTab);
    if (typeof window !== "undefined") {
      const nextHash = nextTab === "overview" ? "" : `#${nextTab}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(
          null,
          "",
          `${window.location.pathname}${window.location.search}${nextHash}`,
        );
      }
    }
  };

  const triggerToast = (
    message: string,
    type: "success" | "info" | "error" = "success",
  ) => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 4000);
  };

  const handleToggleSave = (serviceId: string) => {
    setSavedServiceIds((prev) => {
      const exists = prev.includes(serviceId);
      const next = exists ? prev.filter((id) => id !== serviceId) : [...prev, serviceId];
      try {
        window.localStorage.setItem("sewanadu_saved_services", JSON.stringify(next));
      } catch {
        /* ignore storage error */
      }
      return next;
    });
  };

  return (
    <div className="institutional-theme min-h-dvh bg-brand-cream-bg text-charcoal-900 font-sans flex flex-col">
      <div className="h-1 w-full grid grid-cols-3 select-none" aria-hidden="true">
        <span className="bg-[#FF671F]" />
        <span className="bg-white dark:bg-slate-200 border-y border-border-subtle/60" />
        <span className="bg-[#046A38]" />
      </div>

      <header className="border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 font-display font-bold text-charcoal-900 text-base min-w-0"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] text-amber-300 shadow-xs">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span data-no-translate="true" className="shrink-0">SewaNadu</span>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-brand-cream-dark text-charcoal-700 hidden sm:inline truncate max-w-[260px]">
              {localizedService.title}
            </span>
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/build"
              aria-label="Builder Studio"
              className="inline-flex items-center gap-1.5 rounded-lg border border-public-blue/30 bg-public-blue-soft px-2.5 py-1.5 text-xs font-bold text-public-blue hover:bg-public-blue hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Builder Studio</span>
            </Link>
            <Link
              to="/guides"
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-card px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-brand-cream-dark transition-colors"
            >
              {t("dock.guides")}
            </Link>
            <LanguageSwitcher compact />
            <ThemeToggle variant="icon" language={language} className="!h-8 !w-8" />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-card px-3 py-1.5 text-xs font-semibold text-charcoal-900 hover:bg-brand-cream-dark transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("menu.all_services")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6 lg:px-8 py-6">
        <ServiceDossier
          service={localizedService}
          language={language}
          onBack={() => navigate({ to: "/" })}
          triggerToast={triggerToast}
          savedServiceIds={savedServiceIds}
          onToggleSave={handleToggleSave}
          subTab={dossierTab}
          onSubTabChange={handleSubTabChange}
          onSelectService={(nextSvc) => {
            setDossierTab("overview");
            navigate({
              to: "/services/$serviceId",
              params: { serviceId: nextSvc.id },
            });
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
        {toast && <PageToast {...toast} />}
      </main>

      <footer className="border-t border-border-subtle bg-brand-cream-card py-8 text-xs text-charcoal-500 text-center">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>
            © 2026 SewaNadu. Independent Citizen e-Governance Reference &amp; Operational Dossier.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-charcoal-700 font-medium">
            <Link to="/" className="hover:underline">Directory Home</Link>
            <Link to="/guides" className="hover:underline">Citizen Guides</Link>
            <Link to="/about" className="hover:underline">About</Link>
            <Link to="/privacy" className="hover:underline">Privacy</Link>
            <Link to="/terms" className="hover:underline">Terms</Link>
            <Link to="/disclaimer" className="hover:underline">Disclaimer</Link>
          </div>
        </div>
      </footer>

      <CookieConsentBanner
        language={language}
        onSaved={() => triggerToast("Cookie preferences updated.", "success")}
      />
    </div>
  );
}

function ServiceSSRPreRender({ service }: { service: ESevaService }) {
  const jurisdiction = service.jurisdictionId
    ? JURISDICTIONS.find((j) => j.id === service.jurisdictionId)
    : undefined;

  const meta = buildServiceDossierKnowledge(service, "en");

  const related = officialServicesList
    .filter((s) => s.id !== service.id && s.category === service.category)
    .slice(0, 6);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "GovernmentService",
        name: service.title,
        serviceType: service.category,
        description: service.description,
        provider: {
          "@type": "GovernmentOrganization",
          name: meta.agencyName,
        },
        areaServed: {
          "@type": "AdministrativeArea",
          name: jurisdiction ? `${jurisdiction.name}, India` : "India",
        },
        url: service.contact?.website || `https://sewanadu.in/services/${service.id}`,
      },
      {
        "@type": "FAQPage",
        mainEntity: meta.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "SewaNadu Directory",
            item: "https://sewanadu.in/",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: service.title,
            item: `https://sewanadu.in/services/${service.id}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-cream-bg text-charcoal-900 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <header className="border-b border-border-subtle bg-brand-cream-card px-4 sm:px-8 py-4 flex items-center justify-between">
        <Link to="/" className="font-display font-bold text-base text-charcoal-900">
          SewaNadu — Citizen e-Service Directory
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-xs font-bold text-charcoal-700">
          <Link to="/" className="hover:text-charcoal-900">Directory</Link>
          <Link to="/build" className="text-public-blue hover:underline">Builder Studio</Link>
          <Link to="/guides" className="hover:text-charcoal-900">Citizen Guides</Link>
          <Link to="/rti" className="hover:text-charcoal-900">RTI Guide</Link>
          <Link to="/status" className="hover:text-charcoal-900">Status Guide</Link>
        </nav>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <article className="bg-brand-cream-card border border-border-subtle rounded-2xl p-6 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-mono font-bold uppercase text-brand-coral-text">
              {service.category} {jurisdiction ? `• ${jurisdiction.name}` : "• Central Government"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-charcoal-900">
              {service.title}
            </h1>
            {service.localTitle && (
              <p className="text-sm font-bold text-charcoal-700">{service.localTitle}</p>
            )}
            <p className="text-sm text-charcoal-700 leading-relaxed">{service.description}</p>
            <p className="text-xs text-charcoal-500 leading-relaxed">{meta.agencyRole}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs border-y border-border-subtle py-4">
            <div>
              <div className="font-mono text-[10px] uppercase text-charcoal-500">Issuing Authority</div>
              <div className="font-bold text-charcoal-900 mt-0.5">{meta.agencyName}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-charcoal-500 flex items-center gap-1">
                <IndianRupee className="w-3 h-3" /> Statutory Fee
              </div>
              <div className="font-bold font-mono tabular-nums text-charcoal-900 mt-0.5">
                {service.fees === 0 ? "Free of Cost (₹0)" : `₹${service.fees}`}
              </div>
              <p className="text-[11px] text-charcoal-500 mt-0.5">{meta.feesNotes.en}</p>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase text-charcoal-500 flex items-center gap-1">
                <Clock className="w-3 h-3" /> Processing SLA
              </div>
              <div className="font-bold font-mono tabular-nums text-charcoal-900 mt-0.5">
                {service.processingTime}
              </div>
              <p className="text-[11px] text-charcoal-500 mt-0.5">{meta.designatedOffice.en}</p>
            </div>
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-charcoal-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-coral" /> Required Documents Checklist (New Application)
            </h2>
            <p className="text-xs text-charcoal-500 leading-relaxed">
              Prepare clear digital scans (PDF or JPEG under 2 MB) alongside original hard copies before visiting an enrollment center or uploading on the issuing portal. Digital records stored in DigiLocker carry legal parity under Rule 9A of the IT Rules 2016.
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-charcoal-700">
              {service.documentsRequired.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-charcoal-900">
              Eligibility Criteria &amp; Supporting Requirements
            </h2>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-charcoal-700">
              {meta.eligibilityConditions.map((cond) => (
                <li key={cond}>{cond}</li>
              ))}
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-charcoal-900">
              Step-by-Step Application Procedure
            </h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-charcoal-700 leading-relaxed">
              {meta.stepByStep.en.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-charcoal-900">
              Documents Required for Updates, Corrections &amp; Renewals
            </h2>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-charcoal-700">
              {meta.updateDocuments.map((doc) => (
                <li key={doc}>{doc}</li>
              ))}
            </ul>
          </section>

          {meta.tatkalOption.available && (
            <section className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1 text-xs text-charcoal-700">
              <h2 className="font-bold text-charcoal-900">
                Expedited / Tatkal Processing ({meta.tatkalOption.time})
              </h2>
              <p className="leading-relaxed">
                {meta.tatkalOption.description} Additional statutory Tatkal charge: ₹{meta.tatkalOption.extraFee}.
              </p>
            </section>
          )}

          <section className="space-y-3">
            <h2 className="text-base font-bold text-charcoal-900">
              Frequently Asked Questions — {service.title}
            </h2>
            <div className="space-y-3">
              {meta.faqs.map((faq) => (
                <div key={faq.q} className="p-4 rounded-xl bg-brand-cream-bg border border-border-subtle space-y-1">
                  <h3 className="text-sm font-bold text-charcoal-900">{faq.q}</h3>
                  <p className="text-xs text-charcoal-700 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="p-4 rounded-xl bg-brand-cream-bg border border-border-subtle space-y-2 text-xs">
            <h2 className="font-bold text-charcoal-900 uppercase font-mono">
              Official Government Portal, Nodal Office &amp; Helpline
            </h2>
            <p className="text-charcoal-500">
              Office Address: {meta.address} · Designated Processing Desk: {meta.designatedOffice.en}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              {meta.externalLinks.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-public-blue hover:underline"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              ))}
              {service.contact && (
                <a
                  href={service.contact.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-public-blue hover:underline"
                >
                  <span>{service.contact.portalName}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <span className="inline-flex items-center gap-1 text-charcoal-700 font-mono tabular-nums">
                <Phone className="w-3.5 h-3.5" /> Helpline: {service.contact?.helpline || meta.helpline}
              </span>
            </div>
          </section>
        </article>

        {related.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-charcoal-700">
              Related Citizen Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {related.map((rel) => (
                <Link
                  key={rel.id}
                  to="/services/$serviceId"
                  params={{ serviceId: rel.id }}
                  className="p-4 bg-brand-cream-card border border-border-subtle rounded-xl hover:border-brand-coral/60 transition flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold text-charcoal-900">{rel.title}</div>
                    <div className="text-[11px] font-mono tabular-nums text-charcoal-500">
                      {rel.processingTime}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-brand-coral shrink-0" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function ServiceNotFoundState({ serviceId }: { serviceId: string }) {
  const popular = officialServicesList.slice(0, 4);
  return (
    <div className="min-h-screen bg-brand-cream-bg flex items-center justify-center px-4 py-12 font-sans">
      <div className="max-w-lg w-full bg-brand-cream-card border border-border-subtle rounded-2xl p-6 sm:p-8 space-y-5 text-center shadow-xs">
        <h1 className="text-2xl font-display font-extrabold text-charcoal-900">Service Dossier Not Found</h1>
        <p className="text-sm text-charcoal-500">
          No entry matched <code className="font-mono bg-brand-cream-dark px-1.5 py-0.5 rounded text-charcoal-900">{serviceId}</code>.
          Browse all verified citizen services or pick a popular service below:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-left">
          {popular.map((svc) => (
            <Link
              key={svc.id}
              to="/services/$serviceId"
              params={{ serviceId: svc.id }}
              className="p-3 rounded-xl border border-border-subtle hover:border-brand-coral/60 text-xs font-bold text-charcoal-900 block"
            >
              {svc.title}
            </Link>
          ))}
        </div>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-public-blue text-on-primary px-4 py-2 text-xs font-bold hover:bg-public-blue-hover transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to SewaNadu Directory</span>
        </Link>
      </div>
    </div>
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
      className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2.5 rounded-xl border border-border-subtle bg-brand-cream-card p-4 text-xs font-semibold text-charcoal-900 shadow-xl"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-public-blue" />
      <span>{message}</span>
    </div>
  );
}
