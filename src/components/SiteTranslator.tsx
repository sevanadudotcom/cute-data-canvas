import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { SUPPORTED_LANGUAGES, useLanguage, type Language } from "@/LanguageContext";
import { getApiUrl } from "@/lib/api";

interface TextNodeRecord {
  original: string;
  applied?: string;
}

type AttrRecordMap = Record<string, { original: string; applied?: string }>;

const SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "NOSCRIPT",
  "CODE",
  "PRE",
  "SVG",
  "TEXTAREA",
  "META",
  "LINK",
  "TITLE",
]);

const EXACT_SKIP_WORDS = new Set([
  "SewaNadu",
  "SewaNadu सेवानाडु",
  "English",
  "Close [Esc]",
  "[ESC]",
  "ESC",
  "PDF",
  "CSV",
  "JSON",
  "RTI",
  "QR",
  "OTP",
  "KYC",
  "e-KYC",
  "DBT",
  "SLA",
  "UIDAI",
  "NSDL",
  "UTIITSL",
  "ABHA",
  "UMANG",
  "CPGRAMS",
  "DigiLocker",
  "Google",
  "AdSense",
  "OS",
]);

const TRANSLATABLE_ATTRS = ["placeholder", "title", "aria-label"] as const;
const CACHE_KEY_PREFIX = "sewanadu_tx_cache_v2_";
const LEGACY_CACHE_PREFIX = "sewanadu_tx_cache_v1_";

function isValidTranslatedOutput(original: string, candidate: string): boolean {
  const c = candidate.trim();
  const o = original.trim();
  if (!c) return false;
  if (c === o && /[A-Za-z]{2,}/.test(o)) return false;
  if (/MYMEMORY WARNING/i.test(c)) return false;
  if (/QUERY LENGTH LIMIT EXCEEDED/i.test(c)) return false;
  return true;
}

function shouldSkipText(raw: string, targetLang: Language): boolean {
  const trimmed = raw.trim();
  if (trimmed.length < 2) return true;
  if (!/[A-Za-z]{2,}/.test(trimmed)) return true;
  if (EXACT_SKIP_WORDS.has(trimmed)) return true;
  // Structured reference IDs like "CPG-UIDAI-2026-8941", "PM-CPG-REFORM", "NH-44"
  if (/^[A-Z]{2,8}(?:-[A-Z0-9]+){1,4}$/.test(trimmed)) return true;
  // URLs, domains, emails
  if (/^(https?:\/\/|www\.|mailto:|\/[a-z0-9/_-]+$)/i.test(trimmed)) return true;
  if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(trimmed)) return true;
  if (/^[a-z0-9.-]+\.(gov\.in|nic\.in|in|org|com)$/i.test(trimmed)) return true;

  // Already contains target native script (e.g. dictionary-translated string)
  const meta = SUPPORTED_LANGUAGES.find((l) => l.code === targetLang);
  if (meta && targetLang !== "en" && meta.scriptRegex.test(trimmed)) {
    return true;
  }

  return false;
}

function isInsideExcludedElement(node: Node | null): boolean {
  let el: Element | null = node instanceof Element ? node : node?.parentElement ?? null;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (
      el.getAttribute("data-no-translate") === "true" ||
      el.getAttribute("translate") === "no" ||
      el.classList.contains("notranslate")
    ) {
      return true;
    }
    el = el.parentElement;
  }
  return false;
}

function purgeLegacyCaches() {
  if (typeof window === "undefined") return;
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(LEGACY_CACHE_PREFIX)) {
        keysToDelete.push(k);
      }
    }
    keysToDelete.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage cleanup errors
  }
}

