import { useState } from "react";
import { ClientOnly, createFileRoute } from "@tanstack/react-router";
import { AlertCircle, CheckCircle2, ExternalLink, Info } from "lucide-react";
import StatusCheckModal from "@/components/StatusCheckModal";
import ServiceToolShell from "@/components/ServiceToolShell";
import { useLanguage } from "@/LanguageContext";

export const Route = createFileRoute("/status")({
  head: () => ({
    meta: [
      { title: "Official Application Status Portals & Guide — SewaNadu" },
      { name: "description", content: "Find the correct official government portal to track your application status and understand standard verification milestones without sharing personal data." },
      { property: "og:title", content: "Official Application Status Portals & Guide — SewaNadu" },
      { property: "og:description", content: "Understand application verification stages and jump directly to official Indian government status tracking portals." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StatusPage,
});

function StatusPage() {
  return (
    <ServiceToolShell
      kind="status"
      title="Track your application on official portals"
      description="Select an official government portal below for live tracking, or review standard verification milestones for certificates, licences, and Aadhaar updates."
      editorialContent={<StatusEditorialHandbook />}
    >
      <ClientOnly fallback={<StatusStaticPreview />}>
        <StatusWorkspace />
      </ClientOnly>
    </ServiceToolShell>
  );
}

function StatusWorkspace() {
  const { language } = useLanguage();
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);
  const triggerToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast(null), 3500);
  };

  return (
    <>
      <StatusCheckModal presentation="page" language={language} triggerToast={triggerToast} />
      {toast && <PageToast {...toast} />}
    </>
  );
}

function StatusStaticPreview() {
  return (
    <div className="bg-brand-cream-card rounded-2xl border border-border-subtle p-6 space-y-3 text-charcoal-700">
      <span className="text-xs font-mono font-bold text-brand-coral-text uppercase">
        Zero-Data Application Tracking Directory
      </span>
      <h2 className="text-lg font-display font-bold text-charcoal-900">
        Interactive Workflow Explorer &amp; Official Portal Links
      </h2>
      <p className="text-sm text-charcoal-600 leading-relaxed">
        Preview standard government verification stages across State e-District certificates, Parivahan Driving Licences, and UIDAI Aadhaar updates without entering personal ARN, SRN, or Aadhaar numbers on this website. Always check live status on the issuing authority’s official .gov.in portal.
      </p>
    </div>
  );
}

function StatusEditorialHandbook() {
  const portalsDirectory = [
    {
      service: "Aadhaar Enrolment / Demographic Update",
      refFormat: "14-digit EID, SRN, or URN (with timestamp)",
      portalName: "myAadhaar UIDAI Portal",
      url: "https://myaadhaar.uidai.gov.in/CheckAadhaarStatus",
      sla: "5–15 days (Demographic), up to 30 days (Biometric)",
    },
    {
      service: "PAN Card (Protean / NSDL & UTIITSL)",
      refFormat: "15-digit Acknowledgement Number",
      portalName: "Protean TIN-NSDL Status Track",
      url: "https://tin.tin.nsdl.com/pantan/StatusTrack.html",
      sla: "3–5 days (e-PAN), 10–15 days (Physical Card)",
    },
    {
      service: "Indian Passport (CPV / MEA)",
      refFormat: "15-character File Number & Date of Birth",
      portalName: "Passport Seva Track Status",
      url: "https://portal2.passportindia.gov.in/AppOnlineProject/statusTracker/trackStatusInpNew",
      sla: "15–30 days (Normal), 1–3 working days (Tatkal)",
    },
    {
      service: "Driving Licence & Learner Permit",
      refFormat: "Sarathi Application Number & Date of Birth",
      portalName: "Sarathi Parivahan Status",
      url: "https://sarathi.parivahan.gov.in/",
      sla: "7–15 days after RTO skill test",
    },
    {
      service: "Caste, Income & Domicile Certificates",
      refFormat: "State e-District Application ID / ARN",
      portalName: "National Government Services Portal",
      url: "https://services.india.gov.in/",
      sla: "15–30 statutory days under State RTSA",
    },
    {
      service: "Central RTI Request / Appeal",
      refFormat: "Registration Number & Registered Email",
      portalName: "RTI Online Status Tracker",
      url: "https://rtionline.gov.in/request/status.php",
      sla: "30 days (48 hours for life/liberty)",
    },
  ];

  const statusFaqs = [
    {
      q: "Why does my state revenue certificate stay at 'Pending with Field Officer'?",
      a: "Income, Caste, and Domicile certificates require physical or local verification by the Village Administrative Officer (VAO), Patwari, or Lekhpal before forwarding to the Tehsildar. Ensure uploaded residence and family records match your ward or taluk office jurisdiction.",
    },
    {
      q: "What should I do if an application crosses the citizen charter SLA timeline?",
      a: "Under State Right to Public Services Guarantee Acts (RTSA), you can escalate a delayed ARN to the First Appellate Officer (typically the Sub-Divisional Magistrate or District Collector) or lodge an escalation on CPGRAMS (pgportal.gov.in).",
    },
    {
      q: "Why should I never enter my Aadhaar or ARN on third-party tracking websites?",
      a: "Only official .gov.in or .nic.in portals have direct, authorized connectivity to government databases. Entering your ARN, SRN, or Aadhaar details on unofficial sites exposes your personal records unnecessarily; always check live status strictly on the issuing department's domain.",
    },
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: statusFaqs.map((item) => ({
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
          Verification Milestones &amp; Statutory SLA Guide
        </span>
        <h2 className="text-2xl font-display font-extrabold text-charcoal-900">
          How Government Application Verification Works in India
        </h2>
        <p className="text-sm text-charcoal-600 leading-relaxed">
          Understanding each administrative checkpoint helps you know whether an application is moving normally through scrutiny and dispatch, or whether missing proofs or overdue statutory SLAs require escalation.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
          <h3 className="text-base font-bold text-charcoal-900">1. Standard Revenue Verification Flow</h3>
          <p className="text-xs text-charcoal-700 leading-relaxed">
            State e-District applications follow four statutory stages: <strong>Application Receipt (ARN)</strong>, <strong>Document Scrutiny</strong> by the dealing clerk, <strong>Field Enquiry</strong> by the Circle Inspector/Patwari/VAO, and <strong>Digital Signature &amp; Dispatch</strong> by the Tehsildar or SDM.
          </p>
        </section>

        <section className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-2">
          <h3 className="text-base font-bold text-charcoal-900">2. Statutory Service Guarantees (RTSA &amp; CPGRAMS)</h3>
          <p className="text-xs text-charcoal-700 leading-relaxed">
            Most states notify 15 to 30 working days as the legally enforceable turnaround time for core certificates under State Public Service Guarantee Acts. Central grievances on CPGRAMS (<strong>pgportal.gov.in</strong>) carry a 30-day resolution mandate monitored by DARPG.
          </p>
        </section>
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-display font-bold text-charcoal-900">
          Verified Official Status Tracking Directory &amp; Timelines
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {portalsDirectory.map((item) => (
            <div
              key={item.service}
              className="p-4 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-1.5"
            >
              <h4 className="text-sm font-bold text-charcoal-900">{item.service}</h4>
              <p className="text-xs text-charcoal-600">
                <strong>Required ID:</strong> {item.refFormat}
              </p>
              <p className="text-xs text-charcoal-600">
                <strong>Standard Turnaround:</strong> {item.sla}
              </p>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-public-blue hover:underline pt-1"
              >
                <span>Check on {item.portalName}</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-display font-bold text-charcoal-900">
          Frequently Asked Questions on Application Tracking
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statusFaqs.map((faq) => (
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