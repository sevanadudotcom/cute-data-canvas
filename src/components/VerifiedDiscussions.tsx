import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import { getApiUrl } from "../lib/api";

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

interface VerifiedDiscussionsProps {
  language: string;
  citizenState?: string;
  triggerToast?: (msg: string, type?: "success" | "info" | "error") => void;
}

export default function VerifiedDiscussions({
  language,
  citizenState,
}: VerifiedDiscussionsProps) {
  const [discussions, setDiscussions] = useState<DiscussionThread[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterArea, setFilterArea] = useState<string>("ALL");
  const [expandedThreadId, setExpandedThreadId] = useState<string | null>(null);

  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      const resp = await fetch(getApiUrl("/api/eseva/discussions"));
      if (resp.ok) {
        const data = await resp.json();
        setDiscussions(data.discussions || []);
      }
    } catch (err) {
      console.error("Failed to load policy circulars:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDiscussions();
  }, []);

  const filteredDiscussions = discussions.filter((d) => {
    if (filterArea === "ALL") return true;
    return d.policyArea === filterArea;
  });

  const getCategoryColor = (area: string) => {
    switch (area) {
      case "IDENTITY":
        return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200/50 dark:border-blue-800/50";
      case "FINANCE":
        return "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/50 dark:border-emerald-800/50";
      case "HEALTH":
        return "bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border-teal-200/50 dark:border-teal-800/50";
      case "LABOUR":
        return "bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border-purple-200/50 dark:border-purple-800/50";
      case "LAND":
        return "bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/50 dark:border-amber-800/50";
      case "WELFARE":
        return "bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border-orange-200/50 dark:border-orange-800/50";
      default:
        return "bg-brand-cream-bg text-charcoal-700 border-border-subtle";
    }
  };

  return (
    <div id="verified-discussions-root" className="space-y-6 font-sans">
      {/* 1. Zero-Login Read-Only Policy Circulars Banner */}
      <div
        className="bg-brand-cream-card border border-border-subtle rounded-2xl p-5 shadow-xs relative overflow-hidden"
        id="citizen-discussion-profile-card"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 text-left">
            <span className="text-[9px] font-mono font-bold tracking-widest text-emerald-600 dark:text-emerald-400 block uppercase">
              {language === "hi"
                ? "बिना लॉगिन • सार्वजनिक नीति सूचना बुलेटिन"
                : "NO LOGIN REQUIRED • PUBLIC POLICY CIRCULARS"}
            </span>
            <h2 className="font-display text-base font-bold text-charcoal-900 flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                {language === "hi"
                  ? "सार्वजनिक नीति अद्यतन एवं समुदाय नोट्स"
                  : "Public Policy Updates & Reference Bulletins"}
              </span>
            </h2>
            <p className="text-[11px] text-charcoal-500 max-w-2xl leading-relaxed">
              {language === "hi"
                ? `सेवानाडु उपयोगकर्ताओं से कोई लॉगिन, आधार नंबर या व्यक्तिगत डेटा नहीं मांगता है। नीचे ${citizenState || "भारत"} से जुड़े प्रमुख प्रशासनिक परिपत्र और सेवा-स्तर अपडेट केवल पढ़ने के लिए दिए गए हैं।`
                : `SewaNadu requires no sign-in, Aadhaar verification, or personal details. Browse public policy updates, SLA revisions, and administrative circulars${citizenState ? ` relevant to ${citizenState}` : ""} below.`}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2 px-3 py-2 bg-brand-cream-bg rounded-xl border border-border-subtle text-[10px] font-mono font-bold text-charcoal-700">
            <Info className="w-3.5 h-3.5 text-public-blue shrink-0" />
            <span>{language === "hi" ? "केवल पठनीय निर्देशिका" : "Read-Only Reference Feed"}</span>
          </div>
        </div>
      </div>

      {/* 2. Category Filter Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 bg-brand-cream-bg border border-border-subtle p-3 rounded-2xl"
        id="discussions-control-bar"
      >
        <div className="flex flex-wrap gap-1.5" id="discussions-category-filters">
          {[
            { id: "ALL", labelEn: "All Topics", labelHi: "सभी विषय" },
            { id: "WELFARE", labelEn: "Welfare", labelHi: "कल्याण" },
            { id: "IDENTITY", labelEn: "Identity", labelHi: "पहचान" },
            { id: "FINANCE", labelEn: "Finance", labelHi: "वित्त" },
            { id: "HEALTH", labelEn: "Health", labelHi: "स्वास्थ्य" },
            { id: "LAND", labelEn: "Land/Licence", labelHi: "भूमि/लाइसेंस" },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilterArea(opt.id)}
              className={`px-3 py-1.5 rounded-lg border text-[10px] font-bold transition cursor-pointer select-none ${
                filterArea === opt.id
                  ? "bg-slate-900 border-slate-900 dark:bg-brand-coral dark:border-brand-coral text-white"
                  : "bg-brand-cream-card border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
              }`}
            >
              {language === "hi" ? opt.labelHi : opt.labelEn}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={fetchDiscussions}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg border border-border-subtle bg-brand-cream-card hover:bg-brand-cream-dark text-[10px] font-bold text-charcoal-700 flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
          <span>{language === "hi" ? "रीफ़्रेश करें" : "Refresh Bulletins"}</span>
        </button>
      </div>

      {/* 3. Policy Bulletins List */}
      {loading ? (
        <div
          className="py-12 text-center flex flex-col items-center justify-center space-y-3 bg-brand-cream-card border border-border-subtle rounded-2xl"
          id="discussions-loading-card"
        >
          <RefreshCw className="w-6 h-6 text-brand-coral animate-spin" />
          <span className="text-xs font-mono text-charcoal-500">
            {language === "hi"
              ? "नीति बुलेटिन लोड किए जा रहे हैं..."
              : "Loading public policy bulletins..."}
          </span>
        </div>
      ) : filteredDiscussions.length === 0 ? (
        <div
          className="py-12 text-center bg-brand-cream-bg border border-border-subtle rounded-2xl space-y-2 select-none"
          id="discussions-empty-card"
        >
          <MessageSquare className="w-8 h-8 text-charcoal-400 mx-auto" />
          <p className="text-xs font-semibold text-charcoal-700">
            {language === "hi"
              ? "इस श्रेणी में कोई नीति बुलेटिन उपलब्ध नहीं है।"
              : "No bulletins found matching this policy sector."}
          </p>
        </div>
      ) : (
        <div className="space-y-4" id="discussions-thread-list">
          {filteredDiscussions.map((thread) => {
            const isExpanded = expandedThreadId === thread.id;

            return (
              <div
                key={thread.id}
                className="bg-brand-cream-card border border-border-subtle rounded-2xl shadow-xs hover:shadow-sm transition-all duration-200 text-left overflow-hidden"
              >
                <div className="p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 border rounded text-[9px] font-mono font-bold uppercase select-none ${getCategoryColor(thread.policyArea)}`}
                      >
                        {thread.policyArea}
                      </span>

                      {thread.status === "COMMUNITY_VERIFIED" ? (
                        <span className="inline-flex items-center gap-0.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/15 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase select-none">
                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                          <span>
                            {language === "hi" ? "अद्यतन परिपत्र" : "Verified Circular"}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/15 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase select-none">
                          <AlertCircle className="w-2.5 h-2.5 text-amber-600 dark:text-amber-400" />
                          <span>
                            {language === "hi" ? "नीति सूचना" : "Policy Advisory"}
                          </span>
                        </span>
                      )}
                    </div>

                    <span className="text-[10px] text-charcoal-400 font-mono tabular-nums">
                      {new Date(thread.timestamp).toLocaleDateString(
                        language === "hi" ? "hi-IN" : "en-US",
                        {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        },
                      )}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3
                      className="font-display font-bold text-charcoal-900 text-sm leading-snug hover:text-brand-coral-text transition cursor-pointer"
                      onClick={() => setExpandedThreadId(isExpanded ? null : thread.id)}
                    >
                      {thread.title}
                    </h3>
                    <p className="text-[11px] text-charcoal-700 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                      {thread.content}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-subtle text-[10px] text-charcoal-500">
                    <span className="font-semibold text-charcoal-700">
                      {thread.postedBy}
                    </span>
                    <span className="text-[9px] bg-brand-cream-dark text-charcoal-600 border border-border-subtle px-2 py-0.5 rounded font-mono uppercase">
                      {thread.profileStatus}
                    </span>
                  </div>
                </div>

                {/* Expandable Field Notes */}
                <div className="bg-brand-cream-bg border-t border-border-subtle p-4 space-y-3 text-left">
                  <button
                    type="button"
                    onClick={() => setExpandedThreadId(isExpanded ? null : thread.id)}
                    className="text-[10.5px] font-bold text-charcoal-700 hover:text-charcoal-900 flex items-center gap-1 cursor-pointer select-none"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>
                      {language === "hi"
                        ? `संदर्भ टिप्पणियाँ (${thread.comments.length})`
                        : `Reference Notes (${thread.comments.length})`}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-3 h-3" />
                    ) : (
                      <ChevronDown className="w-3 h-3" />
                    )}
                  </button>

                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="space-y-2.5"
                    >
                      {thread.comments.length > 0 ? (
                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                          {thread.comments.map((comment) => (
                            <div
                              key={comment.id}
                              className="bg-brand-cream-card border border-border-subtle p-2.5 rounded-xl space-y-1 text-left"
                            >
                              <div className="flex items-center justify-between gap-2 select-none">
                                <span className="text-[9.5px] font-bold text-charcoal-900">
                                  {comment.commenterName}
                                </span>
                                <span className="text-[7.5px] font-mono font-bold uppercase bg-brand-cream-dark text-charcoal-500 px-1.5 py-0.5 rounded">
                                  {comment.commenterStatus}
                                </span>
                              </div>
                              <p className="text-[10.5px] text-charcoal-700 font-sans leading-relaxed">
                                {comment.text}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-charcoal-400 font-sans py-1">
                          {language === "hi"
                            ? "कोई अतिरिक्त संदर्भ टिप्पणी नहीं है।"
                            : "No additional reference notes attached."}
                        </p>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
