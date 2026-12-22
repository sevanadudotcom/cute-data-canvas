import React, { useEffect, useRef, useState } from "react";
import { CONSENT_EVENT, readConsent } from "../lib/cookie-consent";

interface AdSenseUnitProps {
  id: string;
  format?: "horizontal" | "sidebar" | "inline";
  slotId?: string;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>> & { requestNonPersonalizedAds?: number };
  }
}

const RAW_PUB_ID = (import.meta.env.VITE_ADSENSE_PUB_ID || "").trim();
const ADSENSE_PUB_ID =
  RAW_PUB_ID && !/^ca-?pub-0+$/i.test(RAW_PUB_ID) ? RAW_PUB_ID : "";

function ensureAdSenseScript(pubId: string) {
  if (typeof document === "undefined" || !pubId) return;
  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-sewanadu-adsense="true"], script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]',
  );
  if (existing) return;

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(pubId)}`;
  script.crossOrigin = "anonymous";
  script.setAttribute("data-sewanadu-adsense", "true");
  document.head.appendChild(script);
}

export default function AdSenseUnit({
  id,
  format = "horizontal",
  slotId = "",
  className = "",
}: AdSenseUnitProps) {
  const cleanSlotId = slotId.trim();
  const containerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);
  const [isVisible, setIsVisible] = useState(false);
  const [adsAllowed, setAdsAllowed] = useState<boolean>(() => {
    const c = readConsent();
    return c ? c.advertising : false;
  });

  useEffect(() => {
    const syncConsent = () => {
      const c = readConsent();
      setAdsAllowed(c ? c.advertising : false);
    };
    window.addEventListener(CONSENT_EVENT, syncConsent);
    return () => window.removeEventListener(CONSENT_EVENT, syncConsent);
  }, []);

  useEffect(() => {
    if (!ADSENSE_PUB_ID || !cleanSlotId) return;
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "160px", threshold: 0.01 },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => observer.disconnect();
  }, [cleanSlotId]);

  useEffect(() => {
    if (!ADSENSE_PUB_ID || !cleanSlotId || !isVisible || pushedRef.current) return;

    ensureAdSenseScript(ADSENSE_PUB_ID);

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      if (!adsAllowed) {
        window.adsbygoogle.requestNonPersonalizedAds = 1;
      } else {
        window.adsbygoogle.requestNonPersonalizedAds = 0;
      }
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // AdSense script blocked or still initializing
    }
  }, [isVisible, adsAllowed, cleanSlotId]);

  // Do not render placeholder cards or simulated ads when AdSense publisher ID or slot ID is not configured
  if (!ADSENSE_PUB_ID || !cleanSlotId) {
    return null;
  }

  const minHeightClass =
    format === "horizontal"
      ? "min-h-[90px] mb-4"
      : format === "sidebar"
        ? "min-h-[250px] mb-4"
        : "min-h-[120px] mb-4";

  const adFormat =
    format === "horizontal" ? "horizontal" : format === "sidebar" ? "vertical" : "auto";

  return (
    <div
      ref={containerRef}
      id={`adsense-${id}`}
      className={`w-full overflow-hidden rounded-xl border border-border-subtle/50 bg-brand-cream-bg/40 p-1.5 ${minHeightClass} ${className}`}
    >
      <div className="mb-1 text-center text-[9px] font-mono uppercase tracking-widest text-charcoal-400 select-none">
        Advertisement
      </div>
      {isVisible && (
        <ins
          className="adsbygoogle"
          style={{ display: "block" }}
          data-ad-client={ADSENSE_PUB_ID}
          data-ad-slot={cleanSlotId}
          data-ad-format={adFormat}
          data-full-width-responsive="true"
        />
      )}
    </div>
  );
}
