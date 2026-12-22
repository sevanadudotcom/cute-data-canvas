import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarClock,
  Check,
  Copy,
  ExternalLink,
  Info,
  Loader2,
  Phone,
  Search,
} from "lucide-react";
import type {
  CivicWidget,
  WidgetAccent,
  WidgetChecklistBlock,
  WidgetLookupBlock,
} from "@/data/civic-builder";
import { sanitizeExternalUrl } from "@/data/civic-builder";
import type { ESevaService } from "@/types";

interface AccentStyle {
  topBar: string;
  badgeText: string;
  stepBg: string;
  buttonBg: string;
  borderTint: string;
}

const ACCENT_STYLES: Record<WidgetAccent, AccentStyle> = {
  blue: {
    topBar: "bg-public-blue",
    badgeText: "text-public-blue",
    stepBg: "bg-public-blue text-white",
    buttonBg: "bg-public-blue hover:bg-public-blue/90 text-white",
    borderTint: "border-public-blue/30",
  },
  green: {
    topBar: "bg-[#046A38]",
    badgeText: "text-[#046A38] dark:text-emerald-400",
    stepBg: "bg-[#046A38] text-white",
    buttonBg: "bg-[#046A38] hover:bg-[#046A38]/90 text-white",
    borderTint: "border-emerald-600/30",
  },
  saffron: {
    topBar: "bg-[#C2410C]",
    badgeText: "text-brand-coral-text",
    stepBg: "bg-[#C2410C] text-white",
    buttonBg: "bg-[#C2410C] hover:bg-[#C2410C]/90 text-white",
    borderTint: "border-orange-500/30",
  },
  slate: {
    topBar: "bg-charcoal-800 dark:bg-slate-400",
    badgeText: "text-charcoal-700",
    stepBg: "bg-charcoal-800 text-white dark:bg-slate-200 dark:text-charcoal-900",
    buttonBg: "bg-charcoal-800 hover:bg-charcoal-900 text-white",
    borderTint: "border-border-subtle",
  },
};

