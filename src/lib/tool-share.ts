import {
  extractTemplateFields,
  makeWidgetBlockId,
  sanitizeExternalUrl,
  TOOL_CATEGORIES,
  type BuiltCivicTool,
  type CivicWidget,
  type ToolCategory,
  type ToolKind,
  type WidgetAccent,
  type WidgetBlock,
  type WidgetDensity,
} from "@/data/civic-builder";
import { sanitizeCivicText } from "@/data/civic-ecosystem";

const MAX_ENCODED_CHARS = 12000;

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((input.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Encodes any BuiltCivicTool into a compact, Unicode-safe base64url token
 * so tools can be shared via link or embedded via iframe without a database.
 */
export function encodeToolToToken(tool: BuiltCivicTool): string {
  const payload = {
    k: tool.kind,
    t: tool.title,
    s: tool.summary,
    c: tool.category,
    a: tool.targetAudience,
    j: tool.jurisdictionName,
    p: tool.officialPortalUrl || "",
    u: tool.appUrl || "",
    r: tool.repoUrl || "",
    api: tool.apisUsed,
    ci: tool.checklistItems || [],
    fn: tool.feeNote || "",
    sn: tool.slaNote || "",
    tb: tool.templateBody || "",
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return bytesToBase64Url(bytes);
}

/**
 * Safely decodes and sanitizes a shared tool token from a URL query/hash.
 * Strips PII patterns and rejects non-http/https URLs.
 */
export function decodeToolFromToken(token: string): BuiltCivicTool | null {
  if (!token || token.length > MAX_ENCODED_CHARS) return null;
  try {
    const bytes = base64UrlToBytes(token.trim());
    const json = new TextDecoder().decode(bytes);
    const p = JSON.parse(json) as Record<string, unknown>;

    const kind: ToolKind =
      p.k === "checklist" || p.k === "template" || p.k === "app" ? p.k : "checklist";
    const rawTitle = typeof p.t === "string" ? p.t.trim() : "";
    const rawSummary = typeof p.s === "string" ? p.s.trim() : "";
    if (!rawTitle || !rawSummary) return null;

    const category: ToolCategory =
      typeof p.c === "string" && TOOL_CATEGORIES.includes(p.c as ToolCategory)
        ? (p.c as ToolCategory)
        : "Document Helper";

    const checklistItems = Array.isArray(p.ci)
      ? p.ci
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .slice(0, 40)
          .map((item) => sanitizeCivicText(item.trim()).cleaned)
      : undefined;

    const templateBody =
      typeof p.tb === "string" && p.tb.trim().length > 0
        ? sanitizeCivicText(p.tb).cleaned
        : undefined;

    const apisUsed = Array.isArray(p.api)
      ? p.api.filter((item): item is string => typeof item === "string").slice(0, 10)
      : ["GET /api/public/eseva/services"];

    return {
      id: `shared-${Date.now()}`,
      kind,
      title: sanitizeCivicText(rawTitle).cleaned.slice(0, 140),
      summary: sanitizeCivicText(rawSummary).cleaned.slice(0, 500),
      category,
      targetAudience:
        typeof p.a === "string" && p.a.trim()
          ? sanitizeCivicText(p.a.trim()).cleaned.slice(0, 120)
          : "General citizens",
      jurisdictionName:
        typeof p.j === "string" && p.j.trim()
          ? sanitizeCivicText(p.j.trim()).cleaned.slice(0, 80)
          : "All India",
      officialPortalUrl: sanitizeExternalUrl(typeof p.p === "string" ? p.p : undefined),
      appUrl: sanitizeExternalUrl(typeof p.u === "string" ? p.u : undefined),
      repoUrl: sanitizeExternalUrl(typeof p.r === "string" ? p.r : undefined),
      apisUsed,
      checklistItems: kind === "checklist" ? checklistItems : undefined,
      feeNote:
        typeof p.fn === "string" && p.fn.trim()
          ? sanitizeCivicText(p.fn.trim()).cleaned.slice(0, 180)
          : undefined,
      slaNote:
        typeof p.sn === "string" && p.sn.trim()
          ? sanitizeCivicText(p.sn.trim()).cleaned.slice(0, 180)
          : undefined,
      templateBody: kind === "template" ? templateBody : undefined,
      templateFields:
        kind === "template" && templateBody ? extractTemplateFields(templateBody) : undefined,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      piiVerified: true,
    };
  } catch {
    return null;
  }
}

export function buildToolShareUrl(tool: BuiltCivicTool, origin?: string): string {
  const base = origin || (typeof window !== "undefined" ? window.location.origin : "https://sewanadu.in");
  const token = encodeToolToToken(tool);
  return `${base}/build?tool=${encodeURIComponent(token)}`;
}

export function buildToolEmbedCode(tool: BuiltCivicTool, origin?: string): string {
  const base = origin || (typeof window !== "undefined" ? window.location.origin : "https://sewanadu.in");
  const token = encodeToolToToken(tool);
  const src = `${base}/build?embed=1&tool=${encodeURIComponent(token)}`;
  const safeTitle = tool.title.replace(/"/g, "&quot;");
  return `<iframe src="${src}" title="${safeTitle} — SewaNadu Tool" width="100%" height="520" style="border:1px solid #e2e8f0;border-radius:12px;" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
}

function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return sanitizeCivicText(raw.trim()).cleaned.slice(0, maxLen);
}

/**
 * Sanitizes untrusted widget block arrays from URL tokens or imported JSON bundles.
 */
export function sanitizeWidgetBlocks(rawBlocks: unknown): WidgetBlock[] {
  if (!Array.isArray(rawBlocks)) return [];
  const safe: WidgetBlock[] = [];
  for (const entry of rawBlocks.slice(0, 14)) {
    if (!entry || typeof entry !== "object") continue;
    const b = entry as Record<string, unknown>;
    const type = b.type;
    if (type === "notice") {
      const tone =
        b.tone === "advisory" || b.tone === "deadline" || b.tone === "info" ? b.tone : "info";
      safe.push({
        id: typeof b.id === "string" && b.id ? b.id : makeWidgetBlockId("notice"),
        type: "notice",
        tone,
        heading: cleanText(b.heading, 120) || "Civic Notice",
        body: cleanText(b.body, 450),
      });
    } else if (type === "checklist") {
      const items = Array.isArray(b.items)
        ? b.items
            .map((it) => cleanText(it, 220))
            .filter(Boolean)
            .slice(0, 20)
        : [];
      safe.push({
        id: typeof b.id === "string" && b.id ? b.id : makeWidgetBlockId("checklist"),
        type: "checklist",
        heading: cleanText(b.heading, 120) || "Action Checklist",
        items,
      });
    } else if (type === "lookup") {
      const maxRes =
        typeof b.maxResults === "number" && b.maxResults >= 1 && b.maxResults <= 8
          ? Math.round(b.maxResults)
          : 4;
      safe.push({
        id: typeof b.id === "string" && b.id ? b.id : makeWidgetBlockId("lookup"),
        type: "lookup",
        heading: cleanText(b.heading, 120) || "Search Official Services",
        defaultQuery: cleanText(b.defaultQuery, 80),
        placeholder: cleanText(b.placeholder, 120) || "Search services...",
        maxResults: maxRes,
      });
    } else if (type === "contacts") {
      const items = Array.isArray(b.items)
        ? b.items
            .slice(0, 10)
            .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
            .map((it) => ({
              label: cleanText(it.label, 100) || "Portal",
              value: cleanText(it.value, 100),
              url: sanitizeExternalUrl(typeof it.url === "string" ? it.url : undefined),
            }))
        : [];
      safe.push({
        id: typeof b.id === "string" && b.id ? b.id : makeWidgetBlockId("contacts"),
        type: "contacts",
        heading: cleanText(b.heading, 120) || "Official Links & Helplines",
        items,
      });
    } else if (type === "sla_metric") {
      const metrics = Array.isArray(b.metrics)
        ? b.metrics
            .slice(0, 4)
            .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
            .map((it) => ({
              label: cleanText(it.label, 60) || "Metric",
              value: cleanText(it.value, 60) || "—",
            }))
        : [];
      safe.push({
        id: typeof b.id === "string" && b.id ? b.id : makeWidgetBlockId("sla_metric"),
        type: "sla_metric",
        heading: cleanText(b.heading, 120) || "Statutory Quick Facts",
        metrics,
      });
    } else if (type === "steps") {
      const steps = Array.isArray(b.steps)
        ? b.steps
            .slice(0, 10)
            .filter((it): it is Record<string, unknown> => Boolean(it && typeof it === "object"))
            .map((it) => ({
              title: cleanText(it.title, 120) || "Step",
              detail: cleanText(it.detail, 260),
            }))
        : [];
      safe.push({
        id: typeof b.id === "string" && b.id ? b.id : makeWidgetBlockId("steps"),
        type: "steps",
        heading: cleanText(b.heading, 120) || "How to Proceed",
        steps,
      });
    }
  }
  return safe;
}

export function encodeWidgetToToken(widget: CivicWidget): string {
  const payload = {
    v: 1,
    t: widget.title,
    s: widget.subtitle,
    c: widget.category,
    j: widget.jurisdictionName,
    a: widget.accent,
    d: widget.density,
    b: widget.blocks,
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  return bytesToBase64Url(bytes);
}

export function decodeWidgetFromToken(token: string): CivicWidget | null {
  if (!token || token.length > MAX_ENCODED_CHARS) return null;
  try {
    const bytes = base64UrlToBytes(token.trim());
    const p = JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    const title = cleanText(p.t, 140);
    if (!title) return null;

    const category: ToolCategory =
      typeof p.c === "string" && TOOL_CATEGORIES.includes(p.c as ToolCategory)
        ? (p.c as ToolCategory)
        : "Document Helper";

    const accent: WidgetAccent =
      p.a === "blue" || p.a === "green" || p.a === "saffron" || p.a === "slate" ? p.a : "blue";
    const density: WidgetDensity = p.d === "compact" ? "compact" : "standard";

    const blocks = sanitizeWidgetBlocks(p.b);
    return {
      id: `shared-widget-${Date.now()}`,
      title,
      subtitle: cleanText(p.s, 400),
      category,
      jurisdictionName: cleanText(p.j, 80) || "All India",
      accent,
      density,
      blocks,
      pinnedToStudio: true,
      pinnedToHome: false,
      createdAt: new Date().toISOString().split("T")[0],
      source: "user",
      piiVerified: true,
    };
  } catch {
    return null;
  }
}

export function buildWidgetShareUrl(widget: CivicWidget, origin?: string): string {
  const base =
    origin || (typeof window !== "undefined" ? window.location.origin : "https://sewanadu.in");
  const token = encodeWidgetToToken(widget);
  return `${base}/build?widget=${encodeURIComponent(token)}`;
}

export function buildWidgetEmbedCode(widget: CivicWidget, origin?: string): string {
  const base =
    origin || (typeof window !== "undefined" ? window.location.origin : "https://sewanadu.in");
  const token = encodeWidgetToToken(widget);
  const src = `${base}/build?embed=1&widget=${encodeURIComponent(token)}`;
  const safeTitle = widget.title.replace(/"/g, "&quot;");
  return `<iframe src="${src}" title="${safeTitle} — SewaNadu Civic Widget" width="100%" height="580" style="border:1px solid #e2e8f0;border-radius:16px;" loading="lazy" referrerpolicy="no-referrer"></iframe>`;
}
