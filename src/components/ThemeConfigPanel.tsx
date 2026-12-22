import { Check, Monitor, Moon, Palette, Sun } from "lucide-react";
import { useTheme, type ThemePreference } from "@/ThemeContext";
import { useLanguage } from "@/LanguageContext";

interface ThemeConfigPanelProps {
  language?: string;
  onThemeSelect?: (themeId: ThemePreference, label: string) => void;
}

interface ThemeModeOption {
  id: ThemePreference;
  titleKey: string;
  subtitleKey: string;
  icon: typeof Sun;
}

const THEME_MODE_OPTIONS: ThemeModeOption[] = [
  {
    id: "system",
    titleKey: "theme.system",
    subtitleKey: "theme.system_desc",
    icon: Monitor,
  },
  {
    id: "dark",
    titleKey: "theme.dark",
    subtitleKey: "theme.dark_desc",
    icon: Moon,
  },
  {
    id: "light",
    titleKey: "theme.light",
    subtitleKey: "theme.light_desc",
    icon: Sun,
  },
];

function ThemePreviewSwatch({ mode }: { mode: ThemePreference }) {
  if (mode === "system") {
    return (
      <div
        aria-hidden="true"
        className="relative h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-border-subtle shadow-2xs"
      >
        <div className="absolute inset-y-0 left-0 w-1/2 bg-[#FAF8F5] p-1 flex flex-col justify-between">
          <div className="h-1.5 w-4 rounded-xs bg-[#0A2E5C]" />
          <div className="space-y-0.5">
            <div className="h-1 w-full rounded-xs bg-[#E5DFD3]" />
            <div className="h-1 w-3 rounded-xs bg-[#E85D04]" />
          </div>
        </div>
        <div className="absolute inset-y-0 right-0 w-1/2 bg-[#09101D] p-1 flex flex-col justify-between border-l border-[#25344E]">
          <div className="h-1.5 w-4 rounded-xs bg-[#60A5FA]" />
          <div className="space-y-0.5">
            <div className="h-1 w-full rounded-xs bg-[#25344E]" />
            <div className="h-1 w-3 rounded-xs bg-[#FB923C]" />
          </div>
        </div>
      </div>
    );
  }

  if (mode === "dark") {
    return (
      <div
        aria-hidden="true"
        className="h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-[#25344E] bg-[#09101D] p-1.5 flex flex-col justify-between shadow-2xs"
      >
        <div className="flex items-center justify-between gap-1">
          <span className="h-1.5 w-5 rounded-xs bg-[#60A5FA]" />
          <span className="h-1.5 w-1.5 rounded-full bg-[#FB923C]" />
        </div>
        <div className="rounded-xs bg-[#111B2E] border border-[#25344E] p-1 space-y-0.5">
          <div className="h-1 w-full rounded-xs bg-[#94A3B8]/50" />
          <div className="h-1 w-4 rounded-xs bg-[#34D399]/70" />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="h-10 w-12 shrink-0 overflow-hidden rounded-lg border border-[#E5DFD3] bg-[#FAF8F5] p-1.5 flex flex-col justify-between shadow-2xs"
    >
      <div className="flex items-center justify-between gap-1">
        <span className="h-1.5 w-5 rounded-xs bg-[#0A2E5C]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#E85D04]" />
      </div>
      <div className="rounded-xs bg-[#FFFFFF] border border-[#E5DFD3] p-1 space-y-0.5">
        <div className="h-1 w-full rounded-xs bg-[#64748B]/40" />
        <div className="h-1 w-4 rounded-xs bg-[#046A38]/75" />
      </div>
    </div>
  );
}

export default function ThemeConfigPanel({
  onThemeSelect,
}: ThemeConfigPanelProps) {
  const { theme, resolvedTheme, systemTheme, setTheme } = useTheme();
  const { t } = useLanguage();

  const activeResolvedLabel =
    resolvedTheme === "dark" ? t("theme.slate_short") : t("theme.ivory_short");

  const systemResolvedLabel =
    systemTheme === "dark" ? t("theme.slate_short") : t("theme.ivory_short");

  return (
    <section
      aria-labelledby="more-hub-theme-panel-heading"
      id="more-hub-theme-config-panel"
      className="rounded-2xl border border-border-subtle bg-brand-cream-bg/90 p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-cream-card border border-border-subtle text-brand-coral-text">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h4
              id="more-hub-theme-panel-heading"
              className="text-xs font-bold text-charcoal-900 leading-tight font-display"
            >
              {t("theme.heading")}
            </h4>
            <p className="text-[9.5px] text-charcoal-500 leading-tight truncate">
              {t("theme.subheading")}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-md border border-border-subtle bg-brand-cream-card px-2 py-0.5 text-[9px] font-mono font-bold text-charcoal-700">
          {theme === "system"
            ? `${t("theme.auto_prefix")} · ${activeResolvedLabel}`
            : activeResolvedLabel}
        </span>
      </div>

      <div
        role="radiogroup"
        aria-labelledby="more-hub-theme-panel-heading"
        className="space-y-2"
      >
        {THEME_MODE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = theme === option.id;
          const label = t(option.titleKey);

          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              id={`theme-option-${option.id}`}
              onClick={() => {
                setTheme(option.id);
                onThemeSelect?.(option.id, label);
              }}
              className={`w-full rounded-xl border p-2.5 text-left transition flex items-center gap-3 cursor-pointer outline-none ${
                isSelected
                  ? "border-brand-coral bg-brand-cream-card ring-1 ring-brand-coral/35 shadow-xs"
                  : "border-border-subtle bg-brand-cream-card/65 hover:bg-brand-cream-card hover:border-charcoal-400/50"
              }`}
            >
              <ThemePreviewSwatch mode={option.id} />

              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center gap-1.5">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isSelected ? "text-brand-coral-text" : "text-charcoal-500"
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`text-xs font-bold leading-tight truncate ${
                      isSelected ? "text-charcoal-900" : "text-charcoal-700"
                    }`}
                  >
                    {label}
                  </span>
                </div>
                <p className="text-[10px] text-charcoal-500 leading-snug">
                  {t(option.subtitleKey)}
                  {option.id === "system" && (
                    <span className="ml-1 font-mono text-[9px] text-charcoal-400">
                      ({t("theme.os_prefix")} {systemResolvedLabel})
                    </span>
                  )}
                </p>
              </div>

              <span
                aria-hidden="true"
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition ${
                  isSelected
                    ? "border-brand-coral bg-brand-coral text-on-primary"
                    : "border-border-subtle bg-brand-cream-bg text-transparent"
                }`}
              >
                <Check className="h-3 w-3 stroke-[2.5]" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
