import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ClipboardCheck, ExternalLink, Info, Scale, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/LanguageContext";

interface ServiceToolShellProps {
  kind: "rti" | "status";
  title: string;
  description: string;
  children: ReactNode;
  editorialContent?: ReactNode;
}

export default function ServiceToolShell({
  kind,
  title,
  description,
  children,
  editorialContent,
}: ServiceToolShellProps) {
  const { language, t } = useLanguage();
  const isRti = kind === "rti";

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
            aria-label="SewaNadu services home"
          >
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] text-amber-300 shadow-xs ring-1 ring-[#0A2E5C]/20 dark:ring-white/10">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                  <line
                    key={deg}
                    x1="12"
                    y1="12"
                    x2={12 + 9 * Math.cos((deg * Math.PI) / 180)}
                    y2={12 + 9 * Math.sin((deg * Math.PI) / 180)}
                    stroke="currentColor"
                    strokeWidth="0.8"
                  />
                ))}
              </svg>
              <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#E85D04] ring-2 ring-white dark:ring-slate-900 text-[7px] text-white font-black">
                ✓
              </span>
            </span>
            <span className="min-w-0">
              <span data-no-translate="true" className="block font-display text-base font-bold text-charcoal-900">
                SewaNadu <span className="text-xs font-bold text-brand-coral-text">सेवानाडु</span>
              </span>
              <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-charcoal-500">
                {t("app.logo_subtext")}
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1.5" aria-label="Service tools">
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link to="/">
                <ArrowLeft /> {t("dock.services")}
              </Link>
            </Button>
            <Button variant="ghost" asChild className="hidden md:inline-flex">
              <Link to="/civic-exchange">Civic Exchange</Link>
            </Button>
            <Button
              variant="outline"
              asChild
              className="border-public-blue/30 bg-public-blue-soft text-public-blue hover:bg-public-blue hover:text-white px-2.5 sm:px-3 shrink-0"
            >
              <Link to="/build" aria-label="Builder Studio">
                <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Builder Studio</span>
              </Link>
            </Button>
            <Button
              variant={isRti ? "default" : "ghost"}
              asChild
              className={isRti ? "bg-public-blue text-on-primary hover:bg-public-blue-hover" : ""}
            >
              <Link to="/rti">
                <Scale />
                <span className="hidden sm:inline">{t("nav.rti_filing")}</span>
              </Link>
            </Button>
            <Button
              variant={!isRti ? "default" : "ghost"}
              asChild
              className={!isRti ? "bg-public-blue text-on-primary hover:bg-public-blue-hover" : ""}
            >
              <Link to="/status">
                <ClipboardCheck />
                <span className="hidden sm:inline">{t("nav.track_status")}</span>
              </Link>
            </Button>
            <LanguageSwitcher compact className="ml-1" />
            <ThemeToggle variant="icon" language={language} className="ml-1" />
          </nav>
        </div>
      </header>

      <section className="border-b border-border-subtle bg-public-blue-soft">
        <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-3 text-xs text-charcoal-700 sm:px-6 lg:px-8">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-public-blue" />
          <p>
            <strong>Zero-login reference guide.</strong> SewaNadu does not collect personal data,
            accept payments, or submit applications on your behalf. Use the official government
            portals linked below for live filings and tracking.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <p className="mb-2 font-mono text-xs font-bold uppercase text-public-blue">
            Citizen support tool
          </p>
          <h1 className="font-display text-3xl font-bold sm:text-4xl text-charcoal-900">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-charcoal-700 sm:text-base">{description}</p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          {children}
          <aside className="space-y-5 border-t border-border-subtle pt-6 lg:sticky lg:top-6 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <h2 className="font-display text-base font-bold text-charcoal-900">Before you continue</h2>
              <ul className="mt-3 space-y-3 text-sm leading-5 text-charcoal-700">
                {isRti ? (
                  <>
                    <li>
                      Write one focused request and identify the records or date range you need.
                    </li>
                    <li>
                      Use the official RTI Online portal for a real central-government filing.
                    </li>
                    <li>State departments may use their own RTI portal or offline process.</li>
                  </>
                ) : (
                  <>
                    <li>Keep your official ARN, SRN, or acknowledgement number ready.</li>
                    <li>
                      SewaNadu does not store or track personal application numbers on this device.
                    </li>
                    <li>Open the issuing department’s official portal below for live status.</li>
                  </>
                )}
              </ul>
            </div>
            <a
              href={isRti ? "https://rtionline.gov.in/" : "https://services.india.gov.in/"}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-public-blue hover:text-public-blue-hover"
            >
              Open official government portal <ExternalLink className="h-4 w-4" />
            </a>
          </aside>
        </div>

        {editorialContent && (
          <section className="mt-12 border-t border-border-subtle pt-10 space-y-8">
            {editorialContent}
          </section>
        )}
      </div>
    </main>
  );
}
