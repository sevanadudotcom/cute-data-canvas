import React from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/LanguageContext";

export interface LegalSection {
  heading: string;
  body: React.ReactNode;
}

interface LegalPageProps {
  title: string;
  subtitle: string;
  updated: string;
  sections: LegalSection[];
}

const NAV = [
  { to: "/about", key: "legal.about" },
  { to: "/privacy", key: "legal.privacy" },
  { to: "/terms", key: "legal.terms" },
  { to: "/cookies", key: "legal.cookies" },
  { to: "/disclaimer", key: "legal.disclaimer" },
  { to: "/contact", key: "legal.contact" },
] as const;

export default function LegalPage({ title, subtitle, updated, sections }: LegalPageProps) {
  const { language, t } = useLanguage();
  return (
    <div className="institutional-theme min-h-dvh bg-brand-cream-bg text-charcoal-900 font-sans flex flex-col">
      <div className="flex h-1 select-none" aria-hidden="true">
        <span className="w-1/3 bg-[#FF671F]" />
        <span className="w-1/3 bg-white dark:bg-slate-200 border-y border-border-subtle/60" />
        <span className="w-1/3 bg-[#046A38]" />
      </div>

      <header className="border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2.5 font-display font-bold text-charcoal-900 text-base"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] text-amber-300 shadow-xs">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span data-no-translate="true" className="truncate">SewaNadu</span>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSwitcher compact />
            <ThemeToggle variant="icon" language={language} className="!h-8 !w-8" />
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-card px-3 py-1.5 text-xs font-semibold text-charcoal-700 hover:bg-brand-cream-dark transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("app.back_to_portal")}</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 sm:px-6 py-8 sm:py-12">
        <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-brand-coral-text">
          {t("legal.heading")}
        </p>
        <h1 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-charcoal-900">
          {title}
        </h1>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-charcoal-500">{subtitle}</p>
        <p className="mt-2 text-xs font-mono uppercase tracking-wide text-charcoal-400">
          Last updated: {updated}
        </p>

        <div className="mt-8 space-y-8 border-t border-border-subtle pt-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="font-display text-lg sm:text-xl font-bold text-charcoal-900">
                {s.heading}
              </h2>
              <div className="mt-2 space-y-3 text-sm sm:text-[15px] leading-relaxed text-charcoal-700 [&_a]:text-brand-coral-text [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-1.5">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer className="border-t border-border-subtle bg-brand-cream-card">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-6">
          <nav aria-label="Legal pages" className="flex flex-wrap gap-x-4 gap-y-2">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className="text-xs font-semibold text-charcoal-500 underline-offset-4 hover:text-brand-coral-text hover:underline"
              >
                {t(n.key)}
              </Link>
            ))}
          </nav>
          <p className="mt-4 text-[11px] leading-relaxed text-charcoal-400">
            SewaNadu is an independent, non-governmental information portal. It is not affiliated
            with, endorsed by, or representing the Government of India or any State Government.
            Always verify details on the official portal before applying.
          </p>
        </div>
      </footer>
    </div>
  );
}
