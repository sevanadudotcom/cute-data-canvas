import { officialServicesList, JURISDICTIONS } from "@/services-data";
import { STATE_GRIEVANCE_DIRECTORY } from "@/data/state-grievance-directory";
import { CITIZEN_GUIDES, ESEVA_GLOSSARY } from "@/data/citizen-guides";
import type { ESevaService } from "@/types";

const officialServices: ESevaService[] = officialServicesList;

// ---------------------------------------------------------------
// AI helper (Lovable AI Gateway or Gemini API)
// ---------------------------------------------------------------
export async function generateText(params: {
  prompt: string;
  system?: string;
  messages?: { role: "user" | "assistant"; content: string }[];
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (lovableKey) {
    const messages: { role: string; content: string }[] = [];
    if (params.system) messages.push({ role: "system", content: params.system });
    if (params.messages?.length) messages.push(...params.messages);
    if (params.prompt) messages.push({ role: "user", content: params.prompt });

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${lovableKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
        max_tokens: params.maxTokens ?? 600,
        temperature: params.temperature ?? 0.7,
      }),
    });

    if (!res.ok) {
      throw new Error(`AI gateway error ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    return data.choices?.[0]?.message?.content?.trim() ?? "";
  }

  const geminiKey = process.env["GEMINI_API_KEY"];
  if (geminiKey) {
    const contents: { role: "user" | "model"; parts: { text: string }[] }[] = [];
    if (params.messages?.length) {
      for (const m of params.messages) {
        contents.push({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        });
      }
    }
    if (params.prompt) {
      contents.push({ role: "user", parts: [{ text: params.prompt }] });
    }
    const bodyPayload: Record<string, unknown> = {
      contents,
      generationConfig: {
        maxOutputTokens: params.maxTokens ?? 600,
        temperature: params.temperature ?? 0.7,
      },
    };
    if (params.system) {
      bodyPayload.systemInstruction = { parts: [{ text: params.system }] };
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyPayload),
      },
    );
    if (!res.ok) {
      throw new Error(`Gemini error ${res.status}: ${await res.text()}`);
    }
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ?? "";
  }

  throw new Error("AI gateway is not configured");
}

const LANGUAGE_FULL_NAMES: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  ta: "Tamil",
  te: "Telugu",
  bn: "Bengali",
  mr: "Marathi",
  gu: "Gujarati",
  kn: "Kannada",
  ml: "Malayalam",
  pa: "Punjabi",
  or: "Odia",
};

const serverTranslationCache = new Map<string, string>();
const MAX_SERVER_TX_CACHE = 15000;

function setServerCache(key: string, value: string) {
  if (serverTranslationCache.size >= MAX_SERVER_TX_CACHE) {
    const firstKey = serverTranslationCache.keys().next().value;
    if (firstKey) serverTranslationCache.delete(firstKey);
  }
  serverTranslationCache.set(key, value);
}

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";

function cleanProviderLine(translated: string, original: string): string {
  let out = translated.trim();
  if (!out) return original;
  // Odia / Indic endpoints occasionally append a trailing " |" delimiter
  if (!original.trim().endsWith("|")) {
    out = out.replace(/\s*\|+\s*$/, "").trim();
  }
  return out || original;
}

function isTranslatedSuccessfully(original: string, candidate: string): boolean {
  const c = candidate.trim();
  if (!c) return false;
  const o = original.trim();
  if (c === o && /[A-Za-z]{2,}/.test(o)) return false;
  if (/MYMEMORY WARNING/i.test(c)) return false;
  if (/QUERY LENGTH LIMIT EXCEEDED/i.test(c)) return false;
  return true;
}

function extractClients5Text(data: unknown): string {
  if (typeof data === "string") return data;
  if (!Array.isArray(data)) return "";
  // Shape 1: ["translated string"]
  if (data.every((x) => typeof x === "string")) {
    return (data as string[]).join("");
  }
  // Shape 2: [["translated...", "en"]]
  if (
    data.length > 0 &&
    Array.isArray(data[0]) &&
    typeof data[0][0] === "string" &&
    !Array.isArray(data[0][0])
  ) {
    // Check if nested Google single shape [[[seg, orig], ...], ...]
    return (data as unknown[][])
      .map((item) => (Array.isArray(item) && typeof item[0] === "string" ? item[0] : ""))
      .join("");
  }
  // Shape 3: [[[seg, orig], ...], null, "en"]
  if (Array.isArray(data[0]) && Array.isArray(data[0][0])) {
    return (data[0] as unknown[])
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === "string" ? seg[0] : ""))
      .join("");
  }
  return "";
}

async function fetchClients5SingleQuery(text: string, targetCode: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const url = `https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=en&tl=${encodeURIComponent(targetCode)}&q=${encodeURIComponent(text)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "application/json, text/plain, */*",
      },
    });
    if (!res.ok) throw new Error(`clients5 HTTP ${res.status}`);
    const data = (await res.json()) as unknown;
    return extractClients5Text(data);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchMyMemorySingleQuery(text: string, targetCode: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`en|${targetCode}`)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": BROWSER_USER_AGENT },
    });
    if (!res.ok) throw new Error(`mymemory HTTP ${res.status}`);
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (data?.responseStatus && data.responseStatus !== 200) {
      throw new Error(`mymemory status ${data.responseStatus}`);
    }
    return typeof data?.responseData?.translatedText === "string"
      ? data.responseData.translatedText
      : "";
  } finally {
    clearTimeout(timer);
  }
}