function loadCache(lang: Language): Map<string, string> {
  const map = new Map<string, string>();
  if (typeof window === "undefined" || lang === "en") return map;
  purgeLegacyCaches();
  try {
    const raw = window.localStorage.getItem(`${CACHE_KEY_PREFIX}${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === "string" && isValidTranslatedOutput(k, v)) {
          map.set(k, v);
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return map;
}

function persistCache(lang: Language, cache: Map<string, string>) {
  if (typeof window === "undefined" || lang === "en") return;
  try {
    // Keep cache bounded to most recent 2000 entries so localStorage stays lightweight
    const entries = Array.from(cache.entries()).slice(-2000);
    const obj: Record<string, string> = {};
    for (const [k, v] of entries) {
      if (isValidTranslatedOutput(k, v)) {
        obj[k] = v;
      }
    }
    window.localStorage.setItem(`${CACHE_KEY_PREFIX}${lang}`, JSON.stringify(obj));
  } catch {
    // Ignore quota errors
  }
}

export default function SiteTranslator() {
  const { language, isTranslating, setIsTranslating, t } = useLanguage();

  const textRecordsRef = useRef<WeakMap<Text, TextNodeRecord>>(new WeakMap());
  const trackedTextsRef = useRef<Set<Text>>(new Set());
  const attrRecordsRef = useRef<WeakMap<Element, AttrRecordMap>>(new WeakMap());
  const trackedAttrsRef = useRef<Set<Element>>(new Set());
  const cacheByLangRef = useRef<Map<Language, Map<string, string>>>(new Map());
  const inFlightRef = useRef<Set<string>>(new Set());
  const originalTitleRef = useRef<string | null>(null);
  const appliedTitleRef = useRef<string | null>(null);
  const isMutatingDomRef = useRef(false);
  const activeLangRef = useRef<Language>(language);

  useEffect(() => {
    activeLangRef.current = language;
  }, [language]);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const restoreAllOriginals = () => {
      isMutatingDomRef.current = true;
      try {
        for (const textNode of Array.from(trackedTextsRef.current)) {
          if (!textNode.isConnected) {
            trackedTextsRef.current.delete(textNode);
            continue;
          }
          const rec = textRecordsRef.current.get(textNode);
          if (rec && rec.applied !== undefined && textNode.nodeValue === rec.applied) {
            textNode.nodeValue = rec.original;
            rec.applied = undefined;
          }
        }

        for (const el of Array.from(trackedAttrsRef.current)) {
          if (!el.isConnected) {
            trackedAttrsRef.current.delete(el);
            continue;
          }
          const recMap = attrRecordsRef.current.get(el);
          if (!recMap) continue;
          for (const [attr, rec] of Object.entries(recMap)) {
            if (rec.applied !== undefined && el.getAttribute(attr) === rec.applied) {
              el.setAttribute(attr, rec.original);
              rec.applied = undefined;
            }
          }
        }

        if (
          originalTitleRef.current !== null &&
          appliedTitleRef.current !== null &&
          document.title === appliedTitleRef.current
        ) {
          document.title = originalTitleRef.current;
          appliedTitleRef.current = null;
        }
      } finally {
        isMutatingDomRef.current = false;
      }
    };

    // Always restore original English text cleanly when switching languages or returning to English
    restoreAllOriginals();

    if (language === "en") {
      setIsTranslating(false);
      return;
    }

    let cancelled = false;
    let debounceTimer: number | null = null;
    inFlightRef.current.clear();

    if (!cacheByLangRef.current.has(language)) {
      cacheByLangRef.current.set(language, loadCache(language));
    }
    const langCache = cacheByLangRef.current.get(language)!;

    const collectAndApply = async () => {
      if (cancelled || activeLangRef.current !== language || !document.body) return;

      const missingSet = new Set<string>();
      const pendingTextTargets: Array<{ node: Text; key: string; leading: string; trailing: string }> = [];
      const pendingAttrTargets: Array<{ el: Element; attr: string; key: string; leading: string; trailing: string }> = [];
      let hadInFlightSkip = false;

      // 1. Track document.title
      if (document.title && document.title !== appliedTitleRef.current) {
        originalTitleRef.current = document.title;
      }
      const titleSource = originalTitleRef.current ?? document.title;
      let pendingTitleKey: string | null = null;
      if (titleSource && !shouldSkipText(titleSource, language)) {
        const cachedTitle = langCache.get(titleSource.trim());
        if (cachedTitle) {
          isMutatingDomRef.current = true;
          try {
            document.title = cachedTitle;
            appliedTitleRef.current = cachedTitle;
          } finally {
            isMutatingDomRef.current = false;
          }
        } else {
          pendingTitleKey = titleSource.trim();
          if (inFlightRef.current.has(pendingTitleKey)) {
            hadInFlightSkip = true;
          } else {
            missingSet.add(pendingTitleKey);
          }
        }
      }

      // 2. Walk text nodes in document.body
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current: Node | null = walker.nextNode();
      while (current) {
        const textNode = current as Text;
        current = walker.nextNode();

        if (isInsideExcludedElement(textNode)) continue;
        const val = textNode.nodeValue ?? "";
        let rec = textRecordsRef.current.get(textNode);
        if (!rec) {
          rec = { original: val };
          textRecordsRef.current.set(textNode, rec);
          trackedTextsRef.current.add(textNode);
        } else if (rec.applied !== undefined && val !== rec.applied) {
          // React updated this node's text dynamically
          rec.original = val;
          rec.applied = undefined;
        } else if (rec.applied === undefined) {
          rec.original = val;
        }

        const source = rec.original;
        if (shouldSkipText(source, language)) continue;

        const leading = source.match(/^\s*/)?.[0] ?? "";
        const trailing = source.match(/\s*$/)?.[0] ?? "";
        const trimmed = source.trim();

        const cached = langCache.get(trimmed);
        if (cached) {
          const nextVal = `${leading}${cached}${trailing}`;
          if (textNode.nodeValue !== nextVal) {
            isMutatingDomRef.current = true;
            try {
              textNode.nodeValue = nextVal;
              rec.applied = nextVal;
            } finally {
              isMutatingDomRef.current = false;
            }
          }
        } else {
          pendingTextTargets.push({ node: textNode, key: trimmed, leading, trailing });
          if (inFlightRef.current.has(trimmed)) {
            hadInFlightSkip = true;
          } else {
            missingSet.add(trimmed);
          }
        }
      }

      // 3. Walk translatable attributes
      const elements = document.body.querySelectorAll("[placeholder], [title], [aria-label]");
      elements.forEach((el) => {
        if (isInsideExcludedElement(el)) return;
        let recMap = attrRecordsRef.current.get(el);
        for (const attr of TRANSLATABLE_ATTRS) {
          const val = el.getAttribute(attr);
          if (!val) continue;
          if (!recMap) {
            recMap = {};
            attrRecordsRef.current.set(el, recMap);
            trackedAttrsRef.current.add(el);
          }
          if (!recMap[attr]) {
            recMap[attr] = { original: val };
          } else if (recMap[attr].applied !== undefined && val !== recMap[attr].applied) {
            recMap[attr] = { original: val };
          }

          const source = recMap[attr].original;
          if (shouldSkipText(source, language)) continue;

          const leading = source.match(/^\s*/)?.[0] ?? "";
          const trailing = source.match(/\s*$/)?.[0] ?? "";
          const trimmed = source.trim();

          const cached = langCache.get(trimmed);
          if (cached) {
            const nextVal = `${leading}${cached}${trailing}`;
            if (el.getAttribute(attr) !== nextVal) {
              isMutatingDomRef.current = true;
              try {
                el.setAttribute(attr, nextVal);
                recMap[attr].applied = nextVal;
              } finally {
                isMutatingDomRef.current = false;
              }
            }
          } else {
            pendingAttrTargets.push({ el, attr, key: trimmed, leading, trailing });
            if (inFlightRef.current.has(trimmed)) {
              hadInFlightSkip = true;
            } else {
              missingSet.add(trimmed);
            }
          }
        }
      });

      const missingList = Array.from(missingSet);
      if (missingList.length === 0) {
        if (hadInFlightSkip && !cancelled) {
          // Wait briefly for in-flight batch to resolve, then apply cached results
          window.setTimeout(() => {
            if (!cancelled && activeLangRef.current === language) {
              void collectAndApply();
            }
          }, 250);
        }
        return;
      }

      missingList.forEach((item) => inFlightRef.current.add(item));
      if (!cancelled) setIsTranslating(true);

      let translatedAnyNew = false;
      try {
        const CHUNK_SIZE = 30;
        for (let i = 0; i < missingList.length; i += CHUNK_SIZE) {
          if (cancelled || activeLangRef.current !== language) break;
          const chunk = missingList.slice(i, i + CHUNK_SIZE);
          const resp = await fetch(getApiUrl("/api/eseva/translate-batch"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ texts: chunk, targetLanguage: language }),
          });
          if (!resp.ok) continue;
          const data = (await resp.json()) as { translations?: Record<string, string> };
          const map = data.translations || {};
          for (const orig of chunk) {
            const tx = map[orig];
            if (typeof tx === "string" && isValidTranslatedOutput(orig, tx)) {
              langCache.set(orig, tx);
              translatedAnyNew = true;
            }
          }
        }

        if (cancelled || activeLangRef.current !== language) return;
        if (translatedAnyNew) {
          persistCache(language, langCache);
        }

        // Apply newly translated text nodes & attributes
        isMutatingDomRef.current = true;
        try {
          if (pendingTitleKey) {
            const txTitle = langCache.get(pendingTitleKey);
            if (txTitle) {
              document.title = txTitle;
              appliedTitleRef.current = txTitle;
            }
          }

          for (const item of pendingTextTargets) {
            if (!item.node.isConnected) continue;
            const rec = textRecordsRef.current.get(item.node);
            if (!rec || rec.original.trim() !== item.key) continue;
            const tx = langCache.get(item.key);
            if (tx) {
              const nextVal = `${item.leading}${tx}${item.trailing}`;
              item.node.nodeValue = nextVal;
              rec.applied = nextVal;
            }
          }

          for (const item of pendingAttrTargets) {
            if (!item.el.isConnected) continue;
            const recMap = attrRecordsRef.current.get(item.el);
            const rec = recMap?.[item.attr];
            if (!rec || rec.original.trim() !== item.key) continue;
            const tx = langCache.get(item.key);
            if (tx) {
              const nextVal = `${item.leading}${tx}${item.trailing}`;
              item.el.setAttribute(item.attr, nextVal);
              rec.applied = nextVal;
            }
          }
        } finally {
          isMutatingDomRef.current = false;
        }
      } catch {
        // Silent failure: static dictionary translations remain intact
      } finally {
        missingList.forEach((item) => inFlightRef.current.delete(item));
        if (!cancelled && inFlightRef.current.size === 0) {
          setIsTranslating(false);
        }
      }
    };

    const scheduleScan = (delay = 100) => {
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        void collectAndApply();
      }, delay);
    };

    // Initial pass immediately after mount/navigation
    scheduleScan(40);

    const observer = new MutationObserver((mutations) => {
      if (isMutatingDomRef.current || cancelled) return;
      let hasRelevantChange = false;
      for (const m of mutations) {
        if (isInsideExcludedElement(m.target)) continue;
        if (m.type === "characterData") {
          const textNode = m.target as Text;
          const rec = textRecordsRef.current.get(textNode);
          if (rec && rec.applied === textNode.nodeValue) continue;
          hasRelevantChange = true;
          break;
        }
        if (m.type === "childList" && m.addedNodes.length > 0) {
          hasRelevantChange = true;
          break;
        }
        if (m.type === "attributes") {
          const el = m.target as Element;
          const attrName = m.attributeName;
          if (attrName) {
            const rec = attrRecordsRef.current.get(el)?.[attrName];
            if (rec && rec.applied === el.getAttribute(attrName)) continue;
          }
          hasRelevantChange = true;
          break;
        }
      }
      if (hasRelevantChange) {
        scheduleScan(140);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "title", "aria-label"],
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (debounceTimer !== null) {
        window.clearTimeout(debounceTimer);
      }
    };
  }, [language, setIsTranslating]);

  if (!isTranslating || language === "en") return null;

  return (
    <div
      data-no-translate="true"
      role="status"
      aria-live="polite"
      className="fixed bottom-24 left-4 md:bottom-5 md:left-5 z-40 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-brand-cream-card/95 px-3 py-1.5 text-[11px] font-semibold text-charcoal-900 shadow-lg backdrop-blur-md pointer-events-none select-none"
    >
      <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-coral-text" aria-hidden="true" />
      <span>{t("app.translating")}</span>
    </div>
  );
}
