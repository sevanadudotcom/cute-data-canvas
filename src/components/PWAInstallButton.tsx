import { Download, PlusSquare, Share, X } from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";

interface PWAInstallButtonProps {
  className?: string;
  compact?: boolean;
}

export default function PWAInstallButton({
  className = "",
  compact = false,
}: PWAInstallButtonProps) {
  const { canInstall, showIOSGuide, setShowIOSGuide, triggerInstall } = usePWAInstall();

  if (!canInstall && !showIOSGuide) return null;

  return (
    <>
      {canInstall && (
        <button
          type="button"
          onClick={() => {
            void triggerInstall();
          }}
          className={
            className ||
            "inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-brand-cream-bg px-3 py-1.5 text-xs font-semibold text-charcoal-900 transition-colors hover:bg-brand-cream-dark whitespace-nowrap shrink-0 cursor-pointer"
          }
          aria-label="Install SewaNadu app"
        >
          <Download className="h-3.5 w-3.5 text-public-blue shrink-0" />
          <span>{compact ? "Install" : "Install App"}</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install SewaNadu on iPhone or iPad"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 sm:items-center"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-border-subtle bg-brand-cream-card p-5 text-charcoal-900 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-bold text-charcoal-900">
                  Add SewaNadu to Home Screen
                </h2>
                <p className="mt-1 text-xs text-charcoal-500">
                  Access Indian e-service checklists and Civic Briefs quickly, even on slower
                  connections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="rounded-lg p-1 text-charcoal-500 hover:bg-brand-cream-dark cursor-pointer"
                aria-label="Close instructions"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs text-charcoal-700">
              <li className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-public-blue-soft text-public-blue">
                  <Share className="h-3.5 w-3.5" />
                </span>
                <span>
                  Tap the <strong>Share</strong> button in Safari&apos;s toolbar.
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-public-blue-soft text-public-blue">
                  <PlusSquare className="h-3.5 w-3.5" />
                </span>
                <span>
                  Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="w-full rounded-lg bg-public-blue py-2 text-xs font-semibold text-on-primary hover:bg-public-blue-hover cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
