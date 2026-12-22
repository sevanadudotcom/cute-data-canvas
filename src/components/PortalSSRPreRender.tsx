import React from "react";
import { CITIZEN_GUIDES, ESEVA_GLOSSARY } from "@/data/citizen-guides";
import { JURISDICTIONS } from "@/services-data";

export default function PortalSSRPreRender() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://sewanadu.in/#website",
        "url": "https://sewanadu.in",
        "name": "SewaNadu",
        "description": "Indian Citizen e-Services and Statutory Public Directory",
        "inLanguage": ["en", "hi", "ta", "te", "bn", "mr", "gu", "kn", "ml", "pa", "or"],
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://sewanadu.in/?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": "Organization",
        "@id": "https://sewanadu.in/#organization",
        "name": "SewaNadu Citizen Information Forum",
        "url": "https://sewanadu.in",
        "logo": "https://sewanadu.in/favicon.ico",
        "description": "Independent citizen-centric digital public goods directory providing verified operational guidelines for Indian Central and State government services.",
      },
      {
        "@type": "WebApplication",
        "@id": "https://sewanadu.in/#webapp",
        "name": "SewaNadu",
        "url": "https://sewanadu.in",
        "description":
          "SewaNadu is an independent citizen guide to Indian Central and State government e-services, statutory document requirements, RTI filing simulator, and public grievance escalation manuals.",
        "applicationCategory": "GovernmentApplication",
        "operatingSystem": "All",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "INR",
        },
      },
      {
        "@type": "FAQPage",
        "@id": "https://sewanadu.in/#faq",
        "mainEntity": [
          {
            "@type": "Question",
            "name": "Is SewaNadu an official government portal?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "No. SewaNadu is an independent, non-governmental public information directory and educational resource. All services link directly to verified official .gov.in and .nic.in portals.",
            },
          },
          {
            "@type": "Question",
            "name": "Are digital documents in DigiLocker legally accepted across India?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Yes. Under Rule 9A of the Information Technology (Preservation and Retention of Information by Intermediaries Providing Digital Locker Facilities) Rules 2016, electronic records issued into DigiLocker are treated on par with original physical documents for traffic police checks, airports, and academic admissions.",
            },
          },
          {
            "@type": "Question",
            "name": "What is the statutory fee and timeline for filing an RTI request?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "For Central Government authorities, the statutory fee is ₹10 (free for citizens Below Poverty Line). The Public Information Officer must respond within 30 days (or 48 hours if concerning life and liberty).",
            },
          },
          {
            "@type": "Question",
            "name": "How can I update my Aadhaar address online?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Citizens can update their address online via the myAadhaar portal (myaadhaar.uidai.gov.in) by uploading valid Proof of Address (POA) documents or using the Head of Family (HoF) consent workflow with OTP verification. The statutory processing fee is ₹50.",
            },
          },
          {
            "@type": "Question",
            "name": "What should I do if my government application is delayed beyond the citizen charter deadline?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Most states enforce a Right to Public Services Act (RTSA) guaranteeing delivery within fixed days (e.g. 15-30 days for caste or income certificates). If delayed, you can lodge a formal grievance on the central CPGRAMS portal or your state's CM Helpline / Jan Sunwai portal, or submit a First Appeal under the state service guarantee act.",
            },
          },
          {
            "@type": "Question",
            "name": "How do I link PAN with Aadhaar if it is marked inoperative?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "To reactivate an inoperative PAN, visit incometax.gov.in, submit a ₹1,000 penalty fee under Minor Head 500 via e-Pay Tax, wait for challan reconciliation (approx. 24-48 hours), and then complete the Aadhaar linking request on the portal.",
            },
          },
          {
            "@type": "Question",
            "name": "Can I renew my Driving Licence online without visiting the RTO?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "Yes, across most Indian states, Aadhaar-authenticated contactless services on Parivahan Sarathi (parivahan.gov.in) allow DL renewals online, provided the applicant is under 40 years of age or uploads a self-declaration / Medical Certificate Form 1A signed by a registered medical practitioner.",
            },
          },
          {
            "@type": "Question",
            "name": "What is the ABHA ID under the Ayushman Bharat Digital Mission?",
            "acceptedAnswer": {
              "@type": "Answer",
              "text":
                "The Ayushman Bharat Health Account (ABHA) is a unique 14-digit digital health identification number that securely links your medical records, lab reports, prescriptions, and insurance policies across verified healthcare providers in India.",
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-brand-cream-bg text-charcoal-900 font-sans antialiased">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Authentic Indian Sovereign Tricolor Accent Strip */}
      <div className="h-1.5 w-full grid grid-cols-3 select-none" aria-hidden="true">
        <span className="bg-[#FF671F]" title="Tiranga Saffron (Kesari)" />
        <span className="bg-white dark:bg-slate-200 border-y border-border-subtle/60" title="Tiranga White" />
        <span className="bg-[#046A38]" title="Tiranga Green" />
      </div>

      {/* Top Navigation Bar */}
      <header className="border-b border-border-subtle bg-brand-cream-card/95 backdrop-blur px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative h-10 w-10 rounded-xl bg-gradient-to-br from-[#0A2E5C] to-[#061F3F] flex items-center justify-center text-amber-300 shadow-sm ring-1 ring-[#0A2E5C]/20">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="2.5" fill="currentColor" />
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <line
                  key={deg}
                  x1="12"
                  y1="12"
                  x2={12 + 9 * Math.cos((deg * Math.PI) / 180)}
                  y2={12 + 9 * Math.sin((deg * Math.PI) / 180)}
                  stroke="currentColor"
                  strokeWidth="0.8"
                />
              ))}
            </svg>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#E85D04] ring-2 ring-brand-cream-card text-[8px] text-white font-black">
              ✓
            </span>
          </div>
          <div>
            <div className="font-display font-bold text-lg tracking-tight text-charcoal-900 flex items-center gap-2">
              SewaNadu <span className="text-xs font-bold text-brand-coral-text px-1.5 py-0.5 bg-orange-50 dark:bg-orange-950/40 rounded">सेवानाडु</span>
            </div>
            <div className="text-[11px] text-charcoal-500 font-semibold">
              National Indian Citizen e-Services &amp; Statutory Public Directory
            </div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-4 text-xs font-bold text-charcoal-700">
          <a href="/civic-exchange" className="hover:text-brand-coral-text transition">Civic Exchange</a>
          <a href="/build" className="text-public-blue hover:underline transition">Builder Studio</a>
          <a href="/guides" className="hover:text-brand-coral-text transition">Citizen Guides</a>
          <a href="/rti" className="hover:text-brand-coral-text transition">RTI Simulator</a>
          <a href="/status" className="hover:text-brand-coral-text transition">Status Tracker</a>
          <a href="/about" className="hover:text-brand-coral-text transition">About Us</a>
        </nav>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
        {/* Hero Section */}
        <section className="text-center max-w-4xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100/80 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800/50 text-orange-900 dark:text-orange-300 text-xs font-mono font-bold">
            <span className="h-2 w-2 rounded-full bg-orange-600 dark:bg-orange-400"></span>
            AUTHORITATIVE DIRECTORY COVERING 28 STATES &amp; 8 UNION TERRITORIES
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-charcoal-900 tracking-tight leading-tight">
            Indian Citizen Public e-Services &amp; Statutory Guidelines Directory
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700 leading-relaxed font-sans max-w-3xl mx-auto">
            SewaNadu is an independent, non-governmental public information resource designed to help citizens navigate Central and State government administrative systems. Access verified document requirements, citizen charter service-level agreement (SLA) timelines, official fee schedules, and direct links to authentic <code>.gov.in</code> and <code>.nic.in</code> portals.
          </p>
        </section>

        {/* Directory Metrics Strip */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle shadow-xs">
            <div className="text-3xl font-black text-charcoal-900 font-mono tabular-nums">100+</div>
            <div className="text-xs text-charcoal-700 font-semibold mt-1">Cataloged Citizen Services</div>
            <div className="text-[10px] text-charcoal-500 mt-0.5">Central &amp; State Departments</div>
          </div>
          <div className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle shadow-xs">
            <div className="text-3xl font-black text-charcoal-900 font-mono tabular-nums">36</div>
            <div className="text-xs text-charcoal-700 font-semibold mt-1">States &amp; UTs Indexed</div>
            <div className="text-[10px] text-charcoal-500 mt-0.5">Official e-District Gateways</div>
          </div>
          <div className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle shadow-xs">
            <div className="text-3xl font-black text-india-green font-mono tabular-nums">100% Free</div>
            <div className="text-xs text-charcoal-700 font-semibold mt-1">Open Public Information</div>
            <div className="text-[10px] text-charcoal-500 mt-0.5">No Intermediaries or Agent Fees</div>
          </div>
          <div className="p-5 bg-brand-cream-card rounded-2xl border border-border-subtle shadow-xs">
            <div className="text-3xl font-black text-india-saffron font-mono tabular-nums">Act 2005</div>
            <div className="text-xs text-charcoal-700 font-semibold mt-1">RTI &amp; RTSA Grounding</div>
            <div className="text-[10px] text-charcoal-500 mt-0.5">Statutory Escalation Support</div>
          </div>
        </section>

        {/* Core Pillars: 8 Deep Governance Categories */}
        <section className="space-y-8">
          <div className="space-y-2 text-left">
            <span className="text-xs font-mono font-bold uppercase text-brand-coral-text tracking-wider">
              Comprehensive Domain Index
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              Central &amp; State Citizen Service Directory
            </h2>
            <p className="text-sm text-charcoal-500 max-w-3xl">
              Every listing includes official department references, standard statutory delivery timeframes under State Public Service Guarantee Acts, required supporting proofs, and official portals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* 1. Identity & Civil Status */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-brand-coral-text">
                  <span>UIDAI • ECI • MEA</span>
                  <span>48H - 30 DAYS</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">1. Identity &amp; Civil Documentation</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Statutory proof of identity, residential verification, and civic status credentials:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>Aadhaar Card:</strong> Demographic updates, biometric locking, mandatory child biometrics (MBU ages 5 &amp; 15) via myaadhaar.uidai.gov.in.</li>
                  <li><strong>PAN Card:</strong> Form 49A instant e-PAN, correction protocols, and ₹1,000 Aadhaar-PAN linkage challan reconciliation.</li>
                  <li><strong>Voter ID (EPIC):</strong> Form 6 registration, Form 8 demographic rectification, and digital e-EPIC electoral cards.</li>
                  <li><strong>Passport Seva:</strong> Ordinary, Tatkaal, and Diplomatic passport appointments with police verification tracking.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: uidai.gov.in • incometax.gov.in • voters.eci.gov.in
              </div>
            </article>

            {/* 2. Transport & Driving Licences */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-brand-coral-text">
                  <span>MORTH • PARIVAHAN</span>
                  <span>INSTANT - 15 DAYS</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">2. Transport &amp; Motor Vehicles</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Road transport administration and vehicular compliance under the Motor Vehicles Act 1988:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>Learner Licence (LL):</strong> Contactless Aadhaar e-KYC computerized theory assessment and instant digital learner pass.</li>
                  <li><strong>Permanent DL:</strong> Automated Driving Test Track (ADTT) slot reservation, biometric verification, and Form 7 smart card dispatch.</li>
                  <li><strong>Vehicle RC:</strong> Form 29/30 ownership transfer, hypothecation termination Form 35, and High Security Registration Plates (HSRP).</li>
                  <li><strong>FASTag &amp; Fitness:</strong> Commercial fitness certificates, national permits, and online road tax settlements.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: parivahan.gov.in • sarathi.parivahan.gov.in
              </div>
            </article>

            {/* 3. Agriculture & Farmer Welfare */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-brand-coral-text">
                  <span>DEPT OF AGRICULTURE</span>
                  <span>₹6,000 / ANNUM</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">3. Agriculture &amp; Farmer Welfare</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Direct Income Support and agricultural protection mechanisms for cultivating landholders:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>PM-Kisan Samman Nidhi:</strong> Three quarterly tranches of ₹2,000 directly transferred via Aadhaar NPCI DBT bridge.</li>
                  <li><strong>e-KYC &amp; Land Seeding:</strong> Biometric facial recognition verification via mobile app and revenue record cadastral seeding.</li>
                  <li><strong>Kisan Credit Card (KCC):</strong> Concessional agricultural production credit with 2% interest subvention and 3% prompt repayment incentive.</li>
                  <li><strong>PM Fasal Bima (PMFBY):</strong> Yield loss and localized calamities crop insurance coverage with subsidized farmer premiums.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: pmkisan.gov.in • pmfby.gov.in
              </div>
            </article>

            {/* 4. Revenue, Property & Land Records */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-brand-coral-text">
                  <span>STATE REVENUE BOARDS</span>
                  <span>15 - 45 DAYS</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">4. Land Records &amp; Revenue Services</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Cadastral land governance, ownership transfers, and property title transparency:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>Record of Rights (RoR):</strong> Certified copies of 7/12 extracts, Jamabandi, Khasra, Khatauni, and Patta passbooks.</li>
                  <li><strong>Mutation (Namantaran):</strong> Succession, sale deed, and partition property mutations before the Tehsildar revenue court.</li>
                  <li><strong>Encumbrance Certificate (EC):</strong> 15 to 30 year legal non-encumbrance reports verifying registered mortgages and liens.</li>
                  <li><strong>Income &amp; Caste Certificates:</strong> Statutory OBC/SC/ST/EWS certificates issued under Revenue Sub-Divisional Officer (SDO) seals.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: State e-District &amp; Bhulekh Land Records Portals
              </div>
            </article>

            {/* 5. Health, Healthcare & Social Security */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-brand-coral-text">
                  <span>NHA • MOF • EPFO</span>
                  <span>₹5 LAKH COVER</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">5. Health &amp; Social Security</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Universal health coverage and post-retirement security safety nets for families:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>Ayushman Bharat PM-JAY:</strong> Cashless secondary and tertiary hospitalization cover up to ₹5 lakh per eligible family per annum.</li>
                  <li><strong>ABHA Health Account:</strong> Digital 14-digit electronic health records repository under the Ayushman Bharat Digital Mission (ABDM).</li>
                  <li><strong>Atal Pension Yojana (APY):</strong> Guaranteed monthly pension of ₹1,000 to ₹5,000 for unorganized sector workers post age 60.</li>
                  <li><strong>EPFO &amp; UAN:</strong> Universal Account Number activation, PF withdrawal claim filing Form 19/10C, and digital passbook checks.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: beneficiary.nha.gov.in • epfindia.gov.in
              </div>
            </article>

            {/* 6. Education, Scholarships & DigiLocker */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-brand-coral-text">
                  <span>MEITY • DEPT OF HIGHER ED</span>
                  <span>STATUTORY VALID</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">6. Education &amp; Digital Credentials</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Paperless credential verification and financial scholarships for deserving students:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>DigiLocker:</strong> Cryptographically signed official documents legally recognized under Rule 9A of Information Technology Rules 2016.</li>
                  <li><strong>National Scholarship Portal (NSP):</strong> Pre-matric, post-matric, and merit-cum-means financial disbursements with OTR verification.</li>
                  <li><strong>Academic Bank of Credits (ABC ID):</strong> APAAR 12-digit student identifier tracking verified academic credits across universities.</li>
                  <li><strong>UGC &amp; AICTE Services:</strong> Degree equivalence verification, research fellowship tracking, and e-learning credential transfers.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: digilocker.gov.in • scholarships.gov.in
              </div>
            </article>

            {/* 7. Public Grievances, RTI & Citizen Charters */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums font-bold text-brand-coral-text">
                  <span>DARPG • CIC • STATE RTS</span>
                  <span>30-DAY SLA</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">7. RTI &amp; Grievance Redressal</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Democratic transparency instruments and administrative escalation avenues:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>RTI Act 2005 Online:</strong> Central and state portal filings with statutory ₹10 fee and mandatory 30-day PIO compliance.</li>
                  <li><strong>CPGRAMS Redressal:</strong> Centralized Public Grievance Redress and Monitoring System for unresolved ministerial grievances.</li>
                  <li><strong>Right to Public Services (RTSA):</strong> Enforceable citizen charters with designated appellate officers and penalty clauses.</li>
                  <li><strong>National Consumer Helpline:</strong> Statutory redressal against unfair trade practices and warranty disputes via consumerhelpline.gov.in.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: rtionline.gov.in • pgportal.gov.in
              </div>
            </article>

            {/* 8. MSME, Trade & Business Compliance */}
            <article className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-4 flex flex-col justify-between shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-brand-coral-text">
                  <span>MINISTRY OF MSME • GSTN</span>
                  <span>ZERO FEE REGISTRATION</span>
                </div>
                <h3 className="font-display text-lg font-bold text-charcoal-900">8. MSME &amp; Business Compliance</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  Statutory registrations, trade licences, and enterprise enablement portals:
                </p>
                <ul className="text-xs text-charcoal-500 space-y-2 list-disc list-inside">
                  <li><strong>Udyam Registration:</strong> Free, permanent MSME registration with Aadhaar &amp; PAN authentication for priority credit access.</li>
                  <li><strong>GST Portal:</strong> GST registration, monthly GSTR-1 and GSTR-3B return filings, and Input Tax Credit (ITC) reconciliation.</li>
                  <li><strong>GeM Government e-Marketplace:</strong> Direct public procurement onboarding for domestic manufacturers and service providers.</li>
                  <li><strong>MCA21 Portal:</strong> SPICe+ company incorporation, DIN allotment, annual ROC return submissions, and charge registrations.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-border-subtle text-[11px] font-mono text-charcoal-500">
                Official: udyamregistration.gov.in • gst.gov.in • mca.gov.in
              </div>
            </article>
          </div>
        </section>

        {/* State-by-State e-District Directory Matrix */}
        <section className="space-y-6">
          <div className="space-y-2 text-left">
            <span className="text-xs font-mono font-bold uppercase text-brand-coral-text tracking-wider">
              National Geographic Matrix
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              State &amp; Union Territory e-District Portals (All 36 Jurisdictions)
            </h2>
            <p className="text-sm text-charcoal-500 max-w-3xl">
              Citizens can directly locate their respective state or union territory administration portal for local services including income certificates, caste validity, encumbrance certificates, ration cards, and land records.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
            {JURISDICTIONS.map((jur) => (
              <div
                key={jur.id}
                className="p-3.5 bg-brand-cream-card rounded-xl border border-border-subtle space-y-1.5 flex flex-col justify-between hover:border-brand-coral transition"
              >
                <div>
                  <span className="inline-block px-1.5 py-0.5 rounded bg-brand-cream-dark text-[10px] font-mono font-bold text-charcoal-700">
                    {jur.short}
                  </span>
                  <div className="font-bold text-charcoal-900 text-xs mt-1 leading-snug">
                    {jur.name}
                  </div>
                </div>
                <div className="text-[10px] text-charcoal-500 font-sans line-clamp-2">
                  {jur.deptPrefix}
                </div>
                <div className="text-[9px] font-mono font-bold text-brand-coral-text pt-1 border-t border-border-subtle">
                  {jur.isUT ? "Union Territory" : "State Portal"}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* In-Depth Citizen Handbooks */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase text-brand-coral-text tracking-wider">
                Procedural Handbooks
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
                Statutory Citizen Operational Handbooks
              </h2>
              <p className="text-sm text-charcoal-500">
                Detailed step-by-step guides grounded in gazette notifications and administrative rules.
              </p>
            </div>
            <a
              href="/guides"
              className="text-xs font-bold text-brand-coral-text hover:opacity-80 transition"
            >
              Browse Complete Library (24+ Guides) →
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {CITIZEN_GUIDES.slice(0, 6).map((guide) => (
              <div key={guide.id} className="p-6 bg-brand-cream-card rounded-2xl border border-border-subtle space-y-3 shadow-xs">
                <div className="flex items-center justify-between text-[11px] font-mono font-bold text-brand-coral-text">
                  <span className="uppercase">{guide.categoryLabel}</span>
                  <span>{guide.readTime}</span>
                </div>
                <h3 className="font-display text-base font-bold text-charcoal-900">{guide.title}</h3>
                <p className="text-xs text-charcoal-500 leading-relaxed font-sans">{guide.summary}</p>
                <div className="text-[11px] font-mono text-charcoal-500 pt-2 border-t border-border-subtle">
                  Statutory Basis: <span className="text-charcoal-900 font-medium">{guide.statutoryBasis}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Revenue & Administrative Glossary */}
        <section className="space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase text-brand-coral-text tracking-wider">
              Legal &amp; Administrative Terms
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              e-Governance &amp; Revenue Administration Glossary
            </h2>
            <p className="text-sm text-charcoal-500">
              Clear definitions of historical, cadastral, and administrative terminology frequently encountered in Indian revenue and civic portals.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ESEVA_GLOSSARY.slice(0, 9).map((term, i) => (
              <div key={i} className="p-4 bg-brand-cream-card rounded-xl border border-border-subtle space-y-1.5 shadow-xs">
                <div className="text-xs font-bold text-charcoal-900 font-display flex items-baseline justify-between">
                  <span>{term.term}</span>
                  <span className="text-[11px] text-brand-coral-text font-normal">{term.termHi}</span>
                </div>
                <p className="text-[11px] text-charcoal-500 leading-relaxed">{term.definition}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Frequently Asked Citizen Questions (FAQ) */}
        <section className="space-y-6 bg-brand-cream-card p-6 sm:p-10 rounded-3xl border border-border-subtle shadow-xs">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold uppercase text-brand-coral-text tracking-wider">
              Citizen Charter Inquiries
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-charcoal-900">
              Frequently Asked Citizen Questions (FAQs)
            </h2>
            <p className="text-sm text-charcoal-500">
              Common questions answered regarding official portal verification, statutory fee payments, and grievance escalation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm pt-4">
            <div className="space-y-2">
              <strong className="font-display font-bold text-charcoal-900 block text-sm">
                1. How can citizens distinguish legitimate government portals from scams?
              </strong>
              <p className="text-charcoal-500 leading-relaxed text-xs">
                Official Indian government portals almost exclusively operate on domain extensions managed by the National Informatics Centre (NIC), specifically <code>.gov.in</code> and <code>.nic.in</code>. Official portals do not use generic commercial domains (like .com, .org, or .net) to issue statutory documents or collect official fees. Never enter OTPs or Aadhaar credentials on unofficial third-party platforms.
              </p>
            </div>

            <div className="space-y-2">
              <strong className="font-display font-bold text-charcoal-900 block text-sm">
                2. Are DigiLocker digital credentials legally valid during police checks?
              </strong>
              <p className="text-charcoal-500 leading-relaxed text-xs">
                Yes. Under Rule 9A of the Information Technology Rules 2016, electronic certificates issued into a citizen's DigiLocker repository have full statutory equivalence to original paper documents. The Ministry of Road Transport and Highways (MoRTH) circular confirms that digital Driving Licences and Registration Certificates (RC) presented via DigiLocker or mParivahan must be recognized by traffic enforcement personnel.
              </p>
            </div>

            <div className="space-y-2">
              <strong className="font-display font-bold text-charcoal-900 block text-sm">
                3. What are the statutory provisions under the Right to Information (RTI) Act 2005?
              </strong>
              <p className="text-charcoal-500 leading-relaxed text-xs">
                Any Indian citizen can seek public records from designated Public Information Officers (PIOs) across central and state authorities by remitting a statutory fee of ₹10 (waived for BPL ration card holders). By law, the PIO must furnish the requested information within 30 days, or within 48 hours if the inquiry touches upon human life and personal liberty.
              </p>
            </div>

            <div className="space-y-2">
              <strong className="font-display font-bold text-charcoal-900 block text-sm">
                4. What should a citizen do if a government department delays service delivery?
              </strong>
              <p className="text-charcoal-500 leading-relaxed text-xs">
                Most states have enacted Right to Public Services Legislation (such as the Sakala Act in Karnataka, Aaple Sarkar in Maharashtra, or Jan Sunwai in Uttar Pradesh). If your caste, income, or revenue application exceeds the notified service-level agreement (SLA), you may lodge a First Appeal before the designated Appellate Authority, or register a grievance on CPGRAMS (pgportal.gov.in).
              </p>
            </div>

            <div className="space-y-2">
              <strong className="font-display font-bold text-charcoal-900 block text-sm">
                5. How do I resolve inoperative PAN status due to Aadhaar non-linking?
              </strong>
              <p className="text-charcoal-500 leading-relaxed text-xs">
                To restore an inoperative PAN, access the e-Filing portal at incometax.gov.in, navigate to 'e-Pay Tax', and remit a fee of ₹1,000 under Major Head 0021 (Income Tax other than Companies) and Minor Head 500 (Other Receipts). Once payment reconciles within 24–48 hours, submit the Aadhaar linkage request to reactivate banking and tax compliance.
              </p>
            </div>

            <div className="space-y-2">
              <strong className="font-display font-bold text-charcoal-900 block text-sm">
                6. What documents are required for updating an Aadhaar residential address?
              </strong>
              <p className="text-charcoal-500 leading-relaxed text-xs">
                Citizens can submit standard Proof of Address (POA) documents such as electricity bills (under 3 months old), water bills, registered rent agreements, passport, voter ID, or bank statements with stamp and signature. Alternatively, the Head of Family (HoF) method allows address alignment using the HoF's Aadhaar and OTP authorization.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-brand-cream-card py-10 text-xs text-charcoal-500 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <div>
              <div className="font-display font-bold text-charcoal-900 text-sm">SewaNadu Citizen Directory</div>
              <p className="text-charcoal-500 mt-0.5">
                Independent Public Governance Directory &amp; Educational Knowledge Resource for India.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-4 text-charcoal-700 font-semibold">
              <a href="/civic-exchange" className="hover:text-brand-coral-text transition">Civic Exchange</a>
              <a href="/build" className="hover:text-brand-coral-text transition">Builder Studio</a>
              <a href="/developers" className="hover:text-brand-coral-text transition">Open API</a>
              <a href="/guides" className="hover:text-brand-coral-text transition">Citizen Guides</a>
              <a href="/rti" className="hover:text-brand-coral-text transition">RTI Portal</a>
              <a href="/status" className="hover:text-brand-coral-text transition">Status Checker</a>
              <a href="/about" className="hover:text-brand-coral-text transition">About Us</a>
              <a href="/privacy" className="hover:text-brand-coral-text transition">Privacy Policy</a>
              <a href="/terms" className="hover:text-brand-coral-text transition">Terms of Service</a>
              <a href="/cookies" className="hover:text-brand-coral-text transition">Cookie Policy</a>
              <a href="/disclaimer" className="hover:text-brand-coral-text transition">Disclaimer</a>
              <a href="/contact" className="hover:text-brand-coral-text transition">Contact</a>
            </div>
          </div>
          <div className="pt-4 border-t border-border-subtle flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-charcoal-500">
            <div>
              © 2026 SewaNadu. All rights reserved. All government department names, emblems and portal links belong to their respective statutory authorities.
            </div>
            <div className="font-mono text-charcoal-700">
              Complies with Digital Personal Data Protection (DPDP) Act 2023 &amp; IT Act 2000
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