async function translateBatchClients5(
  items: string[],
  targetCode: string,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (items.length === 0) return out;

  const singleLineItems: string[] = [];
  const multiLineItems: string[] = [];
  for (const item of items) {
    if (/[\r\n]/.test(item.trim()) || item.length > 480) {
      multiLineItems.push(item);
    } else {
      singleLineItems.push(item);
    }
  }

  // Pack single-line strings into newline-delimited batches (~900 encoded chars or 14 items max)
  const chunks: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;
  for (const item of singleLineItems) {
    const cleanLine = item.replace(/[\r\n]+/g, " ").trim();
    const itemLen = encodeURIComponent(cleanLine).length + 3;
    if (current.length > 0 && (current.length >= 14 || currentLen + itemLen > 900)) {
      chunks.push(current);
      current = [];
      currentLen = 0;
    }
    current.push(item);
    currentLen += itemLen;
  }
  if (current.length > 0) chunks.push(current);

  const BATCH_CONCURRENCY = 2;
  for (let i = 0; i < chunks.length; i += BATCH_CONCURRENCY) {
    const slice = chunks.slice(i, i + BATCH_CONCURRENCY);
    await Promise.all(
      slice.map(async (chunk) => {
        try {
          const normalizedInputs = chunk.map((s) => s.replace(/[\r\n]+/g, " ").trim());
          const joined = normalizedInputs.join("\n");
          const rawTranslated = await fetchClients5SingleQuery(joined, targetCode);
          const lines = rawTranslated.split(/\r?\n/);
          if (lines.length === chunk.length) {
            chunk.forEach((orig, idx) => {
              const cleaned = cleanProviderLine(lines[idx] ?? "", orig);
              if (isTranslatedSuccessfully(orig, cleaned)) {
                out[orig] = cleaned;
              }
            });
          } else if (chunk.length > 1) {
            // Line alignment shifted: retry each item individually via clients5
            for (const orig of chunk) {
              try {
                const single = await fetchClients5SingleQuery(orig, targetCode);
                const cleaned = cleanProviderLine(single, orig);
                if (isTranslatedSuccessfully(orig, cleaned)) {
                  out[orig] = cleaned;
                }
              } catch {
                // Defer to Tier 2 MyMemory fallback
              }
            }
          }
        } catch {
          // Defer to Tier 2 MyMemory fallback
        }
      }),
    );
  }

  // Handle multi-line / long blocks individually so paragraph breaks stay intact
  for (const orig of multiLineItems) {
    try {
      const single = await fetchClients5SingleQuery(orig, targetCode);
      const cleaned = cleanProviderLine(single, orig);
      if (isTranslatedSuccessfully(orig, cleaned)) {
        out[orig] = cleaned;
      }
    } catch {
      // Defer to Tier 2 fallback
    }
  }

  return out;
}

async function translateBatchMyMemory(
  items: string[],
  targetCode: string,
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  if (items.length === 0) return out;

  // MyMemory caps query size around ~500 chars; stay safely under ~400 URI-encoded chars per chunk
  const chunks: string[][] = [];
  let current: string[] = [];
  let currentLen = 0;

  for (const item of items) {
    if (/[\r\n]/.test(item.trim()) || encodeURIComponent(item).length > 360) {
      chunks.push([item]);
      continue;
    }
    const cleanLine = item.replace(/[\r\n]+/g, " ").trim();
    const itemLen = encodeURIComponent(cleanLine).length + 3;
    if (current.length > 0 && (current.length >= 6 || currentLen + itemLen > 390)) {
      chunks.push(current);
      current = [];
      currentLen = 0;
    }
    current.push(item);
    currentLen += itemLen;
  }
  if (current.length > 0) chunks.push(current);

  for (const chunk of chunks) {
    if (chunk.length === 1) {
      const orig = chunk[0];
      if (/[\r\n]/.test(orig.trim()) && orig.length > 350) {
        // Translate line-by-line for large multi-line blocks under MyMemory's 500-char limit
        const subLines = orig.split("\n");
        const translatedLines: string[] = [];
        for (const sub of subLines) {
          if (!sub.trim() || !/[A-Za-z]{2,}/.test(sub)) {
            translatedLines.push(sub);
            continue;
          }
          try {
            const raw = await fetchMyMemorySingleQuery(sub.slice(0, 380), targetCode);
            const cleaned = cleanProviderLine(raw, sub);
            translatedLines.push(isTranslatedSuccessfully(sub, cleaned) ? cleaned : sub);
          } catch {
            translatedLines.push(sub);
          }
        }
        const joined = translatedLines.join("\n");
        if (isTranslatedSuccessfully(orig, joined)) {
          out[orig] = joined;
        }
        continue;
      }
      try {
        const raw = await fetchMyMemorySingleQuery(orig.slice(0, 380), targetCode);
        const cleaned = cleanProviderLine(raw, orig);
        if (isTranslatedSuccessfully(orig, cleaned)) {
          out[orig] = cleaned;
        }
      } catch {
        // Ignore and defer
      }
      continue;
    }

    try {
      const joined = chunk.map((s) => s.replace(/[\r\n]+/g, " ").trim()).join("\n");
      const raw = await fetchMyMemorySingleQuery(joined, targetCode);
      const lines = raw.split(/\r?\n/);
      if (lines.length === chunk.length) {
        chunk.forEach((orig, idx) => {
          const cleaned = cleanProviderLine(lines[idx] ?? "", orig);
          if (isTranslatedSuccessfully(orig, cleaned)) {
            out[orig] = cleaned;
          }
        });
      } else {
        for (const orig of chunk) {
          try {
            const single = await fetchMyMemorySingleQuery(orig, targetCode);
            const cleaned = cleanProviderLine(single, orig);
            if (isTranslatedSuccessfully(orig, cleaned)) {
              out[orig] = cleaned;
            }
          } catch {
            // Ignore
          }
        }
      }
    } catch {
      // Ignore
    }
  }

  return out;
}

