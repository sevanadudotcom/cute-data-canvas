import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import React, { Suspense } from "react";
import PortalSSRPreRender from "@/components/PortalSSRPreRender";

const App = React.lazy(() => import("@/App"));

export const Route = createFileRoute("/faq/")({
  head: () => ({
    meta: [
      { title: "Help & FAQ Hub — SewaNadu Citizen e-Service Directory" },
      {
        name: "description",
        content:
          "Frequently asked questions covering Aadhaar e-KYC, DigiLocker QR verification, application status hurdles, and statutory document checklists.",
      },
      { property: "og:title", content: "Help & FAQ Hub — SewaNadu" },
      {
        property: "og:description",
        content:
          "Resolve common Indian government e-service queries on documents, application tracking, and DigiLocker credentials.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/faq" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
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
