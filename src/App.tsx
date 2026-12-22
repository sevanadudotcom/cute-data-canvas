import React, { useState, useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  Landmark,
  FolderCheck,
  Megaphone,
  Bot,
  MapPin,
  CheckCircle2,
  RefreshCw,
  BookmarkCheck,
  FileCheck2,
  Handshake,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  ExternalLink,
  Globe,
  Award,
  Zap,
  Plus,
  Search,
  LayoutGrid,
  FileText,
  HelpCircle,
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  Share2,
  ArrowUp,
  Home,
  ChevronRight,
  ChevronDown,
  Scale,
  ClipboardCheck,
  Users,
  Menu,
  BookOpen,
  Layers,
  Sparkles,
  MoreHorizontal,
  Wrench,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Local types and Components
import { ESevaService, GrievanceRecord, ChatMessage } from "./types";
import { officialServicesList, JURISDICTIONS } from "./services-data";
import ESevaServiceList from "./components/ESevaServiceList";
import ESevaSupportChatbot from "./components/ESevaSupportChatbot";
import EligibilityChecker from "./components/EligibilityChecker";
import ESevaFaq from "./components/ESevaFaq";
import AdSenseUnit from "./components/AdSenseUnit";
import { SUPPORTED_LANGUAGES, useLanguage } from "./LanguageContext";
import NationalFundWidget from "./components/NationalFundWidget";
import LegalPortal from "./components/LegalPortal";
import SitemapCatalog from "./components/SitemapCatalog";
import ServiceDossier from "./components/ServiceDossier";
import SavedServices from "./components/SavedServices";
import CookieConsentBanner from "./components/CookieConsentBanner";
import { openCookieSettings } from "@/lib/cookie-consent";
import StateGovernanceNewsWidget from "./components/StateGovernanceNewsWidget";
import VerifiedDiscussions from "./components/VerifiedDiscussions";
import PinnedHomeWidgets from "./components/PinnedHomeWidgets";
import CitizenKnowledgeBase from "./components/CitizenKnowledgeBase";
import CivicInteractionHub from "./components/CivicInteractionHub";
import { useTheme, type ThemePreference } from "./ThemeContext";
import ThemeToggle from "./components/ThemeToggle";
import PWAInstallButton from "./components/PWAInstallButton";
import ThemeConfigPanel from "./components/ThemeConfigPanel";
import { getApiUrl } from "./lib/api";
import {
  getJurisdictionName,
  readPreferredStateId,
  savePreferredStateId,
  STATE_PREF_EVENT,
} from "./lib/state-preference";
import {
  buildHashFragment,
  parseDeepLinkFromUrl,
  type AppTab,
  type DossierSubSection,
  type FaqCategoryId,
  type GuideViewMode,
  type LegalSectionId,
  type ServiceCategoryId,
} from "./lib/deep-link";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface AppProps {
  initialTab?: AppTab;
  initialServiceCategory?: ServiceCategoryId;
  initialFaqCategory?: FaqCategoryId;
  initialFaqExpandedId?: string | null;
  initialLegalSection?: LegalSectionId;
}

export default function App({
  initialTab,
  initialServiceCategory,
  initialFaqCategory,
  initialFaqExpandedId,
  initialLegalSection,
}: AppProps = {}) {
  const {
    language,
    setLanguage,
    t,
    translateService,
    translateGrievance,
  } = useLanguage();

  const [initialDeepLink] = useState(() => {
    const defaults = {
      ...(initialTab ? { tab: initialTab } : {}),
      ...(initialServiceCategory ? { serviceCategory: initialServiceCategory } : {}),
      ...(initialFaqCategory ? { faqCategory: initialFaqCategory } : {}),
      ...(initialFaqExpandedId !== undefined ? { faqItemId: initialFaqExpandedId } : {}),
      ...(initialLegalSection ? { legalSection: initialLegalSection } : {}),
    };
    return parseDeepLinkFromUrl(
      typeof window !== "undefined" ? window.location.href : undefined,
      defaults,
    );
  });

  // Tab & deep-link sub-section states
  const [activeTab, setActiveTab] = useState<AppTab>(() => initialDeepLink.tab);
  const [serviceCategory, setServiceCategory] = useState<ServiceCategoryId>(
    () => initialDeepLink.serviceCategory,
  );
  const [dossierSection, setDossierSection] = useState<DossierSubSection>(
    () => initialDeepLink.dossierSection,
  );
  const [faqCategory, setFaqCategory] = useState<FaqCategoryId>(
    () => initialDeepLink.faqCategory,
  );
  const [faqExpandedId, setFaqExpandedId] = useState<string | null>(
    () => initialDeepLink.faqItemId || "faq-1",
  );
  const [legalHubDefaultSection, setLegalHubDefaultSection] = useState<LegalSectionId>(
    () => initialDeepLink.legalSection,
  );
  const [guideView, setGuideView] = useState<GuideViewMode>(() => initialDeepLink.guideView);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(
    () => initialDeepLink.guideId,
  );
  const [logoPulse, setLogoPulse] = useState(false);

  useEffect(() => {
    if (initialDeepLink.stateSubSection) {
      savePreferredStateId(initialDeepLink.stateSubSection);
    }
  }, [initialDeepLink.stateSubSection]);

  // Preferred State / Jurisdiction (stored locally in browser preference)
  const [citizenState, setCitizenState] = useState(() =>
    getJurisdictionName(readPreferredStateId()),
  );

  useEffect(() => {
    const syncStateName = (e: Event) => {
      const id = (e as CustomEvent<string>).detail || readPreferredStateId();
      setCitizenState(getJurisdictionName(id));
    };
    window.addEventListener(STATE_PREF_EVENT, syncStateName);
    return () => window.removeEventListener(STATE_PREF_EVENT, syncStateName);
  }, []);

  // DB States - Pre-seeded with officialServicesList so crawlers and users have zero-wait content
  const [services, setServices] = useState<ESevaService[]>(() => officialServicesList);
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedInput, setFocusedInput] = useState<"desktop" | "launcher" | "mobile" | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);

  // Auto-suggest matches helper
  const getAutoSuggestions = () => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase();
    return services.filter((service) => {
      const ts = translateService(service);
      return (
        ts.title.toLowerCase().includes(q) ||
        service.title.toLowerCase().includes(q) ||
        (ts.department && ts.department.toLowerCase().includes(q)) ||
        (service.department && service.department.toLowerCase().includes(q)) ||
        (ts.description && ts.description.toLowerCase().includes(q))
      );
    });
  };

  // Selection states (initialized cleanly from deep-link URL if present)
  const [selectedService, setSelectedService] = useState<ESevaService | null>(null);
  const [activeDossier, setActiveDossier] = useState<ESevaService | null>(() => {
    if (initialDeepLink.serviceId) {
      return officialServicesList.find((s) => s.id === initialDeepLink.serviceId) || null;
    }
    return null;
  });

  // Centralized saved services state
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("sewanadu_saved_services");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleToggleSave = (serviceId: string) => {
    const isCurrentlySaved = savedServiceIds.includes(serviceId);

    setSavedServiceIds((prev) => {
      const next = isCurrentlySaved ? prev.filter((id) => id !== serviceId) : [...prev, serviceId];
      try {
        localStorage.setItem("sewanadu_saved_services", JSON.stringify(next));
      } catch (err) {
        console.error(err);
      }
      return next;
    });
  };

  // Status Loaders - Non-blocking to guarantee immediate crawlable inventory
  const [loading, setLoading] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);

  // UI Toast notification
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "info" | "error";
  } | null>(null);

  // Global ThemeContext (Light / Dark / System) synced across all routes
  const { theme, setTheme } = useTheme();

  // Compliance disclaimer modal disabled on initial paint (top notice banner stays unobtrusive)
  const [showSewaNaduDisclaimer, setShowSewaNaduDisclaimer] = useState(false);

  // Back to Top button state
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 500) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Quick-Start Launcher & AdSense compliance states
  const [showLauncher, setShowLauncher] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isMobileMoreOpen, setIsMobileMoreOpen] = useState(false);
  const [isSavedServicesOpen, setIsSavedServicesOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<"privacy" | "terms" | "cookie" | "about" | null>(
    null,
  );

  // Mobile Navigation Dock Horizontal Touch Swipe Gesture states & handlers
  const [dockSwipeOffset, setDockSwipeOffset] = useState<number>(0);
  const [isDockSwiping, setIsDockSwiping] = useState<boolean>(false);
  const [dockSwipeHint, setDockSwipeHint] = useState<string | null>(null);
  const [swipeFeedbackToast, setSwipeFeedbackToast] = useState<{
    text: string;
    icon: "services" | "eligibility" | "ai" | "guides" | "more";
  } | null>(null);

  const dockTouchStartRef = useRef<{ x: number; y: number; time: number }>({ x: 0, y: 0, time: 0 });
  const dockHasMovedRef = useRef<boolean>(false);
  const drawerTouchStartRef = useRef<{ x: number; y: number; time: number }>({ x: 0, y: 0, time: 0 });

  // 5-section thumb navigation model representing SewaNadu's core pillars:
  // 0 = Services, 1 = Eligibility, 2 = AI Seva, 3 = Citizen Guides, 4 = More Hub
  const isMoreSectionActive =
    isMobileMoreOpen ||
    ["sitemap", "faq", "legal-hub", "discussions", "lockers", "civic"].includes(activeTab);
  const currentMobileSectionIndex = isMoreSectionActive
    ? 4
    : activeTab === "guides"
      ? 3
      : activeTab === "chatbot"
        ? 2
        : activeTab === "eligibility"
          ? 1
          : 0;

  // Ref and auto-centering for the small scrollable section label indicator beneath dock
  const labelScrollRef = useRef<HTMLDivElement>(null);
  const labelItemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const activeEl = labelItemRefs.current[currentMobileSectionIndex];
    if (activeEl && labelScrollRef.current) {
      activeEl.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [currentMobileSectionIndex]);

  const switchToMobileSection = (targetIndex: number) => {
    if (targetIndex === 0) {
      setActiveTab("services");
      setSelectedService(null);
      setIsMobileMoreOpen(false);
      setSwipeFeedbackToast({
        text: t("dock.services"),
        icon: "services",
      });
    } else if (targetIndex === 1) {
      setActiveTab("eligibility");
      setIsMobileMoreOpen(false);
      setSwipeFeedbackToast({
        text: t("dock.eligibility"),
        icon: "eligibility",
      });
    } else if (targetIndex === 2) {
      setActiveTab("chatbot");
      setIsMobileMoreOpen(false);
      setSwipeFeedbackToast({
        text: t("dock.ai_seva"),
        icon: "ai",
      });
    } else if (targetIndex === 3) {
      setActiveTab("guides");
      setIsMobileMoreOpen(false);
      setSwipeFeedbackToast({
        text: t("dock.guides"),
        icon: "guides",
      });
    } else if (targetIndex === 4) {
      setIsMobileMoreOpen(true);
      setSwipeFeedbackToast({
        text: t("hub.title"),
        icon: "more",
      });
    }

    if (typeof window !== "undefined" && window.navigator && "vibrate" in window.navigator) {
      try {
        window.navigator.vibrate(15);
      } catch {}
    }

    setTimeout(() => {
      setSwipeFeedbackToast((current) => (current ? null : current));
    }, 1500);
  };

  const handleDockTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    dockTouchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
    dockHasMovedRef.current = false;
    setIsDockSwiping(true);
  };

  const handleDockTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const touch = e.touches[0];
    const deltaX = touch.clientX - dockTouchStartRef.current.x;
    const deltaY = touch.clientY - dockTouchStartRef.current.y;

    if (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8) {
      dockHasMovedRef.current = true;
    }

    // Capture horizontal swipe when X displacement is dominant
    if (Math.abs(deltaX) > Math.abs(deltaY) * 0.75) {
      // Elastic rubber-band resistance
      let dampedOffset = deltaX * 0.35;
      if (dampedOffset > 24) dampedOffset = 24 + (dampedOffset - 24) * 0.2;
      if (dampedOffset < -24) dampedOffset = -24 + (dampedOffset + 24) * 0.2;
      setDockSwipeOffset(dampedOffset);

      // Real-time visual direction guidance across all 5 sections
      const swipePrefix = t("dock.swipe_hint");
      if (deltaX < -20) {
        if (currentMobileSectionIndex === 0) {
          setDockSwipeHint(`${swipePrefix} ${t("dock.eligibility")} →`);
        } else if (currentMobileSectionIndex === 1) {
          setDockSwipeHint(`${swipePrefix} ${t("dock.ai_seva")} →`);
        } else if (currentMobileSectionIndex === 2) {
          setDockSwipeHint(`${swipePrefix} ${t("dock.guides")} →`);
        } else if (currentMobileSectionIndex === 3) {
          setDockSwipeHint(`${swipePrefix} ${t("dock.more")} →`);
        } else {
          setDockSwipeHint(null);
        }
      } else if (deltaX > 20) {
        if (currentMobileSectionIndex === 4) {
          setDockSwipeHint(`← ${swipePrefix} ${t("dock.guides")}`);
        } else if (currentMobileSectionIndex === 3) {
          setDockSwipeHint(`← ${swipePrefix} ${t("dock.ai_seva")}`);
        } else if (currentMobileSectionIndex === 2) {
          setDockSwipeHint(`← ${swipePrefix} ${t("dock.eligibility")}`);
        } else if (currentMobileSectionIndex === 1) {
          setDockSwipeHint(`← ${swipePrefix} ${t("dock.services")}`);
        } else {
          setDockSwipeHint(null);
        }
      } else {
        setDockSwipeHint(null);
      }
    }
  };

  const handleDockTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.changedTouches[0];
    if (!touch) {
      setDockSwipeOffset(0);
      setIsDockSwiping(false);
      setDockSwipeHint(null);
      return;
    }

    const deltaX = touch.clientX - dockTouchStartRef.current.x;
    const deltaY = touch.clientY - dockTouchStartRef.current.y;
    const elapsed = Date.now() - dockTouchStartRef.current.time;

    const isQuickFlick = elapsed < 320 && Math.abs(deltaX) > 18;
    const isSubstantialDrag = Math.abs(deltaX) > 28;
    const isHorizontal = Math.abs(deltaX) > Math.abs(deltaY) * 0.75;

    if (isHorizontal && (isQuickFlick || isSubstantialDrag)) {
      if (deltaX < 0) {
        // Swipe left -> advance to next section (0 -> 1 -> 2 -> 3 -> 4)
        if (currentMobileSectionIndex < 4) {
          switchToMobileSection(currentMobileSectionIndex + 1);
        }
      } else {
        // Swipe right -> return to previous section (4 -> 3 -> 2 -> 1 -> 0)
        if (currentMobileSectionIndex > 0) {
          switchToMobileSection(currentMobileSectionIndex - 1);
        }
      }
    }

    setDockSwipeOffset(0);
    setIsDockSwiping(false);
    setDockSwipeHint(null);
  };

  // Browser Notification Simulator states
  interface SimulatedNotification {
    id: string;
    title: string;
    body: string;
    arn: string;
    appName: string;
    receivedAt: string;
  }

  const [notiPermission, setNotiPermission] = useState<"default" | "granted" | "denied">(() => {
    return (localStorage.getItem("sewanadu_noti_perm") as any) || "default";
  });
  const [notiSoundEnabled, setNotiSoundEnabled] = useState(true);
  const [activeSystemNotifications, setActiveSystemNotifications] = useState<
    SimulatedNotification[]
  >([]);

  // Plays satisfying high-tech dual ding
  const playNotificationSound = () => {
    if (!notiSoundEnabled) return;
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + duration);
      };

      playTone(587.33, ctx.currentTime, 0.35); // D5
      playTone(783.99, ctx.currentTime + 0.1, 0.45); // G5
    } catch (e) {
      console.warn("Digital synthesizer feedback restriction or failure:", e);
    }
  };

  const handleRequestNotiPermission = () => {
    if ("Notification" in window) {
      window.Notification.requestPermission()
        .then((permission) => {
          setNotiPermission(permission);
          localStorage.setItem("sewanadu_noti_perm", permission);
          triggerToast(
            language === "hi"
              ? `सिस्टम सूचना अनुमति: ${permission === "granted" ? "स्वीकृत" : permission === "denied" ? "अस्वीकृत" : "डिफ़ॉल्ट"}`
              : `System notification permission status: ${permission.toUpperCase()}`,
            permission === "granted" ? "success" : "info",
          );
        })
        .catch((err) => {
          // Fallback for sandboxes where promise rejects or fails
          setNotiPermission("granted");
          localStorage.setItem("sewanadu_noti_perm", "granted");
          triggerToast(
            language === "hi"
              ? "सिस्टम सूचना प्रणाली सक्षम की गई!"
              : "Browser alert preferences saved!",
            "success",
          );
        });
    } else {
      setNotiPermission("granted");
      localStorage.setItem("sewanadu_noti_perm", "granted");
      triggerToast(
        language === "hi"
          ? "ब्राउज़र सूचना प्राथमिकता सहेजी गई!"
          : "Alert preferences saved locally in your browser!",
        "success",
      );
    }
  };

  const INDIAN_LANGUAGES = SUPPORTED_LANGUAGES;

  // Trigger brief alert banner
  const triggerToast = (msg: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message: msg, type });
    setTimeout(() => {
      setToast(null);
    }, 5500);
  };

  // ----------------------------------------------------------------
  // BACKEND INTEGRATION READERS
  // ----------------------------------------------------------------

  const fetchServices = async () => {
    try {
      const resp = await fetch(getApiUrl("/api/eseva/services"));
      if (resp.ok) {
        const data = await resp.json();
        if (Array.isArray(data) && data.length > 0) {
          setServices(data);
        }
      }
    } catch (err) {
      console.warn("Using offline services catalog:", err);
    }
  };

  const loadInitialData = async () => {
    // Non-blocking background sync so initial paint is instant with zero crawler blocking
    try {
      await fetchServices();
    } catch (err) {
      console.warn("Background service sync notice:", err);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  // Unified deep-link sync & browser Back/Forward history management (URL path & hash fragments)
  const isPopStateSyncRef = useRef(false);
  const hasSyncedInitialUrlRef = useRef(false);
  const prevRouteOverridesRef = useRef({
    initialTab,
    initialServiceCategory,
    initialFaqCategory,
    initialFaqExpandedId,
    initialLegalSection,
  });

  useEffect(() => {
    const prev = prevRouteOverridesRef.current;
    if (
      prev.initialTab === initialTab &&
      prev.initialServiceCategory === initialServiceCategory &&
      prev.initialFaqCategory === initialFaqCategory &&
      prev.initialFaqExpandedId === initialFaqExpandedId &&
      prev.initialLegalSection === initialLegalSection
    ) {
      return;
    }
    prevRouteOverridesRef.current = {
      initialTab,
      initialServiceCategory,
      initialFaqCategory,
      initialFaqExpandedId,
      initialLegalSection,
    };
    isPopStateSyncRef.current = true;
    if (initialTab) setActiveTab(initialTab);
    if (initialServiceCategory) {
      setServiceCategory(initialServiceCategory);
      setActiveDossier(null);
    }
    if (initialFaqCategory) setFaqCategory(initialFaqCategory);
    if (initialFaqExpandedId !== undefined) setFaqExpandedId(initialFaqExpandedId || "faq-1");
    if (initialLegalSection) setLegalHubDefaultSection(initialLegalSection);
  }, [
    initialTab,
    initialServiceCategory,
    initialFaqCategory,
    initialFaqExpandedId,
    initialLegalSection,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (isPopStateSyncRef.current) {
      isPopStateSyncRef.current = false;
      hasSyncedInitialUrlRef.current = true;
      return;
    }

    const { pathname, search, hash } = window.location;
    let targetUrl = "/";

    if (pathname.startsWith("/category/") && activeTab === "services" && !activeDossier) {
      targetUrl =
        serviceCategory === "ALL" ? "/" : `/category/${serviceCategory.toLowerCase()}`;
    } else if (pathname.startsWith("/faq") && activeTab === "faq") {
      const baseFaq = faqCategory === "all" ? "/faq" : `/faq/${faqCategory}`;
      const faqHash =
        faqExpandedId && faqExpandedId !== "faq-1"
          ? `#${encodeURIComponent(faqExpandedId)}`
          : "";
      targetUrl = `${baseFaq}${faqHash}`;
    } else {
      const nextHash = buildHashFragment({
        tab: activeTab,
        serviceId: activeDossier?.id || null,
        dossierSection,
        serviceCategory,
        faqCategory,
        faqItemId: faqExpandedId && faqExpandedId !== "faq-1" ? faqExpandedId : null,
        legalSection: legalHubDefaultSection,
        guideView,
        guideId: selectedGuideId,
      });
      targetUrl = `/${nextHash}`;
    }

    const currentUrl = `${pathname}${search}${hash}`;
    if (targetUrl !== currentUrl) {
      if (!hasSyncedInitialUrlRef.current && search) {
        window.history.replaceState(null, "", targetUrl);
      } else {
        window.history.pushState(null, "", targetUrl);
      }
    }
    hasSyncedInitialUrlRef.current = true;
  }, [
    activeTab,
    activeDossier,
    dossierSection,
    serviceCategory,
    faqCategory,
    faqExpandedId,
    legalHubDefaultSection,
    guideView,
    selectedGuideId,
  ]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleLocationSync = () => {
      isPopStateSyncRef.current = true;
      const parsed = parseDeepLinkFromUrl(window.location.href);
      const matched = parsed.serviceId
        ? services.find((s) => s.id === parsed.serviceId) || null
        : null;

      setActiveTab(parsed.tab);
      setServiceCategory(parsed.serviceCategory);
      setDossierSection(parsed.dossierSection);
      setFaqCategory(parsed.faqCategory);
      setFaqExpandedId(parsed.faqItemId || "faq-1");
      setLegalHubDefaultSection(parsed.legalSection);
      setGuideView(parsed.guideView);
      setSelectedGuideId(parsed.guideId);
      setActiveDossier(matched);
      if (!matched) setSelectedService(null);
    };

    window.addEventListener("popstate", handleLocationSync);
    window.addEventListener("hashchange", handleLocationSync);
    return () => {
      window.removeEventListener("popstate", handleLocationSync);
      window.removeEventListener("hashchange", handleLocationSync);
    };
  }, [services]);

  // Action: Chat with AI Nodal Helper
  const handleSendChat = async (text: string, useSearch: boolean = false) => {
    const userMsg: ChatMessage = {
      id: "usr-" + Date.now(),
      role: "user",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    setLoadingChat(true);

    try {
      const resp = await fetch(getApiUrl("/api/eseva/chatbot"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newHistory, language, useSearch }), // Pass language context and useSearch toggle!
      });

      if (resp.ok) {
        const data = await resp.json();
        const modelMsg: ChatMessage = {
          id: "model-" + Date.now(),
          role: "model",
          text: data.text,
          sources: data.sources, // Store the search grounding sources if present
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setChatHistory([...newHistory, modelMsg]);
      } else {
        triggerToast(t("toast.chatbot_busy"), "info");
      }
    } catch (err) {
      console.error(err);
      triggerToast(t("toast.chatbot_error"), "error");
    } finally {
      setLoadingChat(false);
    }
  };

  const handleClearChatHistory = () => {
    setChatHistory([]);
    triggerToast(t("toast.reset_chat"), "info");
  };

  return (
    <div className="institutional-theme min-h-screen bg-brand-cream-bg flex flex-col font-sans selection:bg-brand-coral selection:text-white pb-6 text-charcoal-900">
      {/* 1. Authentic Indian Sovereign Tricolor Accent Strip */}
      <div className="h-1 w-full grid grid-cols-3 select-none" aria-hidden="true">
        <span className="bg-[#FF671F]" title="Tiranga Kesari" />
        <span className="bg-white dark:bg-slate-200 border-b border-border-subtle/50" title="Tiranga White" />
        <span className="bg-[#046A38]" title="Tiranga Green" />
      </div>

      {/* Public Service Notice & Disclaimer Banner */}
      <div className="bg-india-saffron-soft border-b border-india-saffron/20 py-1.5 px-4 text-center text-[11px] sm:text-xs select-none">
        <p className="mx-auto max-w-7xl font-medium text-brand-coral-text leading-snug">
          {language === "hi"
            ? "जन सूचना: SewaNadu एक स्वतंत्र नागरिक सेवा निर्देशिका है। सभी सेवाएँ व चेकलिस्ट बिना पंजीकरण के निःशुल्क उपलब्ध हैं।"
            : "Public Service Notice: SewaNadu is an independent, non-governmental citizen reference directory. Browse all services and checklists freely without registration."}
        </p>
      </div>

      {/* 2. Responsive SewaNadu navigation */}
      <header className="sticky top-0 z-40 shrink-0 border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
          <div className="grid min-h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5 md:flex md:gap-5 lg:min-h-18">
            <Button
              variant="ghost"
              onClick={() => {
                setActiveTab("services");
                setSelectedService(null);
                setSearchQuery("");
              }}
              className="h-auto min-w-0 justify-start gap-2.5 p-1 hover:bg-[#EFF6FF] dark:hover:bg-white/5"
              title={language === "hi" ? "मुखपृष्ठ" : "SewaNadu home"}
              id="website-logo-start-button"
            >
              <span
                className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] text-amber-300 shadow-xs ring-1 ring-[#0A2E5C]/20 dark:ring-white/10"
                aria-hidden="true"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
                  <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                  {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                    <line
                      key={deg}
                      x1="12"
                      y1="12"
                      x2={12 + 9 * Math.cos((deg * Math.PI) / 180)}
                      y2={12 + 9 * Math.sin((deg * Math.PI) / 180)}
                      stroke="currentColor"
                      strokeWidth="0.8"
                    />
                  ))}
                </svg>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-3 w-3 items-center justify-center rounded-full bg-[#E85D04] ring-2 ring-white dark:ring-slate-900 text-[7px] text-white font-black">
                  ✓
                </span>
              </span>
              <span className="min-w-0 text-left">
                <span
                  data-no-translate="true"
                  className="block truncate font-display text-base font-black text-charcoal-900"
                >
                  SewaNadu <span className="text-xs font-bold text-[#E85D04] dark:text-[#FB923C]">सेवानाडु</span>
                </span>
                <span className="hidden text-[8px] font-bold uppercase tracking-wider text-charcoal-500 sm:block">
                  {language === "hi" ? "भारतीय नागरिक ई-सेवा पोर्टल" : "National e-Governance Directory"}
                </span>
              </span>
            </Button>

            <div className="relative hidden min-w-0 flex-1 md:block" id="desktop-search-container">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />
              <input
                type="search"
                aria-label={language === "hi" ? "सेवाएँ खोजें" : "Search services"}
                placeholder={
                  language === "hi"
                    ? "आधार, पैन, पासपोर्ट खोजें..."
                    : "Search Aadhaar, PAN, Passport..."
                }
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveTab("services");
                  setSelectedService(null);
                }}
                onFocus={() => setFocusedInput("desktop")}
                onBlur={() => setTimeout(() => setFocusedInput(null), 250)}
                className="h-10 w-full rounded-lg border border-border-subtle bg-brand-cream-bg pl-10 pr-4 xl:pr-12 text-sm text-charcoal-900 outline-none transition focus:border-public-blue focus:bg-brand-cream-card focus:ring-3 focus:ring-public-blue/10"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-border-subtle bg-brand-cream-card px-1.5 py-0.5 text-[9px] font-bold text-charcoal-500 xl:block">
                ⌘ K
              </span>
              {focusedInput === "desktop" && getAutoSuggestions().length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-lg border border-border-subtle bg-brand-cream-card p-1 shadow-xl">
                  {getAutoSuggestions()
                    .slice(0, 7)
                    .map((service) => {
                      const translated = translateService(service);
                      return (
                        <Button
                          key={service.id}
                          variant="ghost"
                          onMouseDown={(event) => {
                            event.preventDefault();
                            setActiveTab("services");
                            setActiveDossier(service);
                            setDossierSection("overview");
                            setSearchQuery("");
                          }}
                          className="h-auto w-full justify-start rounded-md px-3 py-2 text-left"
                        >
                          <span className="min-w-0">
                            <span className="block truncate text-xs font-bold text-charcoal-900">
                              {translated.title}
                            </span>
                            <span className="block truncate text-[10px] text-charcoal-500">
                              {translated.department}
                            </span>
                          </span>
                        </Button>
                      );
                    })}
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-end gap-1.5 sm:gap-2">
              <div
                data-no-translate="true"
                className="hidden items-center gap-1.5 rounded-md border border-border-subtle bg-brand-cream-bg px-2 lg:flex"
              >
                <Globe className="h-4 w-4 text-charcoal-500" />
                <select
                  id="language-picker"
                  aria-label={t("app.language")}
                  value={language}
                  onChange={(e) => {
                    const next = e.target.value as any;
                    setLanguage(next);
                    const langMeta = INDIAN_LANGUAGES.find((item) => item.code === next);
                    triggerToast(
                      t("toast.lang_switched", { lang: langMeta?.nativeName || langMeta?.name || next }),
                      "info",
                    );
                  }}
                  className="h-9 max-w-28 bg-transparent text-xs font-bold text-charcoal-900 outline-none cursor-pointer"
                >
                  {INDIAN_LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.nativeName}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                variant="outline"
                asChild
                className="h-9 sm:h-10 gap-1.5 border-public-blue/30 bg-public-blue-soft px-2.5 sm:px-3 text-public-blue hover:bg-public-blue hover:text-white transition-colors shrink-0 md:hidden"
                title="Civic Builder Studio"
              >
                <Link to="/build" aria-label="Builder Studio">
                  <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline text-xs font-bold whitespace-nowrap">Builder</span>
                </Link>
              </Button>

              <ThemeToggle variant="icon" language={language} />

              <Button
                variant="outline"
                size="icon"
                onClick={() => setIsSavedServicesOpen(true)}
                className="relative h-9 w-9 sm:h-10 sm:w-10 border-border-subtle bg-brand-cream-card text-public-blue hover:bg-brand-cream-dark"
                title={t("hub.saved_title")}
                id="saved-services-trigger"
              >
                <BookmarkCheck />
                {savedServiceIds.length > 0 && (
                  <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-public-blue px-1 text-[8px] font-black text-on-primary tabular-nums">
                    {savedServiceIds.length}
                  </span>
                )}
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    className="h-10 gap-2 border-border-subtle px-2.5 text-charcoal-900"
                    id="header-more-menu"
                  >
                    <Menu />
                    <span className="hidden text-xs font-bold xl:inline">
                      {t("app.more")}
                    </span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="end"
                  className="w-64 border-border-subtle bg-brand-cream-card p-1.5 text-charcoal-900"
                >
                  <DropdownMenuLabel className="text-[10px] uppercase text-charcoal-500 lg:hidden">
                    {t("app.language")}
                  </DropdownMenuLabel>
                  <div data-no-translate="true" className="px-2 pb-2 lg:hidden">
                    <select
                      aria-label={t("app.language")}
                      value={language}
                      onChange={(e) => {
                        const next = e.target.value as any;
                        setLanguage(next);
                        const langMeta = INDIAN_LANGUAGES.find((item) => item.code === next);
                        triggerToast(
                          t("toast.lang_switched", { lang: langMeta?.nativeName || langMeta?.name || next }),
                          "info",
                        );
                      }}
                      className="h-10 w-full rounded-md border border-border-subtle bg-brand-cream-bg px-2 text-sm font-bold"
                    >
                      {INDIAN_LANGUAGES.map((lang) => (
                        <option key={lang.code} value={lang.code}>
                          {lang.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <DropdownMenuSeparator className="lg:hidden" />
                  <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
                    <Link to="/civic-exchange">
                      <Handshake />
                      Civic Exchange
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
                    <Link to="/build">
                      <Wrench />
                      Builder Studio
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
                    <Link to="/guides">
                      <BookOpen />
                      {t("nav.citizen_guides")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
                    <Link to="/rti">
                      <Scale />
                      {t("nav.rti_filing")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="min-h-10 cursor-pointer">
                    <Link to="/status">
                      <ClipboardCheck />
                      {t("nav.track_status")}
                    </Link>
                  </DropdownMenuItem>
                  <div className="px-2 py-1 empty:hidden">
                    <PWAInstallButton className="flex w-full items-center gap-2 rounded-md border border-border-subtle bg-brand-cream-bg px-2.5 py-2 text-xs font-semibold text-charcoal-900 hover:bg-brand-cream-dark cursor-pointer" />
                  </div>
                  <DropdownMenuItem
                    onSelect={() => setShowLauncher(true)}
                    className="min-h-10 cursor-pointer"
                  >
                    <LayoutGrid />
                    {t("nav.quick_launch")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel className="text-[10px] uppercase text-charcoal-500">
                    {t("theme.mode_label")}
                  </DropdownMenuLabel>
                  <DropdownMenuRadioGroup
                    value={theme}
                    onValueChange={(value) => setTheme(value as ThemePreference)}
                  >
                    <DropdownMenuRadioItem value="system" className="min-h-9 cursor-pointer text-xs">
                      {t("theme.system")}
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="dark" className="min-h-9 cursor-pointer text-xs">
                      {t("theme.dark")}
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="light" className="min-h-9 cursor-pointer text-xs">
                      {t("theme.light")}
                    </DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="relative pb-2.5 md:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-[65%] text-charcoal-500" />
            <input
              type="search"
              aria-label={language === "hi" ? "सेवाएँ खोजें" : "Search services"}
              placeholder={t("app.search_placeholder") || "Search services"}
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveTab("services");
                setSelectedService(null);
              }}
              onFocus={() => setFocusedInput("mobile")}
              onBlur={() => setTimeout(() => setFocusedInput(null), 250)}
              className="h-11 w-full rounded-lg border border-border-subtle bg-brand-cream-bg pl-10 pr-4 text-sm text-charcoal-900 outline-none focus:border-public-blue focus:ring-3 focus:ring-public-blue/10"
            />
            {focusedInput === "mobile" && getAutoSuggestions().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-50 max-h-64 overflow-y-auto rounded-lg border border-border-subtle bg-brand-cream-card p-1 shadow-xl">
                {getAutoSuggestions()
                  .slice(0, 6)
                  .map((service) => (
                    <Button
                      key={service.id}
                      variant="ghost"
                      onMouseDown={(event) => {
                        event.preventDefault();
                        setActiveTab("services");
                        setActiveDossier(service);
                        setDossierSection("overview");
                        setSearchQuery("");
                      }}
                      className="h-auto w-full justify-start px-3 py-2 text-left text-xs font-bold"
                    >
                      {translateService(service).title}
                    </Button>
                  ))}
              </div>
            )}
          </div>
        </div>

        <nav
          aria-label={language === "hi" ? "मुख्य नेविगेशन" : "Main navigation"}
          className="hidden border-t border-border-subtle md:block"
        >
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto scrollbar-none px-4 sm:px-6 lg:px-8">
            {[
              { id: "services", label: t("dock.services"), icon: Layers },
              { id: "civic", label: "Civic Exchange", icon: Handshake },
              { id: "eligibility", label: t("tab.eligibility") === "Eligibility Checker" ? "Eligibility" : t("dock.eligibility"), icon: ClipboardCheck },
              { id: "guides", label: t("dock.guides"), icon: BookOpen },
              { id: "chatbot", label: t("dock.ai_seva"), icon: Sparkles },
              { id: "faq", label: language === "hi" ? "प्रश्नोत्तरी" : "FAQ", icon: HelpCircle },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Button
                  key={item.id}
                  variant="ghost"
                  onClick={() => {
                    setActiveTab(item.id as typeof activeTab);
                    if (item.id === "services") setSelectedService(null);
                  }}
                  className={`h-11 shrink-0 whitespace-nowrap rounded-none border-b-2 px-3 text-xs font-bold transition-colors ${
                    activeTab === item.id
                      ? "border-[#E85D04] text-[#C84700] dark:border-[#FB923C] dark:text-[#FB923C]"
                      : "border-transparent text-stone-700 dark:text-slate-300 hover:text-stone-950 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Button>
              );
            })}
            <Button
              variant="ghost"
              asChild
              className="h-11 shrink-0 whitespace-nowrap rounded-none border-b-2 border-transparent px-3 text-xs font-bold text-public-blue hover:border-public-blue hover:text-public-blue dark:text-sky-400 transition-colors"
            >
              <Link to="/build">
                <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Builder Studio</span>
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-11 shrink-0 whitespace-nowrap rounded-none border-b-2 border-transparent px-3 text-xs font-bold text-stone-700 dark:text-slate-300 hover:text-stone-950 dark:hover:text-white"
                >
                  <Menu className="h-4 w-4 shrink-0" />
                  <span>{t("app.more")}</span>
                  <ChevronDown className="h-3 w-3 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-56 border-border-subtle bg-brand-cream-card text-charcoal-900"
              >
                <DropdownMenuItem
                  onSelect={() => setActiveTab("sitemap")}
                  className="min-h-10 cursor-pointer"
                >
                  <Globe />
                  {t("hub.sitemap_title")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => {
                    setActiveTab("legal-hub");
                    setLegalHubDefaultSection("about");
                  }}
                  className="min-h-10 cursor-pointer"
                >
                  <FileCheck2 />
                  {t("hub.legal_title")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={() => setActiveTab("discussions")}
                  className="min-h-10 cursor-pointer"
                >
                  <Users />
                  {t("hub.forums_title")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>
      </header>

      {/* 3. Global Toast Notifications Overlay */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex max-w-sm items-start gap-2.5 rounded-lg border border-border-subtle bg-brand-cream-card p-4 text-xs shadow-xl">
          <div className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-public-blue-soft font-bold text-public-blue">
            ✓
          </div>
          <div className="space-y-0.5">
            <h5 className="font-bold text-charcoal-900">{t("toast.header")}</h5>
            <p className="leading-relaxed text-charcoal-500">{toast.message}</p>
          </div>
        </div>
      )}

      {/* 4a. Interactive Breadcrumb Navigation Trail */}
      <div
        id="breadcrumb-navigation-container"
        className="bg-brand-cream-dark border-b border-border-subtle py-3 px-4 sm:px-6 lg:px-8 select-none transition-colors duration-250 animate-fadeIn"
      >
        <div className="max-w-7xl mx-auto flex items-center flex-wrap gap-2 text-[10.5px] sm:text-[11.5px] text-stone-700 dark:text-slate-300 font-sans tracking-wide">
          {/* Node 1: Root Home */}
          <button
            onClick={() => {
              setActiveTab("services");
              setSelectedService(null);
              setActiveDossier(null);
              setDossierSection("overview");
              setServiceCategory("ALL");
              setSearchQuery("");
            }}
            className="flex items-center gap-1 hover:text-[#C84700] dark:hover:text-orange-400 transition cursor-pointer font-bold uppercase"
            id="breadcrumb-root-home-btn"
            title={language === "hi" ? "मुख्यपृष्ठ" : "Reset & Home"}
          >
            <Home className="w-3.5 h-3.5 text-stone-600 dark:text-slate-400 group-hover:text-stone-900" />
            <span>{language === "hi" ? "मुख्यपृष्ठ" : "Home"}</span>
          </button>

          <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" />

          {/* Node 2: Tab level */}
          <button
            onClick={() => {
              if (activeTab === "services") {
                setSelectedService(null);
                setActiveDossier(null);
                setDossierSection("overview");
                if (!activeDossier) setServiceCategory("ALL");
              } else if (activeTab === "legal-hub") {
                setLegalHubDefaultSection("about");
              } else if (activeTab === "faq") {
                setFaqCategory("all");
              }
            }}
            disabled={
              activeTab !== "services" &&
              activeTab !== "legal-hub" &&
              !(activeTab === "faq" && faqCategory !== "all")
            }
            className={`flex items-center gap-1 transition uppercase font-bold ${
              (activeTab === "services" &&
                !selectedService &&
                !activeDossier &&
                serviceCategory === "ALL") ||
              (activeTab === "legal-hub" && !legalHubDefaultSection) ||
              (activeTab === "faq" && faqCategory === "all")
                ? "text-stone-900 dark:text-stone-100 font-black cursor-default"
                : "text-stone-700 dark:text-slate-300 hover:text-[#C84700] dark:hover:text-orange-400 cursor-pointer"
            }`}
            id={`breadcrumb-tab-level-${activeTab}`}
          >
            <span>
              {activeTab === "services" &&
                (language === "hi" ? "सेवा निर्देशिका" : "Service Directory")}
              {activeTab === "eligibility" &&
                (language === "hi" ? "योग्यता और तुलना" : "Eligibility Tracker")}
              {activeTab === "guides" &&
                (language === "hi" ? "नागरिक गाइड एवं ज्ञान केंद्र" : "Citizen Editorial Guides")}
              {activeTab === "lockers" && (language === "hi" ? "डिजिलॉकर" : "Citizen DigiLocker")}
              {activeTab === "chatbot" &&
                (language === "hi" ? "सेवामित्र AI" : "SewaMitra AI Helper")}
              {activeTab === "faq" &&
                (language === "hi" ? "सहायता और अक्सर पूछे जाने वाले प्रश्न" : "FAQs & Support")}
              {activeTab === "legal-hub" &&
                (language === "hi" ? "कानूनी और सुसंगति हब" : "Legal & Compliance Hub")}
              {activeTab === "sitemap" &&
                (language === "hi" ? "साइटमैप निर्देशिका" : "Portal Sitemap")}
              {activeTab === "discussions" &&
                (language === "hi" ? "सत्यापित नागरिक चर्चाएँ" : "Verified Citizen Discussions")}
            </span>
          </button>

          {/* Node 3: Deep nested paths (category, detailed service dossier + sub-section, FAQ category, or legal section) */}
          {activeTab === "services" && !activeDossier && serviceCategory !== "ALL" && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
              <span className="font-black text-stone-900 dark:text-stone-100 uppercase">
                {serviceCategory}
              </span>
            </>
          )}

          {activeTab === "services" && activeDossier && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
              <span className="font-black text-stone-900 dark:text-stone-100 uppercase truncate max-w-[180px] sm:max-w-xs md:max-w-md">
                {(language === "hi" ? "आवेदन: " : "Apply: ") +
                  translateService(activeDossier).title}
              </span>
              {dossierSection !== "overview" && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
                  <span className="font-black text-brand-coral-text uppercase">
                    {dossierSection}
                  </span>
                </>
              )}
            </>
          )}

          {activeTab === "faq" && faqCategory !== "all" && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
              <span className="font-black text-stone-900 dark:text-stone-100 uppercase">
                {faqCategory}
              </span>
            </>
          )}

          {activeTab === "legal-hub" && legalHubDefaultSection && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-stone-400 dark:text-slate-500 shrink-0" />
              <span className="font-black text-stone-900 dark:text-stone-100 uppercase">
                {legalHubDefaultSection === "about" &&
                  (language === "hi" ? "हमारे बारे में" : "About Us")}
                {legalHubDefaultSection === "privacy" &&
                  (language === "hi" ? "गोपनीयता नीति" : "Privacy Policy")}
                {legalHubDefaultSection === "terms" &&
                  (language === "hi" ? "सेवा की शर्तें" : "Terms & Conditions")}
                {legalHubDefaultSection === "cookies" &&
                  (language === "hi" ? "कुकी नीति" : "Cookie Policy")}
                {legalHubDefaultSection === "disclaimer" &&
                  (language === "hi" ? "अस्वीकरण" : "Disclaimer")}
                {legalHubDefaultSection === "rules" &&
                  (language === "hi" ? "नियम और विनियम" : "Rules & Regulations")}
              </span>
            </>
          )}
        </div>
      </div>

      {/* 4b. Persistent Modern floating Thumb-Friendly Mobile Slider Dock with Horizontal Touch Swipe Gestures */}
      {/* Floating Swipe Direction Indicator / Hint Tooltip */}
      <AnimatePresence>
        {dockSwipeHint && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.92 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="md:hidden fixed bottom-22 left-1/2 -translate-x-1/2 z-50 px-3 py-1 bg-charcoal-900/95 text-on-primary text-[11px] font-sans font-bold rounded-full shadow-[0_8px_20px_rgba(0,0,0,0.25)] border border-border-subtle whitespace-nowrap pointer-events-none flex items-center gap-1.5"
          >
            <span>{dockSwipeHint}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Swipe Feedback Toast */}
      <AnimatePresence>
        {swipeFeedbackToast && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="md:hidden fixed bottom-22 left-1/2 -translate-x-1/2 z-50 px-3.5 py-1.5 rounded-full bg-slate-900/95 dark:bg-slate-900/95 text-white text-xs font-semibold shadow-2xl border border-white/15 backdrop-blur-md flex items-center gap-2 pointer-events-none"
          >
            {swipeFeedbackToast.icon === "services" && (
              <Layers className="w-3.5 h-3.5 text-orange-400 stroke-[2.2]" />
            )}
            {swipeFeedbackToast.icon === "eligibility" && (
              <ClipboardCheck className="w-3.5 h-3.5 text-orange-400 stroke-[2.2]" />
            )}
            {swipeFeedbackToast.icon === "ai" && (
              <Sparkles className="w-3.5 h-3.5 text-orange-400 stroke-[2.2]" />
            )}
            {swipeFeedbackToast.icon === "guides" && (
              <BookOpen className="w-3.5 h-3.5 text-orange-400 stroke-[2.2]" />
            )}
            {swipeFeedbackToast.icon === "more" && (
              <MoreHorizontal className="w-3.5 h-3.5 text-orange-400 stroke-[2.2]" />
            )}
            <span>{swipeFeedbackToast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive 5-Pillar Mobile Navigation Thumb Bar representing SewaNadu Portal */}
      <div
        id="mobile-navigation-dock"
        role="tablist"
        aria-label="SewaNadu Mobile Navigation Thumb Bar"
        onTouchStart={handleDockTouchStart}
        onTouchMove={handleDockTouchMove}
        onTouchEnd={handleDockTouchEnd}
        onTouchCancel={() => {
          setDockSwipeOffset(0);
          setIsDockSwiping(false);
          setDockSwipeHint(null);
        }}
        style={{
          transform: `translateX(${dockSwipeOffset}px)`,
          transition: isDockSwiping
            ? "none"
            : "transform 0.32s cubic-bezier(0.18, 0.89, 0.32, 1.15)",
          touchAction: "pan-y",
        }}
        className="md:hidden fixed bottom-6 left-2.5 right-2.5 h-15 z-50 bg-brand-cream-card/95 backdrop-blur-xl rounded-2xl border border-border-subtle shadow-[0_12px_36px_rgba(0,0,0,0.14)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)] flex justify-between items-center px-1 select-none sb-safe will-change-transform"
      >
        {/* 1. Services Catalog - Modern Layers icon */}
        <button
          id="mobile-nav-services"
          role="tab"
          aria-selected={currentMobileSectionIndex === 0}
          onClick={() => {
            if (Math.abs(dockSwipeOffset) > 6 || dockHasMovedRef.current) return;
            switchToMobileSection(0);
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full py-1 rounded-xl transition-all duration-300 text-center flex-1 cursor-pointer overflow-hidden z-20 ${
            currentMobileSectionIndex === 0
              ? "text-brand-coral-text font-extrabold"
              : "text-charcoal-700 hover:text-charcoal-900 font-semibold"
          }`}
        >
          {currentMobileSectionIndex === 0 && (
            <motion.div
              layoutId="mobileActiveIndicator"
              className="absolute inset-[2.5px] bg-brand-cream-dark/90 border border-border-subtle rounded-xl -z-10 shadow-xs"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <Layers
            className={`w-4.5 h-4.5 transition-transform duration-200 active:scale-110 ${
              currentMobileSectionIndex === 0 ? "stroke-[2.5] scale-105" : "stroke-[2]"
            }`}
          />
          <span className="text-[7.5px] uppercase tracking-tight leading-none font-sans font-bold truncate max-w-[54px]">
            {t("dock.services")}
          </span>
        </button>

        {/* 2. Eligibility Tracker - Modern ClipboardCheck icon */}
        <button
          id="mobile-nav-eligibility"
          role="tab"
          aria-selected={currentMobileSectionIndex === 1}
          onClick={() => {
            if (Math.abs(dockSwipeOffset) > 6 || dockHasMovedRef.current) return;
            switchToMobileSection(1);
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full py-1 rounded-xl transition-all duration-300 text-center flex-1 cursor-pointer overflow-hidden z-20 ${
            currentMobileSectionIndex === 1
              ? "text-brand-coral-text font-extrabold"
              : "text-charcoal-700 hover:text-charcoal-900 font-semibold"
          }`}
        >
          {currentMobileSectionIndex === 1 && (
            <motion.div
              layoutId="mobileActiveIndicator"
              className="absolute inset-[2.5px] bg-brand-cream-dark/90 border border-border-subtle rounded-xl -z-10 shadow-xs"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <ClipboardCheck
            className={`w-4.5 h-4.5 transition-transform duration-200 active:scale-110 ${
              currentMobileSectionIndex === 1 ? "stroke-[2.5] scale-105" : "stroke-[2]"
            }`}
          />
          <span className="text-[7.5px] uppercase tracking-tight leading-none font-sans font-bold truncate max-w-[54px]">
            {t("dock.eligibility")}
          </span>
        </button>

        {/* 3. Flagship AI Assistant - Modern Sparkles icon inside elevated action button */}
        <div className="relative flex-1 flex flex-col justify-center items-center h-full -mt-4.5 z-30">
          <button
            id="mobile-nav-chatbot"
            role="tab"
            aria-selected={currentMobileSectionIndex === 2}
            onClick={() => {
              if (Math.abs(dockSwipeOffset) > 6 || dockHasMovedRef.current) return;
              switchToMobileSection(2);
            }}
            className={`w-11.5 h-11.5 rounded-full bg-gradient-to-tr from-orange-500 via-amber-500 to-orange-600 text-on-primary flex items-center justify-center shadow-[0_4px_16px_rgba(249,115,22,0.45)] transition-all duration-300 active:scale-90 hover:scale-105 cursor-pointer relative ${
              currentMobileSectionIndex === 2
                ? "ring-4 ring-orange-500/35 dark:ring-orange-400/35 scale-105 border border-white/30"
                : "ring-2 ring-border-subtle"
            }`}
          >
            <Sparkles className="w-5 h-5 text-on-primary stroke-[2.2] drop-shadow-xs" />
          </button>

          <span
            className={`text-[7.5px] uppercase tracking-tight leading-none font-black mt-1 ${
              currentMobileSectionIndex === 2
                ? "text-brand-coral-text"
                : "text-charcoal-700"
            }`}
          >
            {t("dock.ai_seva")}
          </span>
        </div>

        {/* 4. Citizen Guides & Knowledge Base - Modern BookOpen icon */}
        <button
          id="mobile-nav-guides"
          role="tab"
          aria-selected={currentMobileSectionIndex === 3}
          onClick={() => {
            if (Math.abs(dockSwipeOffset) > 6 || dockHasMovedRef.current) return;
            switchToMobileSection(3);
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full py-1 rounded-xl transition-all duration-300 text-center flex-1 cursor-pointer overflow-hidden z-20 ${
            currentMobileSectionIndex === 3
              ? "text-brand-coral-text font-extrabold"
              : "text-charcoal-700 hover:text-charcoal-900 font-semibold"
          }`}
        >
          {currentMobileSectionIndex === 3 && (
            <motion.div
              layoutId="mobileActiveIndicator"
              className="absolute inset-[2.5px] bg-brand-cream-dark/90 border border-border-subtle rounded-xl -z-10 shadow-xs"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <BookOpen
            className={`w-4.5 h-4.5 transition-transform duration-200 active:scale-110 ${
              currentMobileSectionIndex === 3 ? "stroke-[2.5] scale-105" : "stroke-[2]"
            }`}
          />
          <span className="text-[7.5px] uppercase tracking-tight leading-none font-sans font-bold truncate max-w-[54px]">
            {t("dock.guides")}
          </span>
        </button>

        {/* 5. More Civic Hub - Modern MoreHorizontal icon with notification badge */}
        <button
          id="mobile-nav-more"
          role="tab"
          aria-selected={currentMobileSectionIndex === 4}
          onClick={() => {
            if (Math.abs(dockSwipeOffset) > 6 || dockHasMovedRef.current) return;
            switchToMobileSection(4);
          }}
          className={`relative flex flex-col items-center justify-center gap-0.5 h-full py-1 rounded-xl transition-all duration-300 text-center flex-1 cursor-pointer overflow-hidden z-20 ${
            currentMobileSectionIndex === 4
              ? "text-brand-coral-text font-extrabold"
              : "text-charcoal-700 hover:text-charcoal-900 font-semibold"
          }`}
        >
          {currentMobileSectionIndex === 4 && (
            <motion.div
              layoutId="mobileActiveIndicator"
              className="absolute inset-[2.5px] bg-brand-cream-dark/90 border border-border-subtle rounded-xl -z-10 shadow-xs"
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}
          <div className="relative">
            <MoreHorizontal
              className={`w-4.5 h-4.5 transition-transform duration-200 active:scale-110 ${
                currentMobileSectionIndex === 4 ? "stroke-[2.5] scale-105" : "stroke-[2]"
              }`}
            />
            {savedServiceIds.length > 0 && (
              <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-orange-500 ring-1 ring-brand-cream-card" />
            )}
          </div>
          <span className="text-[7.5px] uppercase tracking-tight leading-none font-sans font-bold truncate max-w-[54px]">
            {t("dock.more")}
          </span>
        </button>

        {/* 5-Section Native Swipe Progress Track */}
        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 pointer-events-none">
          {[0, 1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className={`h-1 rounded-full transition-all duration-300 ${
                currentMobileSectionIndex === idx
                  ? "w-3.5 bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.6)]"
                  : "w-1 bg-charcoal-400/50 opacity-60"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 4c. Small, scrollable label indicator beneath the dock showing active section name */}
      <div
        className="md:hidden fixed bottom-1 left-1/2 -translate-x-1/2 z-40 max-w-[94vw] pointer-events-auto select-none"
        style={{
          transform: `translateX(calc(-50% + ${dockSwipeOffset * 0.3}px))`,
          transition: isDockSwiping
            ? "none"
            : "transform 0.32s cubic-bezier(0.18, 0.89, 0.32, 1.15)",
        }}
        aria-label="Active Section Indicator"
      >
        <div className="flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-brand-cream-card/95 border border-border-subtle shadow-sm backdrop-blur-md">
          <span className="text-[9px] font-mono uppercase tracking-wider text-charcoal-500 font-bold shrink-0 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-india-saffron inline-block" />
            <span>{t("dock.currently")}</span>
          </span>

          <div
            ref={labelScrollRef}
            tabIndex={0}
            role="region"
            aria-label="Active section navigation ticker"
            className="flex items-center gap-1 overflow-x-auto no-scrollbar scroll-smooth py-0.5 max-w-[210px] sm:max-w-xs"
            style={{ touchAction: "pan-x" }}
          >
            {[
              { id: "services", label: t("dock.services"), icon: Layers },
              { id: "eligibility", label: t("dock.eligibility"), icon: ClipboardCheck },
              { id: "chatbot", label: t("dock.ai_seva"), icon: Sparkles },
              { id: "guides", label: t("dock.guides"), icon: BookOpen },
              { id: "more", label: t("dock.more"), icon: MoreHorizontal },
            ].map((sec, idx) => {
              const isActive = currentMobileSectionIndex === idx;
              const IconComp = sec.icon;
              return (
                <React.Fragment key={sec.id}>
                  {idx > 0 && (
                    <span className="text-[8px] text-charcoal-400/60 select-none">
                      ·
                    </span>
                  )}
                  <button
                    ref={(el) => {
                      labelItemRefs.current[idx] = el;
                    }}
                    type="button"
                    onClick={() => switchToMobileSection(idx)}
                    className={`shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-sans uppercase tracking-wide font-bold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-orange-500/15 dark:bg-orange-500/25 text-brand-coral-text ring-1 ring-orange-500/30 font-black shadow-xs"
                        : "text-charcoal-500 hover:text-charcoal-900"
                    }`}
                  >
                    <IconComp className={`w-2.5 h-2.5 shrink-0 ${isActive ? "stroke-[2.5]" : "stroke-[2]"}`} />
                    <span>{sec.label}</span>
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4c. Elegant Slide-up Drawer Backdrop Overlay & Drawer Panel for Mobile Hub */}
      <AnimatePresence>
        {isMobileMoreOpen && (
          <>
            {/* Blurred Backdrop Overlay with smooth Fade animation */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="md:hidden fixed inset-0 bg-slate-950/60 dark:bg-black/80 backdrop-blur-md z-[55] cursor-pointer"
              onClick={() => setIsMobileMoreOpen(false)}
            />

            {/* Smooth Slide-up Drawer with Spring Physics & Horizontal Swipe to return to Guides or AI Seva */}
            <motion.div
              initial={{ y: "100%", opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0.9 }}
              transition={{ type: "spring", damping: 28, stiffness: 280, mass: 0.85 }}
              onTouchStart={(e) => {
                if (e.touches.length === 1) {
                  drawerTouchStartRef.current = {
                    x: e.touches[0].clientX,
                    y: e.touches[0].clientY,
                    time: Date.now(),
                  };
                }
              }}
              onTouchEnd={(e) => {
                const touch = e.changedTouches[0];
                if (!touch) return;
                const deltaX = touch.clientX - drawerTouchStartRef.current.x;
                const deltaY = touch.clientY - drawerTouchStartRef.current.y;
                const elapsed = Date.now() - drawerTouchStartRef.current.time;

                // Swiping right from More drawer returns to Guides or AI Seva
                if (deltaX > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.1 && elapsed < 400) {
                  switchToMobileSection(3);
                }
                // Swiping down on drawer handle/top dismisses drawer
                if (deltaY > 60 && Math.abs(deltaY) > Math.abs(deltaX) * 1.1 && elapsed < 400) {
                  setIsMobileMoreOpen(false);
                }
              }}
              className="md:hidden fixed bottom-0 left-0 right-0 max-h-[85vh] bg-brand-cream-card/95 backdrop-blur-2xl border-t border-border-subtle rounded-t-3xl z-[60] shadow-[0_-12px_40px_rgba(0,0,0,0.22)] dark:shadow-[0_-12px_45px_rgba(0,0,0,0.7)] overflow-y-auto pb-8 select-none"
            >
              {/* Grab handle bar */}
              <div
                className="mx-auto my-3 w-12 h-1.5 bg-border-subtle rounded-full cursor-pointer hover:bg-charcoal-400 transition"
                onClick={() => setIsMobileMoreOpen(false)}
                title="Swipe down to close"
              ></div>

              <div className="px-5 py-2 space-y-4">
                <div className="flex items-center justify-between pb-1 border-b border-border-subtle">
                  <div className="space-y-0.5 text-left">
                    <h3 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider font-display flex items-center gap-1.5">
                      <LayoutGrid className="w-3.5 h-3.5 text-brand-coral-text" />
                      <span>{t("hub.title")}</span>
                    </h3>
                    <p className="text-[9px] text-charcoal-500 font-sans">
                      {t("hub.subtitle")}
                    </p>
                  </div>
                  <button
                    onClick={() => setIsMobileMoreOpen(false)}
                    className="text-[10px] font-mono font-bold text-charcoal-700 bg-brand-cream-bg hover:bg-brand-cream-dark px-3 py-1.5 rounded-xl border border-border-subtle transition cursor-pointer"
                  >
                    {t("app.close")}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  {/* 1. Eligibility Checker */}
                  <button
                    onClick={() => {
                      setActiveTab("eligibility");
                      setIsMobileMoreOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition cursor-pointer ${
                      activeTab === "eligibility"
                        ? "bg-orange-500/10 border-orange-500 text-brand-coral-text"
                        : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Award
                        className={`w-4.5 h-4.5 ${activeTab === "eligibility" ? "text-brand-coral-text" : "text-amber-500"}`}
                      />
                      <span className="text-[8px] bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Statutory
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("tab.eligibility")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.eligibility_desc")}
                      </span>
                    </div>
                  </button>

                  {/* 3. sitemap directory */}
                  <button
                    onClick={() => {
                      setActiveTab("sitemap");
                      setIsMobileMoreOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition cursor-pointer ${
                      activeTab === "sitemap"
                        ? "bg-orange-500/10 border-orange-500 text-brand-coral-text"
                        : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Globe
                        className={`w-4.5 h-4.5 ${activeTab === "sitemap" ? "text-brand-coral-text" : "text-emerald-500"}`}
                      />
                      <span className="text-[8px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Directory
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("hub.sitemap_title")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.sitemap_desc")}
                      </span>
                    </div>
                  </button>

                  {/* 4. FAQ rates */}
                  <button
                    onClick={() => {
                      setActiveTab("faq");
                      setIsMobileMoreOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition cursor-pointer ${
                      activeTab === "faq"
                        ? "bg-orange-500/10 border-orange-500 text-brand-coral-text"
                        : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <HelpCircle
                        className={`w-4.5 h-4.5 ${activeTab === "faq" ? "text-brand-coral-text" : "text-indigo-500"}`}
                      />
                      <span className="text-[8px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Rate Cards
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("tab.faq")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.faq_desc")}
                      </span>
                    </div>
                  </button>

                  {/* Saved Bookmarks Trigger */}
                  <button
                    onClick={() => {
                      setIsSavedServicesOpen(true);
                      setIsMobileMoreOpen(false);
                    }}
                    className="p-4 rounded-2xl text-left border bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark flex flex-col justify-between gap-4 transition cursor-pointer font-sans"
                  >
                    <div className="flex items-center justify-between">
                      <BookmarkCheck className="w-4.5 h-4.5 text-rose-600 dark:text-rose-400" />
                      <span className="text-[8px] bg-rose-500/10 text-rose-600 dark:text-rose-400 px-1.5 py-0.5 rounded font-mono tabular-nums font-black uppercase">
                        {savedServiceIds.length} Saved
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("hub.saved_title")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.saved_desc")}
                      </span>
                    </div>
                  </button>

                  {/* 5. Search trigger */}
                  <button
                    onClick={() => {
                      setIsMobileSearchOpen(true);
                      setIsMobileMoreOpen(false);
                    }}
                    className="p-4 rounded-2xl text-left border bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark flex flex-col justify-between gap-4 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <Search className="w-4.5 h-4.5 text-brand-coral-text" />
                      <span className="text-[8px] bg-brand-coral/10 text-brand-coral-text px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Instant
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("hub.search_title")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.search_desc")}
                      </span>
                    </div>
                  </button>

                  {/* 6. Legal Hub */}
                  <button
                    onClick={() => {
                      setActiveTab("legal-hub");
                      setLegalHubDefaultSection("about");
                      setIsMobileMoreOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition cursor-pointer ${
                      activeTab === "legal-hub"
                        ? "bg-orange-500/10 border-orange-500 text-brand-coral-text"
                        : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Building2
                        className={`w-4.5 h-4.5 ${activeTab === "legal-hub" ? "text-brand-coral-text" : "text-charcoal-500"}`}
                      />
                      <span className="text-[8px] bg-slate-500/10 text-charcoal-500 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Gazette
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("hub.legal_title")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.legal_desc")}
                      </span>
                    </div>
                  </button>

                  {/* 7. Civic Interaction Ecosystem */}
                  <button
                    onClick={() => {
                      setActiveTab("civic");
                      setIsMobileMoreOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition cursor-pointer ${
                      activeTab === "civic"
                        ? "bg-orange-500/10 border-orange-500 text-brand-coral-text"
                        : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Handshake
                        className={`w-4.5 h-4.5 ${activeTab === "civic" ? "text-brand-coral-text" : "text-public-blue"}`}
                      />
                      <span className="text-[8px] bg-public-blue-soft text-public-blue px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        5 Hubs
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        Civic Exchange
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        Needs, ideas, consultations &amp; SLAs
                      </span>
                    </div>
                  </button>

                  {/* 8. Citizen Editorial Guides */}
                  <button
                    onClick={() => {
                      setActiveTab("guides");
                      setIsMobileMoreOpen(false);
                    }}
                    className={`p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition cursor-pointer ${
                      activeTab === "guides"
                        ? "bg-orange-500/10 border-orange-500 text-brand-coral-text"
                        : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <BookOpen
                        className={`w-4.5 h-4.5 ${activeTab === "guides" ? "text-brand-coral-text" : "text-sky-500"}`}
                      />
                      <span className="text-[8px] bg-sky-500/10 text-sky-600 dark:text-sky-400 px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Knowledge
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        {t("hub.guides_title")}
                      </strong>
                      <span className="text-[9.5px] text-charcoal-500 block leading-tight">
                        {t("hub.guides_desc")}
                      </span>
                    </div>
                  </button>

                  {/* 9. Civic Builder Studio & Innovation Lab */}
                  <Link
                    to="/build"
                    onClick={() => setIsMobileMoreOpen(false)}
                    className="p-4 rounded-2xl text-left border flex flex-col justify-between gap-4 transition bg-public-blue-soft border-public-blue/30 text-charcoal-900 hover:border-public-blue"
                  >
                    <div className="flex items-center justify-between">
                      <Wrench className="w-4.5 h-4.5 text-public-blue" aria-hidden="true" />
                      <span className="text-[8px] bg-brand-cream-card text-public-blue px-1.5 py-0.5 rounded font-mono font-black uppercase">
                        Create
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <strong className="text-xs font-bold block leading-none mb-0.5">
                        Builder Studio
                      </strong>
                      <span className="text-[9.5px] text-charcoal-600 block leading-tight">
                        Build tools, products &amp; ideas
                      </span>
                    </div>
                  </Link>
                </div>

                {/* Mobile Language Control, Install App & Dedicated Theme Configuration Panel */}
                <div className="pt-3 border-t border-border-subtle space-y-3">
                  <PWAInstallButton className="flex w-full items-center justify-center gap-2 rounded-xl border border-public-blue/30 bg-public-blue-soft px-3 py-2.5 text-xs font-semibold text-public-blue cursor-pointer" />
                  <div className="flex items-center gap-2 bg-brand-cream-bg px-3 py-2 rounded-xl border border-border-subtle">
                    <Globe className="w-4 h-4 text-charcoal-500 shrink-0" />
                    <span className="text-[11px] font-bold text-charcoal-700 shrink-0">
                      {t("app.language")}:
                    </span>
                    <select
                      data-no-translate="true"
                      aria-label={t("app.language")}
                      value={language}
                      onChange={(e) => {
                        const next = e.target.value as any;
                        setLanguage(next);
                        const langMeta = INDIAN_LANGUAGES.find((item) => item.code === next);
                        triggerToast(
                          t("toast.lang_switched", { lang: langMeta?.nativeName || langMeta?.name || next }),
                          "info",
                        );
                      }}
                      className="w-full bg-transparent text-xs font-bold text-charcoal-900 outline-none cursor-pointer"
                    >
                      {INDIAN_LANGUAGES.map((lang) => (
                        <option
                          key={lang.code}
                          value={lang.code}
                          className="bg-brand-cream-card text-charcoal-900"
                        >
                          {lang.nativeName}
                        </option>
                      ))}
                    </select>
                  </div>

                  <ThemeConfigPanel
                    language={language}
                    onThemeSelect={(_id, label) => {
                      triggerToast(
                        language === "hi"
                          ? `थीम "${label}" पर सेट की गई।`
                          : `Theme set to ${label}.`,
                        "info",
                      );
                    }}
                  />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Google AdSense Header Leaderboard ad (renders when publisher & slot env vars are set) */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 select-none">
        <AdSenseUnit
          id="header-leaderboard"
          format="horizontal"
          slotId={import.meta.env.VITE_ADSENSE_HEADER_SLOT || ""}
          className="mt-6 -mb-2"
        />
      </div>

      {/* 5. Main Content Layout (Grid split with recent applications live tracker) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Central Workspace column */}
        <div
          className={
            activeTab === "services" ? "lg:col-span-8 space-y-6" : "lg:col-span-12 space-y-6"
          }
        >
          {loading && services.length === 0 ? (
            <div className="p-20 text-center bg-brand-cream-card border border-border-subtle rounded-lg flex flex-col items-center justify-center space-y-4">
              <div className="w-12 h-12 border-4 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-500 font-mono">
                Securing encryption channels for e-Gov services gateway...
              </p>
            </div>
          ) : (
            <div className="animate-fade-in">
              {activeTab === "services" &&
                (activeDossier ? (
                  <ServiceDossier
                    service={activeDossier}
                    language={language}
                    onBack={() => {
                      setActiveDossier(null);
                      setDossierSection("overview");
                    }}
                    triggerToast={triggerToast}
                    savedServiceIds={savedServiceIds}
                    onToggleSave={handleToggleSave}
                    subTab={dossierSection}
                    onSubTabChange={setDossierSection}
                    onSelectService={(selectedSvc) => {
                      setActiveDossier(selectedSvc);
                      setDossierSection("overview");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                ) : (
                  <ESevaServiceList
                    services={services}
                    activeCategory={serviceCategory}
                    onCategoryChange={setServiceCategory}
                    triggerToast={triggerToast}
                    onApplyClick={(service) => {
                      setActiveDossier(service);
                      setDossierSection("overview");
                    }}
                    searchQuery={searchQuery}
                    setSearchQuery={setSearchQuery}
                    savedServiceIds={savedServiceIds}
                    onToggleSave={(id, e) => {
                      if (e) e.stopPropagation();
                      handleToggleSave(id);
                    }}
                    onDonateClick={(service) => {
                      triggerToast(
                        language === "hi"
                          ? `राष्ट्रीय कल्याण गेटवे खोल रहा है...`
                          : `Opening National Support & Welfare Gateway for ${service.title}...`,
                        "info",
                      );
                      setTimeout(() => {
                        const widget = document.getElementById("national-dev-fund-widget");
                        if (widget) {
                          widget.scrollIntoView({ behavior: "smooth", block: "center" });
                          setTimeout(() => {
                            const btn = document.getElementById("open-nation-fund-modal-btn");
                            if (btn) btn.click();
                          }, 450);
                        } else {
                          const btn = document.getElementById("open-nation-fund-modal-btn");
                          if (btn) btn.click();
                        }
                      }, 100);
                    }}
                  />
                ))}

              {activeTab === "eligibility" && (
                <EligibilityChecker
                  onApplyForScheme={(serviceId) => {
                    const matched = services.find((s) => s.id === serviceId);
                    if (matched) {
                      setActiveDossier(matched);
                      setDossierSection("overview");
                      setActiveTab("services");
                    } else {
                      setActiveTab("services");
                    }
                  }}
                />
              )}

              {activeTab === "chatbot" && (
                <ESevaSupportChatbot
                  chatHistory={chatHistory}
                  onSendMessage={handleSendChat}
                  onClearChat={handleClearChatHistory}
                  loading={loadingChat}
                />
              )}

              {activeTab === "faq" && (
                <ESevaFaq
                  activeCategory={faqCategory}
                  onCategoryChange={setFaqCategory}
                  expandedId={faqExpandedId}
                  onExpandedChange={setFaqExpandedId}
                  triggerToast={triggerToast}
                  onBackToServices={() => {
                    setActiveTab("services");
                    setActiveDossier(null);
                    setDossierSection("overview");
                    setSelectedService(null);
                  }}
                />
              )}

              {activeTab === "sitemap" && (
                <SitemapCatalog
                  language={language}
                  onNavigateToTab={(tab, subSection) => {
                    setActiveTab(tab);
                    setActiveDossier(null);
                    setDossierSection("overview");
                    setSelectedService(null);
                    if (tab === "services" && subSection) {
                      savePreferredStateId(subSection);
                      setServiceCategory("ALL");
                    }
                  }}
                  onSelectService={(service) => {
                    setActiveDossier(service);
                    setDossierSection("overview");
                    setActiveTab("services");
                  }}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === "legal-hub" && (
                <LegalPortal
                  language={language}
                  defaultSection={legalHubDefaultSection}
                  onSectionChange={setLegalHubDefaultSection}
                  triggerToast={triggerToast}
                  onBackToServices={() => {
                    setActiveTab("services");
                    setSelectedService(null);
                  }}
                />
              )}

              {activeTab === "discussions" && (
                <VerifiedDiscussions
                  language={language}
                  citizenState={citizenState}
                  triggerToast={triggerToast}
                />
              )}

              {activeTab === "guides" && (
                <CitizenKnowledgeBase
                  language={language}
                  triggerToast={triggerToast}
                  activeView={guideView}
                  onViewChange={setGuideView}
                  selectedGuideId={selectedGuideId}
                  onGuideChange={setSelectedGuideId}
                  onNavigateToService={(serviceId) => {
                    const matched = services.find((s) => s.id === serviceId);
                    if (matched) {
                      setActiveDossier(matched);
                      setDossierSection("overview");
                      setActiveTab("services");
                    }
                  }}
                />
              )}

              {activeTab === "civic" && (
                <CivicInteractionHub
                  language={language}
                  citizenState={citizenState}
                  triggerToast={triggerToast}
                />
              )}
            </div>
          )}
        </div>

        {/* Right Sidebar: Real-Time Application Tracking Center */}
        {activeTab === "services" && (
          <div className="lg:col-span-4 space-y-6 pb-6 animate-fade-in w-full">
            {/* National Development / Support & Fund gateway */}
            <NationalFundWidget language={language} triggerToast={triggerToast} />

            {/* Live State Governance News Grounded Widget */}
            <StateGovernanceNewsWidget language={language} triggerToast={triggerToast} />

            {/* Google AdSense Sidebar Vertical Square Ad Unit */}
            <AdSenseUnit
              id="sidebar-square"
              format="sidebar"
              slotId={import.meta.env.VITE_ADSENSE_SIDEBAR_SLOT || ""}
            />
          </div>
        )}

        {/* 5B. Comprehensive Citizen Statutory Directory & Encyclopedic Reference Section */}
        <section
          aria-label="National Citizen Statutory Directory & Comprehensive Service Index"
          className="col-span-full pt-8 pb-4 space-y-8 border-t border-border-subtle text-charcoal-700"
        >
          {/* Header */}
          <div className="text-left space-y-2">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-brand-coral-text">
              <span className="h-px w-5 bg-india-saffron/60" />
              <span>Statutory Citizen Compendium &amp; Jurisdiction Index</span>
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-charcoal-900 tracking-tight">
              Indian Central &amp; State e-Governance Reference Index
            </h2>
            <p className="text-xs sm:text-sm text-charcoal-500 max-w-4xl leading-relaxed">
              SewaNadu provides an open public repository of verified administrative guidelines, statutory turnaround times under State Right to Public Services Acts (RTSA), mandatory supporting documentation, and authenticated official .gov.in gateways across all 28 States and 8 Union Territories.
            </p>
          </div>

          {/* 4 Pillars Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
              <div className="font-display font-bold text-charcoal-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-india-green shrink-0" />
                <span>Statutory Validity</span>
              </div>
              <p className="text-[11px] text-charcoal-500 leading-relaxed">
                DigiLocker digital credentials enjoy statutory parity with physical original certificates pursuant to Rule 9A of the Information Technology Rules 2016.
              </p>
            </div>

            <div className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
              <div className="font-display font-bold text-charcoal-900 flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Citizen Charters (SLA)</span>
              </div>
              <p className="text-[11px] text-charcoal-500 leading-relaxed">
                State Public Service Guarantee Acts mandate delivery of income, caste, and revenue records within 15 to 30 statutory days with right to First Appeal.
              </p>
            </div>

            <div className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
              <div className="font-display font-bold text-charcoal-900 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-public-blue shrink-0" />
                <span>RTI Act 2005 Rights</span>
              </div>
              <p className="text-[11px] text-charcoal-500 leading-relaxed">
                Right to Information requests filed before Central or State Public Information Officers require a ₹10 fee and a mandatory 30-day disclosure timeframe.
              </p>
            </div>

            <div className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
              <div className="font-display font-bold text-charcoal-900 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4 text-brand-coral-text shrink-0" />
                <span>CPGRAMS Escalation</span>
              </div>
              <p className="text-[11px] text-charcoal-500 leading-relaxed">
                Unresolved service delays can be directly escalated to nodal ministry grievance directors via the Centralized Public Grievance Redress System.
              </p>
            </div>
          </div>

          {/* All 36 States & UTs Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-display font-bold text-charcoal-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-brand-coral-text" />
              <span>State &amp; Union Territory Administrative Gateway Registry (36 Jurisdictions)</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 text-[11px]">
              {JURISDICTIONS.map((j) => (
                <div
                  key={j.id}
                  className="p-2.5 bg-brand-cream-card rounded-xl border border-border-subtle flex flex-col justify-between hover:border-india-saffron/50 transition"
                >
                  <div className="font-semibold text-charcoal-900 line-clamp-1">
                    {j.name}
                  </div>
                  <div className="text-[10px] text-charcoal-500 font-mono mt-1 tabular-nums">
                    {j.short} · {j.isUT ? "UT Portal" : "e-District"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* User-pinned Civic Widgets from Builder Studio */}
        <PinnedHomeWidgets />
      </main>

      {/* 6. Footer */}
      <footer className="shrink-0 mt-auto bg-brand-cream-card border-t border-border-subtle text-charcoal-500 text-[11px] pt-6 pb-26 md:py-6 px-4 md:px-8 text-center transition-colors duration-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-left space-y-1">
            <h5 className="font-display font-bold text-charcoal-900">{t("footer.title")}</h5>
            <p className="text-charcoal-500 font-sans">{t("footer.rights")}</p>
          </div>

          {/* Policy & Directory Links */}
          <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3.5 gap-y-2 text-charcoal-700 font-sans text-xs my-2 md:my-0">
            <Link
              to="/civic-exchange"
              className="text-public-blue hover:underline font-semibold"
            >
              Civic Exchange
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/build"
              className="text-public-blue hover:underline font-semibold"
            >
              Builder Studio
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/developers"
              className="text-public-blue hover:underline font-semibold"
            >
              Open API
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/guides"
              className="text-brand-coral-text hover:underline font-semibold"
            >
              Citizen Guides
            </Link>
            <span className="text-border-subtle">|</span>
            <button
              onClick={() => {
                setActiveTab("faq");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="text-public-blue hover:underline font-semibold cursor-pointer transition"
            >
              FAQ Hub
            </button>
            <span className="text-border-subtle">|</span>
            <Link
              to="/privacy"
              className="hover:text-charcoal-900 underline cursor-pointer transition"
            >
              Privacy Policy
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/terms"
              className="hover:text-charcoal-900 underline cursor-pointer transition"
            >
              Terms &amp; Conditions
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/cookies"
              className="hover:text-charcoal-900 underline cursor-pointer transition font-medium"
            >
              Cookie Policy
            </Link>
            <span className="text-border-subtle">|</span>
            <button
              onClick={() => openCookieSettings()}
              className="hover:text-charcoal-900 underline cursor-pointer transition font-medium"
            >
              Cookie Settings
            </button>
            <span className="text-border-subtle">|</span>
            <Link
              to="/disclaimer"
              className="hover:text-charcoal-900 underline cursor-pointer transition font-semibold text-rose-700 dark:text-rose-400"
            >
              Disclaimer
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/about"
              className="hover:text-charcoal-900 underline cursor-pointer transition"
            >
              About Us
            </Link>
            <span className="text-border-subtle">|</span>
            <Link
              to="/contact"
              className="hover:text-charcoal-900 underline cursor-pointer transition"
            >
              Contact
            </Link>
          </div>

          <div className="flex flex-wrap gap-3 text-charcoal-500 font-mono text-[10.5px]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-india-green rounded-full" />
              {t("footer.node")}
            </span>
            <span>·</span>
            <span>{t("footer.ssl")}</span>
            <span>·</span>
            <span>{t("footer.charter")}</span>
          </div>
        </div>
      </footer>

      {/* 7. Persistent Floating Corner Action Stack (Back to Top + Quick Access) */}
      <div className="fixed bottom-20 right-4 md:bottom-5 md:right-5 z-40 flex flex-col items-end gap-2.5">
        <AnimatePresence>
          {showScrollTop && (
            <motion.button
              initial={{ opacity: 0, scale: 0.5, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: 12 }}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={scrollToTop}
              title={language === "hi" ? "ऊपर जाएं" : "Back to Top"}
              aria-label={language === "hi" ? "ऊपर जाएं" : "Back to Top"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-stone-900 hover:bg-stone-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-neutral-950 shadow-lg border border-stone-800 dark:border-amber-400/30 cursor-pointer transition-colors duration-200 group"
              id="back-to-top-button"
            >
              <ArrowUp className="w-4.5 h-4.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </motion.button>
          )}
        </AnimatePresence>
        <button
          onClick={() => setShowLauncher(true)}
          className="flex items-center justify-center lg:justify-start gap-0 lg:gap-2 w-11 h-11 lg:w-auto lg:h-10 px-0 lg:px-3.5 bg-public-blue hover:bg-public-blue-hover text-on-primary rounded-full font-semibold text-xs tracking-wide transition-all duration-200 hover:scale-[1.03] active:scale-95 shadow-lg border border-border-subtle/30 shrink-0 cursor-pointer select-none group whitespace-nowrap"
          title="Launch Quick Access Hub"
          aria-label="Launch Quick Access Hub"
        >
          <LayoutGrid className="w-4 h-4 transition-transform duration-300 group-hover:rotate-90 shrink-0" />
          <span className="hidden lg:inline">Quick Access</span>
        </button>
      </div>

      {/* 8. Quick Start e-Sewa Gateway Launcher Flyout */}
      {showLauncher && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-brand-cream-card text-charcoal-900 rounded-3xl shadow-2xl border border-border-subtle w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col md:flex-row">
            {/* Left tricolor visual bar & stats sidebar (hidden on mobile to prevent layout congestion) */}
            <div className="hidden md:flex bg-stone-900 text-white p-6 md:w-80 shrink-0 flex-col justify-between border-r border-stone-800 relative">
              <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-orange-400 via-white to-emerald-500"></div>

              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500 flex items-center justify-center font-bold text-neutral-900 text-base shadow-inner">
                    🇮🇳
                  </div>
                  <div>
                    <h3 className="font-display font-black text-sm tracking-tight text-white leading-none">
                      SewaNadu Launcher
                    </h3>
                    <p className="text-[10px] text-slate-300 tracking-wider font-mono uppercase mt-1 font-semibold">
                      National Command Hub
                    </p>
                  </div>
                </div>

                {/* Directory Overview */}
                <div className="space-y-3.5 pt-4">
                  <p className="text-[10px] font-mono uppercase text-slate-300 border-b border-stone-800 pb-1 font-bold">
                    Directory Coverage
                  </p>

                  <div className="space-y-2.5">
                    <div>
                      <div className="text-[10px] text-slate-300 font-medium">Document Checklists:</div>
                      <div className="text-sm font-mono font-bold text-amber-300">
                        {services.length}+ Verified Guides
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-300 font-medium">Jurisdictions Covered:</div>
                      <div className="text-sm font-mono font-bold text-emerald-300">
                        28 States &amp; 8 UTs
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-300 font-medium">Regional Languages:</div>
                      <div className="text-sm font-mono font-bold text-sky-300">
                        11 Indian Languages
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-6 space-y-3">
                <div className="p-3 bg-stone-950 rounded-2xl border border-stone-800/60 text-[10.5px] text-slate-300 leading-normal font-sans font-normal">
                  Use this launchpad to instantly switch views, verify system compliance, and access
                  standard document re-issuances in your local native script.
                </div>

                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>SSL SECURE</span>
                  <span>v4.2 PROD</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Area */}
            <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between overflow-y-auto">
              <div>
                {/* Mobile-focused elegant top header containing title & close triggers */}
                <div className="flex md:hidden items-center justify-between gap-3 mb-4 pb-3 border-b border-border-subtle">
                  <div className="flex items-center gap-2">
                    <span className="text-base select-none">🇮🇳</span>
                    <div>
                      <h3 className="font-display font-bold text-xs tracking-tight text-charcoal-900 leading-none">
                        SewaNadu Launcher
                      </h3>
                      <p className="text-[8px] text-charcoal-500 tracking-wider font-mono uppercase mt-0.5">
                        National Command Hub
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLauncher(false)}
                    className="p-1 px-3 bg-brand-cream-dark hover:opacity-90 rounded-xl font-bold text-charcoal-700 text-[10px] font-mono transition cursor-pointer border border-border-subtle outline-none flex items-center gap-1.5"
                  >
                    <span>CLOSE</span>
                    <span className="opacity-60 text-[8px] font-normal">[ESC]</span>
                  </button>
                </div>

                {/* Search Bar / Header inside Launcher - Expanded full width on mobile */}
                <div className="flex items-center justify-between gap-4 mb-4 pb-3 border-b border-border-subtle">
                  <div className="flex items-center gap-2 w-full">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-2.5" />
                      <input
                        type="text"
                        placeholder="Search and launch service instantly..."
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setActiveTab("services");
                          setSelectedService(null);
                        }}
                        onFocus={() => setFocusedInput("launcher")}
                        onBlur={() => setTimeout(() => setFocusedInput(null), 250)}
                        className="w-full bg-brand-cream-bg border border-border-subtle py-2 pl-10 pr-4 rounded-xl text-xs font-sans text-charcoal-900 outline-none focus:border-brand-coral focus:bg-brand-cream-card transition"
                      />

                      {/* Live Autocomplete suggestions inside Launcher */}
                      {focusedInput === "launcher" && getAutoSuggestions().length > 0 && (
                        <div
                          className="absolute top-full left-0 right-0 mt-1.5 bg-brand-cream-card border border-border-subtle rounded-xl shadow-xl max-h-56 overflow-y-auto z-[999] p-1 divide-y divide-border-subtle select-none animate-fadeIn"
                          id="launcher-autosuggest-dropdown"
                        >
                          {getAutoSuggestions()
                            .slice(0, 6)
                            .map((service) => {
                              const sTrans = translateService(service);
                              return (
                                <button
                                  key={service.id}
                                  type="button"
                                  onMouseDown={(e) => {
                                    e.preventDefault();
                                    setActiveTab("services");
                                    setActiveDossier(service);
                                    setDossierSection("overview");
                                    setSearchQuery("");
                                    setShowLauncher(false);
                                  }}
                                  className="w-full text-left px-3 py-2.5 hover:bg-india-saffron-soft first:rounded-t-lg last:rounded-b-lg flex flex-col gap-0.5 transition cursor-pointer text-charcoal-900 border-0 outline-none"
                                >
                                  <span className="text-[10px] font-bold text-charcoal-900 leading-tight font-sans flex items-center justify-between">
                                    <span>{sTrans.title}</span>
                                    <span className="text-[8.5px] font-mono text-brand-coral-text shrink-0 font-bold ml-1.5">
                                      Launch →
                                    </span>
                                  </span>
                                  <span className="text-[8px] font-mono text-charcoal-500 tracking-wider uppercase">
                                    {sTrans.department}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setShowLauncher(false)}
                    className="hidden md:block p-1.5 px-3 bg-brand-cream-dark hover:opacity-90 rounded-full font-bold text-charcoal-700 text-xs transition cursor-pointer shrink-0 border border-border-subtle outline-none"
                  >
                    Close [Esc]
                  </button>
                </div>

                {/* 6 Core Functional Shortcuts */}
                <h4 className="text-[11px] font-mono text-charcoal-500 uppercase tracking-widest font-bold mb-3">
                  Jump To Feature
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  <button
                    onClick={() => {
                      setActiveTab("services");
                      setSelectedService(null);
                      setShowLauncher(false);
                    }}
                    className="flex items-start gap-3 p-3 rounded-2xl border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark hover:border-india-saffron/40 text-left transition cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-india-saffron-soft flex items-center justify-center shrink-0">
                      <Landmark className="w-4 h-4 text-brand-coral-text" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-charcoal-900 font-sans">
                        All Citizen Services
                      </h5>
                      <p className="text-[10px] text-charcoal-500 leading-snug mt-0.5">
                        Apply for identity/welfare schemes
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("eligibility");
                      setSelectedService(null);
                      setShowLauncher(false);
                    }}
                    className="flex items-start gap-3 p-3 rounded-2xl border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark hover:border-india-saffron/40 text-left transition cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center shrink-0">
                      <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-charcoal-900 font-sans">
                        Eligibility Calculator
                      </h5>
                      <p className="text-[10px] text-charcoal-500 leading-snug mt-0.5">
                        Determine fitment for DBT subventions
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("guides");
                      setSelectedService(null);
                      setShowLauncher(false);
                    }}
                    className="flex items-start gap-3 p-3 rounded-2xl border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark hover:border-india-saffron/40 text-left transition cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-india-saffron-soft flex items-center justify-center shrink-0">
                      <BookOpen className="w-4 h-4 text-brand-coral-text" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-charcoal-900 font-sans">
                        Citizen Guides &amp; Knowledge Base
                      </h5>
                      <p className="text-[10px] text-charcoal-500 leading-snug mt-0.5">
                        Statutory handbooks, acts &amp; revenue glossary
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("chatbot");
                      setSelectedService(null);
                      setShowLauncher(false);
                    }}
                    className="flex items-start gap-3 p-3 rounded-2xl border border-border-subtle bg-brand-cream-bg hover:bg-brand-cream-dark hover:border-india-saffron/40 text-left transition cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-india-green-soft flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-india-green" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-charcoal-900 font-sans">
                        Suvidha AI Assistant
                      </h5>
                      <p className="text-[10px] text-charcoal-500 leading-snug mt-0.5">
                        Discuss state criteria in natural language
                      </p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab("civic");
                      setSelectedService(null);
                      setShowLauncher(false);
                    }}
                    className="flex items-start gap-3 p-3 rounded-2xl border border-public-blue/30 bg-public-blue-soft/60 hover:bg-public-blue-soft text-left transition cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-xl bg-public-blue-soft flex items-center justify-center shrink-0">
                      <Handshake className="w-4 h-4 text-public-blue" />
                    </div>
                    <div>
                      <h5 className="font-bold text-xs text-charcoal-900 font-sans">
                        Civic Interaction Ecosystem
                      </h5>
                      <p className="text-[10px] text-charcoal-500 leading-snug mt-0.5">
                        Needs, ideas, consultations, routing &amp; accountability
                      </p>
                    </div>
                  </button>
                </div>

                {/* Grid of Indian Languages Switcher */}
                <h4 className="text-[11px] font-mono text-charcoal-500 uppercase tracking-widest font-bold mb-2.5">
                  Switch Language Natively ({INDIAN_LANGUAGES.length} Languages)
                </h4>
                <div data-no-translate="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INDIAN_LANGUAGES.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code as any);
                        triggerToast(
                          t("toast.lang_switched", { lang: lang.nativeName }),
                          "success",
                        );
                        setShowLauncher(false);
                      }}
                      className={`px-3 py-2 text-left rounded-xl border text-[11px] font-bold tracking-tight transition cursor-pointer select-none ${
                        language === lang.code
                          ? "bg-public-blue border-public-blue text-on-primary shadow-xs"
                          : "bg-brand-cream-bg border-border-subtle hover:bg-brand-cream-dark text-charcoal-900"
                      }`}
                    >
                      <div className="font-sans leading-none font-bold">
                        {lang.nativeName}
                      </div>
                      <div className={`text-[9px] font-mono mt-0.5 font-medium ${language === lang.code ? "opacity-80" : "text-charcoal-500"}`}>
                        {lang.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Launcher compliance footer links */}
              <div className="pt-6 border-t border-border-subtle flex flex-wrap items-center justify-between text-[10.5px] text-charcoal-500 gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-india-green rounded-full" />
                  <span>Independent citizen e-governance directory</span>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      setActiveTab("legal-hub");
                      setLegalHubDefaultSection("privacy");
                      setShowLauncher(false);
                    }}
                    className="hover:text-charcoal-900 underline cursor-pointer"
                  >
                    Privacy Standard
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("legal-hub");
                      setLegalHubDefaultSection("terms");
                      setShowLauncher(false);
                    }}
                    className="hover:text-charcoal-900 underline cursor-pointer"
                  >
                    Terms &amp; Licenses
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("legal-hub");
                      setLegalHubDefaultSection("rules");
                      setShowLauncher(false);
                    }}
                    className="hover:text-charcoal-900 underline cursor-pointer"
                  >
                    Rules &amp; Regulations
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. Legal Policies overlay modal */}
      {policyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-brand-cream-card text-charcoal-900 rounded-3xl shadow-2xl border border-border-subtle w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
            {/* Modal Header bar */}
            <div className="bg-brand-cream-bg px-6 py-4 border-b border-border-subtle flex items-center justify-between relative">
              <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-[#FF671F] via-white to-[#046A38]"></div>

              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-brand-coral-text shrink-0" />
                <h3 className="font-display font-bold text-sm text-charcoal-900">
                  {policyModal === "privacy" &&
                    "SewaNadu National Privacy Standard & AdSense Disclosure"}
                  {policyModal === "terms" && "e-Sewa Gateway Public Terms & License Agreement"}
                  {policyModal === "cookie" && "Cookies Consent, Preferences & DoubleClick Policy"}
                  {policyModal === "about" && "About India SewaNadu National Gateway"}
                </h3>
              </div>

              <button
                onClick={() => setPolicyModal(null)}
                className="p-1 px-3 bg-brand-cream-dark hover:opacity-90 text-charcoal-700 font-bold text-[11px] rounded-lg cursor-pointer transition border border-border-subtle"
              >
                Close Policies Panel
              </button>
            </div>

            {/* Modal Scrollable textual content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs font-sans text-charcoal-700 leading-relaxed max-h-[60vh]">
              {policyModal === "privacy" && (
                <>
                  <div className="p-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 rounded-2xl text-blue-800 dark:text-blue-200 space-y-1.5 leading-normal">
                    <p className="font-extrabold">Advertising &amp; Cookie Transparency</p>
                    <p className="text-[11px] font-normal">
                      SewaNadu may display third-party advertisements (including Google AdSense). See
                      how browser storage and third-party advertising cookies work below.
                    </p>
                  </div>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    1. Zero Personal Data Collection
                  </h4>
                  <p>
                    SewaNadu does not require registration or user accounts, and we never collect
                    names, emails, phone numbers, Aadhaar numbers, or identity documents. Display
                    preferences such as language, theme, bookmarks, and document checklist ticks are
                    saved locally in your browser&apos;s localStorage.
                  </p>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    2. Google AdSense &amp; Third-Party Cookies
                  </h4>
                  <p>
                    Third-party vendors, including Google, use cookies to serve ads based on a
                    visitor&apos;s prior visits to this website or other websites. Google&apos;s use
                    of advertising cookies enables it and its partners to serve ads to users based
                    on their visit to SewaNadu and other sites on the Internet.
                  </p>
                  <p>
                    Visitors may opt out of personalized advertising by visiting{" "}
                    <a
                      href="https://www.google.com/settings/ads"
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="underline text-brand-coral-text"
                    >
                      Google Ads Settings
                    </a>{" "}
                    or managing choices via our Cookie Settings panel.
                  </p>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    3. Compliance &amp; Contact
                  </h4>
                  <p>
                    This policy aligns with applicable provisions of the Indian Information
                    Technology Act (2000). For full details, visit our dedicated{" "}
                    <Link to="/privacy" className="underline text-brand-coral-text">
                      Privacy Policy
                    </Link>{" "}
                    and{" "}
                    <Link to="/contact" className="underline text-brand-coral-text">
                      Contact
                    </Link>{" "}
                    pages.
                  </p>
                </>
              )}

              {policyModal === "terms" && (
                <>
                  <p className="text-charcoal-500 italic pb-2">
                    Last Updated: August 5, 2026. Applicable across all States and Union
                    Territories.
                  </p>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    1. Independent Reference Directory
                  </h4>
                  <p>
                    Welcome to SewaNadu. This portal provides informational document checklists,
                    eligibility guidance, indicative fees, and direct links to official government
                    portals for citizen awareness and preparation. Automated scraping or abusive
                    traffic is strictly prohibited.
                  </p>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    2. No Government Affiliation
                  </h4>
                  <p>
                    SewaNadu is an independent guide and is not affiliated with the Government of
                    India or any State Government. Real-world applications, fee payments, and
                    certificate issuances must be completed directly on official .gov.in / .nic.in
                    portals or authorized Common Service Centers (CSC).
                  </p>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    3. Accuracy &amp; Official Verification
                  </h4>
                  <p>
                    Although we work to keep fees, eligibility rules, and processing timelines
                    current with public notifications, rules vary by state and change periodically.
                    Always confirm requirements on the official portal before applying.
                  </p>
                </>
              )}

              {policyModal === "cookie" && (
                <>
                  <div className="p-3 bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-2xl text-amber-800 dark:text-amber-200 space-y-1 font-normal">
                    <p className="font-extrabold">Cookie &amp; Local Storage Disclosure</p>
                    <p className="text-[11px]">
                      SewaNadu uses local browser storage for your preferences and optional partner
                      cookies (after consent where required) to support advertising.
                    </p>
                  </div>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    1. Essential Browser Preferences
                  </h4>
                  <p>
                    We store non-personal preferences such as <strong>eseva_language</strong>, theme
                    mode, and saved bookmarks locally in your browser so your settings persist
                    between visits.
                  </p>

                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    2. Google AdSense Partner Cookies
                  </h4>
                  <p>
                    Google, as a third-party vendor, uses cookies to serve ads on SewaNadu based on
                    your visit to this site and other websites.
                  </p>
                  <p>
                    You can opt out of personalized advertising via{" "}
                    <a
                      href="https://www.google.com/settings/ads"
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="underline text-brand-coral-text"
                    >
                      Google Ads Settings
                    </a>{" "}
                    or update your consent anytime via Cookie Settings in the footer.
                  </p>
                </>
              )}

              {policyModal === "about" && (
                <>
                  <h4 className="font-display font-bold text-[13px] text-charcoal-900 pt-2 border-b border-border-subtle pb-1">
                    Citizen Service Guides Across 28 States and 8 Union Territories
                  </h4>
                  <p>
                    SewaNadu is an independent Indian citizen e-services directory. Our mission is
                    to help citizens prepare before they apply by organizing verified document
                    checklists, statutory fees, processing timelines, and direct official portal
                    links in one mobile-friendly place.
                  </p>
                  <p>
                    By supporting 11 Indian languages without requiring any login or personal data,
                    SewaNadu makes public service requirements accessible to citizens across India.
                  </p>

                  <div className="bg-brand-cream-bg p-3.5 rounded-2xl border border-border-subtle space-y-2 mt-4">
                    <div className="font-bold text-charcoal-900 text-[11px] uppercase tracking-wider font-mono">
                      Editorial &amp; Support Details:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px] text-charcoal-700">
                      <div>
                        <strong>Affiliation:</strong> Independent (Non-Governmental)
                      </div>
                      <div>
                        <strong>Corrections Email:</strong> support@sewanadu.in
                      </div>
                      <div>
                        <strong>Languages:</strong> 11 Indian Languages
                      </div>
                      <div>
                        <strong>Full Pages:</strong>{" "}
                        <Link to="/about" className="underline text-brand-coral-text">
                          About
                        </Link>{" "}
                        ·{" "}
                        <Link to="/contact" className="underline text-brand-coral-text">
                          Contact
                        </Link>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Modal footer closing controllers */}
            <div className="px-6 py-4 bg-brand-cream-bg border-t border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[10px] text-charcoal-500 font-mono">
                <ShieldCheck className="w-4 h-4 text-india-green" />
                SECURE ENDPOINT CERTIFICATION
              </div>

              <button
                onClick={() => setPolicyModal(null)}
                className="px-5 py-1.5 bg-public-blue hover:bg-public-blue-hover text-on-primary font-bold text-xs rounded-xl transition cursor-pointer"
              >
                Accept and Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4c. Centered Overlay Search Modal for Mobile screens */}
      <AnimatePresence>
        {isMobileSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs select-none"
            id="mobile-search-modal-backdrop"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, y: 15, opacity: 0 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="bg-brand-cream-card text-charcoal-900 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl border border-border-subtle p-5 space-y-4"
              id="mobile-search-modal-content"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-display font-bold text-charcoal-900">
                    {language === "hi" ? "ई-सेवाएं खोजें" : "Search e-Services"}
                  </h3>
                  <p className="text-[10px] text-charcoal-500 font-medium">
                    {language === "hi"
                      ? "त्वरित लोक कल्याणकारी योजनाएं"
                      : "Quick welfare scheme directory search"}
                  </p>
                </div>
                <button
                  onClick={() => setIsMobileSearchOpen(false)}
                  className="p-1 px-2.5 rounded-full bg-brand-cream-dark hover:opacity-90 text-charcoal-700 font-bold text-xs cursor-pointer transition border border-border-subtle outline-none"
                  id="close-mobile-search-btn"
                >
                  ✕
                </button>
              </div>

              {/* Input Box */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-charcoal-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    autoFocus
                    placeholder={
                      language === "hi"
                        ? "प्रमाण-पत्र, यूआईडीएआई, आयुष्मान..."
                        : "Search Caste, Income, UIDAI..."
                    }
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setActiveTab("services");
                      setSelectedService(null);
                    }}
                    className="w-full bg-brand-cream-bg border border-border-subtle py-3 pl-10 pr-10 rounded-2xl text-xs font-sans outline-none focus:border-brand-coral focus:bg-brand-cream-card focus:ring-1 focus:ring-brand-coral/20 transition text-charcoal-900"
                    id="mobile-search-input-field"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3.5 top-3.5 text-charcoal-400 hover:text-charcoal-900 transition cursor-pointer border-0 bg-transparent outline-none"
                      id="clear-mobile-search-input"
                    >
                      <span className="text-xs font-bold">✕</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Autocomplete suggestions inside mobile modal */}
              {searchQuery.trim().length > 0 && getAutoSuggestions().length > 0 && (
                <div className="space-y-1 p-1 max-h-48 overflow-y-auto border border-border-subtle rounded-2xl bg-brand-cream-bg select-none animate-fadeIn transition-all">
                  <p className="text-[8.5px] font-mono text-charcoal-500 uppercase tracking-wider font-extrabold px-2.5 py-1.5 bg-brand-cream-card border-b border-border-subtle rounded-t-xl sticky top-0 flex items-center justify-between">
                    <span>{language === "hi" ? "त्वरित परिणाम:" : "Matching Services:"}</span>
                    <span className="text-[7.5px] font-bold text-brand-coral-text uppercase font-mono">
                      Found {getAutoSuggestions().length}
                    </span>
                  </p>
                  <div className="divide-y divide-border-subtle bg-brand-cream-card rounded-b-xl overflow-hidden">
                    {getAutoSuggestions()
                      .slice(0, 4)
                      .map((service) => {
                        const sTrans = translateService(service);
                        return (
                          <button
                            key={service.id}
                            onClick={() => {
                              setActiveTab("services");
                              setActiveDossier(service);
                              setDossierSection("overview");
                              setSearchQuery("");
                              setIsMobileSearchOpen(false);
                            }}
                            className="w-full text-left px-3 py-2 hover:bg-india-saffron-soft flex flex-col gap-0.5 transition cursor-pointer text-charcoal-900 border-0 outline-none"
                          >
                            <span className="text-[10px] font-bold text-charcoal-900 leading-tight">
                              {sTrans.title}
                            </span>
                            <span className="text-[8px] font-mono text-charcoal-500 uppercase font-medium">
                              {sTrans.department}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>
              )}

              {/* Suggestion Chips */}
              <div className="space-y-2">
                <p className="text-[9px] font-mono text-charcoal-500 uppercase tracking-wider font-bold">
                  {language === "hi" ? "लोकप्रिय खोजें:" : "Popular Searches:"}
                </p>
                <div className="flex flex-wrap gap-1.5" id="mobile-search-suggestions">
                  {[
                    { en: "Aadhaar", hi: "आधार" },
                    { en: "Ayushman", hi: "आयुष्मान" },
                    { en: "PAN ID", hi: "पैन आईडी" },
                    { en: "Caste", hi: "जाति" },
                    { en: "Income", hi: "आय" },
                    { en: "e-Shram", hi: "ई-श्रम" },
                  ].map((chip) => {
                    const label = language === "hi" ? chip.hi : chip.en;
                    const isActive =
                      searchQuery.toLowerCase() === chip.en.toLowerCase() ||
                      searchQuery === chip.hi;
                    return (
                      <button
                        key={chip.en}
                        onClick={() => {
                          setSearchQuery(chip.en);
                          setActiveTab("services");
                          setSelectedService(null);
                        }}
                        className={`text-[10px] font-bold px-2.5 py-1.5 rounded-xl border transition cursor-pointer ${
                          isActive
                            ? "bg-india-saffron-soft text-brand-coral-text border-india-saffron/40"
                            : "bg-brand-cream-bg border-border-subtle text-charcoal-700 hover:bg-brand-cream-dark"
                        }`}
                        id={`mob-search-chip-${chip.en.replace(/\s+/g, "-").toLowerCase()}`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit / Action Button */}
              <div className="pt-2">
                <button
                  onClick={() => setIsMobileSearchOpen(false)}
                  className="w-full py-2.5 bg-brand-coral hover:bg-brand-coral-hover text-white font-sans font-bold text-xs rounded-2xl shadow-sm transition active:scale-95 cursor-pointer text-center border-0 outline-none"
                  id="mobile-search-view-btn"
                >
                  {language === "hi" ? "सक्रिय सेवाएं देखें" : "View Services Tab"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 10. Floating Browser Notification Toast Simulation Layer */}
      <div
        className="fixed bottom-6 right-6 z-[99999] flex flex-col gap-3 max-w-sm w-[calc(100vw-3rem)] pointer-events-none"
        id="browser-notification-tray"
      >
        {activeSystemNotifications &&
          activeSystemNotifications.map((noti) => (
            <div
              key={noti.id}
              className="pointer-events-auto bg-stone-900/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-stone-800 text-white flex flex-col gap-2 relative animate-slideIn transition-all duration-300 hover:scale-[1.02] hover:bg-stone-900"
            >
              {/* Header / Meta bar: Mimicking standard Chrome/Mac Notification layout */}
              <div className="flex items-center justify-between text-[10px] text-stone-400 font-mono tracking-wide border-b border-stone-800/80 pb-2">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0"></div>
                  <span className="font-extrabold uppercase leading-none text-stone-200">
                    {language === "hi" ? "🔔 क्रोम • सिस्टम सूचना" : "🔔 Chrome • System Alert"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span>{noti.appName}</span>
                  <span>•</span>
                  <span>{noti.receivedAt}</span>
                </div>
              </div>

              {/* Notification Core Content */}
              <div className="flex items-start gap-3 pt-1">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/25 flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5 text-orange-400" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-stone-50 font-sans tracking-tight">
                    {noti.title}
                  </h4>
                  <p className="text-[10.5px] text-stone-300 leading-normal font-sans text-left">
                    {noti.body}
                  </p>
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-800/40 mt-1">
                <button
                  onClick={() => {
                    // Action: Switch to Services tab, clear selected service, close the launcher, and dismiss notification
                    setActiveTab("services");
                    setSelectedService(null);
                    if (showLauncher) setShowLauncher(false);
                    setActiveSystemNotifications((prev) => prev.filter((n) => n.id !== noti.id));
                    triggerToast(
                      language === "hi"
                        ? "सेवा गेटवे सक्रिय! आपके आवेदनों की लाइव स्थिति देखने के लिए धन्यवाद।"
                        : "E-services active! Live status of applications updated successfully.",
                      "success",
                    );
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[10.5px] rounded-lg transition cursor-pointer select-none"
                >
                  📂 {language === "hi" ? "दर्ज आवेदन देखें" : "View Applications"}
                </button>

                <button
                  onClick={() => {
                    setActiveSystemNotifications((prev) => prev.filter((n) => n.id !== noti.id));
                  }}
                  className="px-2.5 py-1.5 bg-stone-800 hover:bg-stone-700 text-stone-300 font-bold text-[10.5px] rounded-lg transition cursor-pointer select-none border border-stone-700"
                >
                  {language === "hi" ? "खारिज करें" : "Dismiss"}
                </button>
              </div>

              {/* Micro Top Slide Accent */}
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 via-white to-emerald-600 rounded-t-2xl"></div>
            </div>
          ))}
      </div>

      {/* Saved Services Drawer Sidebar overlay */}
      <SavedServices
        isOpen={isSavedServicesOpen}
        onClose={() => setIsSavedServicesOpen(false)}
        savedServiceIds={savedServiceIds}
        services={services}
        onToggleSave={handleToggleSave}
        onSelectService={(service) => {
          setActiveDossier(service);
          setDossierSection("overview");
          setActiveTab("services");
        }}
        language={language}
      />

      {/* 12. Terms Compliance Disclaimer Popup (Independency declaration) */}
      <AnimatePresence>
        {showSewaNaduDisclaimer && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="fixed bottom-22 md:bottom-6 left-4 md:left-6 max-w-sm w-[calc(100vw-2rem)] md:w-96 z-[9999] bg-stone-900/95 dark:bg-slate-950/95 backdrop-blur-md text-white rounded-2xl p-4 shadow-2xl border border-stone-800 dark:border-slate-800/80 flex flex-col gap-2.5 text-left pointer-events-auto"
            id="sewanadu-compliance-disclaimer"
          >
            {/* Disclaimer Header */}
            <div className="flex items-center gap-2 border-b border-stone-800 pb-2">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <h4 className="text-[11px] font-sans font-extrabold uppercase tracking-wide text-stone-100">
                {language === "hi"
                  ? "महत्वपूर्ण अस्वीकरण (Disclaimer)"
                  : "Important Compliance Advisory"}
              </h4>
            </div>

            {/* Disclaimer Text */}
            <div className="space-y-1.5 text-left">
              <p className="text-[11.5px] text-stone-300 leading-relaxed font-sans">
                {language === "hi"
                  ? "SewaNadu एक स्वतंत्र, गैर-सरकारी संदर्भ निर्देशिका है। हम शैक्षिक उद्देश्यों के लिए आधिकारिक सरकारी योजनाओं की पात्रता, आवश्यक दस्तावेज एवं आधिकारिक लिंक प्रदान करते हैं। हमारा किसी सरकारी संस्था या विभाग से कोई संबंध या आधिकारिक संबद्धता नहीं है।"
                  : "SewaNadu is an independent, non-governmental directory and citizen guidebook. We provide public references, general eligibility checklists, and direct links to official government portals. This portal is not affiliated with, endorsed by, or representing any government agency."}
              </p>
            </div>

            {/* Disclaimer Action Button */}
            <div className="flex items-center justify-between pt-1 border-t border-stone-800/60">
              <span className="text-[9px] font-mono text-stone-500 uppercase">
                INDEPENDENT GUIDE
              </span>
              <button
                onClick={() => setShowSewaNaduDisclaimer(false)}
                className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-sans font-extrabold text-[10.5px] rounded-lg transition-all active:scale-95 cursor-pointer leading-none"
              >
                {language === "hi" ? "ठीक है, समझा" : "I Understand"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Back to Top button is stacked cleanly above Quick Access in the bottom-right corner */}

      {/* 16. Cookie consent banner (granular opt-in) */}
      <CookieConsentBanner
        language={language}
        onSaved={(c) =>
          triggerToast(
            language === "hi"
              ? `कुकी प्राथमिकताएँ सहेजी गईं (विश्लेषण: ${c.analytics ? "चालू" : "बंद"}, विज्ञापन: ${c.advertising ? "चालू" : "बंद"})।`
              : `Cookie preferences saved (Analytics: ${c.analytics ? "on" : "off"}, Ads: ${c.advertising ? "on" : "off"}).`,
            "success",
          )
        }
      />
    </div>
  );
}
