import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  FileText,
  CheckCircle2,
  Clock,
  ShieldCheck,
  HelpCircle,
  MapPin,
  Phone,
  Mail,
  Globe,
  Send,
  Share2,
  CornerDownRight,
  Info,
  ExternalLink,
  Download,
  CreditCard,
  Landmark,
  Users,
  Building,
  AlertTriangle,
  Scroll,
  Bookmark,
  ChevronDown,
  Check,
  MessageSquare,
  Copy,
  RefreshCw,
  Sparkles,
  Wifi,
  WifiOff,
  Database,
  Printer,
  ArrowRight,
} from "lucide-react";
import { ESevaService } from "../types";
import { JURISDICTIONS, officialServicesList } from "../services-data";
import ServiceDocumentChecklist from "./ServiceDocumentChecklist";
import { getApiUrl } from "../lib/api";
import { buildServiceDossierKnowledge } from "@/lib/service-dossier-knowledge";
import { printCitizenPrepSheet } from "@/lib/print-prep-sheet";
import { getJurisdictionName, readPreferredStateId } from "@/lib/state-preference";
import {
  buildServiceShareUrl,
  type DossierSubSection,
} from "@/lib/deep-link";
import { SUPPORTED_LANGUAGES } from "@/LanguageContext";

interface ServiceDossierProps {
  service: ESevaService;
  language: string;
  onBack: () => void;
  triggerToast: (msg: string, type?: "success" | "info" | "error") => void;
  savedServiceIds?: string[];
  onToggleSave?: (serviceId: string) => void;
  onSelectService?: (service: ESevaService) => void;
  initialSubTab?: DossierSubSection;
  subTab?: DossierSubSection;
  onSubTabChange?: (tab: DossierSubSection) => void;
}

const LANGUAGE_NAMES: Record<string, string> = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.code, l.name]),
);

