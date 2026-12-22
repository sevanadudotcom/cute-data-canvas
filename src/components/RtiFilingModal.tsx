import React, { useState, useMemo } from "react";
import { motion } from "motion/react";
import {
  X,
  Scale,
  Building2,
  FileText,
  Copy,
  Download,
  ExternalLink,
  Sparkles,
  Check,
  Info,
} from "lucide-react";

interface RtiFilingModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  language: string;
  triggerToast: (msg: string, type?: "success" | "info" | "error") => void;
  presentation?: "modal" | "page";
}

const PUBLIC_AUTHORITIES = [
  { id: "dopt", en: "Department of Personnel & Training", hi: "कार्मिक और प्रशिक्षण विभाग" },
  {
    id: "uidai",
    en: "Unique Identification Authority of India (UIDAI)",
    hi: "भारतीय विशिष्ट पहचान प्राधिकरण (UIDAI)",
  },
  { id: "mha", en: "Ministry of Home Affairs", hi: "गृह मंत्रालय" },
  { id: "mor", en: "Ministry of Railways", hi: "रेल मंत्रालय" },
  { id: "mhrd", en: "Ministry of Education (formerly MHRD)", hi: "शिक्षा मंत्रालय" },
  { id: "revenue", en: "Department of Revenue", hi: "राजस्व विभाग" },
  { id: "eci", en: "Election Commission of India (ECI)", hi: "भारत निर्वाचन आयोग" },
];

const SAMPLE_TOPICS = [
  {
    id: "works",
    labelEn: "Road & Civic Works Audit",
    labelHi: "सड़क एवं विकास कार्य व्यय",
    textEn:
      "Kindly provide certified copies of sanctioned budget allocation, contractor work orders, and expenditure audit statements for municipal road repairs in our ward during FY 2025-26.",
    textHi:
      "कृपया वित्तीय वर्ष 2025-26 के दौरान हमारे वार्ड में सड़क मरम्मत कार्यों के लिए स्वीकृत बजट, कार्यादेश और व्यय ऑडिट विवरण की प्रमाणित प्रति उपलब्ध करवाएं।",
  },
  {
    id: "scheme",
    labelEn: "Welfare Scheme Disbursal",
    labelHi: "कल्याणकारी योजना आवंटन",
    textEn:
      "Kindly furnish district-wise number of applications received, approved, and pending beyond the 30-day Citizen Charter timeline under the welfare scheme between April 2025 and March 2026.",
    textHi:
      "कृपया अप्रैल 2025 से मार्च 2026 के बीच कल्याणकारी योजना के अंतर्गत प्राप्त, स्वीकृत और 30-दिन की समय-सीमा से अधिक लंबित आवेदनों की जिला-वार संख्या उपलब्ध करवाएं।",
  },
  {
    id: "office",
    labelEn: "Public Office Grievance SLA",
    labelHi: "लोक शिकायत निपटान समय-सीमा",
    textEn:
      "Kindly provide the official Citizen Charter SLA timeline, designated Public Information Officer (PIO) details, and inspection register summary for public counters in the tehsil office.",
    textHi:
      "कृपया तहसील कार्यालय के सार्वजनिक काउंटरों के लिए आधिकारिक सिटीजन चार्टर समय-सीमा और नियुक्त लोक सूचना अधिकारी (PIO) का पदनाम विवरण उपलब्ध करवाएं।",
  },
];

