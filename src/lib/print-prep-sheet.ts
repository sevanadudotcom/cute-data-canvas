import { ESevaService } from "../types";

export interface PrepSheetDocumentRow {
  name: string;
  checked: boolean;
  categoryLabel: string;
  tip: string;
  isDigiLocker?: boolean;
}

export interface PrintPrepSheetOptions {
  service: ESevaService;
  language: string;
  mode: "checklist" | "dossier";
  caseTypeLabel?: string;
  documents: PrepSheetDocumentRow[];
  updateDocuments?: string[];
  designatedOffice?: string;
  helpline?: string;
  steps?: string[];
  portalLinks?: Array<{ label: string; url: string }>;
  selectedStateLabel?: string;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  styles?: Partial<CSSStyleDeclaration>,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (styles) {
    Object.assign(node.style, styles);
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

export function printCitizenPrepSheet(opts: PrintPrepSheetOptions): boolean {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return false;
  }

  const isHi = opts.language === "hi";
  const existing = document.getElementById("sewanadu-print-root");
  if (existing) {
    existing.remove();
  }

  const root = el("div", {
    fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    color: "#0f172a",
    backgroundColor: "#ffffff",
    padding: "16px 8px",
    lineHeight: "1.45",
    maxWidth: "820px",
    margin: "0 auto",
  });
  root.id = "sewanadu-print-root";

  // Header
  const header = el("div", {
    borderBottom: "3px solid #E85D04",
    paddingBottom: "12px",
    marginBottom: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "16px",
  });

  const leftHead = el("div");
  const tag = el(
    "div",
    {
      fontSize: "10px",
      fontWeight: "800",
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      color: "#C84700",
      marginBottom: "4px",
    },
    opts.mode === "dossier"
      ? isHi
        ? "SewaNadu • पूर्ण सेवा डोजियर एवं तैयारी पत्र"
        : "SEWANADU • COMPLETE SERVICE DOSSIER & CSC PREP SHEET"
      : isHi
        ? "SewaNadu • CSC / ई-सेवा दस्तावेज़ तैयारी पत्र"
        : "SEWANADU • CITIZEN DOCUMENT PREP SHEET (CSC / e-SEVA READY)",
  );
  const title = el(
    "h1",
    {
      fontSize: "20px",
      fontWeight: "800",
      margin: "0 0 4px 0",
      color: "#0f172a",
    },
    opts.service.title,
  );
  const dept = el(
    "div",
    {
      fontSize: "12px",
      color: "#475569",
    },
    opts.service.department,
  );
  leftHead.append(tag, title, dept);

  const rightHead = el("div", {
    textAlign: "right",
    flexShrink: "0",
  });
  const feeText =
    opts.service.fees === 0
      ? isHi
        ? "शुल्क: निःशुल्क (₹0)"
        : "Govt Fee: FREE (₹0)"
      : isHi
        ? `अनुमानित शुल्क: ₹${opts.service.fees}`
        : `Govt Fee: ₹${opts.service.fees}`;
  const feeEl = el(
    "div",
    {
      fontSize: "13px",
      fontWeight: "800",
      color: "#0f172a",
    },
    feeText,
  );
  const slaEl = el(
    "div",
    {
      fontSize: "11px",
      color: "#475569",
      marginTop: "2px",
    },
    `${isHi ? "अवधि" : "Timeline"}: ${opts.service.processingTime}`,
  );
  rightHead.append(feeEl, slaEl);

  if (opts.selectedStateLabel && opts.selectedStateLabel !== "All India") {
    const stateEl = el(
      "div",
      {
        fontSize: "10px",
        fontWeight: "700",
        color: "#0A2E5C",
        marginTop: "4px",
      },
      `${isHi ? "राज्य/केंद्रशासित प्रदेश" : "State/UT"}: ${opts.selectedStateLabel}`,
    );
    rightHead.appendChild(stateEl);
  }

  header.append(leftHead, rightHead);
  root.appendChild(header);

  // Quick Metadata Strip (when available)
  if (opts.designatedOffice || opts.helpline || opts.service.contact?.website) {
    const metaGrid = el("div", {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "10px",
      marginBottom: "16px",
    });

    if (opts.designatedOffice) {
      const box = el("div", {
        border: "1px solid #cbd5e1",
        borderRadius: "6px",
        padding: "8px 10px",
        backgroundColor: "#f8fafc",
      });
      box.append(
        el(
          "div",
          { fontSize: "9px", fontWeight: "700", textTransform: "uppercase", color: "#64748b" },
          isHi ? "निर्धारित अधिकारी / केंद्र" : "Designated Office / Kendra",
        ),
        el(
          "div",
          { fontSize: "11px", fontWeight: "700", color: "#0f172a", marginTop: "2px" },
          opts.designatedOffice,
        ),
      );
      metaGrid.appendChild(box);
    }

    const contactParts = [
      opts.helpline ? `${isHi ? "हेल्पलाइन" : "Helpline"}: ${opts.helpline}` : null,
      opts.service.contact?.website ? `Portal: ${opts.service.contact.website}` : null,
    ].filter(Boolean) as string[];

    if (contactParts.length > 0) {
      const box = el("div", {
        border: "1px solid #cbd5e1",
        borderRadius: "6px",
        padding: "8px 10px",
        backgroundColor: "#f8fafc",
      });
      box.append(
        el(
          "div",
          { fontSize: "9px", fontWeight: "700", textTransform: "uppercase", color: "#64748b" },
          isHi ? "सहायता एवं आधिकारिक पोर्टल" : "Official Helpline & Portal",
        ),
        el(
          "div",
          { fontSize: "11px", fontWeight: "700", color: "#0f172a", marginTop: "2px" },
          contactParts.join(" • "),
        ),
      );
      metaGrid.appendChild(box);
    }

    root.appendChild(metaGrid);
  }

  // Readiness Progress Bar
  const total = opts.documents.length;
  const ready = opts.documents.filter((d) => d.checked).length;
  const pct = total > 0 ? Math.round((ready / total) * 100) : 0;

  const progressBox = el("div", {
    border: "1px solid #cbd5e1",
    borderRadius: "6px",
    padding: "10px 12px",
    marginBottom: "16px",
    backgroundColor: "#f8fafc",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontSize: "12px",
  });
  const casePrefix = opts.caseTypeLabel ? `[${opts.caseTypeLabel}] ` : "";
  progressBox.append(
    el(
      "strong",
      { color: "#0f172a" },
      `${casePrefix}${
        isHi
          ? `तैयारी स्थिति: ${total} में से ${ready} दस्तावेज़ तैयार (${pct}%)`
          : `Document Readiness: ${ready} of ${total} Collected (${pct}%)`
      }`,
    ),
    el(
      "span",
      { fontSize: "10px", color: "#475569" },
      isHi ? "मूल प्रति एवं रंगीन स्कैन (PDF/JPG < 2MB) साथ रखें" : "Keep physical originals + < 2MB scans",
    ),
  );
  root.appendChild(progressBox);

  // Documents Table
  const secTitle = el(
    "h2",
    {
      fontSize: "12px",
      fontWeight: "800",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      borderBottom: "1px solid #cbd5e1",
      paddingBottom: "5px",
      margin: "0 0 8px 0",
    },
    isHi ? "अनिवार्य दस्तावेज़ चेकलिस्ट" : "Required Documents Checklist",
  );
  root.appendChild(secTitle);

  const table = el("table", {
    width: "100%",
    borderCollapse: "collapse",
    marginBottom: "18px",
    fontSize: "12px",
  });

  const thead = el("thead");
  const headRow = el("tr", { backgroundColor: "#f1f5f9", textAlign: "left" });
  [
    isHi ? "स्थिति" : "Check",
    isHi ? "आवश्यक दस्तावेज़ एवं निर्देश" : "Required Document & Counter Tip",
    isHi ? "अवस्था" : "Status",
  ].forEach((colLabel, i) => {
    const th = el(
      "th",
      {
        padding: "7px 8px",
        fontSize: "10px",
        fontWeight: "800",
        textTransform: "uppercase",
        borderBottom: "1px solid #cbd5e1",
        textAlign: i === 2 ? "right" : i === 0 ? "center" : "left",
        width: i === 0 ? "48px" : i === 2 ? "115px" : "auto",
      },
      colLabel,
    );
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  table.appendChild(thead);

  const tbody = el("tbody");
  opts.documents.forEach((doc, idx) => {
    const tr = el("tr", { borderBottom: "1px solid #e2e8f0", breakInside: "avoid" });

    const tdCheck = el(
      "td",
      {
        padding: "8px",
        textAlign: "center",
        fontSize: "15px",
        fontWeight: "700",
        verticalAlign: "top",
      },
      doc.checked ? "☑" : "☐",
    );

    const tdInfo = el("td", { padding: "8px", verticalAlign: "top" });
    const nameRow = el(
      "div",
      {
        fontWeight: "700",
        fontSize: "12.5px",
        color: doc.checked ? "#047857" : "#0f172a",
      },
      `${idx + 1}. ${doc.name}${doc.isDigiLocker ? " [DigiLocker]" : ""}`,
    );
    const tipRow = el(
      "div",
      {
        fontSize: "10.5px",
        color: "#475569",
        marginTop: "2px",
      },
      `${doc.categoryLabel} • ${doc.tip}`,
    );
    tdInfo.append(nameRow, tipRow);

    const tdState = el("td", {
      padding: "8px",
      textAlign: "right",
      verticalAlign: "top",
    });
    const badge = el(
      "span",
      {
        display: "inline-block",
        padding: "2px 6px",
        borderRadius: "4px",
        fontSize: "10px",
        fontWeight: "700",
        border: doc.checked ? "1px solid #86efac" : "1px solid #cbd5e1",
        backgroundColor: doc.checked ? "#dcfce7" : "#f8fafc",
        color: doc.checked ? "#166534" : "#334155",
      },
      doc.checked
        ? isHi
          ? "तैयार"
          : "READY"
        : isHi
          ? "आवश्यक"
          : "NEEDED",
    );
    tdState.appendChild(badge);

    tr.append(tdCheck, tdInfo, tdState);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  root.appendChild(table);

  // Update Documents (when present in dossier mode)
  if (opts.updateDocuments && opts.updateDocuments.length > 0) {
    const updTitle = el(
      "h2",
      {
        fontSize: "12px",
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        borderBottom: "1px solid #cbd5e1",
        paddingBottom: "5px",
        margin: "0 0 8px 0",
      },
      isHi ? "संशोधन / अपडेट हेतु दस्तावेज़" : "Correction & Revision Documents",
    );
    const ul = el("ul", { margin: "0 0 16px 0", paddingLeft: "18px", fontSize: "11.5px" });
    opts.updateDocuments.forEach((item) => {
      ul.appendChild(el("li", { marginBottom: "4px", color: "#334155" }, item));
    });
    root.append(updTitle, ul);
  }

  // Step-by-step Procedure (dossier mode)
  if (opts.steps && opts.steps.length > 0) {
    const stepTitle = el(
      "h2",
      {
        fontSize: "12px",
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        borderBottom: "1px solid #cbd5e1",
        paddingBottom: "5px",
        margin: "0 0 8px 0",
      },
      isHi ? "चरण-दर-चरण आवेदन प्रक्रिया" : "Step-by-Step Filing Procedure",
    );
    const ol = el("ol", { margin: "0 0 16px 0", paddingLeft: "20px", fontSize: "11.5px" });
    opts.steps.forEach((step) => {
      ol.appendChild(el("li", { marginBottom: "5px", color: "#1e293b" }, step));
    });
    root.append(stepTitle, ol);
  }

  // Official Portal Links
  if (opts.portalLinks && opts.portalLinks.length > 0) {
    const linkTitle = el(
      "h2",
      {
        fontSize: "12px",
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: "0.05em",
        borderBottom: "1px solid #cbd5e1",
        paddingBottom: "5px",
        margin: "0 0 8px 0",
      },
      isHi ? "आधिकारिक सरकारी पोर्टल" : "Verified Official Government Portals",
    );
    const ul = el("ul", { margin: "0 0 16px 0", paddingLeft: "18px", fontSize: "11px" });
    opts.portalLinks.forEach((link) => {
      ul.appendChild(el("li", { marginBottom: "3px", color: "#1e293b" }, `${link.label}: ${link.url}`));
    });
    root.append(linkTitle, ul);
  }

  // Footer
  const footer = el(
    "div",
    {
      marginTop: "20px",
      paddingTop: "10px",
      borderTop: "1px dashed #94a3b8",
      fontSize: "10px",
      color: "#475569",
      display: "flex",
      justifyContent: "space-between",
      gap: "12px",
    },
    undefined,
  );
  footer.append(
    el(
      "span",
      undefined,
      isHi
        ? "SewaNadu स्वतंत्र नागरिक मार्गदर्शिका • सत्यापन हेतु मूल दस्तावेज़ साथ रखें।"
        : "SewaNadu Independent Citizen Guide • Carry physical originals to CSC / Seva Kendra.",
    ),
    el("span", undefined, new Date().toLocaleDateString()),
  );
  root.appendChild(footer);

  document.body.appendChild(root);
  document.body.classList.add("printing-prep-sheet");

  const cleanup = () => {
    document.body.classList.remove("printing-prep-sheet");
    const node = document.getElementById("sewanadu-print-root");
    if (node) node.remove();
    window.removeEventListener("afterprint", cleanup);
  };

  window.addEventListener("afterprint", cleanup);
  window.print();
  // Fallback cleanup for browsers/iframes that do not fire afterprint synchronously
  window.setTimeout(cleanup, 60000);
  return true;
}
