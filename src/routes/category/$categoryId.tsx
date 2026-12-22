import { createFileRoute, ClientOnly } from "@tanstack/react-router";
import React, { Suspense } from "react";
import PortalSSRPreRender from "@/components/PortalSSRPreRender";
import { normalizeServiceCategory, type ServiceCategoryId } from "@/lib/deep-link";

const App = React.lazy(() => import("@/App"));

const CATEGORY_LABELS: Record<ServiceCategoryId, { title: string; desc: string }> = {
  ALL: {
    title: "All Citizen e-Services",
    desc: "Complete directory of Indian central and state government citizen services with document checklists and timelines.",
  },
  POPULAR: {
    title: "Popular Citizen Services",
    desc: "Most requested Indian government services including Aadhaar, PAN, Passport, Driving Licence, and Ration Card.",
  },
  IDENTITY: {
    title: "Identity & Civil Documents",
    desc: "Aadhaar, Passport, Voter ID, Birth, Death, Marriage and Domicile certificate requirements and official links.",
  },
  HEALTH: {
    title: "Health & Medical Services",
    desc: "ABHA Health ID, FSSAI food licensing, ESIC, Ayush and public hospital citizen services.",
  },
  AGRICULTURE: {
    title: "Agriculture & Farmer Welfare",
    desc: "PM-Kisan subsidies, crop insurance, soil health cards and agricultural department e-services.",
  },
  FINANCE: {
    title: "Finance, Tax & Business Services",
    desc: "PAN Card, Income & EWS Certificates, GST registration, MSME Udyam and tax compliance guides.",
  },
  EDUCATION: {
    title: "Education & Scholarships",
    desc: "National Scholarship Portal, CBSE certificates, exam portals and student welfare services.",
  },
  WELFARE: {
    title: "Welfare & Social Schemes",
    desc: "Ration Cards, Old-age and Widow pensions, PMAY housing and state DBT welfare benefits.",
  },
  LAND: {
    title: "Land & Property Records",
    desc: "7/12 extracts, Khasra-Khatauni, land mutation, Encumbrance Certificate (EC) and Patta portals.",
  },
  LABOUR: {
    title: "Labour & Transport Services",
    desc: "Driving Licences, Parivahan Sarathi, e-Shram worker cards, EPFO UAN and vehicle permits.",
  },
  SAVED: {
    title: "Saved Citizen Services",
    desc: "Your bookmarked Indian government service dossiers and document checklists on SewaNadu.",
  },
};

export const Route = createFileRoute("/category/$categoryId")({
  head: ({ params }) => {
    const category = normalizeServiceCategory(params.categoryId) || "ALL";
    const meta = CATEGORY_LABELS[category];
    const canonicalPath =
      category === "ALL" ? "/" : `/category/${encodeURIComponent(category.toLowerCase())}`;

    return {
      meta: [
        { title: `${meta.title} — SewaNadu Citizen Directory` },
        { name: "description", content: meta.desc },
        { property: "og:title", content: `${meta.title} — SewaNadu` },
        { property: "og:description", content: meta.desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: canonicalPath },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: canonicalPath }],
    };
  },
  component: CategoryPage,
});

function CategoryPage() {
  const { categoryId } = Route.useParams();
  const normalizedCategory = normalizeServiceCategory(categoryId) || "ALL";

  return (
    <ClientOnly fallback={<PortalSSRPreRender />}>
      <Suspense fallback={<PortalSSRPreRender />}>
        <App
          initialTab="services"
          initialServiceCategory={normalizedCategory}
        />
      </Suspense>
    </ClientOnly>
  );
}
