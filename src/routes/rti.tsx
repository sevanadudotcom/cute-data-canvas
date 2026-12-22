import { useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import RtiFilingModal from "@/components/RtiFilingModal";
import ServiceToolShell from "@/components/ServiceToolShell";
import { useLanguage } from "@/LanguageContext";

export const Route = createFileRoute("/rti")({
  head: () => ({
    meta: [
      { title: "RTI Draft Template & Filing Guide — SewaNadu" },
      { name: "description", content: "Prepare an anonymous Section 6(1) RTI draft template, understand the ₹10 fee and BPL exemption rules, and proceed to the official rtionline.gov.in portal." },
      { property: "og:title", content: "RTI Draft Template & Filing Guide — SewaNadu" },
      { property: "og:description", content: "A zero-login, zero-data Right to Information draft template builder and guide for India." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RtiPage,
});

function RtiPage() {
  return (
    <ServiceToolShell
      kind="rti"
      title="Draft an RTI request template"
      description="Build a clear Right to Information draft without entering personal details, review the ₹10 fee or BPL exemption rules, and submit on the official government portal."
      editorialContent={<RtiEditorialHandbook />}
    >
      <ClientOnly fallback={<RtiStaticPreview />}>
        <RtiWorkspace />
      </ClientOnly>
    </ServiceToolShell>
  );
}

function RtiWorkspace() {
  const { language } = useLanguage();
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);
  const triggerToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  return (
    <>
      <RtiFilingModal presentation="page" language={language} triggerToast={triggerToast} />
      {toast && <PageToast {...toast} />}
    </>
  );
}

function RtiStaticPreview() {
  return (
    <div className="bg-brand-cream-card rounded-2xl border border-border-subtle p-6 space-y-3 text-charcoal-700">
      <span className="text-xs font-mono font-bold text-brand-coral-text uppercase">
        Interactive Section 6(1) RTI Draft Builder
      </span>
      <h2 className="text-lg font-display font-bold text-charcoal-900">
        Zero-Data Right to Information Template Helper
      </h2>
      <p className="text-sm text-charcoal-600 leading-relaxed">
        Compose clear, numbered queries addressed to Central or State Public Information Officers (CPIO/SPIO) without entering any personal name, phone number, email, or payment card details on this site. Copy the formatted draft and file directly on the official rtionline.gov.in portal.
      </p>
    </div>
  );
}

function RtiEditorialHandbook() {
  const rtiFaqs = [
    {
      q: "Can an RTI application be rejected if I do not state why I need the information?",
      a: "No. Section 6(2) of the Right to Information Act 2005 explicitly states that an applicant making a request shall not be required to give any reason for requesting the information or any personal details beyond what is necessary to contact them.",
    },
    {
      q: "Who qualifies for the RTI application fee exemption?",
      a: "Under Section 7(5), citizens belonging to Below Poverty Line (BPL) families are completely exempt from the ₹10 statutory application fee as well as photocopying charges, subject to attaching a valid BPL ration card or certificate on the official portal.",
    },
    {
      q: "What if the public authority does not reply within 30 days?",
      a: "Under Section 7(2), failure to provide a decision within 30 days (or 48 hours for life and personal liberty queries) is treated as a deemed refusal. You can file a free First Appeal under Section 19(1) to the First Appellate Authority (FAA) within the next 30 days.",
    },
    {
      q: "What kind of information cannot be disclosed under Section 8?",
      a: "Section 8 exempts disclosures affecting India's sovereignty and security, court-forbidden records, commercial trade secrets, fiduciary relationships, cabinet papers before decisions are finalized, and third-party personal information with no larger public interest.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: rtiFaqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <article className="space-y-8 text-charcoal-700 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="space-y-2 max-w-3xl">
        <span className="text-xs font-mono font-bold text-brand-coral-text uppercase">
          Statutory Transparency Handbook · RTI Act 2005
        </span>
        <h2 className="text-2xl font-display font-extrabold text-charcoal-900">
          Complete Citizen Guide to Filing an RTI &amp; Statutory Appeals
        </h2>
        <p className="text-sm text-charcoal-600 leading-relaxed">
          The Right to Information Act, 2005 (Act No. 22 of 2005) empowers every citizen of India to request certified public records, file inspections, and material samples from central and state public authorities.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
          <h3 className="text-base font-bold text-charcoal-900">1. Statutory Response Deadlines</h3>
          <p className="text-xs text-charcoal-700 leading-relaxed">
            Standard queries must be answered by the CPIO or SPIO within <strong>30 calendar days</strong> of receipt. Requests concerning an individual’s life or personal liberty require disclosure within <strong>48 hours</strong> under Section 7(1). If your query belongs to another department, the PIO must transfer it within 5 days under Section 6(3).
          </p>
        </section>

        <section className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
          <h3 className="text-base font-bold text-charcoal-900">2. Statutory Fees &amp; Additional Copy Charges</h3>
          <p className="text-xs text-charcoal-700 leading-relaxed">
            Central Government ministries require a <strong>₹10 statutory fee</strong> (payable via UPI, Net Banking, Card, or Indian Postal Order). Document photocopies cost ₹2 per A4/A3 page, inspection of records is free for the first hour (₹5 per subsequent hour), and BPL citizens pay <strong>₹0</strong>. State fee schedules vary by state rules.
          </p>
        </section>

        <section className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
          <h3 className="text-base font-bold text-charcoal-900">3. How to Draft Strong Section 6(1) Questions</h3>
          <p className="text-xs text-charcoal-700 leading-relaxed">
            Public Information Officers can only supply information that exists in official records under Section 2(f). Avoid open-ended &ldquo;why&rdquo; questions or requests for legal opinions. Instead, ask specific, numbered questions citing file numbers, scheme names, sanction dates, and requests for certified copies or action-taken reports.
          </p>
        </section>

        <section className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
          <h3 className="text-base font-bold text-charcoal-900">4. First Appeal (Section 19(1)) &amp; Second Appeal (CIC/SIC)</h3>
          <p className="text-xs text-charcoal-700 leading-relaxed">
            If you receive no response within 30 days or receive an incomplete reply, file a <strong>First Appeal</strong> free of charge before the departmental First Appellate Authority (FAA) within 30 days. If still unresolved, escalate via a <strong>Second Appeal</strong> to the Central Information Commission (CIC) or State Information Commission (SIC) within 90 days. Commissions can impose ₹250/day penalties (up to ₹25,000) under Section 20.
          </p>
        </section>
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-display font-bold text-charcoal-900">
          Frequently Asked Questions on RTI Filings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rtiFaqs.map((faq) => (
            <div
              key={faq.q}
              className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-1.5"
            >
              <h4 className="text-sm font-bold text-charcoal-900">{faq.q}</h4>
              <p className="text-xs text-charcoal-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </article>
  );
}

function PageToast({ message, type }: { message: string; type: "success" | "info" | "error" }) {
  const Icon = type === "success" ? CheckCircle2 : type === "error" ? AlertCircle : Info;
  return <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-2 rounded-md border border-border-subtle bg-brand-cream-card p-4 text-sm text-charcoal-900 shadow-xl"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-public-blue" />{message}</div>;
}