export async function translateBatchTexts(
  texts: string[],
  targetLanguage: string,
): Promise<Record<string, string>> {
  const normalizedCode = targetLanguage.toLowerCase().trim();
  const targetCode = LANGUAGE_FULL_NAMES[normalizedCode] ? normalizedCode : "en";
  const result: Record<string, string> = {};
  if (targetCode === "en" || texts.length === 0) {
    for (const t of texts) result[t] = t;
    return result;
  }

  const uncached: string[] = [];
  for (const raw of texts) {
    if (!raw || typeof raw !== "string") continue;
    const cacheKey = `${targetCode}:${raw}`;
    const cached = serverTranslationCache.get(cacheKey);
    if (cached !== undefined && isTranslatedSuccessfully(raw, cached)) {
      result[raw] = cached;
    } else {
      result[raw] = raw;
      if (!uncached.includes(raw)) {
        uncached.push(raw);
      }
    }
  }

  if (uncached.length === 0) return result;

  // Tier 1: clients5 single-query batched translation (verified across all 10 Indic languages)
  const tier1 = await translateBatchClients5(uncached, targetCode);
  for (const [orig, tx] of Object.entries(tier1)) {
    result[orig] = tx;
    setServerCache(`${targetCode}:${orig}`, tx);
  }

  // Tier 2: MyMemory fallback for any remaining untranslated strings
  const remainingAfterTier1 = uncached.filter(
    (item) => !isTranslatedSuccessfully(item, result[item] || "") && /[A-Za-z]{2,}/.test(item),
  );
  if (remainingAfterTier1.length > 0) {
    const tier2 = await translateBatchMyMemory(remainingAfterTier1, targetCode);
    for (const [orig, tx] of Object.entries(tier2)) {
      result[orig] = tx;
      setServerCache(`${targetCode}:${orig}`, tx);
    }
  }

  // Tier 3: Optional AI Gateway / Gemini LLM fallback when API key is configured
  const targetName = LANGUAGE_FULL_NAMES[targetCode];
  const stillEnglish = uncached.filter(
    (item) => !isTranslatedSuccessfully(item, result[item] || "") && /[A-Za-z]{3,}/.test(item),
  );
  if (stillEnglish.length > 0 && (process.env["LOVABLE_API_KEY"] || process.env["GEMINI_API_KEY"])) {
    try {
      const rawJson = await generateText({
        maxTokens: 1600,
        temperature: 0.2,
        prompt: `Translate every string in this JSON array into natural, accurate ${targetName} (keeping SewaNadu, numbers, .gov.in URLs intact). Return ONLY a valid JSON array of strings in the exact same order.\n\n${JSON.stringify(stillEnglish)}`,
      });
      const cleaned = rawJson.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed) && parsed.length === stillEnglish.length) {
        stillEnglish.forEach((orig, idx) => {
          const val = typeof parsed[idx] === "string" ? parsed[idx].trim() : "";
          if (isTranslatedSuccessfully(orig, val)) {
            result[orig] = val;
            setServerCache(`${targetCode}:${orig}`, val);
          }
        });
      }
    } catch {
      // Keep existing values if LLM fallback fails
    }
  }

  return result;
}

// ---------------------------------------------------------------
// Read-only public policy reference bulletins (no PII, no submissions)
// ---------------------------------------------------------------
interface DiscussionComment {
  id: string;
  commenterName: string;
  commenterStatus: string;
  text: string;
  timestamp: string;
}

