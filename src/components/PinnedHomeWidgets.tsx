import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutGrid, Wrench, X } from "lucide-react";
import CivicWidgetRenderer from "@/components/CivicWidgetRenderer";
import {
  BUILDER_STORAGE_KEY,
  WIDGET_HOME_EVENT,
  type CivicWidget,
} from "@/data/civic-builder";

interface PartialBuilderStore {
  widgets?: CivicWidget[];
  [key: string]: unknown;
}

function readPinnedHomeWidgets(): CivicWidget[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(BUILDER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as PartialBuilderStore;
    if (!Array.isArray(parsed.widgets)) return [];
    return parsed.widgets.filter((w) => w && w.pinnedToHome);
  } catch {
    return [];
  }
}

/**
 * Displays user-built civic widgets pinned directly to the SewaNadu homepage.
 * Renders nothing when no widgets are pinned so default homepage stays uncluttered.
 */
export default function PinnedHomeWidgets() {
  const [widgets, setWidgets] = useState<CivicWidget[]>([]);

  useEffect(() => {
    const sync = () => setWidgets(readPinnedHomeWidgets());
    sync();
    window.addEventListener(WIDGET_HOME_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(WIDGET_HOME_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  if (widgets.length === 0) return null;

  const unpinFromHome = (id: string) => {
    try {
      const raw = window.localStorage.getItem(BUILDER_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as PartialBuilderStore;
      if (!Array.isArray(parsed.widgets)) return;
      parsed.widgets = parsed.widgets.map((w) =>
        w.id === id ? { ...w, pinnedToHome: false } : w,
      );
      window.localStorage.setItem(BUILDER_STORAGE_KEY, JSON.stringify(parsed));
      setWidgets(readPinnedHomeWidgets());
      window.dispatchEvent(new CustomEvent(WIDGET_HOME_EVENT));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <section
      aria-label="Embedded Civic Widgets"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <LayoutGrid className="w-4 h-4 text-public-blue shrink-0" aria-hidden="true" />
          <h2 className="font-display text-base sm:text-lg font-bold text-charcoal-900">
            Your Embedded Civic Widgets
          </h2>
        </div>
        <Link
          to="/build"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-public-blue hover:underline"
        >
          <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
          Manage in Builder Studio
        </Link>
      </div>

      <div
        className={`grid grid-cols-1 gap-5 ${
          widgets.length > 1 ? "lg:grid-cols-2" : "max-w-3xl"
        }`}
      >
        {widgets.map((widget) => (
          <CivicWidgetRenderer
            key={widget.id}
            widget={widget}
            footerSlot={
              <div className="flex items-center justify-between gap-2 text-charcoal-500">
                <span>Embedded from your Builder Studio · Zero-PII</span>
                <button
                  type="button"
                  onClick={() => unpinFromHome(widget.id)}
                  className="inline-flex items-center gap-1 font-semibold text-charcoal-600 hover:text-rose-700 cursor-pointer"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                  Unpin
                </button>
              </div>
            }
          />
        ))}
      </div>
    </section>
  );
}
