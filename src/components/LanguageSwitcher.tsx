import { Globe } from "lucide-react";
import { SUPPORTED_LANGUAGES, useLanguage, type Language } from "@/LanguageContext";

interface LanguageSwitcherProps {
  compact?: boolean;
  className?: string;
  onChanged?: (lang: Language, nativeName: string) => void;
}

export default function LanguageSwitcher({
  compact = false,
  className = "",
  onChanged,
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      data-no-translate="true"
      className={`inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-card px-2 py-1 text-charcoal-900 ${className}`}
    >
      <Globe className="h-3.5 w-3.5 shrink-0 text-charcoal-500" aria-hidden="true" />
      <select
        aria-label={t("app.language")}
        value={language}
        onChange={(e) => {
          const next = e.target.value as Language;
          setLanguage(next);
          const meta = SUPPORTED_LANGUAGES.find((item) => item.code === next);
          if (meta) {
            onChanged?.(next, meta.nativeName);
          }
        }}
        className={`bg-transparent font-bold text-charcoal-900 outline-none cursor-pointer ${
          compact ? "h-6 max-w-24 text-xs" : "h-7 text-xs"
        }`}
      >
        {SUPPORTED_LANGUAGES.map((lang) => (
          <option
            key={lang.code}
            value={lang.code}
            className="bg-brand-cream-card text-charcoal-900"
          >
            {lang.nativeName}
          </option>
        ))}
      </select>
    </div>
  );
}
