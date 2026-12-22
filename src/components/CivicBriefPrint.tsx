import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { CivicNeed } from "@/data/civic-ecosystem";
import type { CivicStrings } from "@/data/civic-i18n";

interface CivicBriefPrintProps {
  need: CivicNeed | null;
  strings: CivicStrings;
}

/**
 * Renders a crisp, single-page white/navy Civic Issue / Gram Sabha representation brief
 * into #sewanadu-print-root (styled by existing @media print rules in src/styles.css).
 * Strictly zero-PII and zero-affiliation notice included.
 */
export default function CivicBriefPrint({ need, strings }: CivicBriefPrintProps) {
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

  if (!need || !mountNode) return null;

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
      {/* Top tricolor hairline */}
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
          <div
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#B45309",
              textTransform: "uppercase",
              marginBottom: "4px",
            }}
          >
            {strings.briefHeaderTag}
          </div>
          <h1
            style={{
              fontSize: "22px",
              fontWeight: 800,
              color: "#0A2E5C",
              margin: "0 0 4px 0",
            }}
          >
            {strings.briefTitle}
          </h1>
          <p style={{ fontSize: "11px", color: "#475569", margin: 0 }}>
            {strings.briefSubNote}
          </p>
        </div>
        <div style={{ textAlign: "right", fontSize: "11px", color: "#334155", whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 700, color: "#0A2E5C" }}>SewaNadu</div>
          <div>{strings.briefDate}: {need.createdAt}</div>
        </div>
      </div>

      {/* Summary Metadata Grid */}
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          fontSize: "12px",
          marginBottom: "18px",
          border: "1px solid #cbd5e1",
        }}
      >
        <tbody>
          <tr>
            <td style={{ padding: "8px 10px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1", width: "28%" }}>
              {strings.briefIssue}
            </td>
            <td style={{ padding: "8px 10px", fontWeight: 700, border: "1px solid #cbd5e1", color: "#0A2E5C" }}>
              {need.title}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 10px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
              {strings.briefLocation}
            </td>
            <td style={{ padding: "8px 10px", border: "1px solid #cbd5e1" }}>
              {need.locality} — {need.jurisdictionName}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 10px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
              {strings.briefSector}
            </td>
            <td style={{ padding: "8px 10px", border: "1px solid #cbd5e1" }}>
              {strings.sectors[need.sector]}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 10px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
              {strings.briefTier}
            </td>
            <td style={{ padding: "8px 10px", border: "1px solid #cbd5e1" }}>
              {strings.tiers[need.responsibleTier]}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 10px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
              {strings.briefAuthority}
            </td>
            <td style={{ padding: "8px 10px", border: "1px solid #cbd5e1" }}>
              {need.responsibleAuthority}
            </td>
          </tr>
          <tr>
            <td style={{ padding: "8px 10px", fontWeight: 700, background: "#f8fafc", border: "1px solid #cbd5e1" }}>
              {strings.briefSla}
            </td>
            <td style={{ padding: "8px 10px", border: "1px solid #cbd5e1" }}>
              {need.statutorySla}
            </td>
          </tr>
        </tbody>
      </table>

      {/* Section 1: Ground Reality */}
      <div style={{ marginBottom: "16px" }}>
        <h2 style={{ fontSize: "13px", fontWeight: 700, color: "#0A2E5C", borderBottom: "1px solid #e2e8f0", paddingBottom: "4px", marginBottom: "8px" }}>
          {strings.briefDescHeading}
        </h2>
        <p style={{ fontSize: "12px", color: "#1e293b", margin: 0 }}>{need.description}</p>
        <p style={{ fontSize: "11px", color: "#475569", marginTop: "6px", marginBottom: 0 }}>
          Community confirmations recorded on device: <strong>{need.confirmations}</strong> · Grouped local reports: <strong>{need.groupedReports}</strong>
        </p>
      </div>

      {/* Section 2: Action Plan */}
      <div style={{ marginBottom: "16px" }}>
        <h2 style={{ fontSize: "13px", fontWeight: 700, color: "#0A2E5C", borderBottom: "1px solid #e2e8f0", paddingBottom: "4px", marginBottom: "8px" }}>
          {strings.briefPlanHeading}
        </h2>
        <p style={{ fontSize: "12px", color: "#1e293b", margin: 0 }}>
          {need.actionPlan || "Inspect site, publish repair estimate/schedule, and share resolution confirmation."}
        </p>
      </div>

      {/* Section 3: Submission Checklist */}
      <div style={{ marginBottom: "16px", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "6px", padding: "12px 14px" }}>
        <h2 style={{ fontSize: "12px", fontWeight: 700, color: "#0A2E5C", margin: "0 0 8px 0" }}>
          {strings.briefChecklistHeading}
        </h2>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "11.5px", color: "#1e293b" }}>
          {strings.briefChecklistItems.map((item, idx) => (
            <li key={idx} style={{ display: "flex", alignItems: "flex-start", gap: "8px", marginBottom: idx === 3 ? 0 : "5px" }}>
              <span
                style={{
                  display: "inline-block",
                  width: "12px",
                  height: "12px",
                  border: "1.5px solid #0A2E5C",
                  borderRadius: "2px",
                  flexShrink: 0,
                  marginTop: "2px",
                }}
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Official Portal Box */}
      <div style={{ border: "1px solid #0A2E5C", borderRadius: "6px", padding: "10px 14px", marginBottom: "18px", fontSize: "11.5px" }}>
        <div style={{ fontWeight: 700, color: "#0A2E5C", marginBottom: "2px" }}>
          {strings.briefPortalHeading}
        </div>
        <div>
          <strong>{need.officialPortalName}:</strong> {need.officialPortalUrl}
        </div>
        <div style={{ color: "#475569", marginTop: "2px" }}>
          Central CPGRAMS Escalation: https://pgportal.gov.in/ · RTI Act 2005 Online: https://rtionline.gov.in/
        </div>
      </div>

      {/* Handover acknowledgement line */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: "24px", marginTop: "24px", fontSize: "11px", color: "#334155" }}>
        <div style={{ flex: 1, borderTop: "1px solid #94a3b8", paddingTop: "6px" }}>
          Office Diary / Acknowledgement / ARN No.
        </div>
        <div style={{ flex: 1, borderTop: "1px solid #94a3b8", paddingTop: "6px" }}>
          Date Received &amp; Statutory Due Date
        </div>
      </div>

      {/* Disclaimer Footer */}
      <div
        style={{
          marginTop: "20px",
          paddingTop: "10px",
          borderTop: "1px solid #cbd5e1",
          fontSize: "10px",
          color: "#64748b",
        }}
      >
        {strings.briefDisclaimer}
      </div>
    </div>
  );

  return createPortal(content, mountNode);
}
