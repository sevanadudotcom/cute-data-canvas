import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { BuiltCivicTool } from "@/data/civic-builder";

interface ToolBriefPrintProps {
  tool: BuiltCivicTool | null;
  translatedTitle?: string;
  translatedSummary?: string;
  translatedItems?: string[];
  translatedFeeNote?: string;
  translatedSlaNote?: string;
  checkedMap?: Record<number, boolean>;
  generatedDraft?: string;
  languageLabel?: string;
}

/**
 * Renders a crisp, single-page printable PDF/A4 brief of any Builder Studio tool
 * into #sewanadu-print-root (styled by existing @media print rules in src/styles.css).
 */
export default function ToolBriefPrint({
  tool,
  translatedTitle,
  translatedSummary,
  translatedItems,
  translatedFeeNote,
  translatedSlaNote,
  checkedMap = {},
  generatedDraft,
  languageLabel,
}: ToolBriefPrintProps) {
  const [mountNode, setMountNode] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    let node = document.getElementById("sewanadu-print-root");
    if (!node) {
      node = document.createElement("div");
      node.id = "sewanadu-print-root";
      document.body.appendChild(node);
    }
    setMountNode(node);
  }, []);

  if (!tool || !mountNode) return null;

  const title = translatedTitle || tool.title;
  const summary = translatedSummary || tool.summary;
  const items = translatedItems || tool.checklistItems || [];
  const feeNote = translatedFeeNote || tool.feeNote;
  const slaNote = translatedSlaNote || tool.slaNote;

  const content = (
    <div
      style={{
        fontFamily: "'Public Sans', 'Noto Sans Devanagari', Arial, sans-serif",
        color: "#0f172a",
        backgroundColor: "#ffffff",
        padding: "16px 20px",
        maxWidth: "800px",
        margin: "0 auto",
        lineHeight: 1.5,
      }}
    >
      {/* Tricolor top bar */}
      <div style={{ display: "flex", height: "4px", marginBottom: "18px" }}>
        <div style={{ width: "33.33%", background: "#FF671F" }} />
        <div style={{ width: "33.33%", background: "#E2E8F0" }} />
        <div style={{ width: "33.34%", background: "#046A38" }} />
      </div>

      {/* Header */}
      <div
        style={{
          borderBottom: "2px solid #0A2E5C",
          paddingBottom: "12px",
          marginBottom: "18px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "16px",
        }}
      >
        <div>
          <div style={{ fontSize: "11px", fontWeight: 700, color: "#C84700", textTransform: "uppercase", letterSpacing: "0.06em" }}>
            SewaNadu Civic Builder Studio · Printable Citizen Brief
          </div>
          <h1 style={{ fontSize: "22px", fontWeight: 800, color: "#0A2E5C", margin: "4px 0 2px" }}>
            {title}
          </h1>
          <div style={{ fontSize: "12px", color: "#475569" }}>
            {tool.category} · {tool.jurisdictionName} · For: {tool.targetAudience}
            {languageLabel && languageLabel !== "English" ? ` · Language: ${languageLabel}` : ""}
          </div>
        </div>
        <div style={{ textAlign: "right", fontSize: "11px", color: "#64748b", whiteSpace: "nowrap" }}>
          <div>Prepared: {new Date().toISOString().split("T")[0]}</div>
          <div>Zero-PII Reference</div>
        </div>
      </div>

      {/* Summary */}
      <p style={{ fontSize: "13px", color: "#334155", margin: "0 0 18px" }}>{summary}</p>

      {/* Checklist items */}
      {tool.kind === "checklist" && items.length > 0 && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#0A2E5C", marginBottom: "10px" }}>
            Document &amp; Action Checklist
          </h2>
          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {items.map((item, idx) => (
              <li
                key={`${idx}-${item.slice(0, 10)}`}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: "10px",
                  padding: "8px 10px",
                  borderBottom: "1px solid #e2e8f0",
                  fontSize: "13px",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    width: "14px",
                    height: "14px",
                    border: "1.5px solid #0A2E5C",
                    borderRadius: "2px",
                    textAlign: "center",
                    lineHeight: "12px",
                    fontSize: "11px",
                    fontWeight: 700,
                    marginTop: "2px",
                    flexShrink: 0,
                  }}
                >
                  {checkedMap[idx] ? "✓" : ""}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Template draft */}
      {tool.kind === "template" && generatedDraft && (
        <div style={{ marginBottom: "18px" }}>
          <h2 style={{ fontSize: "14px", fontWeight: 700, color: "#0A2E5C", marginBottom: "8px" }}>
            Prepared Draft (Personal Data Scrubbed)
          </h2>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontFamily: "'JetBrains Mono', 'Public Sans', monospace",
              fontSize: "12px",
              lineHeight: 1.6,
              backgroundColor: "#f8fafc",
              border: "1px solid #cbd5e1",
              borderRadius: "6px",
              padding: "14px",
              margin: 0,
            }}
          >
            {generatedDraft}
          </pre>
        </div>
      )}

      {/* Fee, SLA, and official portal */}
      {(feeNote || slaNote || tool.officialPortalUrl) && (
        <div
          style={{
            backgroundColor: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "6px",
            padding: "12px 14px",
            fontSize: "12px",
            color: "#334155",
            marginBottom: "18px",
          }}
        >
          {feeNote && (
            <div style={{ marginBottom: "4px" }}>
              <strong>Fee Note:</strong> {feeNote}
            </div>
          )}
          {slaNote && (
            <div style={{ marginBottom: "4px" }}>
              <strong>Expected Timeline (SLA):</strong> {slaNote}
            </div>
          )}
          {tool.officialPortalUrl && (
            <div>
              <strong>Official Government Portal:</strong> {tool.officialPortalUrl}
            </div>
          )}
        </div>
      )}

      {/* Footer Disclaimer */}
      <div
        style={{
          borderTop: "1px solid #cbd5e1",
          paddingTop: "10px",
          fontSize: "10.5px",
          color: "#64748b",
          display: "flex",
          justifyContent: "space-between",
          gap: "12px",
        }}
      >
        <span>
          Independent citizen reference brief prepared via SewaNadu (sewanadu.in/build). Verify
          latest rules and submit applications strictly on official .gov.in portals.
        </span>
        <span style={{ whiteSpace: "nowrap" }}>No PII Stored</span>
      </div>
    </div>
  );

  return createPortal(content, mountNode);
}
