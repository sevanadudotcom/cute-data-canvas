import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  UserCheck,
  ExternalLink,
  HelpCircle,
} from "lucide-react";

interface StatusCheckModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  language: string;
  triggerToast: (msg: string, type?: "success" | "info" | "error") => void;
  presentation?: "modal" | "page";
}

interface ApplicationStatus {
  ref: string;
  title: string;
  department: string;
  category: "RTI" | "CERTIFICATE" | "SUBSIDY";
  progressPercent: number;
  currentMilestoneIndex: number;
  officialPortalUrl: string;
  officialPortalLabel: string;
  stages: {
    titleEn: string;
    titleHi: string;
    descEn: string;
    descHi: string;
    completed: boolean;
    roleEn?: string;
    roleHi?: string;
  }[];
}

const SAMPLE_WORKFLOWS: Record<string, ApplicationStatus> = {
  "SEWA-REVENUE-WALKTHROUGH": {
    ref: "SAMPLE-REVENUE-SLA",
    title: "Caste & Income Certificate",
    department: "State Revenue Administration / e-District Portal",
    category: "CERTIFICATE",
    progressPercent: 50,
    currentMilestoneIndex: 1,
    officialPortalUrl: "https://services.india.gov.in/",
    officialPortalLabel: "services.india.gov.in",
    stages: [
      {
        titleEn: "1. Application Submitted on State e-District",
        titleHi: "1. राज्य ई-डिस्ट्रिक्ट पर आवेदन जमा",
        descEn: "Acknowledgement Receipt Number (ARN) is generated directly by the state portal.",
        descHi: "राज्य पोर्टल द्वारा सीधे आवेदन संदर्भ संख्या (ARN) जारी की जाती है।",
        completed: true,
      },
      {
        titleEn: "2. Assigned to Circle Revenue Inspector",
        titleHi: "2. राजस्व निरीक्षक समीक्षा",
        descEn: "SDM/Tehsildar desk routes the file to the regional revenue inspector for verification.",
        descHi: "तहसीलदार डेस्क द्वारा दस्तावेजों की प्रारंभिक जांच के लिए क्षेत्रीय अधिकारी को भेजा जाता है।",
        completed: true,
        roleEn: "Circle Revenue Inspector (State Desk)",
        roleHi: "राजस्व निरीक्षक (तहसील कार्यालय)",
      },
      {
        titleEn: "3. Field Inquiry & Document Verification",
        titleHi: "3. क्षेत्रीय जांच एवं दस्तावेज सत्यापन",
        descEn: "Verification of residence and household eligibility records under state rules.",
        descHi: "राज्य नियमों के तहत निवास और आय विवरण की जांच की जाती है।",
        completed: false,
      },
      {
        titleEn: "4. Digitally Signed Certificate Issued",
        titleHi: "4. डिजिटल हस्ताक्षरित प्रमाण पत्र जारी",
        descEn: "Final certificate becomes downloadable on the issuing state e-District portal.",
        descHi: "अंतिम प्रमाण पत्र संबंधित राज्य ई-डिस्ट्रिक्ट पोर्टल से डाउनलोड किया जा सकता है।",
        completed: false,
      },
    ],
  },
  "SEWA-MORTH-WALKTHROUGH": {
    ref: "SAMPLE-PARIVAHAN-SLA",
    title: "Learner's & Driving Licence (RTO)",
    department: "Ministry of Road Transport and Highways (Parivahan)",
    category: "CERTIFICATE",
    progressPercent: 75,
    currentMilestoneIndex: 2,
    officialPortalUrl: "https://sarathi.parivahan.gov.in/",
    officialPortalLabel: "sarathi.parivahan.gov.in",
    stages: [
      {
        titleEn: "1. Application Registered on Sarathi Parivahan",
        titleHi: "1. सारथी परिवहन पर पंजीकरण",
        descEn: "Application number and fee receipt generated directly on Parivahan Sewa.",
        descHi: "परिवहन सेवा पोर्टल पर आवेदन संख्या और शुल्क रसीद जारी होती है।",
        completed: true,
      },
      {
        titleEn: "2. Document Scrutiny & Medical Self-Declaration",
        titleHi: "2. दस्तावेज एवं फिटनेस स्व-घोषणा जांच",
        descEn: "Age, address proof, and Form 1/1A declaration reviewed by licensing authority.",
        descHi: "आयु, पता प्रमाण और फॉर्म 1/1A घोषणा की लाइसेंसिंग कार्यालय द्वारा जांच।",
        completed: true,
        roleEn: "Regional Transport Office (RTO Desk)",
        roleHi: "क्षेत्रीय परिवहन कार्यालय (RTO)",
      },
      {
        titleEn: "3. Online Learner Test / Driving Slot",
        titleHi: "3. ऑनलाइन परीक्षण / ड्राइविंग टेस्ट स्लॉट",
        descEn: "Applicant completes contactless Aadhaar learner test or scheduled RTO track test.",
        descHi: "आवेदक ऑनलाइन लर्नर टेस्ट या निर्धारित आरटीओ ड्राइविंग परीक्षण पूरा करता है।",
        completed: true,
      },
      {
        titleEn: "4. Licence Approved & Dispatched",
        titleHi: "4. लाइसेंस स्वीकृत और प्रेषित",
        descEn: "Digital licence syncs to official portals and smart card dispatches via Speed Post.",
        descHi: "डिजिटल लाइसेंस जारी होता है तथा स्मार्ट कार्ड डाक द्वारा भेजा जाता है।",
        completed: false,
      },
    ],
  },
  "SEWA-UIDAI-WALKTHROUGH": {
    ref: "SAMPLE-AADHAAR-SLA",
    title: "Aadhaar Demographic / Address Update",
    department: "Unique Identification Authority of India (UIDAI)",
    category: "CERTIFICATE",
    progressPercent: 25,
    currentMilestoneIndex: 0,
    officialPortalUrl: "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus",
    officialPortalLabel: "myaadhaar.uidai.gov.in",
    stages: [
      {
        titleEn: "1. Update Request Submitted (SRN / URN)",
        titleHi: "1. अपडेट अनुरोध दर्ज (SRN / URN)",
        descEn: "Service Request Number (SRN) or Update Request Number (URN) generated on myAadhaar.",
        descHi: "माईआधार पोर्टल या केंद्र पर SRN / URN नंबर प्राप्त होता है।",
        completed: true,
      },
      {
        titleEn: "2. Supporting Proof Document Validation",
        titleHi: "2. सहायक प्रमाण दस्तावेज सत्यापन",
        descEn: "UIDAI backend verifies uploaded PoA/PoI document clarity and matching details.",
        descHi: "UIDAI बैकएंड द्वारा अपलोड किए गए प्रमाण पत्र की स्पष्टता और विवरण की जांच।",
        completed: false,
      },
      {
        titleEn: "3. Quality & Demographic Check",
        titleHi: "3. गुणवत्ता एवं डेटा मिलान जांच",
        descEn: "Automated and manual quality audit checks before committing record update.",
        descHi: "डेटाबेस अद्यतन से पहले गुणवत्ता और मिलान जांच।",
        completed: false,
      },
      {
        titleEn: "4. Updated e-Aadhaar Available",
        titleHi: "4. अद्यतन ई-आधार डाउनलोड के लिए उपलब्ध",
        descEn: "Updated Aadhaar PDF becomes downloadable directly from myaadhaar.uidai.gov.in.",
        descHi: "संशोधित ई-आधार सीधे myaadhaar.uidai.gov.in से डाउनलोड किया जा सकता है।",
        completed: false,
      },
    ],
  },
};