export default function RtiFilingModal({
  isOpen,
  onClose,
  language,
  triggerToast,
  presentation = "modal",
}: RtiFilingModalProps) {
  const [auth, setAuth] = useState("dopt");
  const [query, setQuery] = useState("");
  const [isBplExempt, setIsBplExempt] = useState(false);
  const [copied, setCopied] = useState(false);

  const isHi = language === "hi";
  const selectedAuthority = PUBLIC_AUTHORITIES.find((p) => p.id === auth) || PUBLIC_AUTHORITIES[0];
  const authorityLabel = isHi ? selectedAuthority.hi : selectedAuthority.en;

  const draftText = useMemo(() => {
    const queryBody =
      query.trim() ||
      (isHi
        ? "[यहाँ अपना स्पष्ट सूचना अनुरोध लिखें — केवल रिकॉर्ड, दस्तावेज या तिथियों की जानकारी मांगें]"
        : "[Insert your specific Section 6(1) information request here — ask for recorded documents, certified copies, or inspection]");

    const feeLine = isBplExempt
      ? isHi
        ? "शुल्क श्रेणी: BPL छूट (धारा 7(5) के अंतर्गत ₹0 — आधिकारिक पोर्टल पर बीपीएल प्रमाण संलग्न करें)"
        : "Fee Category: BPL Exempt under Section 7(5) of RTI Act, 2005 (₹0 — attach BPL proof on official portal)"
      : isHi
        ? "शुल्क श्रेणी: मानक ₹10 वैधानिक आवेदन शुल्क (आधिकारिक पोर्टल पर भुगतान करें)"
        : "Fee Category: Standard ₹10 Statutory Fee (pay directly on rtionline.gov.in)";

    return `To,
The Central / State Public Information Officer (PIO),
${authorityLabel}

Subject: Application under Section 6(1) of the Right to Information Act, 2005

Respected Sir / Madam,

Kindly provide the following information under the Right to Information Act, 2005:

${queryBody}

${feeLine}

Applicant Details (Fill directly on the official portal or printed form — not stored by SewaNadu):
Name: [Your Full Name]
Postal Address: [Your Postal Address with PIN Code]
Contact Email / Mobile: [Your Contact Details]
Date: [DD/MM/YYYY]`;
  }, [authorityLabel, isBplExempt, isHi, query]);

  if (presentation === "modal" && !isOpen) return null;

  const handleCopyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      triggerToast(
        isHi ? "RTI ड्राफ्ट क्लिपबोर्ड पर कॉपी किया गया!" : "RTI draft template copied to clipboard!",
        "success",
      );
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      triggerToast(isHi ? "कॉपी करने में त्रुटि।" : "Unable to copy automatically.", "error");
    }
  };

  const handleDownloadDraft = () => {
    const blob = new Blob([draftText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RTI_Draft_Template_${selectedAuthority.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    triggerToast(
      isHi ? "RTI ड्राफ्ट (.txt) डाउनलोड किया गया।" : "Blank RTI draft (.txt) downloaded.",
      "success",
    );
  };

  return (
    <div
      className={
        presentation === "modal"
          ? "fixed inset-0 z-[99999] flex items-center justify-center bg-charcoal-900/80 p-4 backdrop-blur-sm"
          : "w-full"
      }
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={
          presentation === "modal"
            ? "flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-border-subtle bg-brand-cream-card shadow-2xl"
            : "flex w-full flex-col overflow-hidden rounded-lg border border-border-subtle bg-brand-cream-card shadow-sm"
        }
        id="rti-filing-modal-container"
      >
        {/* Header */}
        <div className="p-5 border-b border-border-subtle flex items-center justify-between bg-brand-cream-dark/45 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-amber-500/10 rounded-xl">
              <Scale className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono font-extrabold tracking-wider bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded uppercase">
                  {isHi ? "सूचना का अधिकार" : "RTI Draft Builder"}
                </span>
                <span className="text-[9px] font-mono tabular-nums text-charcoal-400">Section 6(1)</span>
              </div>
              <h3 className="font-display font-bold text-sm text-charcoal-900 mt-0.5">
                {isHi
                  ? "निःशुल्क RTI प्रारूप मार्गदर्शक (बिना लॉगिन)"
                  : "Zero-Data RTI Draft Template Builder"}
              </h3>
            </div>
          </div>
          {presentation === "modal" && onClose && (
            <button
              onClick={onClose}
              aria-label={isHi ? "बंद करें" : "Close RTI draft builder"}
              className="p-1.5 hover:bg-brand-cream-dark rounded-full transition cursor-pointer text-charcoal-400 hover:text-charcoal-900 border-0 bg-transparent"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Workspace */}
        <div
          className={
            presentation === "modal"
              ? "flex-1 space-y-5 overflow-y-auto p-6"
              : "space-y-5 p-5 sm:p-7"
          }
        >
          {/* Privacy Assurance Banner */}
          <div className="p-3.5 bg-amber-500/8 border border-amber-500/20 rounded-2xl flex gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed text-amber-900 dark:text-amber-300">
              {isHi
                ? "यह टूल कोई नाम, ईमेल, मोबाइल, BPL कार्ड संख्या या भुगतान जानकारी नहीं लेता और न ही सहेजता है। यहाँ तैयार ड्राफ्ट को कॉपी करके आधिकारिक rtionline.gov.in पोर्टल पर उपयोग करें।"
                : "No name, email, phone, card number, or payment details are collected or stored here. Build a clean Section 6(1) RTI template below, then submit directly on the official rtionline.gov.in portal."}
            </div>
          </div>

          {/* Authority & Fee Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[10px] font-bold uppercase text-charcoal-500 font-mono tracking-wider">
                {isHi ? "लोक प्राधिकारी (Public Authority)" : "Public Authority"}
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-400" />
                <select
                  value={auth}
                  onChange={(e) => setAuth(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-xs font-sans border border-border-subtle rounded-xl bg-brand-cream-card text-charcoal-900 focus:ring-1 focus:ring-amber-500 outline-none cursor-pointer"
                >
                  {PUBLIC_AUTHORITIES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {isHi ? p.hi : p.en}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2.5 p-3 bg-brand-cream-bg border border-border-subtle rounded-xl cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isBplExempt}
                  onChange={(e) => setIsBplExempt(e.target.checked)}
                  className="w-4 h-4 text-amber-500 border-border-subtle rounded focus:ring-amber-500"
                />
                <div>
                  <span className="text-[11px] font-bold text-charcoal-900 block">
                    {isHi ? "BPL शुल्क छूट खंड जोड़ें" : "Include BPL Fee Exemption Note"}
                  </span>
                  <span className="text-[9.5px] text-charcoal-500 block font-normal">
                    {isHi ? "धारा 7(5): ₹10 शुल्क माफी संदर्भ" : "Section 7(5) informational reference"}
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* Sample Non-Personal Query Templates */}
          <div className="space-y-1.5">
            <span className="block text-[10px] font-bold uppercase text-charcoal-500 font-mono tracking-wider">
              {isHi ? "त्वरित नमूना विषय चुनें (वैकल्पिक):" : "Quick Sample Topics (Optional):"}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setQuery(isHi ? topic.textHi : topic.textEn)}
                  className="px-2.5 py-1 bg-brand-cream-bg hover:bg-amber-500/10 border border-border-subtle text-charcoal-700 rounded-lg text-[10px] font-bold transition cursor-pointer"
                >
                  {isHi ? topic.labelHi : topic.labelEn}
                </button>
              ))}
            </div>
          </div>

          {/* Non-personal Information Query */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] font-bold uppercase text-charcoal-500 font-mono tracking-wider">
                {isHi
                  ? "सूचना अनुरोध पाठ (कोई व्यक्तिगत जानकारी न लिखें)"
                  : "Information Request Text (Do not include personal data)"}
              </label>
              <span className="text-[9.5px] font-mono tabular-nums text-charcoal-400">
                {query.length}/1200
              </span>
            </div>
            <div className="relative">
              <FileText className="absolute left-3.5 top-3.5 w-4 h-4 text-charcoal-400" />
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value.slice(0, 1200))}
                rows={3}
                placeholder={
                  isHi
                    ? "केवल सार्वजनिक रिकॉर्ड, बजट या प्रक्रिया से संबंधित प्रश्न लिखें..."
                    : "Describe the public records, dates, or certified copies you want to request..."
                }
                className="w-full pl-10 pr-4 py-2.5 text-xs font-sans border border-border-subtle rounded-xl bg-brand-cream-card text-charcoal-900 placeholder:text-charcoal-400 focus:ring-1 focus:ring-amber-500 outline-none"
              />
            </div>
          </div>

          {/* Generated Blank Template Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase text-charcoal-500 font-mono tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-public-blue" />
                {isHi ? "तैयार RTI प्रारूप पूर्वावलोकन" : "Generated Blank RTI Template"}
              </span>
            </div>
            <pre className="p-3.5 bg-brand-cream-bg border border-border-subtle rounded-xl text-[11px] font-mono text-charcoal-800 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {draftText}
            </pre>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleCopyDraft}
              className="py-2.5 px-4 rounded-xl border border-border-subtle bg-brand-cream-card hover:bg-brand-cream-dark text-charcoal-900 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{isHi ? "प्रारूप कॉपी करें" : "Copy Template"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadDraft}
              className="py-2.5 px-4 rounded-xl border border-border-subtle bg-brand-cream-card hover:bg-brand-cream-dark text-charcoal-900 font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isHi ? "TXT डाउनलोड करें" : "Download (.txt)"}</span>
            </button>

            <a
              href="https://rtionline.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2.5 px-4 rounded-xl font-display font-bold text-xs text-neutral-950 bg-amber-500 hover:bg-amber-400 shadow-sm transition flex items-center justify-center gap-1.5"
            >
              <span>{isHi ? "rtionline.gov.in खोलें" : "File on rtionline.gov.in"}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
