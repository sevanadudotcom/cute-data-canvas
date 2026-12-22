import { useMemo, useState } from "react";
import { ExternalLink, Phone, Search } from "lucide-react";
import { STATE_GRIEVANCE_DIRECTORY } from "@/data/state-grievance-directory";
import type { CivicStrings } from "@/data/civic-i18n";

interface StateGrievanceDirectorySectionProps {
  strings: CivicStrings;
  defaultQuery?: string;
}

export default function StateGrievanceDirectorySection({
  strings,
  defaultQuery = "",
}: StateGrievanceDirectorySectionProps) {
  const [query, setQuery] = useState(defaultQuery);
  const [scope, setScope] = useState<"ALL" | "STATES" | "UTS">("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STATE_GRIEVANCE_DIRECTORY.filter((entry) => {
      if (scope === "STATES" && entry.isUT) return false;
      if (scope === "UTS" && !entry.isUT) return false;
      if (!q) return true;
      return (
        entry.name.toLowerCase().includes(q) ||
        entry.short.toLowerCase().includes(q) ||
        entry.grievancePortalName.toLowerCase().includes(q) ||
        entry.eDistrictPortalName.toLowerCase().includes(q) ||
        entry.rtsaActName.toLowerCase().includes(q) ||
        entry.helpline.toLowerCase().includes(q) ||
        entry.nodalDesk.toLowerCase().includes(q)
      );
    });
  }, [query, scope]);

  return (
    <section
      aria-label={strings.dirHeading}
      className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 sm:p-6 space-y-5"
    >
      <div className="space-y-1.5">
        <div className="text-xs font-mono text-brand-coral-text">{strings.dirEyebrow}</div>
        <h4 className="font-display text-lg sm:text-xl font-bold text-charcoal-900">
          {strings.dirHeading}
        </h4>
        <p className="text-xs sm:text-sm text-charcoal-500 max-w-3xl">{strings.dirDesc}</p>
      </div>

      {/* Search + State / UT segmented filter */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={strings.dirSearchPlaceholder}
            aria-label={strings.dirSearchPlaceholder}
            className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg pl-9 pr-3 text-xs text-charcoal-900 outline-none focus:border-public-blue"
          />
        </div>

        <div
          role="group"
          aria-label="Filter States and Union Territories"
          className="inline-flex rounded-lg border border-border-subtle bg-brand-cream-dark p-1 shrink-0"
        >
          {(
            [
              { id: "ALL", label: strings.dirAll },
              { id: "STATES", label: strings.dirStatesOnly },
              { id: "UTS", label: strings.dirUtsOnly },
            ] as const
          ).map((item) => {
            const active = scope === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setScope(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-brand-cream-card text-charcoal-900 shadow-xs"
                    : "text-charcoal-600 hover:text-charcoal-900"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Directory Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-brand-cream-bg p-6 text-center text-xs text-charcoal-500">
          {strings.dirNoMatch}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((entry) => (
            <article
              key={entry.jurisdictionId}
              className="flex flex-col justify-between rounded-xl border border-border-subtle bg-brand-cream-bg p-4 space-y-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h5 className="font-display text-sm font-bold text-charcoal-900">
                    {entry.name}
                  </h5>
                  <span className="font-mono text-[10px] font-semibold text-charcoal-500 shrink-0">
                    {entry.short} · {entry.isUT ? "UT" : "State"}
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-600 leading-relaxed">
                  {entry.rtsaActName}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-charcoal-500 pt-1">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Phone className="h-3 w-3 text-india-green shrink-0" />
                    <strong className="text-charcoal-800">{strings.dirHelpline}:</strong>{" "}
                    {entry.helpline}
                  </span>
                  <span className="tabular-nums">
                    <strong className="text-charcoal-800">{strings.dirSla}:</strong>{" "}
                    {entry.typicalSla}
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-500">{entry.nodalDesk}</p>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle pt-2.5 text-xs font-semibold">
                <a
                  href={entry.grievancePortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-public-blue hover:underline"
                >
                  <span>{strings.dirGrievanceLink}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
                <a
                  href={entry.eDistrictPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-brand-coral-text hover:underline"
                >
                  <span>{strings.dirEdistrictLink}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