const OFFICIAL_TRACKING_PORTALS = [
  {
    nameEn: "RTI Online Status (Central)",
    nameHi: "केंद्रीय RTI स्थिति जांच",
    url: "https://rtionline.gov.in/request/status.php",
    domain: "rtionline.gov.in",
  },
  {
    nameEn: "myAadhaar Status (SRN / URN)",
    nameHi: "आधार अपडेट स्थिति (SRN / URN)",
    url: "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus",
    domain: "myaadhaar.uidai.gov.in",
  },
  {
    nameEn: "Parivahan Application Status",
    nameHi: "परिवहन लाइसेंस / आरसी स्थिति",
    url: "https://sarathi.parivahan.gov.in/",
    domain: "sarathi.parivahan.gov.in",
  },
  {
    nameEn: "National Services Directory",
    nameHi: "राष्ट्रीय सरकारी सेवा निर्देशिका",
    url: "https://services.india.gov.in/",
    domain: "services.india.gov.in",
  },
];

export default function StatusCheckModal({
  isOpen,
  onClose,
  language,
  triggerToast,
  presentation = "modal",
}: StatusCheckModalProps) {
  const [selectedKey, setSelectedKey] = useState<string>("SEWA-REVENUE-WALKTHROUGH");

  if (presentation === "modal" && !isOpen) return null;

  const isHi = language === "hi";
  const currentApp = SAMPLE_WORKFLOWS[selectedKey];

  const handleSelectSample = (key: string) => {
    setSelectedKey(key);
    triggerToast(
      isHi ? "प्रक्रिया चरण मार्गदर्शिका लोड की गई।" : "Workflow milestone guide loaded.",
      "info",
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
            ? "flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-lg border border-border-subtle bg-brand-cream-card shadow-2xl"
            : "flex w-full flex-col overflow-hidden rounded-lg border border-border-subtle bg-brand-cream-card shadow-sm"
        }
        id="status-check-modal-wrapper"
      >
        {/* Header */}
        <div className="p-5 border-b border-border-subtle flex items-center justify-between bg-brand-cream-dark/45 shrink-0 select-none">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-brand-coral/10 rounded-xl">
              <ClipboardCheck className="w-5 h-5 text-brand-coral-text" />
            </div>
            <div>
              <span className="text-[9px] font-mono font-extrabold tracking-wider bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-300 px-1.5 py-0.5 rounded uppercase">
                {isHi ? "आधिकारिक पोर्टल एवं चरण" : "Official Portals & Milestones"}
              </span>
              <h3 className="font-display font-bold text-sm text-charcoal-900 mt-0.5">
                {isHi
                  ? "आवेदन स्थिति जांच मार्गदर्शक (बिना डेटा संग्रह)"
                  : "Application Tracking Portals & Stage Guide"}
              </h3>
            </div>
          </div>
          {presentation === "modal" && onClose && (
            <button
              onClick={onClose}
              aria-label={isHi ? "बंद करें" : "Close status guide"}
              className="p-1.5 hover:bg-brand-cream-dark rounded-full transition cursor-pointer text-charcoal-400 hover:text-charcoal-900 border-0 bg-transparent"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Content */}
        <div
          className={
            presentation === "modal"
              ? "flex-1 space-y-6 overflow-y-auto p-6"
              : "space-y-6 p-5 sm:p-7"
          }
        >
          {/* Official Portal Directory */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-public-blue shrink-0" />
              <span className="text-[11px] font-bold uppercase text-charcoal-800 font-mono tracking-wider">
                {isHi
                  ? "आधिकारिक सरकारी पोर्टल पर लाइव स्थिति जांचें"
                  : "Check Live Status Directly on Official Government Portals"}
              </span>
            </div>
            <p className="text-[11px] text-charcoal-500 leading-relaxed">
              {isHi
                ? "सेवानाडु कोई आवेदन संदर्भ संख्या, नाम या निजी डेटा एकत्र नहीं करता है। अपनी वास्तविक स्थिति देखने के लिए नीचे दिए गए आधिकारिक सरकारी पोर्टल खोलें:"
                : "SewaNadu does not collect application reference numbers or personal records. Use the verified official .gov.in portals below to track real applications:"}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {OFFICIAL_TRACKING_PORTALS.map((portal) => (
                <a
                  key={portal.url}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-brand-cream-bg hover:bg-brand-cream-dark/70 border border-border-subtle rounded-xl flex items-center justify-between gap-2 transition group"
                >
                  <div>
                    <span className="text-xs font-bold text-charcoal-900 block">
                      {isHi ? portal.nameHi : portal.nameEn}
                    </span>
                    <span className="text-[10px] font-mono text-public-blue">
                      {portal.domain}
                    </span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-charcoal-400 group-hover:text-public-blue shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Workflow Stage Walkthrough Selector */}
          <div className="space-y-3 pt-2 border-t border-border-subtle">
            <span className="font-bold text-xs text-charcoal-800 block">
              {isHi
                ? "सरकारी अनुमोदन चरण समझें (नमूना मार्गदर्शिका):"
                : "Understand Typical Approval Milestones (Sample Guides):"}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {Object.keys(SAMPLE_WORKFLOWS).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectSample(key)}
                  className={`px-3 py-1.5 border rounded-lg font-sans font-bold text-[10.5px] transition cursor-pointer select-none ${
                    selectedKey === key
                      ? "bg-slate-900 border-slate-900 dark:bg-brand-coral dark:border-brand-coral text-white"
                      : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                  }`}
                >
                  {SAMPLE_WORKFLOWS[key].title}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline Walkthrough */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentApp.ref}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="p-4 bg-orange-500/5 dark:bg-orange-500/10 border border-orange-500/15 rounded-2xl flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono uppercase font-black text-brand-coral-text">
                    {isHi ? "उदाहरण कार्यप्रवाह" : "WORKFLOW GUIDE"} • {currentApp.category}
                  </span>
                  <h4 className="font-display font-bold text-sm text-charcoal-900 leading-tight">
                    {currentApp.title}
                  </h4>
                  <p className="text-[10.5px] text-charcoal-500 font-sans">
                    {currentApp.department}
                  </p>
                </div>

                <a
                  href={currentApp.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-cream-card border border-border-subtle text-[10px] font-bold text-public-blue hover:bg-brand-cream-dark transition"
                >
                  <span>{currentApp.officialPortalLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="space-y-4 pt-1">
                <h5 className="text-[10px] font-bold font-mono uppercase tracking-widest text-charcoal-500 border-b border-border-subtle pb-2 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-charcoal-400 shrink-0" />
                  <span>
                    {isHi ? "मानक सत्यापन चरण" : "Standard Verification Stages"}
                  </span>
                </h5>

                <div className="relative pl-6 space-y-5">
                  <div className="absolute left-2.5 top-2.5 bottom-2.5 w-0.5 bg-border-subtle" />

                  {currentApp.stages.map((stage, idx) => {
                    const isActive = idx === currentApp.currentMilestoneIndex;
                    const isComplete = stage.completed;

                    return (
                      <div
                        key={idx}
                        className="relative flex items-start gap-3.5 text-left leading-normal text-xs font-sans"
                      >
                        <div
                          className={`absolute -left-6 w-5 h-5 rounded-full flex items-center justify-center border-2 shrink-0 z-10 transition-colors ${
                            isComplete
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : isActive
                                ? "bg-amber-500 border-amber-500 text-neutral-950"
                                : "bg-brand-cream-card border-border-subtle text-charcoal-400"
                          }`}
                        >
                          {isComplete ? (
                            <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />
                          ) : isActive ? (
                            <div className="w-2 h-2 bg-neutral-950 rounded-full" />
                          ) : (
                            <div className="w-1.5 h-1.5 bg-charcoal-400/50 rounded-full" />
                          )}
                        </div>

                        <div className="flex-1 space-y-0.5">
                          <span className="text-[12.5px] font-extrabold text-charcoal-900 flex items-center gap-1.5">
                            {isHi ? stage.titleHi : stage.titleEn}
                          </span>
                          <p className="text-[10.5px] leading-relaxed text-charcoal-700">
                            {isHi ? stage.descHi : stage.descEn}
                          </p>
                          {(stage.roleEn || stage.roleHi) && (
                            <div className="flex items-center gap-1 pt-1 font-mono text-[9.5px] text-blue-600 dark:text-blue-400">
                              <UserCheck className="w-3 h-3" />
                              <span>{isHi ? stage.roleHi : stage.roleEn}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
