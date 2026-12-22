import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Check,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  Gauge,
  LayoutGrid,
  Link2,
  ListOrdered,
  Monitor,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Smartphone,
  Trash2,
} from "lucide-react";
import CivicWidgetRenderer from "@/components/CivicWidgetRenderer";
import { Button } from "@/components/ui/button";
import {
  createDefaultWidgetBlock,
  makeWidgetBlockId,
  sanitizeExternalUrl,
  STARTER_WIDGETS,
  TOOL_CATEGORIES,
  WIDGET_ACCENTS,
  WIDGET_BLOCK_META,
  type CivicWidget,
  type ToolCategory,
  type WidgetAccent,
  type WidgetBlock,
  type WidgetBlockType,
  type WidgetDensity,
} from "@/data/civic-builder";
import { sanitizeCivicText } from "@/data/civic-ecosystem";
import {
  buildWidgetEmbedCode,
  buildWidgetShareUrl,
  sanitizeWidgetBlocks,
} from "@/lib/tool-share";
import { JURISDICTIONS } from "@/services-data";

function blockIcon(type: WidgetBlockType) {
  switch (type) {
    case "notice":
      return Bell;
    case "checklist":
      return CheckSquare;
    case "lookup":
      return Search;
    case "contacts":
      return PhoneCall;
    case "sla_metric":
      return Gauge;
    case "steps":
      return ListOrdered;
  }
}

function blockLabel(type: WidgetBlockType): string {
  return WIDGET_BLOCK_META.find((m) => m.type === type)?.label || type;
}

export interface WidgetDraftState {
  editingId: string | null;
  title: string;
  subtitle: string;
  category: ToolCategory;
  jurisdictionName: string;
  accent: WidgetAccent;
  density: WidgetDensity;
  pinnedToStudio: boolean;
  pinnedToHome: boolean;
  blocks: WidgetBlock[];
}

export function createInitialWidgetDraft(source?: CivicWidget): WidgetDraftState {
  if (source) {
    return {
      editingId: source.source === "user" ? source.id : null,
      title: source.source === "starter" ? `${source.title} (Custom)` : source.title,
      subtitle: source.subtitle,
      category: source.category,
      jurisdictionName: source.jurisdictionName,
      accent: source.accent,
      density: source.density,
      pinnedToStudio: source.pinnedToStudio,
      pinnedToHome: source.pinnedToHome,
      blocks: source.blocks.map((b) => ({
        ...b,
        id: makeWidgetBlockId(b.type),
      })),
    };
  }
  const preset = STARTER_WIDGETS[0];
  return {
    editingId: null,
    title: "My Civic Helpdesk Widget",
    subtitle: "Assemble checklists, live Open API service lookup, timelines, and official links.",
    category: preset.category,
    jurisdictionName: "All India",
    accent: "blue",
    density: "standard",
    pinnedToStudio: true,
    pinnedToHome: false,
    blocks: [
      createDefaultWidgetBlock("notice"),
      createDefaultWidgetBlock("sla_metric"),
      createDefaultWidgetBlock("lookup"),
    ],
  };
}