export default function ServiceDossier({
  service,
  language,
  onBack,
  triggerToast,
  savedServiceIds,
  onToggleSave,
  onSelectService,
  initialSubTab = "overview",
  subTab,
  onSubTabChange,
}: ServiceDossierProps) {
  const [localTab, setLocalTab] = useState<DossierSubSection>(subTab ?? initialSubTab);
  const activeTab = subTab !== undefined ? subTab : localTab;

  useEffect(() => {
    if (subTab !== undefined) {
      setLocalTab(subTab);
    }
  }, [subTab]);

  const setActiveTab = (nextTab: DossierSubSection) => {
    setLocalTab(nextTab);
    onSubTabChange?.(nextTab);
  };
  const [pincodeQuery, setPincodeQuery] = useState("");
  const [searchedCenters, setSearchedCenters] = useState<any[]>([]);
  const [selectedCenterId, setSelectedCenterId] = useState<string | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [faqHelpfulVotes, setFaqHelpfulVotes] = useState<Record<number, boolean>>({});

  // Compute 2 related services from the same department
  const relatedServices = useMemo(() => {
    const currentId = service.id;
    const currentDept = (service.department || "").toLowerCase().trim();
    const currentCat = service.category;

    // Extract core tokens from department string (words > 3 chars, excluding generic stop words)
    const stopWords = new Set([
      "department",
      "government",
      "govt",
      "bureau",
      "authority",
      "office",
      "nodal",
      "portal",
      "state",
      "civil",
      "welfare",
      "india",
      "services",
    ]);
    const deptTokens = currentDept
      .replace(/[^a-zA-Z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 3 && !stopWords.has(t.toLowerCase()));

    // 1. Exact department match
    let matches = officialServicesList.filter(
      (s) => s.id !== currentId && (s.department || "").toLowerCase().trim() === currentDept,
    );

    // 2. Partial department match
    if (matches.length < 2) {
      const partialMatches = officialServicesList.filter((s) => {
        if (s.id === currentId || matches.some((m) => m.id === s.id)) return false;
        const otherDept = (s.department || "").toLowerCase();
        return deptTokens.some((token) => otherDept.includes(token));
      });
      matches = [...matches, ...partialMatches];
    }

    // 3. Same category match
    if (matches.length < 2) {
      const categoryMatches = officialServicesList.filter((s) => {
        if (s.id === currentId || matches.some((m) => m.id === s.id)) return false;
        return s.category === currentCat;
      });
      matches = [...matches, ...categoryMatches];
    }

    // 4. Fallback to any other official service
    if (matches.length < 2) {
      const fallbackMatches = officialServicesList.filter(
        (s) => s.id !== currentId && !matches.some((m) => m.id === s.id),
      );
      matches = [...matches, ...fallbackMatches];
    }

    return matches.slice(0, 2);
  }, [service]);

  // On-Demand Translation States
  const [translatedDescription, setTranslatedDescription] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationError, setTranslationError] = useState<string | null>(null);

  // Active step progress tracking
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  // Interactive Checklist for Required Documents
  const [preparedDocs, setPreparedDocs] = useState<Record<string, boolean>>({});

  // Load prepared documents state for this service from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`sewanadu_prepared_docs_${service.id}`);
      if (stored) {
        setPreparedDocs(JSON.parse(stored));
      } else {
        setPreparedDocs({});
      }
    } catch (e) {
      console.error("Failed to load prepared documents", e);
      setPreparedDocs({});
    }
  }, [service.id]);

  // Handle toggling of a document's checklist state
  const handleToggleDoc = (docKey: string, docName: string) => {
    const updated = {
      ...preparedDocs,
      [docKey]: !preparedDocs[docKey],
    };
    setPreparedDocs(updated);
    try {
      localStorage.setItem(`sewanadu_prepared_docs_${service.id}`, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save prepared documents", e);
    }

    if (updated[docKey]) {
      triggerToast(
        language === "hi"
          ? `दस्तावेज चिह्नित: ${docName}`
          : `Document marked as prepared: ${docName}`,
        "success",
      );
    } else {
      triggerToast(
        language === "hi"
          ? `दस्तावेज अचिह्नित: ${docName}`
          : `Document removed from prepared list: ${docName}`,
        "info",
      );
    }
  };

  // Connection & Offline Caching states
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );
  const [isOfflineCached, setIsOfflineCached] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      triggerToast(
        language === "hi"
          ? "कनेक्टिविटी बहाल! आप ऑनलाइन हैं।"
          : "Connection restored! You are online.",
        "success",
      );
    };
    const handleOffline = () => {
      setIsOnline(false);
      triggerToast(
        language === "hi"
          ? "आप ऑफलाइन हैं। ऑफ़लाइन मोड सक्रिय।"
          : "Connection lost! Running in offline mode.",
        "error",
      );
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [language]);

  useEffect(() => {
    try {
      const cachedData = localStorage.getItem("sewanadu_offline_services");
      if (cachedData) {
        const parsed = JSON.parse(cachedData);
        setIsOfflineCached(!!parsed[service.id]);
      } else {
        setIsOfflineCached(false);
      }
    } catch (err) {
      console.error("Error reading offline cache", err);
    }
  }, [service.id]);

  const handleToggleOfflineCache = () => {
    try {
      const cachedData = localStorage.getItem("sewanadu_offline_services") || "{}";
      const parsed = JSON.parse(cachedData);

      if (isOfflineCached) {
        delete parsed[service.id];
        localStorage.setItem("sewanadu_offline_services", JSON.stringify(parsed));
        setIsOfflineCached(false);
        triggerToast(
          language === "hi"
            ? "दस्तावेज ऑफलाइन सहेजे गए से हटा दिया गया।"
            : "Service dossier removed from offline cache.",
          "info",
        );
      } else {
        parsed[service.id] = {
          id: service.id,
          title: service.title,
          description: service.description,
          department: service.department,
          category: service.category,
          processingTime: service.processingTime,
          fees: service.fees,
          documentsRequired: service.documentsRequired,
          launchUrlName: service.launchUrlName,
          savedAt: new Date().toISOString(),
        };
        localStorage.setItem("sewanadu_offline_services", JSON.stringify(parsed));
        setIsOfflineCached(true);
        triggerToast(
          language === "hi"
            ? "दस्तावेज ऑफलाइन उपयोग के लिए सफलतापूर्वक सहेज लिया गया!"
            : "Dossier checklist saved successfully for offline use!",
          "success",
        );
      }
    } catch (err) {
      console.error("Error toggling offline cache", err);
      triggerToast(
        language === "hi"
          ? "ऑफ़लाइन सहेजने में विफल। कृपया पुनः प्रयास करें।"
          : "Failed to save offline. Please try again.",
        "error",
      );
    }
  };

  useEffect(() => {
    setTranslatedDescription(null);
    setTranslationError(null);
    setCurrentStepIndex(0);
  }, [service.id]);

  const handleTranslateDescription = async () => {
    if (isTranslating) return;
    setIsTranslating(true);
    setTranslationError(null);

    const targetLang = LANGUAGE_NAMES[language] || "English";

    try {
      const resp = await fetch(getApiUrl("/api/eseva/translate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: service.description,
          targetLanguage: targetLang,
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        setTranslatedDescription(data.translatedText);
        triggerToast(
          language === "hi"
            ? "विवरण का अनुवाद सफलतापूर्वक किया गया!"
            : `Description translated to ${targetLang} successfully!`,
          "success",
        );
      } else {
        throw new Error("Translation failed");
      }
    } catch (err: any) {
      console.error("Translation error:", err);
      setTranslationError(err.message || "Failed to translate");
      triggerToast(
        language === "hi"
          ? "अनुवाद विफल रहा। कृपया पुनः प्रयास करें।"
          : "Translation failed. Please try again shortly.",
        "error",
      );
    } finally {
      setIsTranslating(false);
    }
  };

  // Google Search Grounding Verification States
  const [isVerifying, setIsVerifying] = useState(false);
  const [liveVerificationResult, setLiveVerificationResult] = useState<string | null>(null);
  const [liveSources, setLiveSources] = useState<{ title: string; url: string }[] | null>(null);

  const handleVerifyLive = async () => {
    setIsVerifying(true);
    setLiveVerificationResult(null);
    setLiveSources(null);

    const targetLang = LANGUAGE_NAMES[language] || "English";
    const prompt = `Search for the absolute latest 2026 official Indian government rules, guidelines, documents required, and current fees for the service: "${service.title}" of department "${service.department}". Provide a crisp, structured summary with bullet points in ${targetLang}. Highlight if there are any specific 2026 updates, policy changes, or state-specific amendments. Be very concise, under 180 words.`;

    try {
      const resp = await fetch(getApiUrl("/api/eseva/chatbot"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", text: prompt }],
          language,
          useSearch: true,
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        setLiveVerificationResult(data.text);
        setLiveSources(data.sources || []);
        triggerToast(
          language === "hi"
            ? "गूगल सर्च द्वारा लाइव डेटा सफलतापूर्वक सत्यापित किया गया!"
            : "Successfully verified live data via Google Search Grounding!",
          "success",
        );
      } else {
        throw new Error("Failed response");
      }
    } catch (err) {
      console.error(err);
      triggerToast(
        language === "hi"
          ? "सत्यापन में विफल। कृपया पुनः प्रयास करें।"
          : "Verification failed. Please try again shortly.",
        "error",
      );
    } finally {
      setIsVerifying(false);
    }
  };

  // Active sync with main app eseva_checked_docs readiness checklist
  const [checkedDocs, setCheckedDocs] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("eseva_checked_docs");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleToggleDocCheckbox = (docName: string) => {
    const key = `${service.id}-${docName}`;
    setCheckedDocs((prev) => {
      const willBeChecked = !prev[key];
      const updated = { ...prev, [key]: willBeChecked };
      try {
        localStorage.setItem("eseva_checked_docs", JSON.stringify(updated));
      } catch (e) {
        console.warn("Storage write failed", e);
      }

      const cleanDocName = docName.replace(/^revision-/, "");
      if (willBeChecked) {
        triggerToast(
          language === "hi"
            ? `दस्तावेज चिह्नित: ${cleanDocName}`
            : `Document marked as ready: ${cleanDocName}`,
          "success",
        );
      } else {
        triggerToast(
          language === "hi"
            ? `दस्तावेज अचिह्नित: ${cleanDocName}`
            : `Document unmarked: ${cleanDocName}`,
          "info",
        );
      }

      return updated;
    });
  };

  const handleBulkSetDocs = (serviceId: string, docNames: string[], status: boolean) => {
    setCheckedDocs((prev) => {
      const updated = { ...prev };
      docNames.forEach((name) => {
        updated[`${serviceId}-${name}`] = status;
      });
      try {
        localStorage.setItem("eseva_checked_docs", JSON.stringify(updated));
      } catch (e) {
        console.warn("Storage write failed", e);
      }
      return updated;
    });
  };

  const checkedCountInDossier = useMemo(() => {
    return service.documentsRequired.reduce((count, doc) => {
      return count + (checkedDocs[`${service.id}-${doc}`] ? 1 : 0);
    }, 0);
  }, [checkedDocs, service]);

  const percentReadyInDossier = useMemo(() => {
    const len = service.documentsRequired.length;
    if (len === 0) return 0;
    return Math.round((checkedCountInDossier / len) * 100);
  }, [checkedCountInDossier, service]);

  // Dynamically computed top 3 most relevant FAQs related to this specific service
  const top3RelevantFaqs = useMemo(() => {
    const sId = (service.id || "").toLowerCase();
    const sTitle = (service.title || "").toLowerCase();
    const sDept = (service.department || "").toLowerCase();
    const isHi = language === "hi";

    // 1. Aadhaar / UIDAI
    if (sId.includes("uidai") || sId.includes("aadhaar") || sTitle.includes("aadhaar")) {
      return [
        {
          rank: "#1 Most Asked",
          tag: isHi ? "समय-सीमा (SLA)" : "Processing SLA & Status",
          q: isHi
            ? "आधार विवरण (नाम, पता, जन्मतिथि या मोबाइल नंबर) सुधरने में कितना समय लगता है?"
            : "How long does an Aadhaar demographic or mobile update take?",
          a: isHi
            ? "नाम, पता एवं जन्मतिथि जैसे जनसांख्यिकी सुधार 5 से 15 कार्य दिवसों में पूर्ण हो जाते हैं। बायोमेट्रिक अपडेट में यूआईडीएआई (UIDAI) द्वारा 30 दिनों का समय लग सकता है। आप अपने 14-अंकीय URN संख्या से लाइव स्टेटस ट्रैक कर सकते हैं।"
            : "Demographic updates (name, address, DOB) are processed within 5–15 working days. Biometric and mobile linking updates may take up to 30 days. You can track status using your 14-digit URN.",
        },
        {
          rank: "#2 Center Verification",
          tag: isHi ? "केंद्र उपस्थिति" : "In-Person Center Visit",
          q: isHi
            ? "क्या बायोमेट्रिक्स या मोबाइल नंबर लिंक कराने के लिए आधार केंद्र जाना अनिवार्य है?"
            : "Is physical center visit mandatory for biometrics or mobile linking?",
          a: isHi
            ? "हाँ, सुरक्षा कारणों एवं लाइव उंगलियों/आंखों के स्कैन कैप्चर करने हेतु अधिकृत आधार सेवा केंद्र (ASK) या ई-सेवा केंद्र पर व्यक्तिगत उपस्थिति अनिवार्य है। यह सुविधा ऑनलाइन उपलब्ध नहीं है।"
            : "Yes. Biometric updates (iris/fingerprints) and mobile number linking require live physical authentication at an authorized Aadhaar Seva Kendra (ASK) or CSC desk for security reasons.",
        },
        {
          rank: "#3 Legal Validity",
          tag: isHi ? "कानूनी मान्यता" : "e-Aadhaar & DigiLocker",
          q: isHi
            ? "क्या डाउनलोड किया गया ई-आधार या डिजीलॉकर कॉपी मूल कार्ड जितना ही मान्य है?"
            : "Is downloaded e-Aadhaar or DigiLocker copy legally equal to the physical card?",
          a: isHi
            ? "हाँ, आधार अधिनियम 2016 की धारा 4(3) के अनुसार पोर्टल से डाउनलोड किया गया ई-आधार या डिजीलॉकर ई-केवाईसी दस्तावेज़ मूल प्लास्टिक कार्ड के समान ही संपूर्ण भारत में कानूनी रूप से मान्य है।"
            : "Yes. Under Section 4(3) of the Aadhaar Act 2016, a downloaded e-Aadhaar or DigiLocker verified copy holds equal legal validity across all government and private institutions in India.",
        },
      ];
    }

    // 2. PAN / Income Tax
    if (
      sId.includes("pan") ||
      sTitle.includes("pan") ||
      sDept.includes("income tax") ||
      sId.includes("nsdl")
    ) {
      return [
        {
          rank: "#1 Most Asked",
          tag: isHi ? "कानूनी नियम" : "Compliance & Penalty",
          q: isHi
            ? "क्या एक से अधिक पैन (PAN) कार्ड रखना अवैध है और इस पर क्या जुर्माना है?"
            : "Is possessing more than one physical PAN card illegal and penalized?",
          a: isHi
            ? "हाँ, आयकर अधिनियम की धारा 272B के तहत एक से अधिक पैन कार्ड रखना सख्त गैर-कानूनी है। पकड़े जाने पर ₹10,000 का दंडात्मक जुर्माना लागू होगा। अतिरिक्त पैन तुरंत सरेंडर करें।"
            : "Yes. Possessing more than one PAN card is strictly illegal under Section 272B of the Income Tax Act 1961 and attracts a penalty of ₹10,000. Surrender duplicate cards immediately.",
        },
        {
          rank: "#2 Instant Delivery",
          tag: isHi ? "ई-पैन बनाम भौतिक कार्ड" : "e-PAN vs Physical Card",
          q: isHi
            ? "ई-पैन (Instant e-PAN) और प्लास्टिक पैन कार्ड में क्या अंतर है?"
            : "What is the difference between Instant e-PAN and physical PAN card?",
          a: isHi
            ? "दोनों की कानूनी मान्यता 100% समान है। ई-पैन आधार ई-केवाईसी द्वारा तुरंत जारी पीडीएफ है, जबकि भौतिक लैमिनेटेड प्लास्टिक कार्ड डाक द्वारा आपके गृह पते पर भेजा जाता है।"
            : "Both hold identical legal validity. Instant e-PAN is a digitally signed PDF issued immediately via Aadhaar e-KYC, while physical laminated cards are printed and mailed to your address.",
        },
        {
          rank: "#3 Primary Proof",
          tag: isHi ? "आवश्यक दस्तावेज" : "Mandatory Proofs",
          q: isHi
            ? "नया पैन कार्ड बनाने या पैन सुधार हेतु कौन सा मुख्य दस्तावेज अनिवार्य है?"
            : "What primary document is mandatory for a PAN application or correction?",
          a: isHi
            ? "एक वैध आधार संख्या अनिवार्य है। नाम या जन्मतिथि सुधार हेतु सरकारी राजपत्र (Gazette Notification), विवाह प्रमाण पत्र या मैट्रिक परीक्षा अंकपत्र प्रस्तुत करना होता है।"
            : "A valid Aadhaar Card is strictly mandatory. For name or DOB corrections, official proof such as a Gazette Notification, Marriage Certificate, or School Leaving Certificate is required.",
        },
      ];
    }

    // 3. Passport
    if (sId.includes("passport") || sTitle.includes("passport")) {
      return [
        {
          rank: "#1 Most Asked",
          tag: isHi ? "तत्काल योजना" : "Tatkal Expedited Scheme",
          q: isHi
            ? "तत्काल पासपोर्ट (Tatkal Passport) योजना में पुलिस सत्यापन कब किया जाता है?"
            : "When does police verification happen in the Tatkal Passport scheme?",
          a: isHi
            ? "तत्काल योजना के तहत पासपोर्ट 1-3 दिनों में पहले ही जारी कर दिया जाता है, और स्थानीय पुलिस सत्यापन पासपोर्ट प्राप्त होने के बाद (Post-Verification) किया जाता है।"
            : "Under Tatkal, the passport is issued first within 1–3 working days on a post-police verification basis, and local police verification takes place after you receive the booklet.",
        },
        {
          rank: "#2 Loss/Damage",
          tag: isHi ? "गुम या क्षतिग्रस्त" : "Lost or Damaged Procedure",
          q: isHi
            ? "पासपोर्ट खो जाने या क्षतिग्रस्त होने की स्थिति में क्या तत्काल कदम उठाएं?"
            : "What is the mandatory procedure if a passport is lost or damaged?",
          a: isHi
            ? "तत्काल पास के पुलिस स्टेशन में एफआईआर (FIR) दर्ज कराएं और पासपोर्ट सेवा पोर्टल पर 'Lost/Damaged Re-issue' श्रेणी में नए पासपोर्ट के लिए आवेदन करें।"
            : "Immediately register a Police FIR and apply for a 'Re-issue of Passport' under the Lost/Damaged category on the official Passport Seva Portal.",
        },
        {
          rank: "#3 Address Correction",
          tag: isHi ? "पता संशोधन" : "Address Re-issuance",
          q: isHi
            ? "क्या पुराने पासपोर्ट पर नया पता स्टिकर लगाकर बदला जा सकता है?"
            : "Can address be changed on an existing passport without re-issuing?",
          a: isHi
            ? "नहीं, पता संशोधन के लिए नए पते के प्रमाण के साथ पासपोर्ट 'Re-issue' का आवेदन करना अनिवार्य होता है, जिससे नया पासपोर्ट बुकलेट प्रिंट होता है।"
            : "No. You must apply for a complete passport re-issue with fresh address proof. A new passport booklet with updated details will be printed and dispatched.",
        },
      ];
    }

    // 4. Certificates (Caste, Income, Domicile, Residence, Birth, Death)
    if (
      sId.includes("caste") ||
      sId.includes("income") ||
      sId.includes("domicile") ||
      sId.includes("residence") ||
      sId.includes("birth") ||
      sId.includes("death") ||
      sTitle.includes("caste") ||
      sTitle.includes("income") ||
      sTitle.includes("domicile")
    ) {
      return [
        {
          rank: "#1 Most Asked",
          tag: isHi ? "वैधता समय-सीमा" : "Validity & Expiry Rules",
          q: isHi
            ? `इस प्रमाणपत्र (${service.title}) की वैधता अवधि कितनी होती है?`
            : `What is the validity period of this certificate (${service.title})?`,
          a: isHi
            ? "आय प्रमाणपत्र वित्तीय वर्ष (31 मार्च तक) हेतु मान्य होता है। जाति प्रमाणपत्र (SC/ST) एवं मूल निवास/डोमिसाइल प्रमाणपत्र सामान्यतः आजीवन वैध रहते हैं, जब तक कि राज्य नियमों में बदलाव न हो।"
            : "Income Certificates are valid for 1 financial year (expires March 31st). Domicile and SC/ST Caste Certificates are generally valid for life unless revoked by state authorities.",
        },
        {
          rank: "#2 Dual State Restrictions",
          tag: isHi ? "एकल राज्य नियम" : "Single State Domicile Rule",
          q: isHi
            ? "क्या एक नागरिक दो अलग-अलग राज्यों का मूल निवास/डोमिसाइल बनवा सकता है?"
            : "Can a citizen hold a Domicile or Residence certificate in two different states?",
          a: isHi
            ? "नहीं, प्रशासनिक कानूनों के तहत आप एक समय में केवल एक राज्य के मूल निवासी बन सकते हैं। दो राज्यों से डोमिसाइल प्रमाणपत्र बनवाना गैर-कानूनी व दण्डनीय है।"
            : "No. Under Indian administrative laws, a citizen can hold domicile in only one state at a time. Holding dual-state residence certificates is punishable under law.",
        },
        {
          rank: "#3 Local Site Inspection",
          tag: isHi ? "पटवारी/तहसील जांच" : "Local Revenue Verification",
          q: isHi
            ? "क्या प्रमाणपत्र जारी होने से पहले पटवारी या तहसीलदार द्वारा भौतिक सत्यापन होता है?"
            : "Does local revenue officer (Patwari/Tehsildar) verify details physically?",
          a: isHi
            ? "हाँ, स्थानीय राजस्व निरीक्षक (पटवारी/लेखपाल) निवास स्थल, संपत्ति एवं आय स्रोतों का भौतिक व अभिलेखीय सत्यापन करने के उपरांत डिजिटल हस्ताक्षर से स्वीकृति प्रदान करते हैं।"
            : "Yes. The local revenue inspector or Patwari verifies physical land records, income sources, and residency claims before approving the digital certificate.",
        },
      ];
    }

    // 5. RTO / Driving License / Vehicle
    if (
      sId.includes("rto") ||
      sId.includes("driving") ||
      sId.includes("dl") ||
      sId.includes("licence") ||
      sId.includes("vehicle") ||
      sTitle.includes("license") ||
      sTitle.includes("driving")
    ) {
      return [
        {
          rank: "#1 Most Asked",
          tag: isHi ? "अखिल भारतीय मान्यता" : "All-India Validity",
          q: isHi
            ? "क्या एक आरटीओ द्वारा जारी ड्राइविंग लाइसेंस पूरे भारत में मान्य होता है?"
            : "Is a state RTO-issued driving license valid across all Indian states?",
          a: isHi
            ? "हाँ, मोटर वाहन अधिनियम 1988 के तहत किसी भी भारतीय क्षेत्रीय परिवहन कार्यालय (RTO) द्वारा जारी स्थायी ड्राइविंग लाइसेंस संपूर्ण भारत क्षेत्र में 100% मान्य है।"
            : "Yes. Under the Motor Vehicles Act 1988, a permanent driving license issued by any Regional Transport Office (RTO) in India is valid across all states and Union Territories.",
        },
        {
          rank: "#2 Expiry & Renewal",
          tag: isHi ? "लर्निंग लाइसेंस नियम" : "Learner's License Rules",
          q: isHi
            ? "यदि 6 महीने का लर्निंग लाइसेंस (Learner's License) समाप्त हो जाए तो क्या करें?"
            : "What happens if a 6-month Learner's License expires before the driving test?",
          a: isHi
            ? "लर्निंग लाइसेंस का नवीनीकरण नहीं होता। यदि यह समाप्त हो जाता है, तो आपको शुरुआत से ऑनलाइन स्लॉट बुक कर नया लर्निंग लाइसेंस कंप्यूटर टेस्ट देना होगा।"
            : "Learner's licenses cannot be extended or renewed. Once expired, you must apply for a fresh Learner's License from the beginning, including the slot and online quiz.",
        },
        {
          rank: "#3 Fitness Requirement",
          tag: isHi ? "मेडिकल सर्टिफिकेट" : "Medical Fitness Form 1A",
          q: isHi
            ? "ड्राइविंग लाइसेंस नवीनीकरण हेतु मेडिकल फिटनेस सर्टिफिकेट (Form 1A) कब अनिवार्य है?"
            : "When is Medical Fitness Form 1A required for driving license renewal?",
          a: isHi
            ? "40 वर्ष से अधिक आयु के आवेदकों या कमर्शियल (परिवहन) लाइसेंस के नवीनीकरण हेतु पंजीकृत सरकारी डॉक्टर से प्रमाणित फॉर्म 1A संलग्न करना अनिवार्य है।"
            : "Form 1A medical fitness certificate from a registered medical practitioner is mandatory for applicants aged 40+ and for all commercial transport license renewals.",
        },
      ];
    }

    // 6. Ration Card / PDS
    if (sId.includes("ration") || sId.includes("pds") || sTitle.includes("ration")) {
      return [
        {
          rank: "#1 Most Asked",
          tag: isHi ? "अंतरराज्यीय राशन पोर्टेबिलिटी" : "Interstate ONORC Scheme",
          q: isHi
            ? "क्या 'वन नेशन वन राशन कार्ड' के तहत दूसरे राज्य में राशन लिया जा सकता है?"
            : "Can food grains be availed in another state under One Nation One Ration Card?",
          a: isHi
            ? "हाँ, 'वन नेशन वन राशन कार्ड' (ONORC) योजना के तहत आप बायोमेट्रिक आधार ई-केवाईसी द्वारा भारत की किसी भी राशन दुकान (Fair Price Shop) से अपना राशन ले सकते हैं।"
            : "Yes. Under the One Nation One Ration Card (ONORC) scheme, beneficiaries can withdraw their entitled food grains from any Fair Price Shop across India using biometric Aadhaar authentication.",
        },
        {
          rank: "#2 Head of Family",
          tag: isHi ? "महिला मुखिया नियम" : "Head of Household Rule",
          q: isHi
            ? "क्या राशन कार्ड में परिवार की वरिष्ठ महिला को मुखिया बनाना अनिवार्य है?"
            : "Is the eldest female legally required to be the Head of Household on the ration card?",
          a: isHi
            ? "हाँ, राष्ट्रीय खाद्य सुरक्षा अधिनियम (NFSA 2013) की धारा 13 के तहत महिला सशक्तिकरण हेतु 18 वर्ष या अधिक आयु की सबसे वरिष्ठ महिला ही आधिकारिक मुखिया दर्ज होती है।"
            : "Yes. Under Section 13 of the National Food Security Act (NFSA) 2013, the eldest woman aged 18+ in a household is designated as the official Head of Household.",
        },
        {
          rank: "#3 Member Addition/Deletion",
          tag: isHi ? "सदस्य जोड़ना/हटाना" : "Member Addition/Deletion",
          q: isHi
            ? "राशन कार्ड में नए शिशु का नाम कैसे जोड़ें या शादी के बाद पुराना नाम कैसे हटाएं?"
            : "How do I add a newborn or remove a member post-marriage from a ration card?",
          a: isHi
            ? "नए शिशु हेतु जन्म प्रमाण पत्र व आधार संलग्न करें। शादी के बाद नाम स्थानांतरित करने के लिए पुराने राशन कार्ड से विलोपन प्रमाणपत्र (Deletion Certificate) लेना अनिवार्य है।"
            : "Submit the newborn's Birth Certificate and Aadhaar. For marriage transfers, first obtain an official Deletion Certificate from the previous card before applying for addition.",
        },
      ];
    }

    // Default / General dynamic top 3 FAQs for all other e-Services
    return [
      {
        rank: "#1 Most Asked",
        tag: isHi ? "ऑनलाइन ट्रैकिंग" : "Application Status Tracking",
        q: isHi
          ? `आवेदन जमा करने के बाद ${service.title} की स्थिति कैसे ट्रैक करें?`
          : `How do I track the status of my application for ${service.title}?`,
        a: isHi
          ? `आवेदन जमा करने के उपरांत प्राप्त पावती रसीद संख्या (Application Reference Number / ARN) का उपयोग करके आप आधिकारिक ई-डिस्ट्रिक्ट पोर्टल या हमारी एप्लीकेशन में 'Track Status' से रियल-टाइम प्रगति जान सकते हैं।`
          : `Use the Application Reference Number (ARN) provided on your acknowledgment receipt to track real-time progress on the official state e-District or ministry portal.`,
      },
      {
        rank: "#2 Document Proof",
        tag: isHi ? "डिजीलॉकर मान्यता" : "DigiLocker Legal Validity",
        q: isHi
          ? "क्या डिजीलॉकर (DigiLocker) के दस्तावेज़ इस आवेदन हेतु कानूनी रूप से मान्य हैं?"
          : "Are DigiLocker issued documents legally valid for this application?",
        a: isHi
          ? "हाँ, सूचना प्रौद्योगिकी अधिनियम 2000 (IT Act) के नियम 9A के तहत डिजीलॉकर ऐप से प्राप्त डिजिटल दस्तावेज़ मूल भौतिक प्रमाणपत्रों के समान ही पूर्ण कानूनी मान्यता रखते हैं।"
          : "Yes. Under Rule 9A of the IT (Preservation and Retention of Information) Rules, documents fetched in DigiLocker are legally treated on par with original physical certificates.",
      },
      {
        rank: "#3 SLA & Appeal",
        tag: isHi ? "लोक सेवा गारंटी" : "Public Service Guarantee Act SLA",
        q: isHi
          ? `यदि निर्धारित ${service.processingTime} समय-सीमा में सेवा न मिले तो कहाँ अपील करें?`
          : `What recourse is available if processing exceeds the statutory ${service.processingTime} SLA?`,
        a: isHi
          ? "लोक सेवा गारंटी अधिनियम के अंतर्गत निर्धारित समय-सीमा बीतने पर आप ई-डिस्ट्रिक्ट पोर्टल पर प्रथम अपीलीय अधिकारी (एसडीएम/तहसीलदार) के समक्ष ऑनलाइन शिकायत दर्ज कर सकते हैं।"
          : "Under the Rights to Public Services Act, if processing breaches the statutory SLA limit, you can lodge an online appeal to the designated First Appellate Authority or register a grievance on CPGRAMS.",
      },
    ];
  }, [service, language]);

  // Bookmark / Save local fallback and sync
  const [localSavedIds, setLocalSavedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("sewanadu_saved_services");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const idsToUse = savedServiceIds !== undefined ? savedServiceIds : localSavedIds;
  const isSaved = idsToUse.includes(service.id);

  const handleSaveToggleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onToggleSave) {
      onToggleSave(service.id);
    } else {
      setLocalSavedIds((prev) => {
        const active = prev.includes(service.id);
        const next = active ? prev.filter((id) => id !== service.id) : [...prev, service.id];
        try {
          localStorage.setItem("sewanadu_saved_services", JSON.stringify(next));
        } catch (err) {
          console.error(err);
        }
        return next;
      });
    }

    const isNowSaved = !isSaved;
    triggerToast(
      isNowSaved
        ? language === "hi"
          ? `दस्तावेज़ "${service.title}" सफलतापूर्वक बुकमार्क किया गया!`
          : `"${service.title}" added to your saved list!`
        : language === "hi"
          ? `दस्तावेज़ "${service.title}" बुकमार्क से हटाया गया!`
          : `"${service.title}" removed from your saved list.`,
      "success",
    );
  };

  // Share logic implementation
  const [shareCopied, setShareCopied] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);

  const getShareInfo = () => {
    const shareUrl = buildServiceShareUrl(service.id, activeTab);
    const shareText =
      language === "hi"
        ? `सेवा नाडु (${service.title}) के विवरण और पात्रता मानदंडों की जाँच करें:`
        : `Check out the details & document checklist for "${service.title}" on SewaNadu:`;
    return { shareUrl, shareText };
  };

  const handleWhatsAppShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const { shareUrl, shareText } = getShareInfo();
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + " " + shareUrl)}`;
    window.open(whatsappUrl, "_blank");
    triggerToast(
      language === "hi" ? "WhatsApp पर साझा किया जा रहा है..." : "Redirecting to WhatsApp...",
      "success",
    );
    setShowShareMenu(false);
  };

  const handleSMSShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const { shareUrl, shareText } = getShareInfo();
    const smsUrl = `sms:?body=${encodeURIComponent(shareText + " " + shareUrl)}`;
    window.location.href = smsUrl;
    triggerToast(
      language === "hi" ? "संदेश प्रेषित किया जा रहा है..." : "Opening Messages...",
      "success",
    );
    setShowShareMenu(false);
  };

  const handleNativeShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const { shareUrl, shareText } = getShareInfo();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `SewaNadu - ${service.title}`,
          text: shareText,
          url: shareUrl,
        });
        triggerToast(
          language === "hi" ? "सफलतापूर्वक साझा किया गया!" : "Shared successfully!",
          "success",
        );
      } catch (err) {
        // Share cancellation is not an error we need to warn about
        if ((err as Error).name !== "AbortError") {
          console.log("Error sharing natively:", err);
        }
      }
    } else {
      copyToClipboard(shareUrl);
    }
    setShowShareMenu(false);
  };

  const handleShareClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      await handleNativeShare(e);
    } else {
      setShowShareMenu((prev) => !prev);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => {
        setShareCopied(true);
        triggerToast(
          language === "hi" ? "लिंक क्लिपबोर्ड पर कॉपी किया गया!" : "Link copied to clipboard!",
          "success",
        );
        setTimeout(() => setShareCopied(false), 2000);
      })
      .catch(() => {
        triggerToast(language === "hi" ? "कॉपी करने में विफल!" : "Failed to copy link!", "error");
      });
    setShowShareMenu(false);
  };

  // 1. DYNAMIC DOSSIER REINFORCEMENTS ENGINE (Matches all 740+ services programmatically)
  const meta = useMemo(() => buildServiceDossierKnowledge(service, language), [service, language]);

  // 2. DYNAMIC CENTER LOCATOR SEARCH ENGINE
  // Generate stable mock center locations based on selected state boundaries
  const physicalCenters = useMemo(() => {
    const matchedState = meta.matchedState || JURISDICTIONS[0];
    const isUnionTerritory = matchedState.isUT;
    const centerTypes = [
      { prefix: "National e-District Sewa Kendra (NIC)", suffix: "Civil Lines Complex, Block-B" },
      {
        prefix: "CSC Citizen Center Portal",
        suffix: "Main Retail Market Complex, near Municipal Hub",
      },
      {
        prefix: "Lok Seva Hub & Tehsildar Office",
        suffix: "Sub-Divisional Magistrate Judicial Complex Office",
      },
    ];

    if (service.id.includes("uidai") || service.id.includes("aadhaar")) {
      return [
        {
          id: "c1",
          name: `Aadhaar Seva Kendra, District HQ`,
          address: `Sector-5, Civic Administration Center, near State Library, PIN-110011`,
          phone: "011-23091497",
          hours: "9:30 AM - 5:30 PM",
          distance: "1.2 km",
          lat: 15,
          lng: 20,
        },
        {
          id: "c2",
          name: `Aadhaar Enrollment Board, Post Office Branch`,
          address: `Main GPO, Court Road Colony, PIN-110091`,
          phone: "011-23485012",
          hours: "10:00 AM - 4:00 PM",
          distance: "2.8 km",
          lat: 40,
          lng: 55,
        },
        {
          id: "c3",
          name: `Aadhaar Center, SBI Regional Corporate Office`,
          address: `State Bank Circle, Main Commercial Complex, PIN-110022`,
          phone: "011-23910382",
          hours: "10:00 AM - 3:30 PM",
          distance: "4.5 km",
          lat: 60,
          lng: 30,
        },
      ];
    }

    if (service.id.includes("passport")) {
      return [
        {
          id: "c1",
          name: `MEA Passport Seva Kendra (PSK)`,
          address: `Commercial Trade Tower, Block A-2, Metro Station Bypass Road, Capital City`,
          phone: "1800-258-1800",
          hours: "9:00 AM - 6:00 PM",
          distance: "3.1 km",
          lat: 25,
          lng: 45,
        },
        {
          id: "c2",
          name: `Post Office Passport Seva Kendra (POPSK)`,
          address: `Head Post Office Hub building reception desk, District HQ, Outer Circle`,
          phone: "011-23190823",
          hours: "9:30 AM - 4:30 PM",
          distance: "8.4 km",
          lat: 50,
          lng: 20,
        },
      ];
    }

    // Default dynamic state centers
    return [
      {
        id: "c1",
        name: `${matchedState.name} ${centerTypes[0].prefix}`,
        address: `${centerTypes[0].suffix}, District HQ Head Town, ${matchedState.name}`,
        phone: "1800-420-1002",
        hours: "10:00 AM - 5:00 PM",
        distance: "0.8 km",
        lat: 10,
        lng: 15,
      },
      {
        id: "c2",
        name: `${matchedState.name} ${centerTypes[1].prefix}`,
        address: `${centerTypes[1].suffix}, Local Sub-Division Center, ${matchedState.name}`,
        phone: "1800-420-1004",
        hours: "9:00 AM - 6:00 PM",
        distance: "3.5 km",
        lat: 45,
        lng: 70,
      },
      {
        id: "c3",
        name: `CSC Nodal Point Authority`,
        address: `${centerTypes[2].suffix}, Revenue Patwari Ring, ${matchedState.name}`,
        phone: "1800-420-1009",
        hours: "10:00 AM - 4:30 PM",
        distance: "6.2 km",
        lat: 75,
        lng: 35,
      },
    ];
  }, [service, meta]);

  // Initial render setup for center locations search
  useMemo(() => {
    setSearchedCenters(physicalCenters);
    setSelectedCenterId(physicalCenters[0]?.id || null);
  }, [physicalCenters]);

  const handlePincodeSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pincodeQuery.trim() || pincodeQuery.length !== 6 || isNaN(Number(pincodeQuery))) {
      triggerToast(
        language === "hi"
          ? "कृपया एक वैध 6-अंकीय पिन कोड दर्ज करें।"
          : "Please enter a valid 6-digit PIN code.",
        "error",
      );
      return;
    }

    // Filter or adjust mock details based on search to simulate query
    const results = physicalCenters.map((c, index) => ({
      ...c,
      distance:
        (index + 1) * 1.5 +
        Math.floor(Math.random() * 4) +
        "." +
        Math.floor(Math.random() * 9) +
        " km",
      address: c.address.replace(/PIN-\d{6}/g, `PIN-${pincodeQuery}`),
    }));

    setSearchedCenters(results);
    setSelectedCenterId(results[0]?.id || null);
    triggerToast(
      language === "hi"
        ? `पिन कोड ${pincodeQuery} के तहत नजदीकी केंद्र मिले!`
        : `Identified nearby registered offices for pincode ${pincodeQuery}!`,
      "success",
    );
  };

  // Formatted Print / PDF Document Generator (iframe-safe native @media print)
  const handlePrintPdf = () => {
    const isHi = language === "hi";
    const rows = service.documentsRequired.map((doc) => ({
      name: doc,
      checked: !!checkedDocs[`${service.id}-${doc}`],
      categoryLabel: isHi ? "आवश्यक दस्तावेज़" : "Required Proof",
      tip: isHi ? "मूल प्रति व स्व-प्रमाणित स्कैन (2MB से कम)" : "Original + self-attested scan (< 2MB)",
    }));

    const printed = printCitizenPrepSheet({
      service,
      language,
      mode: "dossier",
      documents: rows,
      updateDocuments: meta.updateDocuments,
      designatedOffice:
        meta.designatedOffice[isHi ? "hi" : "en"] || meta.designatedOffice.en,
      helpline: meta.helpline,
      steps: meta.stepByStep[isHi ? "hi" : "en"] || meta.stepByStep.en,
      portalLinks: meta.externalLinks,
      selectedStateLabel: getJurisdictionName(readPreferredStateId()),
    });

    if (printed) {
      triggerToast(
        isHi
          ? "प्रिंट/पीडीएफ तैयारी पत्र खुल गया है"
          : "Printable Citizen Dossier & Prep Sheet ready",
        "info",
      );
    }
  };

  // Simulating the printable PDF Cheatsheet generator
  const downloadCheatsheet = () => {
    triggerToast(
      language === "hi"
        ? "आधिकारिक नागरिक दस्तावेज गाइड डाउनलोड की जा रही है..."
        : "Downloading verified civic dossier and requirements checklist...",
      "info",
    );

    setTimeout(() => {
      // Create element and simulate simple text payload download
      const content = `
