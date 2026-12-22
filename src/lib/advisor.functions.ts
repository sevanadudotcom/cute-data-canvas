import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { officialServicesList } from "@/services-data";

/**
 * AI Service Advisor — matches a citizen's situation against SewaNadu's
 * built-in zero-database service catalogue and returns clear next steps.
 */

export type AdvisedService = {
  id: string;
  title: string;
  department: string;
  category: string;
  jurisdiction: string;
  fees: number;
  processingTime: string;
  documentsRequired: string[];
  why: string;
  fit: number;
};

export type AdvisorResult = {
  summary: string;
  nextSteps: string[];
  matches: AdvisedService[];
  source: "ai" | "keyword";
  note?: string;
};

type ServiceRow = {
  id: string;
  title: string;
  department: string;
  description: string;
  category: string;
  fees: number;
  processing_time: string;
  documents_required: string[];
  jurisdiction: string;
};

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "have", "has", "was", "were", "are", "our", "his", "her", "its",
  "not", "but", "you", "your", "from", "this", "that", "they", "them", "their", "will", "would",
  "can", "could", "should", "need", "want", "get", "got", "how", "what", "when", "where",
  "there", "here", "about", "into", "over", "after", "before", "very", "also", "any", "all",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

function scoreService(row: ServiceRow, tokens: string[]): number {
  if (tokens.length === 0) return 0;
  const title = row.title.toLowerCase();
  const dept = row.department.toLowerCase();
  const desc = row.description.toLowerCase();
  const category = row.category.toLowerCase().replace(/_/g, " ");
  const docs = (row.documents_required ?? []).join(" ").toLowerCase();
  let score = 0;
  for (const token of tokens) {
    if (title.includes(token)) score += 4;
    if (category.includes(token)) score += 3;
    if (dept.includes(token)) score += 2;
    if (desc.includes(token)) score += 2;
    if (docs.includes(token)) score += 1;
  }
  return score;
}

let cachedRows: ServiceRow[] | null = null;

function loadLocalCatalogue(): ServiceRow[] {
  if (cachedRows) return cachedRows;
  cachedRows = officialServicesList.map((svc) => ({
    id: svc.id,
    title: svc.title,
    department: svc.department,
    description: svc.description,
    category: svc.category,
    fees: svc.fees,
    processing_time: svc.processingTime,
    documents_required: svc.documentsRequired ?? [],
    jurisdiction: svc.jurisdictionId || "central",
  }));
  return cachedRows;
}

function compactCandidate(row: ServiceRow): string {
  const docs = (row.documents_required ?? []).slice(0, 4).join("; ") || "varies";
  return [
    row.id,
    row.title,
    `category=${row.category}`,
    `issuer=${row.department}`,
    `area=${row.jurisdiction}`,
    `fee=₹${row.fees}`,
    `time=${row.processing_time}`,
    `docs=${docs}`,
  ].join(" | ");
}

const SYSTEM_PROMPT = `You are the SewaNadu Service Advisor for an independent Indian civic-services guide.
A citizen describes their situation; you pick the MOST relevant government services from the candidate list and explain what to do next.
Rules:
- Choose at most 3 candidates, ranked by fit. Use ONLY candidate ids that appear in the list.
- If no candidate truly fits, still pick the closest ones and say in "summary" what a citizen should ask for instead.
- "why" must be 1-2 sentences, in plain language, referencing the citizen's situation. No jargon.
- "nextSteps" must be 3-5 short, concrete, numbered-string steps (who to approach, what to bring, what happens after).
- Never claim the portal itself files anything or issues documents; it is guidance only.
- Reply with JSON only, shaped exactly as: {"summary": string, "matches": [{"serviceId": string, "why": string, "fit": number}], "nextSteps": string[]}`;

const inputSchema = z.object({
  situation: z.string().trim().min(10).max(1200),
  stateId: z.string().trim().max(64).optional(),
});

