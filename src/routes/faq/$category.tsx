import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import React, { Suspense } from "react";
import PortalSSRPreRender from "@/components/PortalSSRPreRender";
import { normalizeFaqCategory, type FaqCategoryId } from "@/lib/deep-link";
import { buildSeoHead } from "@/lib/seo";

const App = React.lazy(() => import("@/App"));

const FAQ_CATEGORY_META: Record<FaqCategoryId, { title: string; desc: string }> = {
  all: {
    title: "All Citizen FAQs",
    desc: "Complete frequently asked questions for Indian government e-services, documents, DigiLocker, and application tracking.",
  },
  documents: {
    title: "Documents & e-KYC FAQs",
    desc: "Answers on Aadhaar name mismatches, proof of address alternatives, notarization, and document formats.",
  },
  status: {
    title: "Status & Verification Hurdles FAQs",
    desc: "Guidance on resolving pending application approvals, SLA delays, and departmental verification blocks.",
  },
  locker: {
    title: "DigiLocker & QR Verification FAQs",
    desc: "How Digital India DigiLocker certificates, QR code signatures, and legally valid e-documents work.",
  },
  general: {
    title: "General Inquiries & Fee FAQs",
    desc: "Statutory government service fees, citizen data privacy, and portal usage questions.",
  },
};

export const Route = createFileRoute("/faq/$category")({
  head: ({ params }) => {
    const faqCategory = normalizeFaqCategory(params.category) || "all";
    const meta = FAQ_CATEGORY_META[faqCategory];
    const canonicalPath =
      faqCategory === "all" ? "/faq" : `/faq/${encodeURIComponent(faqCategory)}`;

    return buildSeoHead({
      title: `${meta.title} | SewaNadu`,
      description: meta.desc,
      path: canonicalPath,
      ogTitle: `${meta.title} — SewaNadu`,
    });
  },
  component: FaqCategoryPage,
});

function FaqCategoryPage() {
  const { category } = Route.useParams();
  const normalized = normalizeFaqCategory(category) || "all";

  return (
    <ClientOnly fallback={<PortalSSRPreRender />}>
      <Suspense fallback={<PortalSSRPreRender />}>
        <App initialTab="faq" initialFaqCategory={normalized} />
      </Suspense>
    </ClientOnly>
  );
}