export default function CivicWidgetBuilder({
  draft,
  onDraftChange,
  onSaveWidget,
  onResetDraft,
}: {
  draft: WidgetDraftState;
  onDraftChange: (next: WidgetDraftState) => void;
  onSaveWidget: (widget: CivicWidget, warnings: string[]) => void;
  onResetDraft: () => void;
}) {
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [collapsedMap, setCollapsedMap] = useState<Record<string, boolean>>({});
  const [showEmbedCode, setShowEmbedCode] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const liveWidget: CivicWidget = useMemo(
    () => ({
      id: draft.editingId || "preview-widget",
      title: draft.title.trim() || "Untitled Civic Widget",
      subtitle: draft.subtitle.trim(),
      category: draft.category,
      jurisdictionName: draft.jurisdictionName,
      accent: draft.accent,
      density: draft.density,
      blocks: draft.blocks,
      pinnedToStudio: draft.pinnedToStudio,
      pinnedToHome: draft.pinnedToHome,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      piiVerified: true,
    }),
    [draft],
  );

  const embedCode = useMemo(() => buildWidgetEmbedCode(liveWidget), [liveWidget]);
  const shareUrl = useMemo(() => buildWidgetShareUrl(liveWidget), [liveWidget]);

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const addBlock = (type: WidgetBlockType) => {
    if (draft.blocks.length >= 12) {
      setValidationError("Keep widgets fast and focused — maximum 12 blocks per widget.");
      return;
    }
    setValidationError(null);
    const created = createDefaultWidgetBlock(type);
    onDraftChange({ ...draft, blocks: [...draft.blocks, created] });
  };

  const updateBlock = (id: string, updater: (prev: WidgetBlock) => WidgetBlock) => {
    onDraftChange({
      ...draft,
      blocks: draft.blocks.map((b) => (b.id === id ? updater(b) : b)),
    });
  };

  const moveBlock = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= draft.blocks.length) return;
    const next = [...draft.blocks];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    onDraftChange({ ...draft, blocks: next });
  };

  const duplicateBlock = (index: number) => {
    if (draft.blocks.length >= 12) return;
    const orig = draft.blocks[index];
    const copy = JSON.parse(JSON.stringify(orig)) as WidgetBlock;
    copy.id = makeWidgetBlockId(orig.type);
    const next = [...draft.blocks];
    next.splice(index + 1, 0, copy);
    onDraftChange({ ...draft, blocks: next });
  };

  const removeBlock = (id: string) => {
    onDraftChange({
      ...draft,
      blocks: draft.blocks.filter((b) => b.id !== id),
    });
  };

  const loadPreset = (preset: CivicWidget) => {
    setValidationError(null);
    onDraftChange({
      editingId: null,
      title: preset.id === "starter-widget-blank-template" ? "New Civic Widget" : preset.title,
      subtitle: preset.subtitle,
      category: preset.category,
      jurisdictionName: preset.jurisdictionName,
      accent: preset.accent,
      density: preset.density,
      pinnedToStudio: true,
      pinnedToHome: false,
      blocks: preset.blocks.map((b) => ({
        ...(JSON.parse(JSON.stringify(b)) as WidgetBlock),
        id: makeWidgetBlockId(b.type),
      })),
    });
  };

  const handleSave = () => {
    const titleCheck = sanitizeCivicText(draft.title.trim());
    const subCheck = sanitizeCivicText(draft.subtitle.trim());
    if (!titleCheck.cleaned) {
      setValidationError("Please enter a widget title before saving.");
      return;
    }
    if (draft.blocks.length === 0) {
      setValidationError("Add at least one block to assemble your widget.");
      return;
    }
    setValidationError(null);

    const warnings = [...titleCheck.warnings, ...subCheck.warnings];
    const sanitizedBlocks = sanitizeWidgetBlocks(draft.blocks);

    // Collect URL warnings if user entered unsafe URLs in contacts
    for (const b of draft.blocks) {
      if (b.type === "contacts") {
        for (const it of b.items) {
          if (it.url && it.url.trim() && !sanitizeExternalUrl(it.url)) {
            warnings.push(`Removed invalid URL "${it.url}" — only https:// or http:// links are allowed.`);
          }
        }
      }
    }

    const widget: CivicWidget = {
      id: draft.editingId || `user-widget-${Date.now()}`,
      title: titleCheck.cleaned.slice(0, 140),
      subtitle: subCheck.cleaned.slice(0, 400),
      category: draft.category,
      jurisdictionName: draft.jurisdictionName,
      accent: draft.accent,
      density: draft.density,
      blocks: sanitizedBlocks,
      pinnedToStudio: draft.pinnedToStudio,
      pinnedToHome: draft.pinnedToHome,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      piiVerified: true,
    };
    onSaveWidget(widget, Array.from(new Set(warnings)));
  };

  return (
    <div className="space-y-6">
      {/* Preset Starter Bar */}
      <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-coral-text">
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Interactive Widget Assembler</span>
          </div>
          <p className="text-xs text-charcoal-600">
            Start from a civic blueprint or a blank canvas, stack blocks, preview live on desktop or
            mobile, then pin directly onto SewaNadu or copy the iframe embed code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {STARTER_WIDGETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset)}
              className="rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-1.5 text-[11px] font-semibold text-charcoal-800 hover:border-public-blue/50 hover:text-public-blue transition-colors cursor-pointer"
            >
              {preset.id === "starter-widget-blank-template"
                ? "Blank Canvas"
                : preset.id === "starter-widget-grievance-desk"
                  ? "Grievance Desk"
                  : "Service Lookup"}
            </button>
          ))}
        </div>
      </div>

      {validationError && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
          {validationError}
        </div>
      )}

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Assembler Controls */}
        <div className="xl:col-span-6 space-y-5">
          {/* Metadata & Appearance */}
          <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-charcoal-900">
                1. Widget Details &amp; Theme
              </h2>
              {draft.editingId && (
                <button
                  type="button"
                  onClick={onResetDraft}
                  className="text-[11px] font-semibold text-charcoal-500 hover:text-charcoal-900 underline cursor-pointer"
                >
                  New blank draft
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1 text-xs font-semibold text-charcoal-700 sm:col-span-2">
                <span>Widget Title *</span>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => onDraftChange({ ...draft, title: e.target.value })}
                  placeholder="e.g., Ward 14 Civic Helpdesk"
                  maxLength={140}
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-charcoal-700 sm:col-span-2">
                <span>Short Subtitle</span>
                <input
                  type="text"
                  value={draft.subtitle}
                  onChange={(e) => onDraftChange({ ...draft, subtitle: e.target.value })}
                  placeholder="One line describing who this widget helps..."
                  maxLength={280}
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-public-blue/40"
                />
              </label>

              <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                <span>Category</span>
                <select
                  value={draft.category}
                  onChange={(e) =>
                    onDraftChange({ ...draft, category: e.target.value as ToolCategory })
                  }
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                >
                  {TOOL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs font-semibold text-charcoal-700">
                <span>State / UT Scope</span>
                <select
                  value={draft.jurisdictionName}
                  onChange={(e) =>
                    onDraftChange({ ...draft, jurisdictionName: e.target.value })
                  }
                  className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs text-charcoal-900"
                >
                  <option value="All India">All India</option>
                  {JURISDICTIONS.map((j) => (
                    <option key={j.id} value={j.name}>
                      {j.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-charcoal-700">Accent Theme</div>
                <div className="flex flex-wrap items-center gap-2">
                  {WIDGET_ACCENTS.map((ac) => {
                    const active = draft.accent === ac.id;
                    return (
                      <button
                        key={ac.id}
                        type="button"
                        onClick={() => onDraftChange({ ...draft, accent: ac.id })}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? "border-public-blue bg-public-blue-soft text-charcoal-900"
                            : "border-border-subtle bg-brand-cream-bg text-charcoal-700 hover:bg-brand-cream-dark"
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full ${ac.swatch}`} />
                        {ac.label.split(" ")[1] || ac.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-charcoal-700">Layout Density</div>
                <div className="inline-flex rounded-lg border border-border-subtle bg-brand-cream-bg p-0.5">
                  {(["standard", "compact"] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onDraftChange({ ...draft, density: d })}
                      className={`rounded-md px-3 py-1 text-[11px] font-semibold capitalize transition-colors cursor-pointer ${
                        draft.density === d
                          ? "bg-public-blue text-white"
                          : "text-charcoal-700 hover:text-charcoal-900"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Platform Embed Destinations */}
            <div className="border-t border-border-subtle pt-3 space-y-2">
              <div className="text-xs font-semibold text-charcoal-700">
                Embed Directly on SewaNadu
              </div>
              <div className="flex flex-col sm:flex-row gap-3 text-xs text-charcoal-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.pinnedToStudio}
                    onChange={(e) =>
                      onDraftChange({ ...draft, pinnedToStudio: e.target.checked })
                    }
                  />
                  <span>Show in Builder Studio Showcase</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.pinnedToHome}
                    onChange={(e) =>
                      onDraftChange({ ...draft, pinnedToHome: e.target.checked })
                    }
                  />
                  <span>Pin to Home Page Quick Desk</span>
                </label>
              </div>
            </div>
          </div>

          {/* Add Block Palette */}
          <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-5 space-y-3">
            <h2 className="font-display text-base font-bold text-charcoal-900">
              2. Add Civic Blocks ({draft.blocks.length}/12)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WIDGET_BLOCK_META.map((meta) => {
                const Icon = blockIcon(meta.type);
                return (
                  <button
                    key={meta.type}
                    type="button"
                    onClick={() => addBlock(meta.type)}
                    className="flex items-start gap-2.5 rounded-xl border border-border-subtle bg-brand-cream-bg p-3 text-left hover:border-public-blue/60 hover:bg-public-blue-soft/30 transition-colors cursor-pointer"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-cream-card border border-border-subtle text-public-blue">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 text-xs font-bold text-charcoal-900">
                        <Plus className="h-3 w-3 text-public-blue" aria-hidden="true" />
                        {meta.label}
                      </span>
                      <span className="block text-[11px] text-charcoal-500 leading-snug mt-0.5">
                        {meta.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Assembled Blocks List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-base font-bold text-charcoal-900">
                3. Configure &amp; Reorder Blocks
              </h2>
              <span className="text-[11px] text-charcoal-500">Top to bottom order</span>
            </div>

            {draft.blocks.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border-subtle bg-brand-cream-card p-6 text-center text-xs text-charcoal-500">
                Your widget canvas is empty. Pick a block from step 2 above to start assembling.
              </div>
            )}

            {draft.blocks.map((block, index) => {
              const Icon = blockIcon(block.type);
              const collapsed = Boolean(collapsedMap[block.id]);

              return (
                <div
                  key={block.id}
                  className="rounded-2xl border border-border-subtle bg-brand-cream-card overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2 bg-brand-cream-bg/80 px-4 py-2.5 border-b border-border-subtle">
                    <button
                      type="button"
                      onClick={() =>
                        setCollapsedMap((prev) => ({ ...prev, [block.id]: !prev[block.id] }))
                      }
                      className="flex items-center gap-2 text-xs font-bold text-charcoal-900 min-w-0 cursor-pointer"
                    >
                      <Icon className="h-3.5 w-3.5 text-public-blue shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {index + 1}. {blockLabel(block.type)}
                      </span>
                      {collapsed ? (
                        <ChevronDown className="h-3.5 w-3.5 text-charcoal-400" />
                      ) : (
                        <ChevronUp className="h-3.5 w-3.5 text-charcoal-400" />
                      )}
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label="Move block up"
                        className="rounded-md p-1 text-charcoal-600 hover:bg-brand-cream-card disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === draft.blocks.length - 1}
                        aria-label="Move block down"
                        className="rounded-md p-1 text-charcoal-600 hover:bg-brand-cream-card disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateBlock(index)}
                        aria-label="Duplicate block"
                        className="rounded-md p-1 text-charcoal-600 hover:bg-brand-cream-card cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeBlock(block.id)}
                        aria-label="Remove block"
                        className="rounded-md p-1 text-charcoal-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {!collapsed && (
                    <div className="p-4 space-y-3 text-xs">
                      <label className="block space-y-1 font-semibold text-charcoal-700">
                        <span>Heading</span>
                        <input
                          type="text"
                          value={block.heading}
                          onChange={(e) =>
                            updateBlock(block.id, (prev) => ({ ...prev, heading: e.target.value }))
                          }
                          className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900"
                        />
                      </label>

                      {block.type === "notice" && (
                        <>
                          <div className="space-y-1">
                            <span className="font-semibold text-charcoal-700">Tone</span>
                            <div className="flex flex-wrap gap-1.5">
                              {(["info", "advisory", "deadline"] as const).map((tone) => (
                                <button
                                  key={tone}
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, (prev) =>
                                      prev.type === "notice" ? { ...prev, tone } : prev,
                                    )
                                  }
                                  className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold capitalize cursor-pointer ${
                                    block.tone === tone
                                      ? "border-public-blue bg-public-blue-soft text-public-blue"
                                      : "border-border-subtle bg-brand-cream-bg text-charcoal-600"
                                  }`}
                                >
                                  {tone}
                                </button>
                              ))}
                            </div>
                          </div>
                          <label className="block space-y-1 font-semibold text-charcoal-700">
                            <span>Notice Text</span>
                            <textarea
                              rows={2}
                              value={block.body}
                              onChange={(e) =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "notice"
                                    ? { ...prev, body: e.target.value }
                                    : prev,
                                )
                              }
                              className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900"
                            />
                          </label>
                        </>
                      )}

                      {block.type === "checklist" && (
                        <label className="block space-y-1 font-semibold text-charcoal-700">
                          <span>Items (one per line)</span>
                          <textarea
                            rows={4}
                            value={block.items.join("\n")}
                            onChange={(e) =>
                              updateBlock(block.id, (prev) =>
                                prev.type === "checklist"
                                  ? { ...prev, items: e.target.value.split(/\r?\n/) }
                                  : prev,
                              )
                            }
                            className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900 font-mono"
                          />
                        </label>
                      )}

                      {block.type === "lookup" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <label className="block space-y-1 font-semibold text-charcoal-700 sm:col-span-2">
                            <span>Default Query (live API search)</span>
                            <input
                              type="text"
                              value={block.defaultQuery}
                              onChange={(e) =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "lookup"
                                    ? { ...prev, defaultQuery: e.target.value }
                                    : prev,
                                )
                              }
                              placeholder="e.g., ration, pension, passport"
                              className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900"
                            />
                          </label>
                          <label className="block space-y-1 font-semibold text-charcoal-700">
                            <span>Max Results</span>
                            <select
                              value={block.maxResults}
                              onChange={(e) =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "lookup"
                                    ? { ...prev, maxResults: Number(e.target.value) }
                                    : prev,
                                )
                              }
                              className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900"
                            >
                              {[2, 3, 4, 5, 6].map((n) => (
                                <option key={n} value={n}>
                                  {n} services
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="block space-y-1 font-semibold text-charcoal-700 sm:col-span-3">
                            <span>Search Placeholder</span>
                            <input
                              type="text"
                              value={block.placeholder}
                              onChange={(e) =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "lookup"
                                    ? { ...prev, placeholder: e.target.value }
                                    : prev,
                                )
                              }
                              className="w-full rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs text-charcoal-900"
                            />
                          </label>
                        </div>
                      )}

                      {block.type === "sla_metric" && (
                        <div className="space-y-2">
                          {block.metrics.map((m, mIdx) => (
                            <div key={mIdx} className="flex items-center gap-2">
                              <input
                                type="text"
                                value={m.label}
                                onChange={(e) =>
                                  updateBlock(block.id, (prev) => {
                                    if (prev.type !== "sla_metric") return prev;
                                    const next = [...prev.metrics];
                                    next[mIdx] = { ...next[mIdx], label: e.target.value };
                                    return { ...prev, metrics: next };
                                  })
                                }
                                placeholder="Label (e.g., SLA)"
                                className="flex-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs"
                              />
                              <input
                                type="text"
                                value={m.value}
                                onChange={(e) =>
                                  updateBlock(block.id, (prev) => {
                                    if (prev.type !== "sla_metric") return prev;
                                    const next = [...prev.metrics];
                                    next[mIdx] = { ...next[mIdx], value: e.target.value };
                                    return { ...prev, metrics: next };
                                  })
                                }
                                placeholder="Value (e.g., 15 Days)"
                                className="flex-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-2.5 py-1.5 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateBlock(block.id, (prev) =>
                                    prev.type === "sla_metric"
                                      ? {
                                          ...prev,
                                          metrics: prev.metrics.filter((_, i) => i !== mIdx),
                                        }
                                      : prev,
                                  )
                                }
                                aria-label="Remove metric"
                                className="text-charcoal-400 hover:text-rose-600 p-1 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                          {block.metrics.length < 4 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "sla_metric"
                                    ? {
                                        ...prev,
                                        metrics: [
                                          ...prev.metrics,
                                          { label: "Fee", value: "Free (₹0)" },
                                        ],
                                      }
                                    : prev,
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-public-blue hover:underline cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add metric
                            </button>
                          )}
                        </div>
                      )}

                      {block.type === "steps" && (
                        <div className="space-y-2.5">
                          {block.steps.map((st, sIdx) => (
                            <div
                              key={sIdx}
                              className="rounded-lg border border-border-subtle bg-brand-cream-bg p-2.5 space-y-1.5"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-charcoal-500">
                                  Step {sIdx + 1}
                                </span>
                                <input
                                  type="text"
                                  value={st.title}
                                  onChange={(e) =>
                                    updateBlock(block.id, (prev) => {
                                      if (prev.type !== "steps") return prev;
                                      const next = [...prev.steps];
                                      next[sIdx] = { ...next[sIdx], title: e.target.value };
                                      return { ...prev, steps: next };
                                    })
                                  }
                                  placeholder="Step title"
                                  className="flex-1 rounded-md border border-border-subtle bg-brand-cream-card px-2 py-1 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, (prev) =>
                                      prev.type === "steps"
                                        ? {
                                            ...prev,
                                            steps: prev.steps.filter((_, i) => i !== sIdx),
                                          }
                                        : prev,
                                    )
                                  }
                                  aria-label="Remove step"
                                  className="text-charcoal-400 hover:text-rose-600 p-1 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <input
                                type="text"
                                value={st.detail}
                                onChange={(e) =>
                                  updateBlock(block.id, (prev) => {
                                    if (prev.type !== "steps") return prev;
                                    const next = [...prev.steps];
                                    next[sIdx] = { ...next[sIdx], detail: e.target.value };
                                    return { ...prev, steps: next };
                                  })
                                }
                                placeholder="Short guidance detail..."
                                className="w-full rounded-md border border-border-subtle bg-brand-cream-card px-2 py-1 text-[11px]"
                              />
                            </div>
                          ))}
                          {block.steps.length < 10 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "steps"
                                    ? {
                                        ...prev,
                                        steps: [
                                          ...prev.steps,
                                          { title: "Next step", detail: "Short description." },
                                        ],
                                      }
                                    : prev,
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-public-blue hover:underline cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add step
                            </button>
                          )}
                        </div>
                      )}

                      {block.type === "contacts" && (
                        <div className="space-y-2.5">
                          {block.items.map((item, cIdx) => (
                            <div
                              key={cIdx}
                              className="rounded-lg border border-border-subtle bg-brand-cream-bg p-2.5 space-y-1.5"
                            >
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={item.label}
                                  onChange={(e) =>
                                    updateBlock(block.id, (prev) => {
                                      if (prev.type !== "contacts") return prev;
                                      const next = [...prev.items];
                                      next[cIdx] = { ...next[cIdx], label: e.target.value };
                                      return { ...prev, items: next };
                                    })
                                  }
                                  placeholder="Portal or Helpline name"
                                  className="flex-1 rounded-md border border-border-subtle bg-brand-cream-card px-2 py-1 text-xs"
                                />
                                <input
                                  type="text"
                                  value={item.value}
                                  onChange={(e) =>
                                    updateBlock(block.id, (prev) => {
                                      if (prev.type !== "contacts") return prev;
                                      const next = [...prev.items];
                                      next[cIdx] = { ...next[cIdx], value: e.target.value };
                                      return { ...prev, items: next };
                                    })
                                  }
                                  placeholder="Number or domain"
                                  className="w-36 rounded-md border border-border-subtle bg-brand-cream-card px-2 py-1 text-xs"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateBlock(block.id, (prev) =>
                                      prev.type === "contacts"
                                        ? {
                                            ...prev,
                                            items: prev.items.filter((_, i) => i !== cIdx),
                                          }
                                        : prev,
                                    )
                                  }
                                  aria-label="Remove contact"
                                  className="text-charcoal-400 hover:text-rose-600 p-1 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <input
                                type="url"
                                value={item.url || ""}
                                onChange={(e) =>
                                  updateBlock(block.id, (prev) => {
                                    if (prev.type !== "contacts") return prev;
                                    const next = [...prev.items];
                                    next[cIdx] = { ...next[cIdx], url: e.target.value };
                                    return { ...prev, items: next };
                                  })
                                }
                                placeholder="https://example.gov.in (optional safe link)"
                                className="w-full rounded-md border border-border-subtle bg-brand-cream-card px-2 py-1 text-[11px] font-mono"
                              />
                            </div>
                          ))}
                          {block.items.length < 10 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBlock(block.id, (prev) =>
                                  prev.type === "contacts"
                                    ? {
                                        ...prev,
                                        items: [
                                          ...prev.items,
                                          {
                                            label: "Official Portal",
                                            value: "india.gov.in",
                                            url: "https://www.india.gov.in/",
                                          },
                                        ],
                                      }
                                    : prev,
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-public-blue hover:underline cursor-pointer"
                            >
                              <Plus className="h-3 w-3" /> Add link / helpline
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Live Preview & Embed Controls */}
        <div className="xl:col-span-6 xl:sticky xl:top-24 space-y-4">
          <div className="rounded-2xl border border-border-subtle bg-brand-cream-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
              <div>
                <h2 className="font-display text-sm font-bold text-charcoal-900">
                  Live Widget Preview
                </h2>
                <p className="text-[11px] text-charcoal-500">
                  Interactive — tick items, search real services, and test links right here.
                </p>
              </div>
              <div className="inline-flex rounded-lg border border-border-subtle bg-brand-cream-bg p-0.5">
                <button
                  type="button"
                  onClick={() => setPreviewDevice("desktop")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    previewDevice === "desktop"
                      ? "bg-public-blue text-white"
                      : "text-charcoal-600 hover:text-charcoal-900"
                  }`}
                >
                  <Monitor className="h-3 w-3" aria-hidden="true" />
                  Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice("mobile")}
                  className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                    previewDevice === "mobile"
                      ? "bg-public-blue text-white"
                      : "text-charcoal-600 hover:text-charcoal-900"
                  }`}
                >
                  <Smartphone className="h-3 w-3" aria-hidden="true" />
                  Mobile
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-dashed border-border-subtle bg-brand-cream-bg/70 p-3 sm:p-4 flex justify-center">
              <div
                className={`w-full transition-all duration-200 ${
                  previewDevice === "mobile" ? "max-w-[360px]" : "max-w-full"
                }`}
              >
                <CivicWidgetRenderer widget={liveWidget} />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
              <Button
                type="button"
                onClick={handleSave}
                className="bg-public-blue hover:bg-public-blue/90 text-white"
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                {draft.editingId ? "Update Embedded Widget" : "Save & Embed on Platform"}
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyValue("share", shareUrl)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs font-semibold text-public-blue hover:bg-brand-cream-dark cursor-pointer"
                >
                  {copiedKey === "share" ? (
                    <Check className="h-3.5 w-3.5 text-[#046A38]" />
                  ) : (
                    <Link2 className="h-3.5 w-3.5" />
                  )}
                  {copiedKey === "share" ? "Copied!" : "Share Link"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEmbedCode((prev) => !prev)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-2 text-xs font-semibold text-charcoal-800 hover:bg-brand-cream-dark cursor-pointer"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Embed Code
                </button>
              </div>
            </div>

            {showEmbedCode && (
              <div className="rounded-xl border border-border-subtle bg-brand-cream-bg p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-charcoal-800">
                    Copy &amp; paste iframe onto any Panchayat, school, NGO, or RWA site
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue("iframe", embedCode)}
                    className="inline-flex items-center gap-1 font-semibold text-public-blue hover:underline shrink-0 cursor-pointer"
                  >
                    {copiedKey === "iframe" ? (
                      <Check className="h-3.5 w-3.5 text-[#046A38]" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedKey === "iframe" ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-lg bg-[#0A192F] p-3 font-mono text-[11px] text-slate-100">
                  <code>{embedCode}</code>
                </pre>
              </div>
            )}

            <div className="flex items-center gap-2 text-[11px] text-charcoal-500 border-t border-border-subtle pt-3">
              <ShieldCheck className="h-3.5 w-3.5 text-[#046A38] shrink-0" aria-hidden="true" />
              <span>
                Zero-PII enforced automatically. External links are restricted to safe{" "}
                <code>http/https</code> URLs and stored locally on this device.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