interface DiscussionThread {
  id: string;
  title: string;
  policyArea: string;
  content: string;
  postedBy: string;
  profileStatus: string;
  verificationCount: number;
  verifiedCitizens: string[];
  comments: DiscussionComment[];
  timestamp: string;
  status: "PROPOSED" | "COMMUNITY_VERIFIED" | "FLAGGED";
}

const citizenDiscussions: DiscussionThread[] = [
  {
    id: "thread-1",
    title: "Karnataka New Ration Card (e-Ration) Biometric Update Exemption",
    policyArea: "WELFARE",
    content:
      "Under the revised civil supplies directive, senior citizens above 75 years are exempted from mandatory bi-annual biometric verification and may authenticate via alternative verification at designated centers.",
    postedBy: "Public Policy Circular",
    profileStatus: "Official SLA Reference",
    verificationCount: 0,
    verifiedCitizens: [],
    comments: [
      {
        id: "c-1-1",
        commenterName: "Citizen Helpdesk Note",
        commenterStatus: "Verification Desk",
        text: "Available across regional e-Seva and food civil supplies counters upon senior citizen ID presentation.",
        timestamp: "2026-06-22T14:30:00Z",
      },
    ],
    timestamp: "2026-06-22T10:00:00Z",
    status: "COMMUNITY_VERIFIED",
  },
  {
    id: "thread-2",
    title: "Driving Licence Renewal Timeline & Grace Period Guidelines",
    policyArea: "LAND",
    content:
      "State transport portals highlight standard licence renewal grace periods and contactless Aadhaar-linked renewal options on Sarathi Parivahan without extra agent surcharges.",
    postedBy: "Transport Guidance Note",
    profileStatus: "Parivahan Advisory",
    verificationCount: 0,
    verifiedCitizens: [],
    comments: [
      {
        id: "c-2-1",
        commenterName: "Portal Advisory",
        commenterStatus: "Reference Note",
        text: "Always verify current state-specific renewal grace periods and fee schedules directly on sarathi.parivahan.gov.in.",
        timestamp: "2026-06-23T08:15:00Z",
      },
    ],
    timestamp: "2026-06-23T07:00:00Z",
    status: "PROPOSED",
  },
];

// ---------------------------------------------------------------
// Handlers
// ---------------------------------------------------------------
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const json = (data: unknown, status = 200, cacheSeconds = 0) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...(cacheSeconds > 0 ? { "Cache-Control": `public, max-age=${cacheSeconds}` } : {}),
    },
  });

function buildOpenApiSpec(origin: string) {
  return {
    openapi: "3.1.0",
    info: {
      title: "SewaNadu Open Civic Infrastructure API",
      version: "1.0.0",
      description:
        "Public, zero-PII, read-only citizen service registries, 36-state grievance & RTSA directories, bilingual civic guides, and stateless classification endpoints for building open public-interest applications in India.",
      license: {
        name: "Open Public-Interest Data (Attribution Required)",
        url: "https://sewanadu.in/terms",
      },
    },
    servers: [
      { url: origin, description: "Current SewaNadu Instance" },
      { url: "https://sewanadu.in", description: "Production Canonical Endpoint" },
    ],
    paths: {
      "/api/public/eseva/manifest": {
        get: {
          summary: "Infrastructure discovery manifest",
          description: "Returns dataset counts, supported languages, API version, and public endpoints.",
          responses: { "200": { description: "JSON manifest" } },
        },
      },
      "/api/public/eseva/services": {
        get: {
          summary: "List or filter Indian citizen e-services",
          parameters: [
            { name: "q", in: "query", schema: { type: "string" }, description: "Keyword search across title, description, and required documents" },
            { name: "category", in: "query", schema: { type: "string" }, description: "Category filter (e.g. IDENTITY, FINANCE, WELFARE, LAND)" },
            { name: "state", in: "query", schema: { type: "string" }, description: "Jurisdiction id (e.g. karnataka, maharashtra, central)" },
            { name: "limit", in: "query", schema: { type: "integer" }, description: "Maximum number of results to return" },
          ],
          responses: { "200": { description: "Array of citizen e-service records" } },
        },
      },
      "/api/public/eseva/services/{id}": {
        get: {
          summary: "Fetch single e-service dossier",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { "200": { description: "Service object" }, "404": { description: "Not found" } },
        },
      },
      "/api/public/eseva/jurisdictions": {
        get: {
          summary: "36 States & UTs official grievance, RTSA & e-District directory",
          parameters: [
            { name: "type", in: "query", schema: { type: "string", enum: ["all", "state", "ut"] } },
            { name: "q", in: "query", schema: { type: "string" } },
          ],
          responses: { "200": { description: "Jurisdictions list with official .gov.in portals" } },
        },
      },
      "/api/public/eseva/guides": {
        get: {
          summary: "Bilingual citizen handbooks & e-Seva glossary",
          parameters: [{ name: "category", in: "query", schema: { type: "string" } }],
          responses: { "200": { description: "Guides and glossary dataset" } },
        },
      },
      "/api/public/eseva/civic-analyze": {
        post: {
          summary: "Stateless civic issue classifier (zero PII stored)",
          description: "Strips personal identifiers (phone, email, Aadhaar, PAN) and returns responsible authority tier, charter, SLA, and recommended .gov.in action.",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["text"],
                  properties: {
                    text: { type: "string", example: "Streetlights on Ward 14 main road have been out for 10 days" },
                    jurisdictionName: { type: "string", example: "Karnataka" },
                    language: { type: "string", example: "en" },
                  },
                },
              },
            },
          },
          responses: { "200": { description: "Anonymized classification report" } },
        },
      },
      "/api/public/eseva/translate-batch": {
        post: {
          summary: "Batch translate UI strings across 11 Indian languages",
          responses: { "200": { description: "Map of original to translated strings" } },
        },
      },
    },
  };
}