export const getAiServiceAdvice = createServerFn({ method: "POST" })
  .inputValidator((input) => inputSchema.parse(input))
  .handler(async ({ data }): Promise<AdvisorResult> => {
    const rows = loadLocalCatalogue();

    const scoped =
      data.stateId && data.stateId !== "all"
        ? rows.filter((r) => r.jurisdiction === data.stateId || r.jurisdiction === "central")
        : rows;

    const tokens = tokenize(data.situation);
    const scored = scoped
      .map((row) => ({ row, score: scoreService(row, tokens) }))
      .sort((a, b) => b.score - a.score);

    let candidates = scored.slice(0, 40).map((s) => s.row);

    if (candidates.length < 12) {
      const chosen = new Set(candidates.map((c) => c.id));
      const pad = scoped.filter((r) => !chosen.has(r.id));
      const padRows = [...pad.filter((r) => r.jurisdiction === "central"), ...pad].slice(
        0,
        40 - candidates.length,
      );
      candidates = [...candidates, ...padRows];
    }

    if (candidates.length === 0) {
      return {
        summary:
          "No services matched that description yet — try naming the document or scheme you are looking for.",
        nextSteps: [],
        matches: [],
        source: "keyword",
        note: "Try mentioning the state and the purpose (identity, income, farming, school, health).",
      };
    }

    const userPrompt = `Citizen's situation: """${data.situation}"""
${data.stateId && data.stateId !== "all" ? `Preferred jurisdiction id: ${data.stateId} (also consider central government services when they apply nationwide).` : "No state selected — consider both central and state-level options and mention where each applies."}

Candidate services (id | title | ...):
${candidates.map(compactCandidate).join("\n")}`;

    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) {
      return keywordFallback(scored, candidates);
    }

    try {
      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "google/gemini-3.8-flash",
          temperature: 0.4,
          max_tokens: 1400,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!response.ok) throw new Error(`Gateway responded ${response.status}`);
      const payload = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = payload.choices?.[0]?.message?.content;
      if (!content) throw new Error("Empty model response");

      const parsed = JSON.parse(content) as {
        summary?: string;
        matches?: { serviceId?: string; why?: string; fit?: number }[];
        nextSteps?: string[];
      };

      const byId = new Map(candidates.map((c) => [c.id, c]));
      const matches: AdvisedService[] = (parsed.matches ?? [])
        .filter((m): m is { serviceId: string; why: string; fit: number } => !!m.serviceId)
        .map((m) => {
          const row = byId.get(m.serviceId);
          if (!row) return null;
          return {
            id: row.id,
            title: row.title,
            department: row.department,
            category: row.category,
            jurisdiction: row.jurisdiction,
            fees: row.fees,
            processingTime: row.processing_time,
            documentsRequired: row.documents_required ?? [],
            why: m.why ?? "Closest match to your description.",
            fit: typeof m.fit === "number" ? Math.max(0, Math.min(100, Math.round(m.fit))) : 70,
          } satisfies AdvisedService;
        })
        .filter((m): m is AdvisedService => m !== null)
        .slice(0, 3);

      if (matches.length === 0) return keywordFallback(scored, candidates);

      return {
        summary: parsed.summary?.trim() || "Here is what fits your situation.",
        nextSteps: (parsed.nextSteps ?? [])
          .filter((s) => typeof s === "string" && s.trim())
          .slice(0, 6),
        matches,
        source: "ai",
      };
    } catch (err) {
      console.error("[advisor] gateway call failed:", err instanceof Error ? err.message : err);
      return keywordFallback(scored, candidates);
    }
  });

function keywordFallback(
  scored: { row: ServiceRow; score: number }[],
  candidates: ServiceRow[],
): AdvisorResult {
  const pool = candidates.length > 0 ? candidates : scored.map((s) => s.row);
  const ranked = scored.filter((s) => s.score > 0).slice(0, 3);
  const fallbackRows = ranked.length > 0 ? ranked.map((s) => s.row) : pool.slice(0, 3);
  return {
    summary:
      "Here are the closest matching services from the SewaNadu catalogue based on your description. Always verify final fees and documents on the official .gov.in portal.",
    nextSteps: [
      "Open the matched service guide and review the required documents and official fee.",
      "Prepare original documents along with clear self-attested copies.",
      "Submit directly on the designated official .gov.in portal or nearest Seva Kendra.",
    ],
    matches: fallbackRows.map((row) => ({
      id: row.id,
      title: row.title,
      department: row.department,
      category: row.category,
      jurisdiction: row.jurisdiction,
      fees: row.fees,
      processingTime: row.processing_time,
      documentsRequired: row.documents_required ?? [],
      why: "Matched keywords from your situation against SewaNadu's local catalogue.",
      fit: 65,
    })),
    source: "keyword",
  };
}
