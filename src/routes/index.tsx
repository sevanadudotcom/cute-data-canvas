import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import React, { Suspense } from "react";
import PortalSSRPreRender from "@/components/PortalSSRPreRender";
import { buildSeoHead } from "@/lib/seo";

const App = React.lazy(() => import("@/App"));

export const Route = createFileRoute("/")({
  head: () =>
    buildSeoHead({
      title: "SewaNadu — Indian Central & State e-Service Directory",
      description:
        "Browse Indian central and state government e-services with document checklists, eligibility help, RTI drafting guides, and verified .gov.in portals.",
      path: "/",
      ogTitle: "SewaNadu — Citizen e-Service Directory for India",
      ogDescription:
        "Explore Indian government services, document checklists, eligibility help, and grievance portals in 11 languages. Independent and free.",
    }),
  component: HomePage,
});

function HomePage() {
  return (
    <ClientOnly fallback={<PortalSSRPreRender />}>
      <Suspense fallback={<PortalSSRPreRender />}>
        <App />
      </Suspense>
    </ClientOnly>
  );
}