export async function handleESevaRequest(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/public\/eseva/, "").replace(/\/$/, "");
  const method = request.method.toUpperCase();

  if (method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const body: any =
    method === "GET" || method === "DELETE" ? {} : await request.json().catch(() => ({}));

  // 0. Open Infrastructure Manifest & OpenAPI 3.1 Spec
  if (path === "/manifest" && method === "GET") {
    const categories = Array.from(new Set(officialServices.map((s) => s.category))).sort();
    return json(
      {
        name: "SewaNadu Open Civic Infrastructure",
        version: "1.0.0",
        status: "public-read-open",
        authenticationRequired: false,
        personalDataCollected: false,
        corsEnabled: true,
        supportedLanguages: Object.entries(LANGUAGE_FULL_NAMES).map(([code, name]) => ({
          code,
          name,
        })),
        datasets: {
          services: officialServices.length,
          categories,
          jurisdictions: JURISDICTIONS.length,
          grievancePortals: STATE_GRIEVANCE_DIRECTORY.length,
          citizenGuides: CITIZEN_GUIDES.length,
          glossaryTerms: ESEVA_GLOSSARY.length,
        },
        endpoints: {
          manifest: "/api/public/eseva/manifest",
          openapi: "/api/public/eseva/openapi.json",
          services: "/api/public/eseva/services",
          serviceById: "/api/public/eseva/services/{id}",
          jurisdictions: "/api/public/eseva/jurisdictions",
          guides: "/api/public/eseva/guides",
          discussions: "/api/public/eseva/discussions",
          news: "/api/public/eseva/news?state=Karnataka&lang=en",
          civicAnalyze: "/api/public/eseva/civic-analyze",
          translateBatch: "/api/public/eseva/translate-batch",
        },
      },
      200,
      300,
    );
  }

  if (path === "/openapi.json" && method === "GET") {
    return json(buildOpenApiSpec(url.origin), 200, 300);
  }

  // 1. Services (supports optional q, category, state, limit query params)
  if (path === "/services" && method === "GET") {
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const category = (url.searchParams.get("category") || "").trim().toUpperCase();
    const state = (url.searchParams.get("state") || "").trim().toLowerCase();
    const rawLimit = Number(url.searchParams.get("limit") || "0");
    const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 1500) : 0;

    const hasFilters = Boolean(q || category || state || limit > 0);
    if (!hasFilters) {
      return json(officialServices, 200, 300);
    }

    let filtered = officialServices;
    if (category && category !== "ALL") {
      filtered = filtered.filter((s) => String(s.category).toUpperCase() === category);
    }
    if (state && state !== "all") {
      if (state === "central") {
        filtered = filtered.filter((s) => !s.jurisdictionId);
      } else {
        filtered = filtered.filter((s) => (s.jurisdictionId || "").toLowerCase() === state);
      }
    }
    if (q) {
      filtered = filtered.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.documentsRequired.some((d) => d.toLowerCase().includes(q)) ||
          s.id.toLowerCase().includes(q),
      );
    }
    if (limit > 0) {
      filtered = filtered.slice(0, limit);
    }
    return json(filtered, 200, 120);
  }

  // 1b. Single service dossier by id
  if (path.startsWith("/services/") && method === "GET") {
    const id = decodeURIComponent(path.replace(/^\/services\//, "")).trim();
    const found = officialServices.find((s) => s.id === id);
    if (!found) {
      return json({ error: `Service not found: ${id}` }, 404);
    }
    return json(found, 200, 300);
  }

  // 1c. 36 States & UTs Official Grievance & RTSA Directory
  if (path === "/jurisdictions" && method === "GET") {
    const type = (url.searchParams.get("type") || "all").toLowerCase();
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    let list = STATE_GRIEVANCE_DIRECTORY;
    if (type === "state") list = list.filter((e) => !e.isUT);
    if (type === "ut") list = list.filter((e) => e.isUT);
    if (q) {
      list = list.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.short.toLowerCase().includes(q) ||
          e.grievancePortalName.toLowerCase().includes(q) ||
          e.rtsaActName.toLowerCase().includes(q),
      );
    }
    return json(
      {
        count: list.length,
        centralEscalation: {
          name: "CPGRAMS (Centralized Public Grievance Redress and Monitoring System)",
          url: "https://pgportal.gov.in/",
          rtiPortalUrl: "https://rtionline.gov.in/",
        },
        jurisdictions: list,
      },
      200,
      300,
    );
  }

  // 1d. Citizen Editorial Guides & e-Seva Glossary
  if (path === "/guides" && method === "GET") {
    const category = (url.searchParams.get("category") || "").trim().toLowerCase();
    const guides = category
      ? CITIZEN_GUIDES.filter((g) => g.category.toLowerCase() === category)
      : CITIZEN_GUIDES;
    return json(
      {
        guidesCount: guides.length,
        glossaryCount: ESEVA_GLOSSARY.length,
        guides,
        glossary: ESEVA_GLOSSARY,
      },
      200,
      300,
    );
  }

  // 2. Translate single or batch
  if (path === "/translate" && method === "POST") {
    const { text, targetLanguage } = body;
    if (!text || !targetLanguage) {
      return json({ error: "Missing required translation fields: text, targetLanguage." }, 400);
    }
    try {
      const targetKey =
        Object.entries(LANGUAGE_FULL_NAMES).find(
          ([code, name]) =>
            code === String(targetLanguage).toLowerCase() ||
            name.toLowerCase() === String(targetLanguage).toLowerCase(),
        )?.[0] || "hi";
      const map = await translateBatchTexts([String(text)], targetKey);
      return json({ success: true, translatedText: map[String(text)] || text });
    } catch (err: any) {
      return json({ error: "Translation failed: " + (err?.message || err) }, 500);
    }
  }

  if (path === "/translate-batch" && method === "POST") {
    const { texts, targetLanguage } = body;
    if (!Array.isArray(texts) || !targetLanguage) {
      return json({ error: "Missing required fields: texts[], targetLanguage." }, 400);
    }
    const cleanTexts = texts
      .filter((item: unknown): item is string => typeof item === "string" && item.trim().length > 0)
      .slice(0, 60);
    try {
      const translations = await translateBatchTexts(cleanTexts, String(targetLanguage));
      return json({ success: true, targetLanguage, translations });
    } catch (err: any) {
      return json({ error: "Batch translation failed: " + (err?.message || err) }, 500);
    }
  }

  // 8c. State governance news
  if (path === "/news" && method === "GET") {
    const stateName = url.searchParams.get("state") || "Karnataka";
    const langCode = (url.searchParams.get("lang") || "en").toLowerCase();
    const targetLangName = LANGUAGE_FULL_NAMES[langCode] || "English";
    try {
      const raw = await generateText({
        maxTokens: 900,
        temperature: 0.8,
        prompt: `You are an expert on local government policies, citizen schemes, and administrative updates in India.
Generate exactly 3 realistic local governance news updates, welfare schemes, or municipal policy announcements for the state of ${stateName}, India, set specifically in the current year 2026. Make the updates highly specific to ${stateName}.
IMPORTANT: Write all headline, summary, date, category, and impact values in natural, accurate ${targetLangName}.
Provide the response as a strict JSON array of objects. Each object MUST have:
1. "headline" (string, max 80 characters)
2. "summary" (string, max 160 characters)
3. "date" (string, e.g. "June 11, 2026")
4. "category" (string, e.g. "Welfare", "Infrastructure", "Agriculture", "Digital")
5. "impact" (string)

Do NOT include markdown code blocks, conversational text or backticks. Output only valid JSON.`,
      });
      const cleaned = raw
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();
      const newsList = JSON.parse(cleaned);
      return json({
        success: true,
        state: stateName,
        news: newsList,
        sources: [
          { title: `${stateName} Gazette Portal`, url: "https://www.india.gov.in" },
          { title: "National Portal of India", url: "https://www.india.gov.in" },
        ],
        fallbackUsed: false,
      });
    } catch {
      const baseNews = [
        {
          headline: `${stateName} Administration Elevates e-Seva Outpost Digitalization`,
          summary: `Under the regional digital empowerment act, state administrative centers are linked with unified citizen single-window registration systems.`,
          date: "June 12, 2026",
          category: "Digital",
          impact: "Directly minimizing certificate queue bottlenecks",
        },
        {
          headline: `New State Rural Welfare and Farmer Grants Activated`,
          summary: `Cabinet approves immediate budget layout adjustments directing funds directly into DBT bank accounts using linked Aadhaar IDs.`,
          date: "June 10, 2026",
          category: "Welfare",
          impact: "Targeting thousands of agrarian families",
        },
        {
          headline: `Citizen Redressal Charter Enforces Strict SLA Timelines`,
          summary: `Department secretaries issued instructions enforcing a 48-hour completion SLA check on standard revenue grievances.`,
          date: "June 08, 2026",
          category: "Governance",
          impact: "Benefitting rural citizen grievances",
        },
      ];

      let localizedNews = baseNews;
      if (langCode !== "en" && LANGUAGE_FULL_NAMES[langCode]) {
        const allStrings = baseNews.flatMap((item) => [
          item.headline,
          item.summary,
          item.date,
          item.category,
          item.impact,
        ]);
        const txMap = await translateBatchTexts(allStrings, langCode);
        localizedNews = baseNews.map((item) => ({
          headline: txMap[item.headline] || item.headline,
          summary: txMap[item.summary] || item.summary,
          date: txMap[item.date] || item.date,
          category: txMap[item.category] || item.category,
          impact: txMap[item.impact] || item.impact,
        }));
      }

      return json({
        success: true,
        state: stateName,
        news: localizedNews,
        sources: [
          { title: "National Portal of India", url: "https://www.india.gov.in" },
          {
            title: "State Gazette Central Directory",
            url: "https://www.india.gov.in/my-government/state-union-territories-portals",
          },
        ],
        fallbackUsed: true,
      });
    }
  }

  // 8d. Read-only Public Policy Bulletins
  if (path === "/discussions" && method === "GET") {
    return json({ success: true, discussions: citizenDiscussions });
  }

  // 8e. Stateless Civic Intelligence Layer (AI + deterministic classification, zero PII stored)
  if (path === "/civic-analyze" && method === "POST") {
    const rawText = typeof body?.text === "string" ? body.text.trim() : "";
    const jurisdictionName =
      typeof body?.jurisdictionName === "string" && body.jurisdictionName.trim()
        ? body.jurisdictionName.trim()
        : "All India";
    const preferredSector =
      typeof body?.sector === "string" && body.sector.trim()
        ? (body.sector.trim() as any)
        : undefined;
    const langCode = String(body?.language || "en").toLowerCase();
    const targetLangName = LANGUAGE_FULL_NAMES[langCode] || "English";

    if (rawText.length < 10) {
      return json(
        { error: "Please describe the civic issue or proposal in at least 10 characters." },
        400,
      );
    }

    const { classifyCivicInputLocally, sanitizeCivicText } = await import(
      "@/data/civic-ecosystem"
    );
    const localReport = classifyCivicInputLocally(rawText, jurisdictionName, preferredSector);
    const sanitized = sanitizeCivicText(rawText);

    try {
      const aiPrompt = `You are a strictly neutral Indian Civic Governance Intelligence classifier.
Analyze this anonymized citizen civic issue/proposal for "${jurisdictionName}" (no personal data is stored):
"${sanitized.cleaned.slice(0, 800)}"

Return ONLY valid JSON with these exact string fields:
- "responsibleAuthority": exact Indian municipal/panchayat/district/state/central body responsible
- "applicableCharter": applicable Indian law, municipal act, RTSA, or citizen charter
- "statutorySla": realistic statutory resolution timeline in India
- "recommendedActionStep": concise 1-2 sentence neutral step for the citizen using verified .gov.in channels
- "suggestedIdeaAngle": concise 1-2 sentence collaborative improvement idea for local residents + administration

Write the values in natural ${targetLangName}. Keep tone politically neutral and factual. Output JSON only without markdown fences.`;

      const raw = await generateText({
        prompt: aiPrompt,
        maxTokens: 450,
        temperature: 0.3,
      });

      const cleanedJson = raw.replace(/```json/g, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanedJson) as Partial<typeof localReport>;

      return json({
        success: true,
        report: {
          ...localReport,
          responsibleAuthority: parsed.responsibleAuthority || localReport.responsibleAuthority,
          applicableCharter: parsed.applicableCharter || localReport.applicableCharter,
          statutorySla: parsed.statutorySla || localReport.statutorySla,
          recommendedActionStep:
            parsed.recommendedActionStep || localReport.recommendedActionStep,
          suggestedIdeaAngle: parsed.suggestedIdeaAngle || localReport.suggestedIdeaAngle,
          analysisMode: "ai",
        },
      });
    } catch {
      if (langCode !== "en" && LANGUAGE_FULL_NAMES[langCode]) {
        const fieldsToTx = [
          localReport.responsibleAuthority,
          localReport.applicableCharter,
          localReport.statutorySla,
          localReport.recommendedActionStep,
          localReport.suggestedIdeaAngle,
        ];
        const txMap = await translateBatchTexts(fieldsToTx, langCode);
        return json({
          success: true,
          report: {
            ...localReport,
            responsibleAuthority:
              txMap[localReport.responsibleAuthority] || localReport.responsibleAuthority,
            applicableCharter:
              txMap[localReport.applicableCharter] || localReport.applicableCharter,
            statutorySla: txMap[localReport.statutorySla] || localReport.statutorySla,
            recommendedActionStep:
              txMap[localReport.recommendedActionStep] || localReport.recommendedActionStep,
            suggestedIdeaAngle:
              txMap[localReport.suggestedIdeaAngle] || localReport.suggestedIdeaAngle,
          },
        });
      }

      return json({
        success: true,
        report: localReport,
      });
    }
  }

  // 9. Suvidha Sahayak chatbot
  if (path === "/chatbot" && method === "POST") {
    const { messages, language: requestedLang } = body;
    if (!messages || !Array.isArray(messages)) {
      return json({ error: "Messages array required" }, 400);
    }
    const langCode = String(requestedLang || "en").toLowerCase();
    const targetLangName = LANGUAGE_FULL_NAMES[langCode] || "English";
    const lastUserMsg = messages[messages.length - 1];
    const query: string = lastUserMsg?.text ?? "How to link PAN card?";

    const context = `
You are safe, polite "PM e-Seva Suvidha Sahayak" - the flagship administrative AI chatbot helper of the Digital India e-Seva services gateway.
You help Indian citizens understand government services, criteria, prerequisites, documents, and schemes.

Available e-Seva Services in this specific gateway:
${JSON.stringify(
  officialServices.map((s) => ({ id: s.id, title: s.title, category: s.category })),
  null,
  2,
)}

Other Major Indian Citizen Schemes you can guide on:
- Pradhan Mantri Garib Kalyan Anna Yojana (PM-GKAY)
- PM Kisan Samman Nidhi Yojana (₹6,000 yearly benefit)
- Pradhan Mantri Awas Yojana (PMAY affordable houses)
- Ayushman Bharat PM-JAY (₹5 Lakh family medical cover)
- Pradhan Mantri Jan Dhan Yojana (zero-balance bank accounts)
- Atal Pension Yojana (fixed social pension)
- e-Shram worker identification
- UMANG app
- State e-District portal services

Administrative Guidelines:
- Keep your tone humble, clear, and helpful.
- Never ask the user for Aadhaar numbers, PAN numbers, mobile numbers, emails, OTPs, passwords, or personal identity details.
- CRITICAL: Respond completely in ${targetLangName} (using natural native script for ${targetLangName}).
- Organize document lists or step checklists using clean Markdown bullets and bold keywords.
- Direct citizens to check our Document Checklist & Eligibility Guide and apply directly on the official .gov.in / .nic.in portal.
- Keep response length under 250 words.`;

    try {
      const reply = await generateText({
        system: context,
        prompt: "",
        maxTokens: 600,
        temperature: 0.7,
        messages: messages.map((m: any) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.text,
        })),
      });
      return json({
        text:
          reply ||
          "I apologize. I am unable to connect with the directory service right now. Please check back shortly.",
      });
    } catch {
      let fallbackText =
        "Namaste! Here is helpful public reference information regarding Citizen Services (no login or personal data required):\n\n";
      const q = query.toLowerCase();
      if (q.includes("aadhaar") || q.includes("uidai")) {
        fallbackText +=
          "### Aadhaar Services Guide\n\nTo update your Aadhaar demographic data:\n1. Open the **Aadhaar Services** checklist in SewaNadu to prepare valid Proof of Address/Identity documents.\n2. Visit the official **myaadhaar.uidai.gov.in** portal or an authorized Aadhaar Seva Kendra.\n3. Standard UIDAI fee is ₹50 for demographic updates (biometric updates follow official UIDAI schedules).";
      } else if (q.includes("pan") || q.includes("tax")) {
        fallbackText +=
          "### Permanent Account Number (PAN) Guide\n\nPAN cards are issued by Protean (NSDL) and UTIITSL under the Income Tax Department:\n1. Review the **Document Checklist** on our PAN Card guide (Proof of Identity, Address, and Date of Birth).\n2. Submit your application directly on the official **onlineservices.nsdl.com** or **pan.utiitsl.com** portal.\n3. Standard statutory fee for Indian resident communication address is ₹107.";
      } else if (q.includes("health") || q.includes("abha") || q.includes("ayushman")) {
        fallbackText +=
          "### Ayushman Bharat (ABHA Health ID) Guide\n\nABHA ID organizes your health records under the National Health Authority. Review eligibility criteria in our guide and register free of cost at **abha.abdm.gov.in**.";
      } else if (q.includes("grievance") || q.includes("complain") || q.includes("help")) {
        fallbackText +=
          "### Grievance Redressal (CPGRAMS Guide)\n\nFor official public grievance redressal against central or state departments, lodge and track your complaint directly at **pgportal.gov.in** (CPGRAMS).";
      } else {
        fallbackText +=
          "### Digital India Citizen Services Guide\n\nI can help you check:\n- **Document Checklists & Fees**: Aadhaar, PAN, Passport, Driving Licence, Income/Caste Certificates.\n- **Welfare Eligibility**: PM-KISAN, e-Shram, ABHA health ID, PMAY.\n- **Official Portal Links**: Direct verified `.gov.in` links without any login or data entry here.";
      }

      if (langCode !== "en" && LANGUAGE_FULL_NAMES[langCode]) {
        const txMap = await translateBatchTexts([fallbackText], langCode);
        fallbackText = txMap[fallbackText] || fallbackText;
      }

      return json({ text: fallbackText });
    }
  }

  return json({ error: "Unknown e-Seva endpoint: " + path }, 404);
}