function ChecklistBlockView({
  block,
  compact,
  accent,
}: {
  block: WidgetChecklistBlock;
  compact: boolean;
  accent: AccentStyle;
}) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  const items = block.items.filter(Boolean);
  const doneCount = items.filter((_, i) => checked[i]).length;

  const copyList = async () => {
    const text = `${block.heading}\n${items.map((it, i) => `${checked[i] ? "[x]" : "[ ]"} ${it}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-charcoal-900">{block.heading}</h4>
        <div className="flex items-center gap-2 text-[11px] text-charcoal-500">
          <span className="tabular-nums font-semibold">
            {doneCount}/{items.length}
          </span>
          <button
            type="button"
            onClick={copyList}
            className={`inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer ${accent.badgeText}`}
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-[11px] text-charcoal-500 italic">No checklist items added yet.</p>
      ) : (
        <ul className="space-y-1.5">
          {items.map((item, idx) => (
            <li key={`${block.id}-${idx}`}>
              <label
                className={`flex items-start gap-2 rounded-lg border border-border-subtle bg-brand-cream-bg ${
                  compact ? "px-2.5 py-1.5 text-[11px]" : "px-3 py-2 text-xs"
                } text-charcoal-800 cursor-pointer hover:border-charcoal-300 transition-colors`}
              >
                <input
                  type="checkbox"
                  checked={Boolean(checked[idx])}
                  onChange={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="mt-0.5 rounded border-border-subtle text-public-blue"
                />
                <span className={checked[idx] ? "line-through text-charcoal-500" : ""}>{item}</span>
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LiveLookupBlockView({
  block,
  compact,
  accent,
}: {
  block: WidgetLookupBlock;
  compact: boolean;
  accent: AccentStyle;
}) {
  const [query, setQuery] = useState(block.defaultQuery || "");
  const [results, setResults] = useState<ESevaService[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const runSearch = async (term: string) => {
    setLoading(true);
    setHasSearched(true);
    try {
      const limit = Math.min(Math.max(block.maxResults || 4, 1), 8);
      const url = `/api/public/eseva/services?q=${encodeURIComponent(term.trim())}&limit=${limit}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = (await res.json()) as unknown;
        if (Array.isArray(data)) {
          setResults(data as ESevaService[]);
        } else {
          setResults([]);
        }
      } else {
        setResults([]);
      }
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setQuery(block.defaultQuery || "");
    if (block.defaultQuery && block.defaultQuery.trim()) {
      void runSearch(block.defaultQuery);
    } else {
      setResults([]);
      setHasSearched(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [block.defaultQuery, block.maxResults]);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-bold text-charcoal-900">{block.heading}</h4>
        <span className="text-[10px] font-mono text-charcoal-500">Live Open API</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runSearch(query);
        }}
        className="flex items-center gap-2"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-charcoal-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={block.placeholder || "Search government services..."}
            className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg pl-8 pr-2.5 py-1.5 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60 ${accent.buttonBg}`}
        >
          {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : "Find"}
        </button>
      </form>

      {loading && (
        <div className="text-[11px] text-charcoal-500 flex items-center gap-1.5">
          <Loader2 className="h-3 w-3 animate-spin" /> Searching SewaNadu directory…
        </div>
      )}

      {!loading && results.length > 0 && (
        <ul className="space-y-1.5">
          {results.map((svc) => {
            const safeSite = sanitizeExternalUrl(svc.contact?.website);
            return (
              <li
                key={svc.id}
                className={`rounded-lg border border-border-subtle bg-brand-cream-bg ${
                  compact ? "p-2" : "p-2.5"
                } space-y-1`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-charcoal-900 leading-snug">
                      {svc.title}
                    </div>
                    <div className="text-[10px] text-charcoal-500 truncate">{svc.department}</div>
                  </div>
                  <span className="shrink-0 text-[10px] font-mono font-semibold text-charcoal-700 tabular-nums">
                    {svc.fees > 0 ? `₹${svc.fees}` : "Free"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-charcoal-600">
                  <span>{svc.processingTime}</span>
                  {safeSite && (
                    <a
                      href={safeSite}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 font-semibold hover:underline ${accent.badgeText}`}
                    >
                      Portal <ExternalLink className="h-2.5 w-2.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {!loading && hasSearched && results.length === 0 && (
        <p className="text-[11px] text-charcoal-500">
          No matching services found for &ldquo;{query}&rdquo;. Try another keyword.
        </p>
      )}
    </div>
  );
}

/**
 * Interactive renderer for assembled SewaNadu Civic Widgets.
 * Used inside Builder Studio preview, embedded platform shelves, and standalone iframe embeds.
 */
export default function CivicWidgetRenderer({
  widget,
  showHeader = true,
  footerSlot,
}: {
  widget: CivicWidget;
  showHeader?: boolean;
  footerSlot?: React.ReactNode;
}) {
  const accent = ACCENT_STYLES[widget.accent] || ACCENT_STYLES.blue;
  const compact = widget.density === "compact";

  return (
    <article
      className={`overflow-hidden rounded-2xl border ${accent.borderTint} bg-brand-cream-card text-charcoal-900 flex flex-col h-full`}
    >
      <div className={`h-1.5 w-full ${accent.topBar}`} aria-hidden="true" />

      <div className={`${compact ? "p-4 space-y-3.5" : "p-5 space-y-4"} flex-1`}>
        {showHeader && (
          <header className="space-y-1 border-b border-border-subtle pb-3">
            <div className={`flex flex-wrap items-center gap-1.5 text-[11px] font-semibold ${accent.badgeText}`}>
              <span>{widget.category}</span>
              <span aria-hidden="true" className="text-charcoal-400">·</span>
              <span className="text-charcoal-500 font-medium">{widget.jurisdictionName}</span>
            </div>
            <h3 className={`font-display font-bold text-charcoal-900 leading-snug ${compact ? "text-base" : "text-lg"}`}>
              {widget.title || "Untitled Civic Widget"}
            </h3>
            {widget.subtitle && (
              <p className="text-xs text-charcoal-600 leading-relaxed">{widget.subtitle}</p>
            )}
          </header>
        )}

        {widget.blocks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-subtle bg-brand-cream-bg p-5 text-center text-xs text-charcoal-500">
            No blocks added yet. Add a Notice, Checklist, Guided Steps, Live Lookup, SLA Strip, or
            Official Links block to assemble this widget.
          </div>
        ) : (
          <div className={compact ? "space-y-3.5" : "space-y-4"}>
            {widget.blocks.map((block) => {
              if (block.type === "notice") {
                const toneClass =
                  block.tone === "deadline"
                    ? "border-rose-300 bg-rose-50/80 text-rose-950 dark:border-rose-800/70 dark:bg-rose-950/35 dark:text-rose-100"
                    : block.tone === "advisory"
                      ? "border-amber-300 bg-amber-50/80 text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-100"
                      : "border-public-blue/25 bg-public-blue-soft/60 text-charcoal-900";
                const Icon =
                  block.tone === "deadline"
                    ? CalendarClock
                    : block.tone === "advisory"
                      ? AlertTriangle
                      : Info;
                return (
                  <div key={block.id} className={`rounded-xl border ${toneClass} p-3 flex items-start gap-2.5`}>
                    <Icon className="h-4 w-4 shrink-0 mt-0.5 opacity-85" aria-hidden="true" />
                    <div className="space-y-0.5 text-xs">
                      <div className="font-bold">{block.heading}</div>
                      {block.body && <p className="leading-relaxed opacity-90">{block.body}</p>}
                    </div>
                  </div>
                );
              }

              if (block.type === "sla_metric") {
                const cols =
                  block.metrics.length <= 2
                    ? "grid-cols-2"
                    : block.metrics.length === 3
                      ? "grid-cols-3"
                      : "grid-cols-2 sm:grid-cols-4";
                return (
                  <div key={block.id} className="space-y-2">
                    <h4 className="text-xs font-bold text-charcoal-900">{block.heading}</h4>
                    <div className={`grid ${cols} gap-2`}>
                      {block.metrics.map((m, idx) => (
                        <div
                          key={`${block.id}-${idx}`}
                          className="rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-2"
                        >
                          <div className="text-[10px] font-medium text-charcoal-500 truncate">
                            {m.label}
                          </div>
                          <div className="text-xs sm:text-sm font-display font-bold text-charcoal-900 tabular-nums mt-0.5">
                            {m.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              }

              if (block.type === "checklist") {
                return (
                  <ChecklistBlockView
                    key={block.id}
                    block={block}
                    compact={compact}
                    accent={accent}
                  />
                );
              }

              if (block.type === "steps") {
                return (
                  <div key={block.id} className="space-y-2">
                    <h4 className="text-xs font-bold text-charcoal-900">{block.heading}</h4>
                    <ol className="space-y-2">
                      {block.steps.map((step, idx) => (
                        <li key={`${block.id}-${idx}`} className="flex items-start gap-2.5">
                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold tabular-nums mt-0.5 ${accent.stepBg}`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 text-xs">
                            <div className="font-semibold text-charcoal-900 leading-snug">
                              {step.title}
                            </div>
                            {step.detail && (
                              <p className="text-[11px] text-charcoal-600 leading-relaxed mt-0.5">
                                {step.detail}
                              </p>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                );
              }

              if (block.type === "lookup") {
                return (
                  <LiveLookupBlockView
                    key={block.id}
                    block={block}
                    compact={compact}
                    accent={accent}
                  />
                );
              }

              if (block.type === "contacts") {
                return (
                  <div key={block.id} className="space-y-2">
                    <h4 className="text-xs font-bold text-charcoal-900">{block.heading}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {block.items.map((item, idx) => {
                        const safeUrl = sanitizeExternalUrl(item.url);
                        if (safeUrl) {
                          return (
                            <a
                              key={`${block.id}-${idx}`}
                              href={safeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs hover:border-public-blue/50 transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="font-semibold text-charcoal-900 truncate">
                                  {item.label}
                                </div>
                                {item.value && (
                                  <div className="text-[10px] text-charcoal-500 truncate">
                                    {item.value}
                                  </div>
                                )}
                              </div>
                              <ExternalLink
                                className={`h-3.5 w-3.5 shrink-0 ${accent.badgeText}`}
                                aria-hidden="true"
                              />
                            </a>
                          );
                        }
                        return (
                          <div
                            key={`${block.id}-${idx}`}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-charcoal-900 truncate">
                                {item.label}
                              </div>
                              {item.value && (
                                <div className="text-[10px] text-charcoal-500 truncate">
                                  {item.value}
                                </div>
                              )}
                            </div>
                            <Phone className="h-3.5 w-3.5 shrink-0 text-charcoal-400" aria-hidden="true" />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              return null;
            })}
          </div>
        )}
      </div>

      {footerSlot && (
        <div className="border-t border-border-subtle bg-brand-cream-bg/70 px-4 py-2.5 text-[11px]">
          {footerSlot}
        </div>
      )}
    </article>
  );
}