============================================================
           INDIA SEWANADU - OFFICIAL CITIZEN DOSSIER
============================================================
DOCUMENT/SERVICE: ${service.title}
DEPARTMENT:       ${service.department}
MANAGING AGENCY:  ${meta.agencyName}
PROCESSING SLA:   ${service.processingTime}
OFFICIAL FEE:     ₹ ${service.fees === 0 ? "FREE OF COST" : service.fees}
HELPLINE SUPPORT: ${meta.helpline}

------------------------------------------------------------
1. NEW ISSUANCE DOCUMENTS REQUIRED:
------------------------------------------------------------
${service.documentsRequired.map((doc, i) => `[${checkedDocs[`${service.id}-${doc}`] ? "X" : " "}] ${i + 1}. ${doc} ${checkedDocs[`${service.id}-${doc}`] ? "(READY IN HAND)" : "(STILL NEEDED)"}`).join("\n")}

------------------------------------------------------------
2. UPDATES & CORRECTIONS DOCUMENTS REQUIRED:
------------------------------------------------------------
${meta.updateDocuments.map((doc, i) => `[${checkedDocs[`${service.id}-revision-${doc}`] ? "X" : " "}] ${i + 1}. ${doc} ${checkedDocs[`${service.id}-revision-${doc}`] ? "(READY IN HAND)" : "(STILL NEEDED)"}`).join("\n")}

