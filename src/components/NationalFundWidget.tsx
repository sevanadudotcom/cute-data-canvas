import React from "react";
import { PhoneCall, ExternalLink, ShieldCheck, Copy, Globe } from "lucide-react";

interface NationalFundWidgetProps {
  language: string;
  triggerToast: (msg: string, type?: "success" | "info" | "error") => void;
}

interface CitizenHelpline {
  code: string;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
}

const VERIFIED_HELPLINES: CitizenHelpline[] = [
  {
    code: "112",
    labelEn: "National Emergency",
    labelHi: "राष्ट्रीय आपातकालीन सेवा",
    descEn: "Police, Fire & Medical Dispatch",
    descHi: "पुलिस, अग्निशमन एवं एम्बुलेंस",
  },
  {
    code: "1930",
    labelEn: "Cyber Crime Helpline",
    labelHi: "साइबर अपराध हेल्पलाइन",
    descEn: "Financial fraud reporting (MHA)",
    descHi: "वित्तीय धोखाधड़ी शिकायत (गृह मंत्रालय)",
  },
  {
    code: "1947",
    labelEn: "UIDAI Aadhaar Support",
    labelHi: "UIDAI आधार सहायता",
    descEn: "Status & biometric lock help",
    descHi: "आधार स्थिति और बायोमेट्रिक सहायता",
  },
  {
    code: "1800-11-4000",
    labelEn: "Consumer Helpline",
    labelHi: "राष्ट्रीय उपभोक्ता हेल्पलाइन",
    descEn: "Grievance & service redressal",
    descHi: "उपभोक्ता शिकायत निवारण",
  },
  {
    code: "14555",
    labelEn: "Ayushman Bharat PM-JAY",
    labelHi: "आयुष्मान भारत PM-JAY",
    descEn: "Hospital cover eligibility check",
    descHi: "अस्पताल सहायता एवं पात्रता जांच",
  },
];

const OFFICIAL_PUBLIC_PORTALS = [
  {
    labelEn: "CPGRAMS Grievance Portal",
    labelHi: "CPGRAMS जन शिकायत पोर्टल",
    url: "https://pgportal.gov.in",
  },
  {
    labelEn: "RTI Online (Central)",
    labelHi: "ऑनलाइन आरटीआई (केंद्र)",
    url: "https://rtionline.gov.in",
  },
  {
    labelEn: "DigiLocker Vault",
    labelHi: "डिजिलॉकर पोर्टल",
    url: "https://www.digilocker.gov.in",
  },
  {
    labelEn: "PM National Relief Fund",
    labelHi: "पीएम राष्ट्रीय राहत कोष",
    url: "https://pmnrf.gov.in",
  },
];

export default function NationalFundWidget({ language, triggerToast }: NationalFundWidgetProps) {
  const isHi = language === "hi";

  const handleCopyNumber = async (num: string, label: string) => {
    try {
      await navigator.clipboard.writeText(num);
      triggerToast(
        isHi ? `${label} नंबर (${num}) कॉपी किया गया` : `Copied ${label} helpline (${num})`,
        "success",
      );
    } catch {
      triggerToast(isHi ? `हेल्पलाइन: ${num}` : `Helpline: ${num}`, "info");
    }
  };

  return (
    <div
      className="bg-brand-cream-card border border-border-subtle rounded-2xl p-5 shadow-xs space-y-4 relative overflow-hidden"
      id="national-dev-fund-widget"
    >
      <div className="border-b border-border-subtle pb-3 space-y-1">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-india-green shrink-0" />
          <h3 className="font-bold text-charcoal-900 text-xs uppercase tracking-wider font-display">
            {isHi ? "आधिकारिक नागरिक हेल्पलाइन" : "Verified Citizen Helplines"}
          </h3>
        </div>
        <p className="text-[11px] text-charcoal-500 leading-relaxed">
          {isHi
            ? "सीधे सरकारी सहायता नंबर और प्रमाणित .gov.in पोर्टल लिंक (पूर्णतः निःशुल्क)।"
            : "Official toll-free public support numbers and authentic .gov.in portals."}
        </p>
      </div>

      <div className="space-y-2">
        {VERIFIED_HELPLINES.map((item) => (
          <div
            key={item.code}
            className="flex items-center justify-between gap-2 rounded-xl border border-border-subtle bg-brand-cream-bg px-3 py-2"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-charcoal-900 truncate">
                {isHi ? item.labelHi : item.labelEn}
              </div>
              <div className="text-[10px] text-charcoal-500 truncate">
                {isHi ? item.descHi : item.descEn}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={`tel:${item.code}`}
                className="inline-flex items-center gap-1 rounded-lg bg-brand-cream-card border border-border-subtle px-2 py-1 text-[11px] font-mono tabular-nums font-bold text-public-blue hover:border-public-blue/40 transition"
                title={isHi ? "कॉल करें" : "Dial helpline"}
              >
                <PhoneCall className="w-3 h-3" />
                <span>{item.code}</span>
              </a>
              <button
                type="button"
                onClick={() =>
                  handleCopyNumber(item.code, isHi ? item.labelHi : item.labelEn)
                }
                aria-label={`Copy ${item.code}`}
                className="p-1.5 rounded-lg border border-border-subtle bg-brand-cream-card text-charcoal-500 hover:text-charcoal-900 transition cursor-pointer"
                title={isHi ? "नंबर कॉपी करें" : "Copy number"}
              >
                <Copy className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="pt-2 border-t border-border-subtle space-y-2">
        <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-wider text-charcoal-500">
          <Globe className="w-3 h-3 text-india-saffron" />
          <span>{isHi ? "त्वरित सरकारी पोर्टल" : "Official Public Portals"}</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5">
          {OFFICIAL_PUBLIC_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark px-3 py-1.5 text-[11px] font-semibold text-charcoal-700 hover:text-charcoal-900 transition"
            >
              <span className="truncate">{isHi ? portal.labelHi : portal.labelEn}</span>
              <ExternalLink className="w-3 h-3 text-charcoal-500 shrink-0" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
