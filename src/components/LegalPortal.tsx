import React, { useState, useEffect } from "react";
import {
  Shield,
  Scale,
  BookOpen,
  Info,
  Download,
  FileText,
  AlertTriangle,
  Building2,
  Globe2,
  MapPin,
  UserCheck,
  HelpCircle,
  FileCheck2,
  Lock,
  Eye,
  Scroll,
  Handshake,
  CheckCircle2,
  Printer,
} from "lucide-react";

import type { LegalSectionId } from "@/lib/deep-link";

interface LegalPortalProps {
  language: string;
  defaultSection?: LegalSectionId;
  triggerToast: (msg: string, type?: "success" | "info" | "error") => void;
  onBackToServices?: () => void;
  onSectionChange?: (section: LegalSectionId) => void;
}

export default function LegalPortal({
  language,
  defaultSection = "about",
  triggerToast,
  onBackToServices,
  onSectionChange,
}: LegalPortalProps) {
  const [activeSection, setActiveSection] = useState<LegalSectionId>(defaultSection);

  useEffect(() => {
    if (defaultSection) {
      setActiveSection(defaultSection);
    }
  }, [defaultSection]);

  const handlePrint = () => {
    triggerToast(
      language === "hi"
        ? "दस्तावेज़ प्रिटिंग डायलॉग तैयार किया जा रहा है..."
        : "Preparing printer-friendly document layout...",
      "info",
    );
    window.print();
  };

  const tabs = [
    {
      id: "about" as const,
      label_en: "About & Vision",
      label_hi: "हमारे बारे में",
      icon: Info,
      color: "text-blue-600 dark:text-blue-400 bg-blue-100/70 dark:bg-blue-950/40",
    },
    {
      id: "privacy" as const,
      label_en: "Privacy Policy",
      label_hi: "गोपनीयता नीति",
      icon: Shield,
      color: "text-emerald-600 dark:text-emerald-400 bg-emerald-100/70 dark:bg-emerald-950/40",
    },
    {
      id: "terms" as const,
      label_en: "Terms & Conditions",
      label_hi: "नियम एवं शर्तें",
      icon: Handshake,
      color: "text-amber-600 dark:text-amber-400 bg-amber-100/70 dark:bg-amber-950/40",
    },
    {
      id: "cookies" as const,
      label_en: "Cookie Policy",
      label_hi: "कुकी नीति",
      icon: FileText,
      color: "text-purple-600 dark:text-purple-400 bg-purple-100/70 dark:bg-purple-950/40",
    },
    {
      id: "disclaimer" as const,
      label_en: "Disclaimer",
      label_hi: "अस्वीकरण",
      icon: AlertTriangle,
      color: "text-red-600 dark:text-red-400 bg-red-100/70 dark:bg-red-950/40",
    },
    {
      id: "rules" as const,
      label_en: "Rules & Regulations",
      label_hi: "नियम और विनियम",
      icon: Scroll,
      color: "text-charcoal-700 bg-brand-cream-dark",
    },
  ];

  return (
    <div
      className="bg-brand-cream-card border border-border-subtle rounded-3xl shadow-xs overflow-hidden"
      id="national-legal-hub-page"
    >
      {/* Visual Identity banner */}
      <div className="bg-stone-900 text-white p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#FF5A2B] via-white to-emerald-500"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
                {language === "hi"
                  ? "स्वतंत्र नागरिक मार्गदर्शिका"
                  : "Independent Citizen Guide"}
              </span>
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full font-mono font-bold uppercase tracking-wider">
                Public Service Standards
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-black font-display tracking-tight text-white">
              {language === "hi"
                ? "नागरिक मार्गदर्शिका एवं नीति केंद्र"
                : "Editorial Standards & Portal Policies"}
            </h1>
            <p className="text-xs text-slate-200 max-w-xl font-sans leading-relaxed">
              {language === "hi"
                ? "यह गोपनीयता नीति, नियम, विज्ञापन प्रकटीकरण और अस्वीकरण हमारे स्वतंत्र संपादकीय दल द्वारा तैयार किए गए हैं, न कि किसी सरकारी विभाग द्वारा। हम नागरिकों के लिए सरकारी सेवाओं की स्पष्ट और प्रामाणिक जानकारी प्रदान करते हैं।"
                : "These editorial policies, privacy notices, advertising disclosures, and terms are maintained by our independent team (not a government body) to provide clear, verified citizen service checklists and portal links."}
            </p>
          </div>

          <div className="flex flex-row gap-2 shrink-0">
            {onBackToServices && (
              <button
                onClick={onBackToServices}
                className="px-4 py-2 text-xs font-bold text-slate-100 hover:text-white hover:bg-white/20 uppercase tracking-wider rounded-xl transition border border-white/20 cursor-pointer"
              >
                {language === "hi" ? "वापस सेवा पर" : "Back to Services"}
              </button>
            )}
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-1.5 border border-white/15 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              {language === "hi" ? "प्रिंट लें" : "Print Copy"}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
        {/* Sidebar Tabs - 3 Cols */}
        <div className="md:col-span-3 bg-brand-cream-bg p-4 border-b md:border-b-0 md:border-r border-border-subtle justify-between flex flex-col gap-6">
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-bold text-charcoal-500 uppercase tracking-widest pl-2 block">
              {language === "hi" ? "दस्तावेज़ अनुभाग" : "DOCUMENT INDEX"}
            </span>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeSection === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveSection(tab.id);
                      onSectionChange?.(tab.id);
                    }}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? "bg-brand-cream-card border-border-subtle shadow-xs text-brand-coral-text font-extrabold"
                        : "bg-transparent border-transparent text-charcoal-700 hover:bg-brand-cream-dark hover:text-charcoal-900 font-semibold"
                    }`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${tab.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span
                      className={`text-xs tracking-tight font-sans ${isSelected ? "text-brand-coral-text" : "text-charcoal-900"}`}
                    >
                      {language === "hi" ? tab.label_hi : tab.label_en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-brand-cream-card rounded-2xl border border-border-subtle p-3 text-center space-y-1">
            <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mx-auto" />
            <span className="text-[9px] font-extrabold text-charcoal-900 uppercase block tracking-wider">
              {language === "hi" ? "स्वतंत्र संपादकीय पहल" : "Independent Editorial"}
            </span>
            <span className="text-[8px] font-mono text-charcoal-500 block">
              Civic Literacy Initiative
            </span>
          </div>
        </div>

        {/* Content Page - 9 Cols */}
        <div className="md:col-span-9 p-6 sm:p-8 space-y-6">
          {/* Header Action Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border-subtle pb-4">
            <div className="flex items-center gap-2">
              {activeSection === "about" && <Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />}
              {activeSection === "privacy" && <Shield className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
              {activeSection === "terms" && <Handshake className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
              {activeSection === "cookies" && <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
              {activeSection === "disclaimer" && <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />}
              {activeSection === "rules" && <Scroll className="w-5 h-5 text-charcoal-700" />}

              <h2 className="font-display font-black text-lg text-charcoal-900">
                {activeSection === "about" &&
                  (language === "hi"
                    ? "हमारे बारे में"
                    : "About SewaNadu (Mission & Editorial Scope)")}
                {activeSection === "privacy" &&
                  (language === "hi"
                    ? "गोपनीयता नीति (Privacy Policy)"
                    : "Privacy Policy (Data & Advertising Disclosures)")}
                {activeSection === "terms" &&
                  (language === "hi"
                    ? "नियम और शर्तें (Terms & Conditions)"
                    : "Terms & Conditions (Usage Guidelines)")}
                {activeSection === "cookies" &&
                  (language === "hi"
                    ? "कुकी नीति (Cookie Policy)"
                    : "Cookie Policy (Storage & Ad Preferences)")}
                {activeSection === "disclaimer" &&
                  (language === "hi"
                    ? "वेबसाइट अस्वीकरण (Disclaimer)"
                    : "Website Disclaimer (No Government Affiliation)")}
                {activeSection === "rules" &&
                  (language === "hi" ? "नियम और विनियम" : "Public Service Standards & Charters")}
              </h2>
            </div>
          </div>

          <div className="space-y-5 text-xs text-charcoal-700 leading-relaxed font-sans font-normal">
            {/* 1. ABOUT US PAGE */}
            {activeSection === "about" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-4 bg-brand-coral/5 rounded-2xl border border-brand-coral/20 space-y-2">
                  <h4 className="font-display font-extrabold text-charcoal-900 text-[13px] flex items-center gap-1.5">
                    <Globe2 className="w-4 h-4 text-brand-coral-text" />
                    {language === "hi"
                      ? "हमारा उद्देश्य: नागरिकों के लिए सरल और स्पष्ट सेवा मार्गदर्शन"
                      : "Our Mission: Clear Document Checklists for Every Citizen"}
                  </h4>
                  <p className="leading-relaxed text-charcoal-700">
                    {language === "hi"
                      ? "SewaNadu एक स्वतंत्र नागरिक ई-सेवा सूचना निर्देशिका है। हमारा उद्देश्य केंद्र और राज्य सरकार की योजनाओं एवं प्रमाण-पत्र सेवाओं के लिए आवश्यक दस्तावेज़, आधिकारिक शुल्क, समय-सीमा और सरकारी पोर्टल लिंक को 11 भारतीय भाषाओं में सरल रूप से प्रस्तुत करना है।"
                      : "SewaNadu is an independent citizen e-services information directory and document checklist guide. Maintained outside any government ministry, our goal is to organize verified prerequisites, statutory fees, processing timelines, and official .gov.in portal links across 11 Indian languages."}
                  </p>
                </div>

                <h3 className="font-extrabold text-brand-coral-text text-xs uppercase tracking-wider font-mono border-b border-border-subtle pb-1.5 pt-3">
                  {language === "hi"
                    ? "संपादकीय स्वतंत्रता एवं पारदर्शिता"
                    : "Editorial Independence & Transparency"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "हम स्पष्ट करना चाहते हैं कि यह मंच किसी सरकारी मंत्रालय से संबद्ध नहीं है और हम नागरिकों की ओर से कोई आवेदन या शुल्क स्वीकार नहीं करते हैं। हमारे गाइड और पात्रता उपकरण नागरिकों को आधिकारिक सरकारी पोर्टल पर आवेदन करने से पहले पूरी तैयारी करने में सहायता करते हैं।"
                    : "SewaNadu is not affiliated with any central or state government authority, and we never process applications or collect government fees. Every checklist and eligibility tool helps citizens prepare accurately before applying directly on official government portals."}
                </p>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "वेबसाइट के संचालन एवं होस्टिंग खर्चों को पूरा करने के लिए इस मंच पर विज्ञापन (जैसे Google AdSense) प्रदर्शित किए जा सकते हैं। विज्ञापन सामग्री को संपादकीय जानकारी से स्पष्ट रूप से अलग रखा जाता है।"
                    : "To keep this resource free for all visitors, SewaNadu is supported by third-party advertising such as Google AdSense. Advertisements are clearly distinguished from editorial service guides and never influence our directory listings."}
                </p>
              </div>
            )}

            {/* 2. PRIVACY POLICY */}
            {activeSection === "privacy" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200 rounded-2xl border border-emerald-200 dark:border-emerald-800/40 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-display font-extrabold text-[12px] text-emerald-900 dark:text-emerald-200">
                      {language === "hi"
                        ? "गोपनीयता एवं विज्ञापन पारदर्शिता सूचना"
                        : "Privacy-First Architecture & Advertising Transparency"}
                    </h5>
                    <p className="text-[11px] leading-relaxed font-normal text-emerald-800 dark:text-emerald-300/90 mt-1">
                      {language === "hi"
                        ? "SewaNadu किसी भी प्रकार का लॉगिन, खाता पंजीकरण या व्यक्तिगत पहचान विवरण (जैसे आधार, पैन, ईमेल या मोबाइल नंबर) एकत्र नहीं करता है। इस वेबसाइट पर तृतीय-पक्ष विक्रेता (Google सहित) विज्ञापन दिखाने के लिए कुकीज़ का उपयोग कर सकते हैं।"
                        : "SewaNadu operates without user accounts or login forms and never collects personal identity identifiers such as Aadhaar numbers, PAN numbers, emails, or phone numbers. Third-party vendors, including Google, may use cookies to serve ads based on a user's prior visits to this or other websites."}
                    </p>
                  </div>
                </div>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  1.{" "}
                  {language === "hi"
                    ? "डेटा संग्रहण की सीमाएं (स्थानीय और सुरक्षित)"
                    : "Zero Personal Data Collection & Local Preferences"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "SewaNadu बिना किसी लॉगिन, खाता पंजीकरण या व्यक्तिगत डेटा संग्रह के काम करता है। केवल भाषा, थीम, बुकमार्क और दस्तावेज़ चेकलिस्ट की स्थिति आपके ब्राउज़र के 'localStorage' में स्थानीय रूप से सहेजी जाती है।"
                    : "SewaNadu requires no login or registration. Only non-personal interface preferences such as language, color theme, state filter, bookmarks, and document checklist ticks are saved locally in your browser's localStorage and never uploaded to our servers."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  2.{" "}
                  {language === "hi"
                    ? "तृतीय-पक्ष विज्ञापन एवं Google AdSense कुकीज़"
                    : "Third-Party Advertising & Google AdSense Cookies"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "Google और उसके भागीदार विज्ञापन कुकीज़ के माध्यम से उपयोगकर्ता की रुचि के आधार पर विज्ञापन प्रदर्शित कर सकते हैं। उपयोगकर्ता Google Ads Settings पर जाकर व्यक्तिगत विज्ञापनों (Personalized Ads) से ऑप्ट-आउट कर सकते हैं या अपनी कुकी सेटिंग्स बदल सकते हैं।"
                    : "Google's use of advertising cookies enables it and its partners to serve ads to visitors based on their visit to this site and other sites on the Internet. Visitors may opt out of personalized advertising via Google Ads Settings (https://www.google.com/settings/ads) or manage consent preferences directly in our Cookie Settings panel."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  3.{" "}
                  {language === "hi"
                    ? "आईटी अधिनियम (IT Act) अनुपालन"
                    : "Standard IT Act (India) Regulatory Conformance"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "यह नीति भारतीय सूचना प्रौद्योगिकी अधिनियम (IT Act 2000) और उपभोक्ता सुरक्षा मानकों के अनुरूप तैयार की गई है।"
                    : "Our privacy practices align with applicable provisions of the Indian Information Technology Act (2000) and regional visitor consent standards."}
                </p>
              </div>
            )}

            {/* 3. TERMS & CONDITIONS */}
            {activeSection === "terms" && (
              <div className="space-y-4 animate-fade-in">
                <p className="text-charcoal-500 italic pb-2 border-b border-border-subtle">
                  {language === "hi"
                    ? "अंतिम संशोधन: 5 अगस्त, 2026. उपयोग की शर्तें।"
                    : "Last Updated: August 5, 2026. Terms Governing Use of SewaNadu."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  1.{" "}
                  {language === "hi"
                    ? "सूचनात्मक निर्देशिका का स्वरूप"
                    : "Informational Scope & Non-Official Status"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "यह नियम और शर्तें स्वतंत्र रूप से SewaNadu संपादकीय टीम द्वारा प्रकाशित की गई हैं। यह वेबसाइट सरकारी सेवाओं के आवश्यक दस्तावेज़, शुल्क और पात्रता नियमों की जानकारी प्रदान करने हेतु एक सूचनात्मक मार्गदर्शिका है।"
                    : "SewaNadu is an independently operated informational guide detailing Indian central and state government service requirements, checklists, indicative fees, and official portal links. We are not a government portal or application intermediary."}
                </p>

                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-800/40 space-y-1.5 text-amber-900 dark:text-amber-200 my-2.5">
                  <span className="font-extrabold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    {language === "hi"
                      ? "आधिकारिक पोर्टल सत्यापन:"
                      : "Official Portal Verification:"}
                  </span>
                  <p className="text-[10.5px] leading-relaxed text-amber-800 dark:text-amber-300/90">
                    {language === "hi"
                      ? "सभी वास्तविक प्रमाण-पत्र आवेदन, शुल्क भुगतान और स्थिति जांच केवल संबंधित अधिकृत सरकारी पोर्टल (.gov.in / .nic.in) या सामान्य सेवा केंद्रों (CSC) के माध्यम से ही किए जाने चाहिए। इस साइट पर मौजूद मार्गदर्शिकाएँ केवल पूर्व-तैयारी के लिए हैं।"
                      : "All official applications, fee payments, and certificate issuances must be completed directly on the authorized .gov.in or .nic.in portal or through an authorized Common Service Center (CSC). Tools on SewaNadu are strictly for citizen preparation and guidance."}
                  </p>
                </div>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  2.{" "}
                  {language === "hi"
                    ? "विज्ञापन एवं तृतीय-पक्ष लिंक"
                    : "Advertising & Third-Party Links"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "इस वेबसाइट पर Google AdSense सहित तृतीय-पक्ष विज्ञापन प्रदर्शित किए जा सकते हैं। विज्ञापन स्पष्ट रूप से चिह्नित होते हैं और आधिकारिक सरकारी लिंक से अलग रखे जाते हैं।"
                    : "This website may display advertising served by Google AdSense and partner networks. Advertisements are clearly separated from editorial checklists, and outbound links to official government portals are provided for direct citizen navigation."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  3.{" "}
                  {language === "hi"
                    ? "स्वीकार्य उपयोग और सुरक्षा"
                    : "Acceptable Use & Security"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "इस वेब पोर्टल का उपयोग केवल व्यक्तिगत एवं सूचनात्मक उद्देश्यों के लिए अनुमत है। अनधिकृत स्वचालित स्क्रैपिंग, स्पैमिंग या किसी संवेदनशील व्यक्तिगत विवरण को दर्ज करना निषिद्ध है।"
                    : "You agree to use SewaNadu strictly for lawful informational lookup. Automated scraping, abusive traffic, or submitting sensitive personal identifiers (such as Aadhaar numbers, passwords, or OTPs) is prohibited."}
                </p>
              </div>
            )}

            {/* 3.1 COOKIE POLICY */}
            {activeSection === "cookies" && (
              <div className="space-y-4 animate-fade-in">
                <p className="text-charcoal-500 italic pb-2 border-b border-border-subtle">
                  {language === "hi"
                    ? "अंतिम संशोधन: 5 अगस्त, 2026. कुकी पारदर्शिता नीति।"
                    : "Last Updated: August 5, 2026. Cookie & Storage Transparency Policy."}
                </p>

                <div className="p-3 bg-indigo-50/70 dark:bg-indigo-950/30 text-indigo-950 dark:text-indigo-200 rounded-2xl border border-indigo-200/70 dark:border-indigo-800/40 flex items-start gap-2.5">
                  <FileText className="w-4 h-4 text-indigo-700 dark:text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-display font-extrabold text-[12px] text-indigo-900 dark:text-indigo-200">
                      {language === "hi"
                        ? "कुकीज़ और स्थानीय भंडारण (Local Storage) का विवरण"
                        : "Cookies & Local Browser Storage Transparency"}
                    </h5>
                    <p className="text-[11px] leading-relaxed font-normal text-indigo-800 dark:text-indigo-300/90 mt-1">
                      {language === "hi"
                        ? "हम इस वेबसाइट पर भाषा वरीयता, थीम मोड और दस्तावेज़ चेकलिस्ट चिह्न याद रखने के लिए केवल आवश्यक स्थानीय स्टोरेज (localStorage) का उपयोग करते हैं। यह जानकारी आपके डिवाइस तक ही सीमित रहती है।"
                        : "We use essential browser storage (localStorage) solely to remember your non-personal display preferences (language, theme, state filter, bookmarks, and document checklist ticks). No login session or personal identity data is stored."}
                    </p>
                  </div>
                </div>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  1.{" "}
                  {language === "hi"
                    ? "स्थानीय भंडारण (Client-Side LocalStorage)"
                    : "Essential Client-Side Storage"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "पोर्टल पर आपकी भाषा, राज्य फ़िल्टर और चेकलिस्ट की स्थिति केवल आपके ब्राउज़र में सहेजी जाती है। आप अपने ब्राउज़र की सेटिंग्स में जाकर किसी भी समय इसे पूरी तरह साफ़ (Clear) कर सकते हैं।"
                    : "SewaNadu stores only non-personal UI preferences—such as selected language, theme mode, state filter, and document readiness checkboxes—in your browser's localStorage. You can clear this storage anytime through your browser settings."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  2.{" "}
                  {language === "hi"
                    ? "तृतीय-पक्ष विज्ञापन एवं विश्लेषण कुकीज़ (Google AdSense)"
                    : "Third-Party Advertising & Analytics Cookies (Google AdSense)"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "वेबसाइट के संचालन को निःशुल्क बनाए रखने के लिए Google और अन्य विज्ञापन भागीदार कुकीज़ का उपयोग कर सकते हैं ताकि प्रासंगिक विज्ञापन दिखाए जा सकें और ट्रैफ़िक मापा जा सके। जहां आवश्यक हो, सहमति के बिना व्यक्तिगत विज्ञापन कुकीज़ सेट नहीं की जाती हैं।"
                    : "Google and third-party advertising partners may set cookies to deliver relevant advertisements and measure ad performance. Where required by regional privacy laws, personalized advertising cookies are only activated after visitor consent."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  3.{" "}
                  {language === "hi"
                    ? "कुकीज़ को नियंत्रित और निष्क्रिय करना"
                    : "How to Manage & Opt Out of Cookies"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "आप अपनी ब्राउज़र सेटिंग्स से कुकीज़ को नियंत्रित कर सकते हैं या नीचे फुटर में 'Cookie Settings' से विज्ञापन प्राथमिकताएँ बदल सकते हैं, अथवा Google Ads Settings पर जाकर व्यक्तिगत विज्ञापन बंद कर सकते हैं।"
                    : "You can control cookies through your browser settings, update consent anytime via Cookie Settings in the footer, or opt out of personalized ads at Google Ads Settings (https://www.google.com/settings/ads)."}
                </p>
              </div>
            )}

            {/* 3.2 DISCLAIMER FOR THIS WEBSITE */}
            {activeSection === "disclaimer" && (
              <div className="space-y-4 animate-fade-in">
                <p className="text-charcoal-500 italic pb-2 border-b border-border-subtle">
                  {language === "hi"
                    ? "अंतिम संशोधन: 5 अगस्त, 2026. आधिकारिक वेबसाइट कानूनी अस्वीकरण।"
                    : "Last Updated: August 5, 2026. Independent Portal Disclaimer."}
                </p>

                <div className="p-3 bg-red-50 dark:bg-red-950/30 text-red-950 dark:text-red-200 rounded-2xl border border-red-200 dark:border-red-800/40 flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <h5 className="font-display font-extrabold text-[12px] text-red-950 dark:text-red-200">
                      {language === "hi"
                        ? "महत्वपूर्ण सूचना एवं गैर-सरकारी अस्वीकरण"
                        : "IMPORTANT INDEPENDENT STATUS NOTICE"}
                    </h5>
                    <p className="text-[11px] leading-relaxed font-normal text-red-800 dark:text-red-300/90 mt-1">
                      {language === "hi"
                        ? "SewaNadu एक स्वतंत्र नागरिक सूचना निर्देशिका है। इस मंच का किसी भी सरकारी मंत्रालय, केंद्रीय/राज्य विभाग या प्रशासनिक प्राधिकरण के साथ कोई संबंध या संबद्धता नहीं है।"
                        : "SewaNadu is an independent citizen information directory. This platform has NO official partnership, endorsement, authorization, or association with any central ministry, state government department, or public authority of India."}
                    </p>
                  </div>
                </div>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  1.{" "}
                  {language === "hi"
                    ? "केवल सूचना एवं मार्गदर्शन उद्देश्य"
                    : "Informational Guidance & Sample Helpers Only"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "SewaNadu पर उपलब्ध दस्तावेज़ चेकलिस्ट, आरटीआई ड्राफ्ट प्रारूप और पात्रता जांच उपकरण केवल नागरिकों की पूर्व-तैयारी और जागरूकता के लिए हैं। हम कोई आवेदन स्वीकार नहीं करते और न ही कोई आधिकारिक प्रमाण-पत्र जारी करते हैं।"
                    : "Checklists, eligibility guides, and RTI drafting helpers on SewaNadu are provided strictly for educational preparation and public awareness. We do not accept government applications, collect fees, or issue legal certificates."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  2.{" "}
                  {language === "hi"
                    ? "सटीकता और सूचनात्मक उद्देश्य"
                    : "Information Accuracy & Official Verification"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "यद्यपि हम इस वेबसाइट पर दी गई सभी सूचनाओं, पात्रता नियमों, सरकारी शुल्कों और समय-सीमाओं को आधिकारिक सरकारी दिशा-निर्देशों के अनुसार अद्यतन रखने का सर्वोत्तम प्रयास करते हैं, फिर भी नियमों में बदलाव संभव है। कृपया किसी भी औपचारिक आवेदन से पहले संबंधित आधिकारिक .gov.in पोर्टल पर जानकारी की पुष्टि अवश्य करें।"
                    : "While we strive to keep fee schedules, document lists, and processing timelines current with official public notifications, rules vary by state and change periodically. Always verify requirements on the official .gov.in portal linked on each service page before applying."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  3.{" "}
                  {language === "hi"
                    ? "दायित्व की सीमा (No Liability)"
                    : "Limitation of Liability"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "इस सूचना मंच के उपयोग से होने वाले किसी भी प्रत्यक्ष या अप्रत्यक्ष नुकसान या असुविधा के लिए वेबसाइट संचालक उत्तरदायी नहीं होंगे। आधिकारिक प्रक्रियाओं के लिए संबंधित सरकारी पोर्टल ही अंतिम प्राधिकारी है।"
                    : "To the fullest extent permitted by law, the SewaNadu operators and contributors shall not be liable for any direct, indirect, or incidental loss, delay, or rejected application arising from reliance on reference information published on this website."}
                </p>
              </div>
            )}

            {/* 4. RULES & REGULATIONS */}
            {activeSection === "rules" && (
              <div className="space-y-4 animate-fade-in">
                <div className="p-3.5 bg-purple-50 dark:bg-purple-950/30 text-purple-900 dark:text-purple-200 border border-purple-200/70 dark:border-purple-800/40 rounded-2xl space-y-1.5 leading-normal">
                  <span className="font-display font-extrabold flex items-center gap-1.5 text-[12px] text-purple-950 dark:text-purple-100">
                    <FileCheck2 className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0" />
                    {language === "hi"
                      ? "सरकारी सेवा मानक - नागरिक संकलन"
                      : "Public Service Standards & Fee Charters - Curated Reference"}
                  </span>
                  <p className="text-[11px] leading-relaxed font-normal text-purple-800 dark:text-purple-300/90">
                    {language === "hi"
                      ? "यह संकलन प्रकाशित सरकारी नागरिक चार्टरों के आधार पर तैयार किया गया है ताकि नागरिकों को उनके लोक अधिकारों, समय-सीमाओं और आधिकारिक शुल्कों के बारे में सटीक जानकारी मिल सके।"
                      : "This reference summary compiles publicly notified citizen charters, statutory timelines, and standard government fee caps so citizens can identify transparent rules before visiting service centers."}
                  </p>
                </div>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  1.{" "}
                  {language === "hi"
                    ? "आधिकारिक सेवा शुल्क पारदर्शिता"
                    : "Official Fee Transparency Guidelines"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "केंद्रीय एवं राज्य विभागों द्वारा निर्धारित आधिकारिक शुल्क (जैसे निःशुल्क कल्याण पंजीकरण या मानक ई-डिस्ट्रिक्ट शुल्क) प्रत्येक सेवा पृष्ठ पर दर्शाए गए हैं ताकि नागरिक अनधिकृत अतिरिक्त शुल्क से बच सकें।"
                    : "Standard government-prescribed fees for identity services and welfare registrations are listed on every service dossier to help citizens recognize official fee caps and avoid overcharging."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  2.{" "}
                  {language === "hi"
                    ? "पारदर्शी समय-सीमा (Right to Public Services SLA)"
                    : "Right to Public Services Turnaround Benchmarks (SLA)"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "अधिकांश राज्यों के लोक सेवा गारंटी अधिनियमों के तहत जाति, आय और निवास प्रमाण-पत्रों के लिए 7 से 15 कार्यदिवसों की मानक समय-सीमा निर्धारित है। समय पर सेवा न मिलने पर नागरिक आधिकारिक राज्य पोर्टल या CPGRAMS पर शिकायत दर्ज कर सकते हैं।"
                    : "State Right to Public Services Acts typically stipulate 7 to 15 working days for standard revenue certificates (such as Caste, Income, and Domicile certificates), with statutory appeal paths available on official portals."}
                </p>

                <h3 className="font-display font-bold text-[13px] text-charcoal-900 border-b border-border-subtle pb-1">
                  3.{" "}
                  {language === "hi"
                    ? "संपादकीय एवं विज्ञापन मानक"
                    : "Editorial & Advertising Separation Policy"}
                </h3>
                <p className="text-charcoal-700">
                  {language === "hi"
                    ? "SewaNadu पर सभी विज्ञापन केवल साइट के संचालन खर्च के लिए प्रदर्शित किए जाते हैं और हमारी संपादकीय सामग्री या सेवा सूची क्रम को किसी भी प्रकार से प्रभावित नहीं करते हैं।"
                    : "All advertising placements on SewaNadu exist solely to support portal hosting and maintenance costs and remain strictly independent of our editorial checklists and service rankings."}
                </p>
              </div>
            )}
          </div>

          {/* Interactive footer checklist confirming user understands policy rules */}
          <div className="bg-brand-cream-bg border border-border-subtle p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-6">
            <div className="space-y-1 text-left">
              <span className="text-[10px] font-mono font-bold text-charcoal-500 uppercase flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                {language === "hi" ? "नागरिक घोषणा" : "CITIZEN ACKNOWLEDGEMENT"}
              </span>
              <p className="text-[10.5px] text-charcoal-700 leading-snug">
                {language === "hi"
                  ? "मैंने SewaNadu नागरिक मार्गदर्शिका के नियमों, गोपनीयता शर्तों और गैर-सरकारी अस्वीकरणों को पढ़ और समझ लिया है।"
                  : "I have reviewed the SewaNadu editorial standards, privacy disclosures, and independent non-government disclaimer."}
              </p>
            </div>
            <button
              onClick={() => {
                triggerToast(
                  language === "hi"
                    ? "घोषणा दर्ज की गई! SewaNadu उपयोग के लिए धन्यवाद।"
                    : "Acknowledgement recorded. Thank you for reviewing our guidelines.",
                  "success",
                );
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition cursor-pointer self-start sm:self-auto shadow-xs"
            >
              {language === "hi" ? "मंजूर करें" : "Accept & Comply"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