------------------------------------------------------------
3. ELIGIBILITY CONDITIONS:
------------------------------------------------------------
${meta.eligibilityConditions.map((cond, i) => `* ${cond}`).join("\n")}

------------------------------------------------------------
4. TATKAL (EXPEDITED) CLAUSES:
------------------------------------------------------------
* Available:   ${meta.tatkalOption.available ? "YES" : "NO"}
* Timeline:    ${meta.tatkalOption.time}
* Priority Fee: ${meta.tatkalOption.available ? `₹ ${meta.tatkalOption.extraFee}` : "N/A"}
* Clause:      ${meta.tatkalOption.description}

============================================================
Verify digitally via National DigiLocker sandbox parameters.
This dossier checklist is RTI-Compliant under e-Sewa Guidelines.
============================================================
      `;

      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${service.id}-citizen-dossier.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      triggerToast(
        language === "hi"
          ? "दस्तावेज सूची सफलतापूर्वक सहेज ली गई है!"
          : "Citizen dossier checklist saved successfully!",
        "success",
      );
    }, 1200);
  };

  const selectedCenter =
    searchedCenters.find((c) => c.id === selectedCenterId) || searchedCenters[0];

  return (
    <div
      className="bg-brand-cream-card border border-border-subtle rounded-3xl overflow-hidden shadow-xs text-left"
      id={`dossier-page-${service.id}`}
    >
      {/* Banner Top Panel */}
      <div className="bg-slate-900 dark:bg-slate-950 border-b border-border-subtle text-white p-6 md:p-8 relative">
        {/* Back and Breadcrumb navigation line */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 mb-4"
          id="dossier-actions-header"
        >
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 text-xs text-slate-100 hover:text-white uppercase font-mono tracking-wider bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-xl transition cursor-pointer select-none font-semibold border border-white/10"
              id="dossier-back-btn"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{language === "hi" ? "पीछे सूची" : "Back to Registry"}</span>
            </button>
            <span className="text-slate-400 font-mono text-[11px] select-none">/</span>
            <span className="text-slate-200 font-mono text-[11px] truncate uppercase max-w-[150px] sm:max-w-[200px] select-none font-semibold">
              {service.id}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2" id="dossier-actions-group">
            {/* Connection Status Badge */}
            <div
              className={`flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1.5 rounded-xl border select-none transition-colors ${
                isOnline
                  ? "bg-emerald-950/50 border-emerald-500/25 text-emerald-300"
                  : "bg-amber-950/50 border-amber-500/25 text-amber-300"
              }`}
              id="dossier-connection-badge"
              title={
                isOnline ? "Active connection detected" : "Intermittent or disconnected status"
              }
            >
              {isOnline ? (
                <Wifi className="w-3 h-3" />
              ) : (
                <WifiOff className="w-3 h-3 text-amber-400" />
              )}
              <span>
                {isOnline
                  ? language === "hi"
                    ? "ऑनलाइन"
                    : "ONLINE"
                  : language === "hi"
                    ? "ऑफलाइन"
                    : "OFFLINE"}
              </span>
            </div>

            {/* Print / PDF Document Action Button */}
            <button
              type="button"
              onClick={handlePrintPdf}
              className="flex items-center gap-1.5 text-xs font-mono tracking-wider px-3 py-1.5 rounded-xl transition cursor-pointer select-none border border-white/15 bg-white/10 text-slate-200 hover:text-white hover:bg-white/20"
              id="dossier-print-btn"
              title={
                language === "hi" ? "प्रिंट या पीडीएफ के रूप में सहेजें" : "Print or Save as PDF"
              }
            >
              <Printer className="w-3.5 h-3.5 text-amber-400" />
              <span>{language === "hi" ? "प्रिंट/PDF" : "PRINT/PDF"}</span>
            </button>

            {/* Save for Offline Toggle */}
            <button
              type="button"
              onClick={handleToggleOfflineCache}
              className={`flex items-center gap-1.5 text-xs font-mono tracking-wider px-3 py-1.5 rounded-xl transition cursor-pointer select-none border ${
                isOfflineCached
                  ? "bg-emerald-600 border-emerald-500 text-white font-bold"
                  : "border-white/15 bg-white/10 text-slate-200 hover:text-white hover:bg-white/20"
              }`}
              id="dossier-offline-toggle"
              title={
                isOfflineCached
                  ? language === "hi"
                    ? "ऑफ़लाइन सहेजा गया"
                    : "Offline Available"
                  : language === "hi"
                    ? "ऑफ़लाइन उपयोग के लिए सहेजें"
                    : "Save for Offline"
              }
            >
              <Database
                className={`w-3.5 h-3.5 ${isOfflineCached ? "text-white" : "text-slate-300"}`}
              />
              <span>
                {isOfflineCached
                  ? language === "hi"
                    ? "सहेजा"
                    : "OFFLINED"
                  : language === "hi"
                    ? "OFFLINE"
                    : "OFFLINE"}
              </span>
            </button>

            {/* Share action button with interactive dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={handleShareClick}
                className={`flex items-center gap-1.5 text-xs font-mono tracking-wider px-3 py-1.5 rounded-xl transition cursor-pointer select-none border ${
                  shareCopied
                    ? "bg-emerald-600 border-emerald-500 text-white font-bold"
                    : showShareMenu
                      ? "bg-slate-700 text-white border-slate-500"
                      : "border-white/15 bg-white/10 text-slate-200 hover:text-white hover:bg-white/20"
                }`}
                id="dossier-share-btn"
                title={language === "hi" ? "साझा करें" : "Share Service Details"}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>
                  {shareCopied
                    ? language === "hi"
                      ? "कॉपी!"
                      : "COPIED!"
                    : language === "hi"
                      ? "साझा"
                      : "SHARE"}
                </span>
              </button>

              <AnimatePresence>
                {showShareMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-40 cursor-default"
                      onClick={() => setShowShareMenu(false)}
                      style={{ opacity: 0 }}
                    />

                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900 border border-slate-700 p-2 shadow-2xl z-50 text-left font-sans text-slate-100"
                      id="share-dropdown-menu"
                    >
                      <div className="px-3 py-1.5 border-b border-slate-800">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
                          {language === "hi" ? "साझा करें" : "SHARE VIA"}
                        </span>
                      </div>

                      <div className="space-y-0.5 mt-1.5">
                        {/* WhatsApp share */}
                        <button
                          type="button"
                          onClick={handleWhatsAppShare}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-emerald-600/20 hover:text-emerald-300 text-slate-200 transition text-left font-semibold cursor-pointer"
                          id="share-whatsapp-action"
                        >
                          <svg
                            className="w-4 h-4 text-emerald-400 shrink-0 fill-current"
                            viewBox="0 0 24 24"
                          >
                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.455L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.503 0 9.948-4.444 9.95-9.948.002-2.666-1.034-5.174-2.91-7.052C16.596 1.724 14.093.684 11.432.684c-5.51 0-10.016 4.443-10.018 9.95 0 1.9 1.4 3.4 1.4 4.8l-1.05 3.8.3.3 3.8-.9zM17.5 14.5c-.3-.15-1.7-.85-1.95-.95-.25-.1-.45-.15-.65.15-.2.3-.75.95-.9 1.1-.15.2-.3.2-.6.05-1.25-.63-2.1-1.12-2.95-2.6-.2-.35 0-.55.15-.7.15-.15.3-.35.45-.5.15-.15.2-.25.3-.4.1-.15.05-.3 0-.45-.05-.15-.45-1.1-.65-1.55-.17-.4-.35-.35-.5-.35H10.15c-.2 0-.5.1-.75.35-1.05 1.15-1.05 2.15 0 3.3.3.4.6.85 1 1.25 1.7 1.63 3.6 2.7 5.8 2.5.55-.05 1.1-.2 1.5-.5.4-.3.65-.7.65-1.15s-.15-.5-.45-.65z" />
                          </svg>
                          <span>WhatsApp</span>
                        </button>

                        {/* SMS share */}
                        <button
                          type="button"
                          onClick={handleSMSShare}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-sky-600/20 hover:text-sky-300 text-slate-200 transition text-left font-semibold cursor-pointer"
                          id="share-sms-action"
                        >
                          <MessageSquare className="w-4 h-4 text-sky-400 shrink-0" />
                          <span>SMS / Messages</span>
                        </button>

                        {/* Web Share (Device native) */}
                        {typeof navigator !== "undefined" &&
                          typeof navigator.share === "function" && (
                            <button
                              type="button"
                              onClick={handleNativeShare}
                              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-amber-500/20 hover:text-amber-300 text-slate-200 transition text-left font-semibold cursor-pointer"
                              id="share-native-action"
                            >
                              <Share2 className="w-4 h-4 text-amber-400 shrink-0" />
                              <span>{language === "hi" ? "डिवाइस विकल्प" : "Device Share"}</span>
                            </button>
                          )}

                        {/* Copy link */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            const { shareUrl } = getShareInfo();
                            copyToClipboard(shareUrl);
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs rounded-xl hover:bg-slate-800 hover:text-white text-slate-200 transition text-left font-semibold cursor-pointer"
                          id="share-copy-action"
                        >
                          <Copy className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{language === "hi" ? "लिंक कॉपी करें" : "Copy Link"}</span>
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Bookmark/Save action button */}
            <button
              type="button"
              onClick={handleSaveToggleClick}
              className={`flex items-center gap-1.5 text-xs font-mono tracking-wider px-3 py-1.5 rounded-xl transition cursor-pointer select-none border ${
                isSaved
                  ? "bg-amber-400 border-amber-400 text-slate-950 font-bold"
                  : "border-white/15 bg-white/10 text-slate-200 hover:text-white hover:bg-white/20"
              }`}
              id="dossier-save-btn"
              title={
                isSaved
                  ? language === "hi"
                    ? "सहेजा गया"
                    : "Saved"
                  : language === "hi"
                    ? "सहेजें"
                    : "Save"
              }
            >
              <Bookmark
                className={`w-3.5 h-3.5 ${isSaved ? "fill-slate-950 text-slate-950" : "text-slate-300"}`}
              />
              <span>
                {isSaved
                  ? language === "hi"
                    ? "सहेजा"
                    : "SAVED"
                  : language === "hi"
                    ? "SAVE"
                    : "SAVE"}
              </span>
            </button>
          </div>
        </div>

        {/* Service Header */}
        <div
          className="flex flex-col md:flex-row items-start justify-between gap-6"
          id="dossier-header-layout"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="bg-emerald-600 text-[10px] text-white font-mono font-bold tracking-widest px-2.5 py-0.5 rounded uppercase leading-none select-none">
                {language === "hi" ? "सत्यापित गजट" : "VERIFIED GAZETTE"}
              </span>
              <span
                className={`text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded leading-none select-none ${
                  meta.isStateService
                    ? "bg-indigo-900/90 text-indigo-100"
                    : "bg-amber-950 text-amber-200"
                }`}
              >
                {meta.regionName}
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold font-display text-white tracking-tight leading-tight">
              {service.title}
            </h1>

            <div className="space-y-3.5" id="dossier-description-translate-container">
              <p className="text-xs sm:text-sm text-slate-200 font-sans max-w-3xl leading-relaxed">
                {translatedDescription || service.description}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={
                    translatedDescription
                      ? () => setTranslatedDescription(null)
                      : handleTranslateDescription
                  }
                  disabled={isTranslating}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold tracking-wider uppercase transition select-none cursor-pointer border ${
                    translatedDescription
                      ? "bg-slate-800 border-slate-600 text-slate-100 hover:bg-slate-700"
                      : "bg-emerald-600/20 border-emerald-500/35 text-emerald-300 hover:bg-emerald-600/35 hover:border-emerald-500/60"
                  }`}
                  id="dossier-auto-translate-button"
                >
                  {isTranslating ? (
                    <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />
                  ) : translatedDescription ? (
                    <RefreshCw className="w-3 h-3 text-slate-300" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                  )}
                  <span>
                    {isTranslating
                      ? language === "hi"
                        ? "अनुवाद किया जा रहा है..."
                        : "Translating..."
                      : translatedDescription
                        ? language === "hi"
                          ? "मूल दिखाएं"
                          : "Show Original"
                        : language === "hi"
                          ? "हिन्दी में अनुवाद"
                          : `Translate to ${LANGUAGE_NAMES[language] || "Language"}`}
                  </span>
                </button>

                {translatedDescription && (
                  <span className="text-[10px] font-mono text-slate-300 uppercase tracking-widest flex items-center gap-1.5 font-semibold">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                    {language === "hi"
                      ? "एआई द्वारा अनुवादित"
                      : `AI Translated to ${LANGUAGE_NAMES[language] || "Language"}`}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Pricing Info Shield Card */}
          <div className="bg-white/10 border border-white/15 rounded-2xl p-4 flex flex-row sm:flex-col justify-between items-center sm:text-right shrink-0 gap-4 w-full sm:w-auto">
            <div className="text-left sm:text-right space-y-0.5">
              <span className="text-[10px] font-mono font-bold text-slate-300 uppercase block tracking-wider">
                {language === "hi" ? "निर्धारित सरकारी शुल्क" : "Statutory Govt Fee"}
              </span>
              <div className="text-xl font-mono font-extrabold text-amber-400 tabular-nums">
                {service.fees === 0
                  ? language === "hi"
                    ? "निशुल्क (₹0)"
                    : "₹0 FREE"
                  : `₹ ${service.fees}`}
              </div>
            </div>
            <div className="text-left sm:text-right space-y-0.5">
              <span className="text-[10px] font-mono font-bold text-slate-300 uppercase block tracking-wider">
                {language === "hi" ? "मानक समय सीमा" : "SLA Timeline"}
              </span>
              <div className="text-xs font-mono font-bold flex items-center gap-1 sm:justify-end text-emerald-400 tabular-nums">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{service.processingTime}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation Bar row */}
      <div
        className="flex border-b border-border-subtle overflow-x-auto bg-brand-cream-bg select-none scrollbar-none sticky top-0 z-10"
        id="dossier-tabs-row"
      >
        {[
          {
            id: "overview",
            label: language === "hi" ? "प्राधिकरण और पात्रता" : "Agency & Eligibility",
            icon: Building,
          },
          {
            id: "documents",
            label:
              language === "hi"
                ? `दस्तावेज चेकलिस्ट (${checkedCountInDossier}/${service.documentsRequired.length})`
                : `Document Checklist (${checkedCountInDossier}/${service.documentsRequired.length})`,
            icon: FileText,
          },
          {
            id: "procedure",
            label:
              language === "hi" ? "आवेदन मार्गदर्शिका (Wizard)" : "Step-by-Step Guide (Wizard)",
            icon: Scroll,
          },
          {
            id: "centers",
            label:
              language === "hi"
                ? "भौतिक पंजीकरण केंद्र (" + searchedCenters.length + ")"
                : "Physical Center Finder (" + searchedCenters.length + ")",
            icon: MapPin,
          },
          {
            id: "support",
            label: language === "hi" ? "हेल्पलाइन और सोशल" : "Helpline & Social Point",
            icon: Phone,
          },
        ].map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as DossierSubSection)}
              className={`flex items-center gap-2 px-5 py-4 border-b-2 font-bold text-xs uppercase tracking-wider transition whitespace-nowrap cursor-pointer select-none ${
                isActive
                  ? "border-brand-coral text-brand-coral-text bg-brand-cream-card"
                  : "border-transparent text-charcoal-700 hover:text-charcoal-900 hover:bg-brand-cream-dark/60"
              }`}
            >
              <TabIcon
                className={`w-4 h-4 ${isActive ? "text-brand-coral" : "text-charcoal-500"}`}
              />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main tab panel render section */}
      <div className="p-6 md:p-8" id="dossier-panels-container">
        {/* Offline & Cache Banner */}
        {(isOfflineCached || !isOnline) && (
          <div
            className={`mb-6 p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans transition-colors ${
              !isOnline
                ? "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-200"
                : "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-900 dark:text-emerald-200"
            }`}
          >
            <div className="flex items-start gap-2.5">
              <span className="text-base mt-0.5 shrink-0">{!isOnline ? "⚠️" : "✓"}</span>
              <div className="space-y-0.5">
                <h5 className="text-xs font-bold font-sans text-charcoal-900">
                  {!isOnline
                    ? language === "hi"
                      ? "ऑफ़लाइन मोड सक्रिय"
                      : "Offline Mode Active"
                    : language === "hi"
                      ? "ऑफ़लाइन उपलब्धता सुरक्षित"
                      : "Offline Cache Confirmed"}
                </h5>
                <p className="text-[11px] text-charcoal-500 leading-normal font-sans">
                  {!isOnline
                    ? isOfflineCached
                      ? language === "hi"
                        ? "आप वर्तमान में ऑफ़लाइन हैं। इस सेवा का स्थानीय रूप से सहेजा गया विवरण प्रदर्शित हो रहा है।"
                        : "You are currently offline. Viewing the locally cached copy of this citizen service checklist."
                      : language === "hi"
                        ? "कनेक्टिविटी नहीं मिली। यह सेवा ऑफ़लाइन सहेजी नहीं गई है। कृपया ऑनलाइन होने पर 'ऑफलाइन' सक्षम करें।"
                        : "No internet connection detected. This service has not been cached for offline use yet."
                    : language === "hi"
                      ? "यह चेकलिस्ट स्थानीय स्तर पर ऑफलाइन उपयोग के लिए सहेजी गई है। जब आपके पास इंटरनेट कनेक्टिविटी नहीं होगी, तब भी यह सुलभ रहेगी।"
                      : "This checklist is cached locally. It will remain accessible even when you experience intermittent or no network connectivity."}
                </p>
              </div>
            </div>

            {!isOnline && !isOfflineCached && (
              <button
                type="button"
                onClick={() => {
                  if (typeof navigator !== "undefined") {
                    setIsOnline(navigator.onLine);
                  }
                }}
                className="shrink-0 text-[10px] font-mono font-bold bg-amber-600 text-white px-2.5 py-1.5 rounded-lg hover:bg-amber-700 transition cursor-pointer border-0"
              >
                {language === "hi" ? "कनेक्शन जांचें" : "RETRY CONNECTION"}
              </button>
            )}
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
              id="dossier-panel-overview"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Eligibility criteria column */}
                <div className="md:col-span-2 space-y-4">
                  <div className="border border-border-subtle bg-brand-cream-card rounded-2xl p-5 space-y-3">
                    <h3 className="font-display font-bold text-charcoal-900 text-sm tracking-tight flex items-center gap-2">
                      <Scroll className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        {language === "hi"
                          ? "नियमावली और पात्रता शर्तें"
                          : "Terms & Eligibility Conditions"}
                      </span>
                    </h3>
                    <p className="text-xs text-charcoal-500">
                      {language === "hi"
                        ? `नागरिक अधिकार चार्टर के तहत ${service.title} बनाने की बुनियादी शर्तें:`
                        : `Mandatory citizen profile requirements for obtaining the ${service.title}:`}
                    </p>

                    <div className="space-y-2.5 pt-2">
                      {meta.eligibilityConditions.map((cond, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-2 text-xs leading-relaxed text-charcoal-700"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                          <span>{cond}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Tatkal Expedited Options */}
                  <div
                    className={`border rounded-2xl p-5 flex items-start gap-4 transition-colors ${
                      meta.tatkalOption.available
                        ? "bg-amber-50/70 dark:bg-amber-950/25 border-amber-200 dark:border-amber-800/60"
                        : "bg-brand-cream-bg border-border-subtle"
                    }`}
                  >
                    <AlertTriangle
                      className={`w-5 h-5 shrink-0 mt-0.5 ${
                        meta.tatkalOption.available
                          ? "text-amber-600 dark:text-amber-400"
                          : "text-charcoal-400"
                      }`}
                    />
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <strong className="text-xs font-extrabold text-charcoal-900 uppercase tracking-tight">
                          {language === "hi"
                            ? "तत्काल / दूत आवेदन विकल्प"
                            : "Tatkal Express Processing Scheme"}
                        </strong>
                        <span
                          className={`text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md leading-none ${
                            meta.tatkalOption.available
                              ? "bg-amber-600 text-white"
                              : "bg-brand-cream-dark text-charcoal-500"
                          }`}
                        >
                          {meta.tatkalOption.available ? "SUPPORTED" : "STANDARD ONLY"}
                        </span>
                      </div>
                      <p className="text-[11.5px] text-charcoal-700 leading-normal">
                        {meta.tatkalOption.description}
                      </p>
                      {meta.tatkalOption.available && (
                        <div className="p-2.5 bg-brand-cream-card border border-amber-200 dark:border-amber-800/60 rounded-xl inline-grid grid-cols-2 gap-4 text-[10.5px] font-mono font-bold tabular-nums">
                          <div>
                            <span className="text-charcoal-400 block pb-0.5 select-none text-[8.5px] uppercase">
                              TATKAL TIMELINE
                            </span>
                            <span className="text-amber-800 dark:text-amber-300 font-extrabold">
                              {meta.tatkalOption.time}
                            </span>
                          </div>
                          <div className="border-l border-amber-200 dark:border-amber-800/60 pl-4">
                            <span className="text-charcoal-400 block pb-0.5 select-none text-[8.5px] uppercase">
                              PRIORITY FEE
                            </span>
                            <span className="text-emerald-700 dark:text-emerald-400 font-extrabold">
                              + ₹ {meta.tatkalOption.extraFee}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Google Search Live Verification Section */}
                  <div
                    className="border border-amber-200 dark:border-amber-800/60 bg-amber-50/40 dark:bg-amber-950/20 rounded-2xl p-5 space-y-4 text-left"
                    id="dossier-live-verification-block"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="flex items-center justify-center w-4 h-4 text-[11px] font-black bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500 bg-clip-text text-transparent select-none border border-border-subtle rounded-full shadow-xs bg-brand-cream-card">
                            G
                          </span>
                          <strong className="text-xs font-extrabold text-charcoal-900 uppercase tracking-tight">
                            {language === "hi"
                              ? "गूगल सर्च लाइव सत्यापन"
                              : "Google Search Live Verification"}
                          </strong>
                        </div>
                        <p className="text-[11px] text-charcoal-500 leading-normal">
                          {language === "hi"
                            ? "आधिकारिक सरकारी पोर्टलों को क्रॉस-रेफरेंस करके वर्तमान शुल्क, पात्रता और 2026 के नवीनतम नियमों की जांच करें।"
                            : "Query live government directories and official guidelines for current 2026 parameters, updates, or fee revisions."}
                        </p>
                      </div>

                      <span className="text-[9px] font-mono font-bold tracking-wider bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded uppercase select-none">
                        AI-Powered
                      </span>
                    </div>

                    {/* Action buttons or Loading or Output states */}
                    {isVerifying ? (
                      <div className="p-4 bg-brand-cream-card border border-border-subtle rounded-xl flex flex-col items-center justify-center space-y-2 select-none">
                        <RefreshCw className="w-5 h-5 text-amber-500 animate-spin" />
                        <span className="text-[10px] font-mono font-bold text-charcoal-500">
                          {language === "hi"
                            ? "आधिकारिक डेटा स्रोतों से सत्यापन किया जा रहा है..."
                            : "Filing live search queries on sovereign portals..."}
                        </span>
                      </div>
                    ) : liveVerificationResult ? (
                      <motion.div
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-3.5"
                      >
                        <div className="p-4 bg-brand-cream-card border border-border-subtle rounded-xl text-left text-[11.5px] leading-relaxed text-charcoal-700 whitespace-pre-line font-sans shadow-xs">
                          {liveVerificationResult}
                        </div>

                        {liveSources && liveSources.length > 0 && (
                          <div className="space-y-1.5">
                            <span className="text-[9px] font-mono font-bold tracking-wider text-charcoal-500 block uppercase select-none">
                              {language === "hi"
                                ? "सत्यापित स्रोत लिंक्स:"
                                : "VERIFIED GROUNDING CITATIONS:"}
                            </span>
                            <div className="flex flex-wrap gap-1.5 select-none">
                              {liveSources.map((src, sIdx) => (
                                <a
                                  key={sIdx}
                                  href={src.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-brand-cream-card hover:bg-amber-50 dark:hover:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded text-[9px] font-semibold text-amber-900 dark:text-amber-200 shadow-xs transition"
                                  title={src.title}
                                >
                                  <ExternalLink className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400 shrink-0" />
                                  <span className="truncate max-w-[130px]">{src.title}</span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleVerifyLive}
                          className="px-3 py-1.5 bg-brand-cream-dark hover:bg-border-subtle text-charcoal-700 border border-border-subtle hover:text-charcoal-900 rounded-xl text-[10px] font-bold transition flex items-center gap-1 cursor-pointer select-none"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>
                            {language === "hi" ? "पुनः सत्यापित करें" : "Refresh Live Verification"}
                          </span>
                        </button>
                      </motion.div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleVerifyLive}
                        className="w-full py-2.5 bg-public-blue hover:bg-public-blue-hover text-on-primary rounded-xl text-[10.5px] font-sans font-extrabold transition cursor-pointer select-none flex items-center justify-center gap-1.5 shadow-xs uppercase tracking-wider"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 dark:text-amber-900" />
                        <span>
                          {language === "hi"
                            ? "गूगल सर्च द्वारा लाइव सत्यापित करें"
                            : "Cross-Verify Live with Google Search"}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Issuing official Authority column */}
                <div className="space-y-4">
                  <div className="border border-border-subtle bg-brand-cream-bg rounded-2xl p-5 space-y-4">
                    <div className="space-y-1.5 text-left">
                      <span className="text-[9px] font-mono font-bold text-charcoal-400 uppercase tracking-widest block leading-none">
                        {language === "hi"
                          ? "प्राधिकृत प्रशासनिक निकाय"
                          : "Managing Official Agency"}
                      </span>
                      <h4 className="font-display font-bold text-charcoal-900 text-xs tracking-tight">
                        {meta.agencyName}
                      </h4>
                      <p className="text-[11px] text-charcoal-500 leading-relaxed font-sans">
                        {meta.agencyRole}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-border-subtle pt-3.5 text-[11px] font-bold text-charcoal-700 font-sans">
                      <div className="flex items-start gap-2">
                        <Building className="w-4 h-4 text-charcoal-400 shrink-0 mt-0.5" />
                        <span className="leading-snug">{meta.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4 text-charcoal-400 shrink-0" />
                        <a
                          href={meta.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-coral-text hover:underline truncate"
                        >
                          {meta.website.replace("https://", "")} ↗
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Social Share Service Dossier Card */}
                  <div
                    className="border border-border-subtle bg-brand-coral-soft rounded-2xl p-5 space-y-3.5 text-left"
                    id="social-share-card"
                  >
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono font-bold text-charcoal-500 uppercase tracking-widest block leading-none">
                        {language === "hi" ? "त्वरित नागरिक साझाकरण" : "Quick Citizen Share"}
                      </span>
                      <h4 className="font-display font-bold text-charcoal-900 text-xs tracking-tight flex items-center gap-1.5 pt-1">
                        <Share2 className="w-3.5 h-3.5 text-brand-coral scale-x-[-1]" />
                        <span>
                          {language === "hi"
                            ? "मित्रों और परिवार के साथ साझा करें"
                            : "Share with Citizens"}
                        </span>
                      </h4>
                      <p className="text-[11px] text-charcoal-700 leading-relaxed font-sans pt-1">
                        {language === "hi"
                          ? "इस सेवा के दस्तावेज आवश्यकताओं और विवरणों को व्हाट्सएप या एसएमएस के माध्यम से त्वरित साझा करें।"
                          : "Send this service's official checklists and documentation criteria directly to friends, colleagues, or family via WhatsApp or SMS messages."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono font-bold">
                      <button
                        type="button"
                        onClick={handleWhatsAppShare}
                        className="flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border border-emerald-300 dark:border-emerald-700/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition cursor-pointer select-none leading-none h-11"
                        id="aside-share-whatsapp"
                      >
                        <svg className="w-4 h-4 shrink-0 fill-current" viewBox="0 0 24 24">
                          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.717-1.455L0 24zm6.59-4.846c1.6.95 3.1 1.45 4.8 1.45 5.503 0 9.948-4.444 9.95-9.948.002-2.666-1.034-5.174-2.91-7.052C16.596 1.724 14.093.684 11.432.684c-5.51 0-10.016 4.443-10.018 9.95 0 1.9 1.4 3.4 1.4 4.8l-1.05 3.8.3.3 3.8-.9zM17.5 14.5c-.3-.15-1.7-.85-1.95-.95-.25-.1-.45-.15-.65.15-.2.3-.75.95-.9 1.1-.15.2-.3.2-.6.05-1.25-.63-2.1-1.12-2.95-2.6-.2-.35 0-.55.15-.7.15-.15.3-.35.45-.5.15-.15.2-.25.3-.4.1-.15.05-.3 0-.45-.05-.15-.45-1.1-.65-1.55-.17-.4-.35-.35-.5-.35H10.15c-.2 0-.5.1-.75.35-1.05 1.15-1.05 2.15 0 3.3.3.4.6.85 1 1.25 1.7 1.63 3.6 2.7 5.8 2.5.55-.05 1.1-.2 1.5-.5.4-.3.65-.7.65-1.15s-.15-.5-.45-.65z" />
                        </svg>
                        <span>WhatsApp</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleSMSShare}
                        className="flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border border-sky-300 dark:border-sky-700/60 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 hover:bg-sky-600 hover:text-white transition cursor-pointer select-none leading-none h-11"
                        id="aside-share-sms"
                      >
                        <MessageSquare className="w-4 h-4 shrink-0" />
                        <span>SMS / Text</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const { shareUrl } = getShareInfo();
                        copyToClipboard(shareUrl);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-border-subtle text-brand-coral-text bg-brand-cream-card hover:bg-brand-cream-dark transition cursor-pointer select-none text-[11px] font-semibold font-mono"
                      id="aside-share-copy"
                    >
                      <Copy className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {language === "hi" ? "वेब लिंक सुरक्षित कॉपी करें" : "Copy Service Link"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Relevant FAQs Section */}
              <div
                className="border border-border-subtle rounded-2xl p-5 md:p-6 space-y-4 bg-brand-cream-bg"
                id="relevant-faqs-section"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border-subtle pb-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="bg-public-blue text-on-primary font-bold font-mono text-[9px] px-2 py-0.5 rounded tracking-wide uppercase">
                        {language === "hi" ? "शीर्ष 3 प्रासंगिक प्रश्न" : "TOP 3 RELEVANT FAQS"}
                      </span>
                      <h3 className="font-display font-bold text-charcoal-900 text-sm tracking-tight flex items-center gap-1.5">
                        <HelpCircle className="w-4.5 h-4.5 text-public-blue shrink-0" />
                        <span>
                          {language === "hi"
                            ? "अक्सर पूछे जाने वाले प्रश्न (Relevant FAQs)"
                            : "Relevant FAQs & Citizen Clarifications"}
                        </span>
                      </h3>
                    </div>
                    <p className="text-xs text-charcoal-500 font-sans">
                      {language === "hi"
                        ? `इस विशिष्ट सेवा (${service.title}) हेतु शीर्ष 3 सबसे प्रासंगिक प्रश्न एवं आधिकारिक प्रशासनिक समाधान:`
                        : `Top 3 most relevant questions and verified guidelines specific to ${service.title}:`}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(openFaqIndex === null ? 0 : null)}
                    className="self-start sm:self-center text-[10.5px] font-mono font-bold text-charcoal-700 hover:text-charcoal-900 bg-brand-cream-card border border-border-subtle px-3 py-1.5 rounded-xl hover:bg-brand-cream-dark transition cursor-pointer select-none shrink-0"
                  >
                    {openFaqIndex === null
                      ? language === "hi"
                        ? "पहला प्रश्न खोलें"
                        : "Expand First FAQ"
                      : language === "hi"
                        ? "सभी बंद करें"
                        : "Collapse FAQs"}
                  </button>
                </div>

                <div className="space-y-3 pt-1">
                  {top3RelevantFaqs.map((faq, index) => {
                    const isOpen = openFaqIndex === index;
                    const isVoted = !!faqHelpfulVotes[index];

                    return (
                      <div
                        key={index}
                        className={`border rounded-xl overflow-hidden transition-colors duration-200 bg-brand-cream-card ${
                          isOpen
                            ? "border-public-blue/40 ring-2 ring-public-blue/10 shadow-sm"
                            : "border-border-subtle hover:border-charcoal-400"
                        }`}
                        id={`relevant-faq-item-${index}`}
                      >
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                          className={`w-full p-4 text-left flex items-start justify-between gap-3 font-semibold text-xs text-charcoal-900 transition-colors select-none cursor-pointer ${
                            isOpen
                              ? "bg-public-blue-soft text-charcoal-900 font-bold"
                              : "bg-brand-cream-card hover:bg-brand-cream-bg"
                          }`}
                          aria-expanded={isOpen}
                        >
                          <div className="space-y-1.5 pr-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[9px] font-mono font-extrabold bg-public-blue-soft text-public-blue border border-public-blue/20 px-1.5 py-0.5 rounded">
                                {faq.rank}
                              </span>
                              <span className="text-[9px] font-mono font-bold bg-brand-cream-dark text-charcoal-700 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                {faq.tag}
                              </span>
                            </div>
                            <span className="block text-xs font-bold text-charcoal-900 leading-snug">
                              {faq.q}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0 mt-1">
                            <ChevronDown
                              className={`w-4 h-4 text-charcoal-400 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180 text-public-blue" : ""}`}
                            />
                          </div>
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.18, ease: "easeInOut" }}
                            >
                              <div className="p-4 pt-3 text-xs text-charcoal-700 leading-relaxed bg-brand-cream-card border-t border-border-subtle font-sans font-medium space-y-3">
                                <p className="leading-relaxed">{faq.a}</p>

                                <div className="flex items-center justify-between pt-2 border-t border-dashed border-border-subtle text-[10px] font-mono text-charcoal-500">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      navigator.clipboard.writeText(`Q: ${faq.q}\nA: ${faq.a}`);
                                      triggerToast(
                                        language === "hi"
                                          ? "उत्तर कॉपी किया गया!"
                                          : "FAQ Q&A copied to clipboard!",
                                        "success",
                                      );
                                    }}
                                    className="flex items-center gap-1 text-charcoal-500 hover:text-charcoal-900 transition cursor-pointer"
                                    title={language === "hi" ? "कॉपी करें" : "Copy FAQ text"}
                                  >
                                    <Copy className="w-3 h-3 text-charcoal-400" />
                                    <span>
                                      {language === "hi" ? "उत्तर कॉपी करें" : "Copy Answer"}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setFaqHelpfulVotes((prev) => ({ ...prev, [index]: true }));
                                      triggerToast(
                                        language === "hi"
                                          ? "आपकी प्रतिक्रिया के लिए धन्यवाद!"
                                          : "Thanks for your feedback!",
                                        "success",
                                      );
                                    }}
                                    disabled={isVoted}
                                    className={`flex items-center gap-1 transition ${
                                      isVoted
                                        ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                        : "text-charcoal-500 hover:text-charcoal-900 cursor-pointer"
                                    }`}
                                  >
                                    <span>
                                      {isVoted
                                        ? "✓ " + (language === "hi" ? "सहायक माना गया" : "Helpful")
                                        : "👍 " +
                                          (language === "hi"
                                            ? "क्या यह उत्तर सहायक था?"
                                            : "Was this helpful?")}
                                    </span>
                                  </button>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "procedure" && (
            <motion.div
              key="procedure"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
              id="dossier-panel-procedure"
            >
              {/* Document Wizard Header Banner */}
              <div className="p-5 border border-orange-200 dark:border-orange-800/60 bg-brand-coral-soft rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="bg-orange-600 text-white font-bold font-mono text-[9px] px-2 py-0.5 rounded tracking-wide uppercase">
                      OFFICIAL GUIDE
                    </span>
                    <h3 className="font-display font-extrabold text-charcoal-900 text-sm">
                      {language === "hi"
                        ? "एकीकृत ई-सेवा दस्तावेज़ मार्गदर्शिका"
                        : "Integrated e-Seva Document Wizard Guide"}
                    </h3>
                  </div>
                  <p className="text-[11.5px] text-charcoal-700 leading-relaxed font-sans max-w-xl">
                    {language === "hi"
                      ? "यह मार्गदर्शिका आपके लिए इस दस्तावेज़ को बनाने या उसमें सुधार करने की आधिकारिक सरकारी चरण-दर-चरण प्रक्रिया और आवश्यक पोर्टल लिंक्स प्रदर्शित करती है।"
                      : `This step-by-step assistant guides you through the official process, service fees, Nodal administrative offices, and direct registration links for ${service.title}.`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("procedure");
                    triggerToast(
                      language === "hi"
                        ? "आधिकारिक प्रक्रिया और पोर्टल संपर्क देखें"
                        : "View registration procedures and official portal links.",
                      "info",
                    );
                  }}
                  className="px-4 py-2.5 bg-orange-600 hover:bg-orange-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-xs select-none cursor-pointer"
                >
                  <span>
                    {language === "hi" ? "आधिकारिक पोर्टल लिंक ➔" : "Official Portal Links ➔"}
                  </span>
                </button>
              </div>

              {/* Statistics Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-brand-cream-card p-4 border border-border-subtle rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-charcoal-500 font-bold uppercase tracking-wider font-mono">
                    <CreditCard className="w-3.5 h-3.5 text-brand-coral" />
                    {language === "hi" ? "सरकारी सेवा शुल्क" : "Official SLA Fees"}
                  </div>
                  <strong className="text-charcoal-900 text-sm sm:text-base font-mono tabular-nums block mt-0.5">
                    {service.fees === 0
                      ? language === "hi"
                        ? "निःशुल्क"
                        : "FREE"
                      : `₹ ${service.fees}`}
                  </strong>
                  <p className="text-[10px] text-charcoal-500 leading-normal mt-0.5 font-sans">
                    {language === "hi" ? meta.feesNotes.hi : meta.feesNotes.en}
                  </p>
                </div>

                <div className="bg-brand-cream-card p-4 border border-border-subtle rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-charcoal-500 font-bold uppercase tracking-wider font-mono">
                    <Clock className="w-3.5 h-3.5 text-public-blue" />
                    {language === "hi" ? "मानक समय-सीमा (SLA)" : "Standard Processing (SLA)"}
                  </div>
                  <strong className="text-charcoal-900 text-sm sm:text-base font-mono tabular-nums block mt-0.5 font-bold">
                    {service.processingTime}
                  </strong>
                  <p className="text-[10px] text-charcoal-500 leading-normal mt-0.5 font-sans">
                    {language === "hi"
                      ? "कार्य दिवस (अधिकतम निर्धारित सीमा)"
                      : "Maximum timeline under Public Guarantee Acts."}
                  </p>
                </div>

                <div className="bg-brand-cream-card p-4 border border-border-subtle rounded-xl space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] text-charcoal-500 font-bold uppercase tracking-wider font-mono">
                    <Landmark className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {language === "hi" ? "सक्षम प्राधिकारी कार्यालय" : "Approved Signing Authority"}
                  </div>
                  <strong className="text-charcoal-900 text-xs block pt-0.5 font-sans font-bold leading-tight truncate">
                    {language === "hi" ? "सक्षम नोडल अधिकारी स्तर" : "Nodal Executive Magistrate"}
                  </strong>
                  <p className="text-[10.5px] text-charcoal-500 leading-snug mt-1 font-sans">
                    {language === "hi" ? meta.designatedOffice.hi : meta.designatedOffice.en}
                  </p>
                </div>
              </div>

              <ServiceDocumentChecklist
                service={service}
                language={language}
                checkedDocs={checkedDocs}
                onToggleDoc={handleToggleDocCheckbox}
                onBulkSetDocs={handleBulkSetDocs}
                triggerToast={triggerToast}
                variant="overview"
                onNavigateToTab={(tab) => setActiveTab(tab as any)}
                updateDocuments={meta.updateDocuments}
              />

              {/* Horizontal Progress Tracker */}
              <div
                className="bg-slate-900 dark:bg-slate-950 text-white border border-slate-800 p-5 rounded-2xl space-y-4"
                id="dossier-progress-tracker"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-orange-400">
                      {language === "hi" ? "आवेदन प्रगति ट्रैकर" : "Application Progress Tracker"}
                    </span>
                    <h4 className="text-xs font-extrabold text-white">
                      {language === "hi"
                        ? "अपनी वर्तमान चरण स्थिति चुनें"
                        : "Select Your Current Application Stage"}
                    </h4>
                  </div>
                  <div className="text-[10px] font-mono font-bold tabular-nums px-2 py-0.5 bg-slate-800 text-slate-200 rounded border border-slate-700">
                    {language === "hi" ? "चरण" : "Stage"} {currentStepIndex + 1} /{" "}
                    {(language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en).length}
                  </div>
                </div>

                {/* Progress bar line and nodes */}
                <div className="relative flex items-center justify-between px-2 pt-2 pb-6 overflow-x-auto scrollbar-none">
                  <div className="absolute top-[21px] left-8 right-8 h-0.5 bg-slate-800 z-0" />

                  <div
                    className="absolute top-[21px] left-8 h-0.5 bg-orange-500 transition-all duration-300 z-0"
                    style={{
                      width: `${(currentStepIndex / ((language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en).length - 1)) * 100}%`,
                      maxWidth: "calc(100% - 4rem)",
                    }}
                  />

                  {(language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en).map(
                    (step, idx) => {
                      const parts = step.split(":");
                      const heading = parts[0];
                      const isCompleted = idx < currentStepIndex;
                      const isActive = idx === currentStepIndex;

                      return (
                        <button
                          type="button"
                          key={idx}
                          onClick={() => {
                            setCurrentStepIndex(idx);
                            triggerToast(
                              language === "hi"
                                ? `चरण ${idx + 1} पर स्विच किया गया: ${heading}`
                                : `Switched to Step ${idx + 1}: ${heading}`,
                              "info",
                            );
                          }}
                          className="relative z-10 flex flex-col items-center group cursor-pointer focus:outline-none min-w-[70px]"
                        >
                          <div
                            className={`w-[26px] h-[26px] rounded-full flex items-center justify-center font-mono font-black text-[10px] tabular-nums border-2 transition-all duration-200 ${
                              isActive
                                ? "bg-orange-600 border-orange-600 text-white scale-110"
                                : isCompleted
                                  ? "bg-slate-900 border-orange-500 text-orange-400"
                                  : "bg-slate-950 border-slate-700 text-slate-400 group-hover:border-slate-500 group-hover:text-slate-200"
                            }`}
                          >
                            {isCompleted ? "✓" : idx + 1}
                          </div>

                          <span
                            className={`absolute top-[32px] text-[9px] font-bold font-sans text-center transition-all duration-200 w-20 truncate ${
                              isActive
                                ? "text-orange-400 font-extrabold"
                                : isCompleted
                                  ? "text-slate-200 font-medium"
                                  : "text-slate-400 font-normal"
                            }`}
                            title={heading}
                          >
                            {heading}
                          </span>
                        </button>
                      );
                    },
                  )}
                </div>

                {/* Active Step Highlight Detail Panel */}
                {(() => {
                  const currentStepStr =
                    (language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en)[
                      currentStepIndex
                    ] || "";
                  const parts = currentStepStr.split(":");
                  const heading = parts[0];
                  const details = parts.slice(1).join(":");

                  return (
                    <div className="bg-slate-950 border border-slate-800 p-4 rounded-xl space-y-2.5 relative overflow-hidden">
                      <div className="absolute top-0 left-0 bottom-0 w-1 bg-orange-500" />
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-mono font-bold bg-orange-600/20 text-orange-300 border border-orange-500/30 px-1.5 py-0.5 rounded uppercase tracking-wider">
                          {language === "hi" ? "सक्रिय चरण विवरण" : "Active Stage Guideline"}
                        </span>

                        <div className="flex items-center gap-1.5 select-none">
                          <button
                            type="button"
                            disabled={currentStepIndex === 0}
                            onClick={() => {
                              setCurrentStepIndex((prev) => Math.max(0, prev - 1));
                            }}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-30 disabled:pointer-events-none text-white transition text-[10px] font-bold px-2 border-0 cursor-pointer"
                          >
                            ← {language === "hi" ? "पीछे" : "Prev"}
                          </button>
                          <button
                            type="button"
                            disabled={
                              currentStepIndex ===
                              (language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en).length -
                                1
                            }
                            onClick={() => {
                              setCurrentStepIndex((prev) =>
                                Math.min(
                                  (language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en)
                                    .length - 1,
                                  prev + 1,
                                ),
                              );
                            }}
                            className="p-1 rounded bg-orange-600 hover:bg-orange-500 text-white disabled:opacity-30 disabled:pointer-events-none transition text-[10px] font-extrabold px-2 border-0 cursor-pointer"
                          >
                            {language === "hi" ? "आगे" : "Next"} →
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h5 className="text-xs font-extrabold text-white font-sans">{heading}</h5>
                        {details && (
                          <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                            {details}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex items-start gap-1.5 leading-normal">
                        <span className="text-orange-400 shrink-0">💡</span>
                        <span>
                          {language === "hi"
                            ? "सुझाव: इस चरण को पूर्ण करने के बाद, अपनी वास्तविक समय प्रगति को ट्रैक करने के लिए अगले चरण पर आगे बढ़ें।"
                            : "Tip: Once you finish this step, click 'Next' or select the next node above to advance your tracker."}
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Step by Step Flow list */}
              <div className="space-y-4 bg-brand-cream-card border border-border-subtle p-5 rounded-2xl">
                <h4 className="font-display font-bold text-charcoal-900 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-border-subtle pb-2.5">
                  <Scroll className="w-4.5 h-4.5 text-brand-coral" />
                  {language === "hi"
                    ? "आधिकारिक चरण-दर-चरण प्रक्रिया प्रवाह"
                    : "Official Step-by-Step Allocation Flow"}
                </h4>

                <div className="relative border-l border-border-subtle ml-2.5 pl-4 pt-1 space-y-4 text-xs font-sans">
                  {(language === "hi" ? meta.stepByStep.hi : meta.stepByStep.en).map(
                    (step, idx) => {
                      const parts = step.split(":");
                      const heading = parts[0];
                      const details = parts.slice(1).join(":");
                      const isCompleted = idx < currentStepIndex;
                      const isActive = idx === currentStepIndex;

                      return (
                        <div
                          key={idx}
                          onClick={() => {
                            setCurrentStepIndex(idx);
                            triggerToast(
                              language === "hi"
                                ? `चरण ${idx + 1} पर स्विच किया गया: ${heading}`
                                : `Switched to Step ${idx + 1}: ${heading}`,
                              "info",
                            );
                          }}
                          className={`relative pl-2 py-2 rounded-xl transition-colors duration-150 cursor-pointer ${
                            isActive
                              ? "bg-brand-coral-soft border border-orange-200 dark:border-orange-800/60"
                              : "hover:bg-brand-cream-bg"
                          }`}
                        >
                          <div
                            className={`absolute -left-[20px] top-3 w-4.5 h-4.5 font-extrabold font-mono text-[9px] tabular-nums rounded-full flex items-center justify-center border-2 border-brand-cream-card transition-all duration-200 ${
                              isActive
                                ? "bg-orange-600 text-white scale-110"
                                : isCompleted
                                  ? "bg-emerald-600 text-white"
                                  : "bg-slate-800 text-white"
                            }`}
                          >
                            {isCompleted ? "✓" : idx + 1}
                          </div>

                          <div className="flex items-center gap-2">
                            <strong
                              className={`font-bold block ${
                                isActive
                                  ? "text-brand-coral-text"
                                  : isCompleted
                                    ? "text-charcoal-700"
                                    : "text-charcoal-900"
                              }`}
                            >
                              {heading}
                            </strong>
                            {isActive && (
                              <span className="text-[9px] font-mono font-bold bg-orange-100 dark:bg-orange-950/60 text-orange-800 dark:text-orange-300 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                {language === "hi" ? "सक्रिय चरण" : "Active Stage"}
                              </span>
                            )}
                            {isCompleted && (
                              <span className="text-[9px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 px-1.5 py-0.5 rounded uppercase tracking-wider">
                                {language === "hi" ? "पूर्ण" : "Completed"}
                              </span>
                            )}
                          </div>

                          {details && (
                            <p
                              className={`font-normal leading-relaxed text-[11.5px] pr-2 mt-0.5 ${
                                isActive
                                  ? "text-charcoal-700"
                                  : isCompleted
                                    ? "text-charcoal-500"
                                    : "text-charcoal-500"
                              }`}
                            >
                              {details}
                            </p>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>
              </div>

              {/* Direct Government Application Links */}
              <div className="p-5 border border-border-subtle rounded-2xl bg-brand-cream-bg space-y-3">
                <h4 className="font-display font-bold text-charcoal-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <ExternalLink className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" />
                  {language === "hi"
                    ? "आधिकारिक डिजिटल राज्य / राष्ट्रीय पोर्टल लिंक्स"
                    : "Direct Official State / Federal Registration Ports"}
                </h4>
                <p className="text-[11px] text-charcoal-500 font-sans leading-relaxed">
                  {language === "hi"
                    ? "भारत सरकार के अधिकृत आईटी प्रणालियों व संबंधित राज्यों के स्थानीय राजस्व वेब पोर्टलों हेतु सीधे लिंक:"
                    : "Direct internet links to authorized state e-District platforms and central federal IT governance frameworks:"}
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1 select-none">
                  {meta.externalLinks.map((link, idx) => (
                    <a
                      key={idx}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-brand-cream-card hover:bg-emerald-50 dark:hover:bg-emerald-950/30 text-charcoal-700 hover:text-emerald-800 dark:hover:text-emerald-300 border border-border-subtle hover:border-emerald-300 dark:hover:border-emerald-700 text-xs font-sans font-bold rounded-xl transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      <span>{link.label}</span>
                      <ExternalLink className="w-3 h-3 text-charcoal-400 shrink-0" />
                    </a>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "documents" && (
            <motion.div
              key="documents"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
              id="dossier-panel-documents"
            >
              <ServiceDocumentChecklist
                service={service}
                language={language}
                checkedDocs={checkedDocs}
                onToggleDoc={handleToggleDocCheckbox}
                onBulkSetDocs={handleBulkSetDocs}
                triggerToast={triggerToast}
                variant="full"
                onNavigateToTab={(tab) => setActiveTab(tab as any)}
                updateDocuments={meta.updateDocuments}
              />
            </motion.div>
          )}

          {activeTab === "centers" && (
            <motion.div
              key="centers"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
              id="dossier-panel-centers"
            >
              {/* Filter Pincode Form */}
              <div className="bg-brand-cream-bg border border-border-subtle rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1 text-center md:text-left">
                  <h4 className="text-xs font-extrabold text-charcoal-900 uppercase tracking-tight">
                    {language === "hi"
                      ? "पिन कोड द्वारा नजदीकी ई-गवर्नेंस केंद्र खोजें"
                      : "Locate Physical Registration Centers Nearby"}
                  </h4>
                  <p className="text-[11px] text-charcoal-500 max-w-lg">
                    {language === "hi"
                      ? "अपने क्षेत्र के ई-डिस्ट्रिक्ट केंद्रों, प्रज्ञा केंद्रों, सीएससी सेंटरों और सीएससी संचालकों की सूची देखने के लिए 6-अंकीय पोस्टल कोड खोजें।"
                      : `Enter your 6-digit postal pincode to scan matching CSC, Akshaya, or designated e-District locations in your vicinity.`}
                  </p>
                </div>

                <form
                  onSubmit={handlePincodeSearch}
                  className="flex items-center gap-2 shrink-0 w-full md:w-auto"
                >
                  <input
                    type="text"
                    maxLength={6}
                    value={pincodeQuery}
                    onChange={(e) => setPincodeQuery(e.target.value)}
                    placeholder={language === "hi" ? "उदा. 800001" : "e.g. 560001"}
                    className="bg-brand-cream-card border border-border-subtle text-charcoal-900 py-2 px-3.5 rounded-xl text-xs font-bold font-mono tabular-nums outline-none focus:border-brand-coral focus:ring-2 focus:ring-brand-coral/15 w-full md:w-32"
                  />
                  <button
                    type="submit"
                    className="bg-public-blue hover:bg-public-blue-hover text-on-primary px-4 py-2.5 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer select-none"
                  >
                    {language === "hi" ? "खोजें" : "Search Centers"}
                  </button>
                </form>
              </div>

              {/* Main locator columns with maps layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5" id="locator-layout-grid">
                {/* Left side list of centers (5 cols) */}
                <div className="md:col-span-5 space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
                  {searchedCenters.map((center) => {
                    const isSelected = selectedCenterId === center.id;
                    return (
                      <div
                        key={center.id}
                        onClick={() => setSelectedCenterId(center.id)}
                        className={`border p-4 rounded-2xl text-left transition duration-200 cursor-pointer ${
                          isSelected
                            ? "bg-slate-900 dark:bg-slate-950 border-slate-900 dark:border-brand-coral text-white shadow-xs"
                            : "bg-brand-cream-bg hover:bg-brand-cream-dark/60 border-border-subtle text-charcoal-900"
                        }`}
                        id={`center-card-${center.id}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <strong className="text-xs font-extrabold tracking-tight leading-snug">
                            {center.name}
                          </strong>
                          <span
                            className={`text-[9px] font-mono tabular-nums px-2 py-0.5 rounded font-bold shrink-0 truncate ${
                              isSelected
                                ? "bg-orange-600 text-white"
                                : "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                            }`}
                          >
                            {center.distance}
                          </span>
                        </div>
                        <p
                          className={`text-[10.5px] leading-relaxed font-sans mt-1 ${
                            isSelected ? "text-slate-300" : "text-charcoal-500"
                          }`}
                        >
                          {center.address}
                        </p>

                        <div
                          className={`mt-3 pt-2.5 border-t border-dashed flex items-center justify-between text-[10px] font-mono tabular-nums ${
                            isSelected ? "border-white/15 text-slate-300" : "border-border-subtle text-charcoal-500"
                          }`}
                        >
                          <span>{center.hours}</span>
                          <span className="font-bold underline">
                            {language === "hi" ? "मैप देखें" : "Show Pin ➔"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Right side map visual (7 cols) */}
                <div
                  className="md:col-span-7 border border-border-subtle rounded-3xl overflow-hidden min-h-[350px] bg-brand-cream-bg relative flex flex-col justify-between"
                  id="map-mock-box"
                >
                  <div className="absolute inset-0 z-0 bg-[#E8ECE9] dark:bg-slate-900 overflow-hidden pointer-events-none select-none">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#9ca3af_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
                    <svg
                      className="absolute inset-0 w-full h-full opacity-65"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M 0,100 Q 150,120 300,100 T 600,150"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="8"
                      />
                      <path
                        d="M 0,100 Q 150,120 300,100 T 600,150"
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth="2"
                      />
                      <path d="M 200,0 L 220,400" fill="none" stroke="#FFFFFF" strokeWidth="6" />
                      <path d="M 200,0 L 220,400" fill="none" stroke="#CBD5E1" strokeWidth="1.5" />
                      <path
                        d="M 100,50 L 400,350"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="5"
                        strokeDasharray="1 3"
                      />
                      {selectedCenter && (
                        <path
                          d={`M 10,120 L ${selectedCenter.lat * 5 + 40},${selectedCenter.lng * 3 + 80}`}
                          fill="none"
                          stroke="#E85D04"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                      )}
                    </svg>

                    {searchedCenters.map((c) => {
                      const isSelected = c.id === selectedCenterId;
                      const topOffset = c.lat * 3.2 + 60;
                      const leftOffset = c.lng * 4.5 + 40;
                      return (
                        <div
                          key={c.id}
                          style={{ top: `${topOffset}px`, left: `${leftOffset}px` }}
                          className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
                        >
                          <div className="relative group/pin">
                            <MapPin
                              className={`w-7 h-7 drop-shadow-md transition-all ${
                                isSelected
                                  ? "text-orange-600 scale-125"
                                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900"
                              }`}
                            />
                            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-[8.5px] font-mono tabular-nums text-white px-1.5 py-0.5 rounded shadow-sm opacity-90 pointer-events-none uppercase font-bold">
                              {c.distance}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Locator map overlay footer panel */}
                  <div className="relative z-10 m-3.5 p-4 bg-brand-cream-card/95 backdrop-blur-md border border-border-subtle rounded-2xl shadow-sm space-y-2 mt-auto text-left w-5/6 max-w-sm">
                    <div className="space-y-0.5">
                      <span className="text-[8px] font-mono font-extrabold text-public-blue block uppercase tracking-widest leading-none">
                        {language === "hi" ? "चयनित केंद्र विवरण" : "ACTIVE ROUTING DESTINATION"}
                      </span>
                      <h4 className="text-xs font-extrabold text-charcoal-900 font-display">
                        {selectedCenter?.name}
                      </h4>
                      <p className="text-[10px] text-charcoal-500 leading-normal font-sans">
                        {selectedCenter?.address}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-border-subtle grid grid-cols-2 gap-3 text-[9.5px] font-mono tabular-nums text-charcoal-700">
                      <div>
                        <span className="text-charcoal-400 block pb-0.5 text-[8px] uppercase select-none">
                          Call Desk
                        </span>
                        <span className="font-extrabold text-brand-coral-text">
                          {selectedCenter?.phone}
                        </span>
                      </div>
                      <div>
                        <span className="text-charcoal-400 block pb-0.5 text-[8px] uppercase select-none">
                          Working Hours
                        </span>
                        <span className="font-extrabold text-charcoal-900">
                          {selectedCenter?.hours}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "support" && (
            <motion.div
              key="support"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
              id="dossier-panel-support"
            >
              <div className="text-left space-y-1.5">
                <h3 className="font-display font-bold text-charcoal-900 text-sm tracking-tight">
                  {language === "hi"
                    ? "आधिकारिक सहायता डेस्क और सामाजिक संपर्क"
                    : "Verified Administrative Helpdesks & Social Point Links"}
                </h3>
                <p className="text-xs text-charcoal-500 max-w-md leading-relaxed font-sans">
                  {language === "hi"
                    ? "चयनित सरकारी प्रलेख प्रभाग द्वारा प्रदान किए गए संचार माध्यमों की सूची ताकि आप विसंगति की स्थिति में शिकायत या मदद प्राप्त कर सकें।"
                    : "Official support networks hosted by the respective ministries for resolving document delays, mistakes or lodging compliance complaints."}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="support-cards-grid">
                {/* Dial helpline card */}
                <div className="border border-border-subtle bg-brand-cream-bg rounded-2xl p-5 text-left flex flex-col justify-between hover:border-brand-coral/50 transition">
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-brand-coral-soft flex items-center justify-center text-brand-coral-text">
                      <Phone className="w-4.5 h-4.5" />
                    </div>
                    <strong className="text-xs font-extrabold block text-charcoal-900 leading-none pt-1">
                      {language === "hi"
                        ? "ई-प्रमाण टोल-फ्री हेल्पलाइन"
                        : "Official Toll-Free Support"}
                    </strong>
                    <p className="text-[10.5px] text-charcoal-500 leading-relaxed font-sans">
                      {language === "hi"
                        ? "संबंधित प्राधिकार के केंद्रीय कॉल सेंटर से संपर्क कर सलाहकारों से तत्काल सवाल पूछें।"
                        : "Connect directly with authorized desk agents at the central nodal call center for instant status queries."}
                    </p>
                  </div>
                  <div className="pt-4 mt-2 border-t border-border-subtle">
                    <span className="text-lg font-mono font-extrabold tabular-nums text-charcoal-900 block">
                      {meta.helpline}
                    </span>
                    <span className="text-[9px] uppercase font-mono tracking-widest text-brand-coral-text font-extrabold block mt-0.5">
                      NATIONAL LINE
                    </span>
                  </div>
                </div>

                {/* Social point handle Twitter */}
                <div className="border border-border-subtle bg-brand-cream-bg rounded-2xl p-5 text-left flex flex-col justify-between hover:border-public-blue/50 transition">
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-public-blue-soft flex items-center justify-center text-public-blue">
                      <Share2 className="w-4.5 h-4.5" />
                    </div>
                    <strong className="text-xs font-extrabold block text-charcoal-900 leading-none pt-1">
                      {language === "hi"
                        ? "आधिकारिक सोशल मीडिया प्रभाग"
                        : "Verified X (Twitter) Support Cell"}
                    </strong>
                    <p className="text-[10.5px] text-charcoal-500 leading-relaxed font-sans">
                      {language === "hi"
                        ? "सोशल मीडिया पर हैशटैग द्वारा जन शिकायत अनुभाग या नोडल मंत्रालय को सीधे संबोधित करें।"
                        : "Post queries with your application acknowledgment code tagging the verified public desk handles for rapid responses."}
                    </p>
                  </div>
                  <div className="pt-4 mt-2 border-t border-border-subtle">
                    <span className="text-xs font-mono font-extrabold text-public-blue block truncate hover:underline">
                      <a
                        href={`https://x.com/${meta.socialX.replace("@", "")}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {meta.socialX} ↗
                      </a>
                    </span>
                    <span className="text-[9px] uppercase font-mono tracking-widest text-charcoal-400 font-extrabold block mt-0.5">
                      OFFICIAL MEDIA DISPATCH
                    </span>
                  </div>
                </div>

                {/* Telegram / Grievance Direct link */}
                <div className="border border-border-subtle bg-brand-cream-bg rounded-2xl p-5 text-left flex flex-col justify-between hover:border-emerald-500/50 transition">
                  <div className="space-y-2">
                    <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 flex items-center justify-center text-emerald-700 dark:text-emerald-300">
                      <Send className="w-4.5 h-4.5" />
                    </div>
                    <strong className="text-xs font-extrabold block text-charcoal-900 leading-none pt-1">
                      {language === "hi"
                        ? "डिजिटल नागरिक टेलीग्राम समुदाय"
                        : "Sewa Digital Telegram Hub"}
                    </strong>
                    <p className="text-[10.5px] text-charcoal-500 leading-relaxed font-sans">
                      {language === "hi"
                        ? "टेलीग्राम पर भारत डॉकसेतु के सहायता समूहों से जुड़ें और सामान्य कागजी अशुद्धियों पर चर्चा करें।"
                        : "Join automated community forums on Telegram to view answers to recurring documentation bottlenecks and files formatting."}
                    </p>
                  </div>
                  <div className="pt-4 mt-2 border-t border-border-subtle">
                    <span className="text-xs font-mono font-extrabold text-emerald-700 dark:text-emerald-400 block truncate hover:underline">
                      <a href={meta.socialTelegram} target="_blank" rel="noreferrer">
                        @eSewaCitizenHelp ↗
                      </a>
                    </span>
                    <span className="text-[9px] uppercase font-mono tracking-widest text-charcoal-400 font-extrabold block mt-0.5">
                      STATE CHANNELS INDEX
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Related Services Section */}
        {relatedServices.length > 0 && (
          <div
            className="mt-8 pt-8 border-t border-border-subtle"
            id="dossier-related-services-section"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-brand-coral shrink-0" />
                  <h3 className="font-display font-bold text-charcoal-900 text-sm tracking-tight">
                    {language === "hi"
                      ? "इस विभाग की संबंधित अन्य सेवाएँ"
                      : "Related Services in this Department"}
                  </h3>
                </div>
                <p className="text-[11px] text-charcoal-500 mt-0.5">
                  {language === "hi"
                    ? `अन्य नागरिक सेवाएँ जो ${service.department} के अंतर्गत आती हैं`
                    : `Other official citizen services managed under ${service.department}`}
                </p>
              </div>
              <span className="text-[10px] font-mono tabular-nums font-bold bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 border border-orange-200 dark:border-orange-900/40 px-2.5 py-1 rounded-full w-fit shrink-0">
                2 {language === "hi" ? "सेवाएँ सुझाई गईं" : "Related Services"}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedServices.map((relService) => {
                const isSaved = savedServiceIds?.includes(relService.id);

                return (
                  <div
                    key={relService.id}
                    className="bg-brand-cream-card border border-border-subtle rounded-2xl p-4 hover:border-brand-coral/60 transition duration-200 shadow-xs hover:shadow-md flex flex-col justify-between group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[9px] font-mono font-extrabold uppercase tracking-wider bg-brand-cream-dark text-charcoal-700 px-2 py-0.5 rounded-full border border-border-subtle">
                          {relService.category}
                        </span>

                        {onToggleSave && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSave(relService.id);
                            }}
                            className="p-1 text-charcoal-400 hover:text-rose-600 dark:hover:text-rose-400 transition cursor-pointer"
                            title={isSaved ? "Remove Bookmark" : "Bookmark Service"}
                          >
                            <Bookmark
                              className={`w-3.5 h-3.5 ${isSaved ? "fill-rose-600 text-rose-600" : ""}`}
                            />
                          </button>
                        )}
                      </div>

                      <h4 className="font-display font-bold text-charcoal-900 text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-brand-coral-text transition-colors">
                        {relService.title}
                      </h4>

                      <p className="text-[11px] text-charcoal-500 line-clamp-2 leading-relaxed font-sans">
                        {relService.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between gap-2 text-[10.5px]">
                      <div className="flex items-center gap-3 font-mono tabular-nums text-charcoal-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-charcoal-400 shrink-0" />
                          <span>{relService.processingTime}</span>
                        </span>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                          {relService.fees === 0 ? "Free" : `₹${relService.fees}`}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (onSelectService) {
                            onSelectService(relService);
                          } else {
                            triggerToast(`Opening ${relService.title}...`, "info");
                          }
                        }}
                        className="inline-flex items-center gap-1 font-extrabold text-brand-coral-text hover:opacity-80 transition text-[11px] cursor-pointer"
                      >
                        <span>{language === "hi" ? "विवरण देखें" : "View Dossier"}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Footer Bottom operations CTA bar */}
      <div
        className="bg-brand-cream-bg border-t border-border-subtle p-5 md:px-8 flex flex-col sm:flex-row items-center justify-between gap-4"
        id="dossier-panel-footer"
      >
        <div>
          <button
            onClick={downloadCheatsheet}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-cream-card hover:bg-brand-cream-dark border border-border-subtle font-bold rounded-xl text-xs text-charcoal-700 transition cursor-pointer shadow-xs"
            id="download-cheatsheet-btn"
          >
            <Download className="w-4 h-4 text-brand-coral-text" />
            <span>
              {language === "hi"
                ? "नागरिक चेकलिस्ट (TXT) डाउनलोड करें"
                : "Download Citizen Dossier Checklist (TXT)"}
            </span>
          </button>
        </div>

        <div className="flex gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={onBack}
            className="px-4 py-2.5 hover:bg-brand-cream-dark font-bold rounded-xl text-xs text-charcoal-500 hover:text-charcoal-900 transition cursor-pointer border border-transparent whitespace-nowrap"
          >
            {language === "hi" ? "रद्द करें" : "Cancel"}
          </button>

          <a
            href={meta.website}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 font-bold rounded-xl text-xs text-on-primary transition cursor-pointer shadow-xs active:scale-95 whitespace-nowrap"
            id="proceed-form-btn"
          >
            <span>
              {language === "hi"
                ? "आधिकारिक पोर्टल पर आवेदन करें"
                : "Apply on Official Portal"}
            </span>
            <ExternalLink className="w-4 h-4 shrink-0 text-on-primary" />
          </a>
        </div>
      </div>
    </div>
  );
}
