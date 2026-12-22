import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import React, { Suspense } from "react";
import PortalSSRPreRender from "@/components/PortalSSRPreRender";
import { buildSeoHead } from "@/lib/seo";

const App = React.lazy(() => import("@/App"));

export const Route = createFileRoute("/faq/")({
  head: () =>
    buildSeoHead({
      title: "Help & FAQ Hub — Citizen e-Services | SewaNadu",
      description:
        "Frequently asked questions covering Aadhaar e-KYC, DigiLocker QR verification, application status hurdles, and statutory document checklists.",
      path: "/faq",
      ogTitle: "Help & FAQ Hub — SewaNadu",
      ogDescription:
        "Resolve common Indian government e-service queries on documents, application tracking, and DigiLocker credentials.",
    }),
  component: FaqIndexPage,
});

function FaqIndexPage() {
  return (
    <ClientOnly fallback={<PortalSSRPreRender />}>
      <Suspense fallback={<PortalSSRPreRender />}>
        <App initialTab="faq" initialFaqCategory="all" />
      </Suspense>
    </ClientOnly>
  );
}
