import { Moon, Sun, Monitor } from "lucide-react";
import { useTheme, type ThemePreference } from "@/ThemeContext";
import { useLanguage } from "@/LanguageContext";
import { Button } from "@/components/ui/button";

interface ThemeToggleProps {
  variant?: "icon" | "pill" | "segmented";
  language?: string;
  className?: string;
}

export default function ThemeToggle({
  variant = "icon",
  className = "",
}: ThemeToggleProps) {
  const { theme, isDark, setTheme, toggleTheme } = useTheme();
  const { language, t } = useLanguage();
  const isHi = language === "hi";

  if (variant === "segmented") {
    const options: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
      { id: "light", label: isHi ? "लाइट" : "Light", icon: Sun },
      { id: "dark", label: isHi ? "डार्क" : "Dark", icon: Moon },
      { id: "system", label: t("theme.auto_prefix"), icon: Monitor },
    ];

    return (
      <div
        role="group"
        aria-label={t("theme.mode_label")}
        className={`inline-flex items-center rounded-lg border border-border-subtle bg-brand-cream-bg p-0.5 ${className}`}
      >
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTheme(opt.id)}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-brand-cream-card text-charcoal-900 shadow-xs border border-border-subtle"
                  : "text-charcoal-500 hover:text-charcoal-900 border border-transparent"
              }`}
              aria-pressed={active}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? t("theme.light") : t("theme.dark")}
        className={`inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-card px-2.5 py-1.5 text-xs font-semibold text-charcoal-900 transition-colors hover:bg-brand-cream-dark cursor-pointer ${className}`}
      >
        {isDark ? (
          <Sun className="h-3.5 w-3.5 text-amber-400 shrink-0" aria-hidden="true" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-public-blue shrink-0" aria-hidden="true" />
        )}
        <span>{isDark ? (isHi ? "लाइट" : "Light") : isHi ? "डार्क" : "Dark"}</span>
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={toggleTheme}
      aria-label={isDark ? t("theme.light") : t("theme.dark")}
      title={isDark ? t("theme.light") : t("theme.dark")}
      className={`h-9 w-9 sm:h-10 sm:w-10 border-border-subtle bg-brand-cream-card text-charcoal-900 hover:bg-brand-cream-dark cursor-pointer ${className}`}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4 text-public-blue" aria-hidden="true" />
      )}
    </Button>
  );
}
