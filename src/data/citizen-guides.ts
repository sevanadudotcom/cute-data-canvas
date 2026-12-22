export interface GuideSection {
  heading: string;
  headingHi: string;
  content: string[];
  tips?: string[];
  checklist?: string[];
}

export interface GuideFaq {
  question: string;
  questionHi: string;
  answer: string;
  answerHi: string;
}

export interface CitizenGuide {
  id: string;
  category:
    | "IDENTITY"
    | "TAX_FINANCE"
    | "LEGAL_RTI"
    | "REVENUE"
    | "TRANSPORT"
    | "WELFARE"
    | "GRIEVANCE";
  categoryLabel: string;
  categoryLabelHi: string;
  title: string;
  titleHi: string;
  summary: string;
  summaryHi: string;
  statutoryBasis: string;
  readTime: string;
  lastUpdated: string;
  officialPortal: string;
  officialPortalName: string;
  sections: GuideSection[];
  faqs: GuideFaq[];
}

export interface GlossaryTerm {
  term: string;
  termHi: string;
  category: string;
  definition: string;
  definitionHi: string;
  statutoryContext: string;
}

export const CITIZEN_GUIDES: CitizenGuide[] = [
  {
    id: "aadhaar-address-mbu-guide",
    category: "IDENTITY",
    categoryLabel: "Identity & Aadhaar",
    categoryLabelHi: "पहचान एवं आधार",
    title: "Aadhaar Address Update, Head-of-Family (HoF) Consent & Mandatory Biometric Update (MBU)",
    titleHi: "आधार पता अपडेट, परिवार के मुखिया (HoF) की सहमति और अनिवार्य बायोमेट्रिक अपडेट",
    summary:
      "Complete operational handbook covering online Proof of Address updates, Head-of-Family validation without rent agreements, and free Mandatory Biometric Updates for children aged 5 and 15.",
    summaryHi:
      "ऑनलाइन पते का अपडेट, किरायानामा के बिना परिवार के मुखिया (HoF) सत्यापन, और 5 व 15 वर्ष के बच्चों के नि:शुल्क बायोमेट्रिक अपडेट की पूरी प्रक्रिया।",
    statutoryBasis: "Aadhaar Act, 2016 & UIDAI Enrolment and Update Regulations",
    readTime: "7 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://myaadhaar.uidai.gov.in/",
    officialPortalName: "myAadhaar (UIDAI Official Portal)",
    sections: [
      {
        heading: "1. Online Address Update vs. Head-of-Family (HoF) Flow",
        headingHi: "1. ऑनलाइन पता अपडेट बनाम HoF प्रक्रिया",
        content: [
          "Residents whose mobile number is already linked to Aadhaar can update their residential address online at myaadhaar.uidai.gov.in for a statutory fee of ₹50. Upload a clear, uncropped color scan of an approved Proof of Address (PoA) document matching the exact spelling of your name.",
          "If you do not hold a utility bill or rent agreement in your own name (common for students, spouses, or tenants living with parents), use the Head-of-Family (HoF) route. Enter the HoF's Aadhaar number, upload a Proof of Relationship (such as a birth certificate, passport, ration card, or marriage certificate), and have the HoF approve the request inside their own myAadhaar login within 30 days.",
        ],
        checklist: [
          "Active mobile number linked to Aadhaar for OTP verification",
          "Valid PoA document (Passport, Voter ID, Bank Passbook, Utility Bill < 3 months)",
          "Proof of Relationship (if using Head-of-Family approval)",
          "Service Request Number (SRN) saved after fee payment",
        ],
        tips: [
          "Never use a private middleman website; the official UIDAI fee for online address updates is ₹50 and demographic updates at Aadhaar Seva Kendras carry fixed printed tariffs.",
          "Mandatory Biometric Updates (MBU) for children turning 5 and 15 are free of charge at authorized Aadhaar centres.",
        ],
      },
      {
        heading: "2. Tracking SRN & Handling Rejections",
        headingHi: "2. SRN ट्रैकिंग और अस्वीकृति का समाधान",
        content: [
          "Typical processing takes 15 to 30 days after submission. If rejected due to a document mismatch, download the exact rejection reason code from the myAadhaar dashboard before re-uploading. Common causes include blurry edges, password-protected PDFs, or utility bills older than 3 months.",
        ],
      },
    ],
    faqs: [
      {
        question: "How much does an Aadhaar address update cost online?",
        questionHi: "ऑनलाइन आधार पता अपडेट का शुल्क कितना है?",
        answer:
          "The official statutory fee on myaadhaar.uidai.gov.in is ₹50 per update request (including GST). Document re-upload campaigns announced by UIDAI may temporarily waive fees for PoI/PoA updates.",
        answerHi:
          "आधिकारिक myaadhaar.uidai.gov.in पोर्टल पर ऑनलाइन पता अपडेट शुल्क ₹50 (जीएसटी सहित) है।",
      },
      {
        question: "Is Mandatory Biometric Update free for children?",
        questionHi: "क्या बच्चों के लिए अनिवार्य बायोमेट्रिक अपडेट नि:शुल्क है?",
        answer:
          "Yes. Mandatory Biometric Updates at age 5 and age 15 are free of charge at authorized Aadhaar Seva Kendras.",
        answerHi:
          "हाँ। 5 वर्ष और 15 वर्ष की आयु पर अनिवार्य बायोमेट्रिक अपडेट नि:शुल्क होता है।",
      },
    ],
  },
  {
    id: "pan-aadhaar-linkage-guide",
    category: "TAX_FINANCE",
    categoryLabel: "Taxes & PAN",
    categoryLabelHi: "कर एवं पैन",
    title: "PAN Card Corrections, Name Mismatch Fixes & Reactivating an Inoperative PAN",
    titleHi: "पैन कार्ड सुधार, नाम मिलान समस्या और निष्क्रिय पैन को पुनः सक्रिय करना",
    summary:
      "Step-by-step guide to correcting demographic mismatches between PAN and Aadhaar, paying Minor Head 500 reactivation challans, and verifying operational PAN status.",
    summaryHi:
      "पैन और आधार के बीच नाम/जन्मतिथि मिलान, निष्क्रिय पैन को ₹1,000 शुल्क के साथ सक्रिय करने, और स्थिति जांचने की स्पष्ट मार्गदर्शिका।",
    statutoryBasis: "Income Tax Act, 1961 (Section 139AA & Rule 114AAA)",
    readTime: "6 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://www.incometax.gov.in/",
    officialPortalName: "Income Tax e-Filing Portal",
    sections: [
      {
        heading: "1. How to Reactivate an Inoperative PAN",
        headingHi: "1. निष्क्रिय पैन को कैसे सक्रिय करें",
        content: [
          "Under Section 139AA of the Income Tax Act, unlinked PAN cards may become inoperative, blocking income tax refunds and triggering higher TDS rates. First verify exact name, gender, and date-of-birth consistency between PAN and Aadhaar.",
          "Pay the statutory late linkage fee (₹1,000) via the e-Pay Tax option under Assessment Year (current applicable year) and Minor Head 500 (Other Receipts). Wait 24 to 48 hours (occasionally up to 5 working days) for challan reconciliation before submitting the Link Aadhaar request.",
        ],
        checklist: [
          "Exact spelling match between PAN and Aadhaar",
          "Active mobile number for OTP confirmation",
          "Challan receipt under Minor Head 500 (Other Receipts)",
          "Acknowledgement number after submitting Link Aadhaar",
        ],
        tips: [
          "Do not submit the linking form immediately after payment—wait until the e-Filing portal detects your challan automatically.",
        ],
      },
    ],
    faqs: [
      {
        question: "How long does it take for an inoperative PAN to become active again?",
        questionHi: "निष्क्रिय पैन को फिर से सक्रिय होने में कितना समय लगता है?",
        answer:
          "Once the fee is paid and the linking request is successfully submitted, PAN typically becomes operative within 7 to 30 days under Rule 114AAA.",
        answerHi:
          "शुल्क भुगतान और लिंकिंग अनुरोध जमा करने के बाद सामान्यतः 7 से 30 दिनों में पैन पुनः सक्रिय हो जाता है।",
      },
    ],
  },
  {
    id: "rti-act-2005-filing-manual",
    category: "LEGAL_RTI",
    categoryLabel: "RTI & Legal",
    categoryLabelHi: "आरटीआई एवं कानून",
    title: "Right to Information (RTI Act, 2005) Drafting, Statutory Fees & First Appeals",
    titleHi: "सूचना का अधिकार (RTI अधिनियम, 2005) आवेदन लेखन, शुल्क एवं प्रथम अपील मार्गदर्शिका",
    summary:
      "How ordinary citizens can draft clear, answerable Section 6(1) RTI requests, pay the ₹10 statutory fee, count the 30-day deadline, and escalate under Section 19(1).",
    summaryHi:
      "धारा 6(1) के अंतर्गत सटीक आरटीआई प्रश्न लिखने, ₹10 शुल्क भुगतान करने, 30-दिवसीय समयसीमा और प्रथम अपील (धारा 19(1)) की पूर्ण विधि।",
    statutoryBasis: "Right to Information Act, 2005 (Sections 6(1), 7(1), 19(1), 20)",
    readTime: "8 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://rtionline.gov.in/",
    officialPortalName: "RTI Online (DoPT Central Portal)",
    sections: [
      {
        heading: "1. Writing Questions a PIO Must Answer",
        headingHi: "1. प्रभावी और स्पष्ट आरटीआई प्रश्न कैसे लिखें",
        content: [
          "Under the RTI Act, citizens may seek existing recorded information—inspection of works, certified copies of files, action-taken notes, and sanction orders. Avoid asking 'why' or hypothetical policy opinions, which CPIOs can lawfully decline.",
          "Anchor every question to a clear date range, application reference number (ARN), work order, or public office designation.",
        ],
        checklist: [
          "Name of Public Authority / Ministry / Department",
          "Date range and specific file, road, or ARN reference",
          "Statutory fee: ₹10 (₹0 for BPL card holders)",
          "Postal or online tracking acknowledgement saved",
        ],
        tips: [
          "For delayed public works or certificates, ask for 'daily progress report, name/designation of officer handling the file, and copy of reasons recorded for delay'.",
          "Standard reply deadline is 30 days (48 hours if concerning life or liberty). If unanswered, file a First Appeal under Section 19(1) within 30 days after deadline expiry.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do I have to state a reason for filing an RTI?",
        questionHi: "क्या आरटीआई दाखिल करने का कारण बताना आवश्यक है?",
        answer:
          "No. Under Section 6(2) of the RTI Act, 2005, applicants are not required to give any reason for requesting information or personal details beyond what is needed to contact them.",
        answerHi:
          "नहीं। धारा 6(2) के अनुसार जानकारी मांगने का कारण बताना आवश्यक नहीं है।",
      },
    ],
  },
  {
    id: "rtsa-income-caste-certificates",
    category: "REVENUE",
    categoryLabel: "Revenue & Certificates",
    categoryLabelHi: "राजस्व एवं प्रमाण पत्र",
    title: "State e-District Income, Caste, Domicile & Non-Creamy Layer (NCL) Certificates",
    titleHi: "राज्य ई-डिस्ट्रिक्ट आय, जाति, निवास और नॉन-क्रीमी लेयर (NCL) प्रमाण पत्र",
    summary:
      "Understanding Tehsil/SDO verification workflows, validity periods, annual income calculations, and enforceable State Right to Public Services Act (RTSA) appeal timelines.",
    summaryHi:
      "तहसीलदार/एसडीओ सत्यापन प्रक्रिया, प्रमाण पत्र की वैधता अवधि, और राज्य लोक सेवा गारंटी अधिनियम (RTSA) के तहत समयबद्ध अपील नियम।",
    statutoryBasis: "State Right to Public Services Acts (Sakala, Aaple Sarkar, Lok Seva Guarantee, UP Janhit)",
    readTime: "6 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://services.india.gov.in/",
    officialPortalName: "National Government Services Portal",
    sections: [
      {
        heading: "1. Preparing Complete e-District Dossiers",
        headingHi: "1. ई-डिस्ट्रिक्ट आवेदन के लिए पूर्ण दस्तावेज",
        content: [
          "Most state revenue departments reject income, caste, or domicile certificates due to missing local verification documents (such as Lekhpal/Patwari/Village Accountant reports) or expired supporting proofs.",
          "Check your state's notified RTSA SLA (typically 7 to 21 working days) and retain the digital Application Reference Number (ARN) stamped with the submission date.",
        ],
        checklist: [
          "Applicant identity & address proof (Aadhaar / Voter ID / Ration Card)",
          "Salary slips, ITR, or self-declaration for Income Certificate",
          "Father/family legacy caste record or school leaving certificate for Caste/NCL",
          "Self-attested affidavit as prescribed by your State e-District portal",
        ],
      },
    ],
    faqs: [
      {
        question: "What if my certificate is delayed beyond the promised days?",
        questionHi: "यदि तय समयसीमा के बाद भी प्रमाण पत्र नहीं मिला तो क्या करें?",
        answer:
          "File a First Appeal before the designated First Appellate Officer (typically Sub-Divisional Officer / Deputy Collector) under your State Right to Public Services Act using your ARN receipt.",
        answerHi:
          "अपनी रसीद (ARN) के साथ राज्य लोक सेवा गारंटी अधिनियम के अंतर्गत प्रथम अपीलीय अधिकारी (सामान्यतः एसडीओ) के समक्ष अपील दायर करें।",
      },
    ],
  },
  {
    id: "parivahan-dl-digilocker-guide",
    category: "TRANSPORT",
    categoryLabel: "Transport & DL",
    categoryLabelHi: "परिवहन एवं डीएल",
    title: "Parivahan Driving Licence Renewal, RC Transfer & DigiLocker Legal Validity",
    titleHi: "परिवहन ड्राइविंग लाइसेंस नवीनीकरण, आरसी ट्रांसफर और डिजीलॉकर की कानूनी वैधता",
    summary:
      "How to renew Driving Licences online via Sarathi, verify vehicle RC records via Vahan, and present legally valid digital copies through DigiLocker or mParivahan.",
    summaryHi:
      "सारथी पोर्टल से लाइसेंस नवीनीकरण, वाहन आरसी जांच, और डिजीलॉकर व एमपरिवहन में डिजिटल दस्तावेजों की कानूनी मान्यता।",
    statutoryBasis: "Motor Vehicles Act, 1988 & IT (Digital Locker) Rules, 2016 (Rule 9A)",
    readTime: "5 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://parivahan.gov.in/",
    officialPortalName: "Parivahan Sewa (MoRTH Official Portal)",
    sections: [
      {
        heading: "1. DigiLocker & mParivahan Acceptance Under Rule 9A",
        headingHi: "1. नियम 9A के तहत डिजीलॉकर की वैधता",
        content: [
          "Electronic Driving Licences, Registration Certificates (RC), Insurance Policies, and PUC certificates pulled directly into DigiLocker or mParivahan are legally equivalent to original physical documents under Rule 9A of the IT (Digital Locker) Rules, 2016.",
          "Screenshots or PDF photos saved in a phone gallery are NOT treated as valid electronic originals—documents must be fetched live from the issuing authority inside DigiLocker or mParivahan.",
        ],
        tips: [
          "Keep your vehicle mobile number updated on Vahan so traffic e-challan alerts and RC renewal notices reach you promptly.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do traffic police have to accept a DigiLocker Driving Licence?",
        questionHi: "क्या ट्रैफिक पुलिस डिजीलॉकर ड्राइविंग लाइसेंस स्वीकार करने के लिए बाध्य है?",
        answer:
          "Yes, documents pulled directly through the official DigiLocker or mParivahan app carry full legal parity with physical cards across India.",
        answerHi:
          "हाँ, आधिकारिक डिजीलॉकर या एमपरिवहन ऐप में जारी दस्तावेज मूल भौतिक कार्ड के बराबर मान्य हैं।",
      },
    ],
  },
  {
    id: "pm-kisan-dbt-seeding-guide",
    category: "WELFARE",
    categoryLabel: "Welfare & PM-Kisan",
    categoryLabelHi: "कल्याण एवं पीएम-किसान",
    title: "PM-KISAN e-KYC, Land Seeding & NPCI Aadhaar-Bank DBT Mapping",
    titleHi: "पीएम-किसान ई-केवाईसी, लैंड सीडिंग और एनपीसीआई आधार-बैंक डीबीटी मैपिंग",
    summary:
      "Resolving the three most common causes of stalled government DBT welfare installments: incomplete e-KYC, unverified land seeding, and missing NPCI bank mapper status.",
    summaryHi:
      "सरकारी डीबीटी किस्त रुकने के तीन प्रमुख कारणों—ई-केवाईसी, लैंड सीडिंग और बैंक खाते में एनपीसीआई मैपिंग—को ठीक करने की विधि।",
    statutoryBasis: "DBT Bharat Guidelines & PM-KISAN Operational Scheme Framework",
    readTime: "6 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://pmkisan.gov.in/",
    officialPortalName: "PM-KISAN Samman Nidhi Official Portal",
    sections: [
      {
        heading: "1. Checking All Three Green Status Flags",
        headingHi: "1. तीनों अनिवार्य स्थिति संकेतकों की जांच",
        content: [
          "Most stalled welfare transfers occur because one of three independent checks shows 'NO': (1) Land Seeding (confirmed by Tehsil/Patwari), (2) e-KYC Status (completed via OTP or FaceRD), or (3) Aadhaar Bank Account Seeding Status on the NPCI mapper.",
          "Note that merely linking Aadhaar for bank KYC is NOT the same as enabling DBT/NPCI mapping—request your bank branch specifically for 'Aadhaar NPCI DBT Seeding Form'.",
        ],
        checklist: [
          "Beneficiary status showing e-KYC: YES",
          "Land Seeding: YES (updated land record Khasra/Khatauni)",
          "Bank account active with NPCI DBT mapper enabled",
        ],
      },
    ],
    faqs: [
      {
        question: "Why did my DBT installment fail even though Aadhaar is linked to my bank?",
        questionHi: "बैंक में आधार लिंक होने के बावजूद डीबीटी किस्त क्यों रुक गई?",
        answer:
          "Because bank e-KYC linking is separate from NPCI DBT mapping. Submit a written NPCI seeding request at your bank branch and confirm which account receives Direct Benefit Transfers.",
        answerHi:
          "क्योंकि बैंक केवाईसी और एनपीसीआई डीबीटी मैपिंग अलग प्रक्रियाएं हैं। अपनी बैंक शाखा में एनपीसीआई डीबीटी सीडिंग फॉर्म जमा करें।",
      },
    ],
  },
  {
    id: "cpgrams-state-grievance-manual",
    category: "GRIEVANCE",
    categoryLabel: "Grievance & CPGRAMS",
    categoryLabelHi: "शिकायत निवारण एवं CPGRAMS",
    title: "CPGRAMS Central Grievance Escalation & State Jan Sunwai / CM Helpline Guide",
    titleHi: "CPGRAMS केंद्रीय शिकायत निवारण और राज्य जन सुनवाई / सीएम हेल्पलाइन गाइड",
    summary:
      "How to structure factual, evidence-backed civic grievances, choose the right administrative tier, track disposal SLAs, and use feedback ratings responsibly.",
    summaryHi:
      "तथ्यात्मक नागरिक शिकायत तैयार करने, सही विभाग चुनने, और समयसीमा के भीतर समाधान ट्रैक करने की स्पष्ट प्रक्रिया।",
    statutoryBasis: "DARPG Central Grievance Redressal Guidelines & State Public Service Charters",
    readTime: "6 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://pgportal.gov.in/",
    officialPortalName: "CPGRAMS (pgportal.gov.in)",
    sections: [
      {
        heading: "1. Structuring a High-Resolution Civic Grievance",
        headingHi: "1. प्रभावी शिकायत का प्रारूप",
        content: [
          "Grievance officers act faster when complaints contain five concrete facts: (1) Exact public office/ward/portal name, (2) Application or work reference number, (3) Date submitted and promised SLA, (4) Clear description of delay or defect without abusive language, and (5) Specific requested action.",
          "Target disposal under DARPG guidelines is 21 to 30 calendar days. Save your unique CPGRAMS registration number and check official status only on pgportal.gov.in.",
        ],
        tips: [
          "For municipal potholes, streetlights, or water supply, file first on your State Jan Sunwai / CM Helpline / Urban Local Body portal; escalate to CPGRAMS or RTI if unresolved.",
        ],
      },
    ],
    faqs: [
      {
        question: "Can I appeal if my CPGRAMS grievance is closed without real action?",
        questionHi: "यदि बिना वास्तविक कार्रवाई के शिकायत बंद कर दी जाए तो क्या करें?",
        answer:
          "Yes. Rate the resolution as 'Poor' within the CPGRAMS portal to unlock the official Appeal option before the nodal appellate officer.",
        answerHi:
          "हाँ। पोर्टल पर असंतोषजनक (Poor) फीडबैक देकर आप नोडल अपीलीय अधिकारी के समक्ष अपील दर्ज कर सकते हैं।",
      },
    ],
  },
  {
    id: "passport-seva-police-verification",
    category: "IDENTITY",
    categoryLabel: "Identity & Aadhaar",
    categoryLabelHi: "पहचान एवं आधार",
    title: "Passport Seva Ordinary vs. Tatkaal Applications & Police Verification Checklist",
    titleHi: "पासपोर्ट सेवा सामान्य बनाम तत्काल आवेदन और पुलिस सत्यापन चेकलिस्ट",
    summary:
      "Clear breakdown of Annexures, Non-ECR eligibility, PSK appointment verification, and smooth local police verification timelines.",
    summaryHi:
      "सामान्य और तत्काल पासपोर्ट के दस्तावेज, नॉन-ईसीआर पात्रता, और पुलिस सत्यापन प्रक्रिया की संपूर्ण जानकारी।",
    statutoryBasis: "Passports Act, 1967 & Passport Rules, 1980",
    readTime: "6 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://www.passportindia.gov.in/",
    officialPortalName: "Passport Seva (MEA Official Portal)",
    sections: [
      {
        heading: "1. Preparing Originals Before PSK Appointment",
        headingHi: "1. पीएसके अपॉइंटमेंट से पूर्व मूल दस्तावेज",
        content: [
          "Always carry original physical documents alongside self-attested photocopies to your Passport Seva Kendra (PSK). Ensure your present address matches your current residence so local police verification completes without delay.",
        ],
        checklist: [
          "Printed Appointment Receipt / SMS confirmation",
          "Original Proof of Address & Proof of Date of Birth",
          "Class 10 / Matriculation certificate for Non-ECR category",
          "Two neighbour contact references ready for police verification",
        ],
      },
    ],
    faqs: [
      {
        question: "Does Tatkaal passport waive police verification completely?",
        questionHi: "क्या तत्काल पासपोर्ट में पुलिस सत्यापन नहीं होता?",
        answer:
          "No. For Tatkaal passports, police verification is typically performed on a post-issuance basis rather than waived.",
        answerHi:
          "नहीं। तत्काल पासपोर्ट में पुलिस सत्यापन सामान्यतः पासपोर्ट जारी होने के बाद (पोस्ट-पुलिस वेरिफिकेशन) किया जाता है।",
      },
    ],
  },
  {
    id: "digilocker-academic-abc-id",
    category: "TAX_FINANCE",
    categoryLabel: "Taxes & PAN",
    categoryLabelHi: "डिजिटल प्रमाण पत्र",
    title: "DigiLocker, APAAR / ABC ID & Verified Academic Records",
    titleHi: "डिजीलॉकर, APAAR / ABC आईडी और सत्यापित शैक्षिक रिकॉर्ड",
    summary:
      "How students and citizens link Class 10/12 marksheets, university degrees, PAN, and Driving Licences inside DigiLocker for paperless verification.",
    summaryHi:
      "छात्र और नागरिक डिजीलॉकर में 10वीं/12वीं की अंकतालिका, डिग्री, पैन और ड्राइविंग लाइसेंस को सुरक्षित कैसे जोड़ें।",
    statutoryBasis: "IT (Preservation and Retention of Information by Intermediaries Providing Digital Locker Facilities) Rules, 2016",
    readTime: "5 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://www.digilocker.gov.in/",
    officialPortalName: "DigiLocker Official Portal",
    sections: [
      {
        heading: "1. Fetching Issuer-Verified Documents",
        headingHi: "1. जारीकर्ता-सत्यापित दस्तावेज प्राप्त करना",
        content: [
          "Always use the 'Search Documents' tab inside DigiLocker to pull records directly from CBSE, State Boards, NAD/Universities, UIDAI, Income Tax, or MoRTH—rather than only uploading scanned images to DigiLocker Drive.",
        ],
      },
    ],
    faqs: [
      {
        question: "Is DigiLocker free for citizens?",
        questionHi: "क्या डिजीलॉकर नागरिकों के लिए नि:शुल्क है?",
        answer: "Yes, DigiLocker is a completely free Digital India public infrastructure platform.",
        answerHi: "हाँ, डिजीलॉकर नागरिकों के लिए पूरी तरह नि:शुल्क है।",
      },
    ],
  },
  {
    id: "gram-sabha-local-accountability",
    category: "GRIEVANCE",
    categoryLabel: "Grievance & CPGRAMS",
    categoryLabelHi: "शिकायत निवारण एवं ग्राम सभा",
    title: "Using Gram Sabha, eGramSwaraj & Ward Committees for Local Civic Action",
    titleHi: "स्थानीय नागरिक कार्यों के लिए ग्राम सभा, ई-ग्रामस्वराज और वार्ड समितियों का उपयोग",
    summary:
      "Practical guide to tracking rural development works on eGramSwaraj, placing public priorities on the Gram Sabha agenda, and using printed zero-PII briefs.",
    summaryHi:
      "ई-ग्रामस्वराज पर ग्रामीण विकास कार्यों को देखने और ग्राम सभा में स्थानीय मुद्दों को प्रभावी ढंग से रखने की विधि।",
    statutoryBasis: "73rd & 74th Constitutional Amendments & State Panchayati Raj / Municipal Acts",
    readTime: "6 min read",
    lastUpdated: "September 2026",
    officialPortal: "https://egramswaraj.gov.in/",
    officialPortalName: "eGramSwaraj Official Portal",
    sections: [
      {
        heading: "1. Tracking Sanctioned Works & Social Audits",
        headingHi: "1. स्वीकृत कार्यों और सामाजिक अंकेक्षण की जांच",
        content: [
          "Citizens can view approved annual Panchayat development plans, expenditure ledgers, and geo-tagged work progress openly on egramswaraj.gov.in without logging in.",
          "Bring a clean one-page printed Civic Brief (available from SewaNadu's Civic Exchange tab) to request an official agenda entry and written receipt.",
        ],
      },
    ],
    faqs: [
      {
        question: "Do I need a login to inspect Panchayat work plans on eGramSwaraj?",
        questionHi: "क्या ई-ग्रामस्वराज पर ग्राम पंचायत कार्य योजना देखने के लिए लॉगिन जरूरी है?",
        answer:
          "No. Public planning, approved budgets, and progress reports are openly browsable on egramswaraj.gov.in.",
        answerHi:
          "नहीं। सार्वजनिक योजनाएं, स्वीकृत बजट और प्रगति रिपोर्ट बिना लॉगिन के देखी जा सकती हैं।",
      },
    ],
  },
];

export const ESEVA_GLOSSARY: GlossaryTerm[] = [
  {
    term: "ARN / SRN",
    termHi: "आवेदन संदर्भ संख्या",
    category: "Tracking",
    definition:
      "Application Reference Number (or Service Request Number) issued upon submitting an online e-service application; required for status checks, RTSA appeals, and RTI follow-ups.",
    definitionHi:
      "ऑनलाइन आवेदन जमा करने पर मिलने वाली विशिष्ट संदर्भ संख्या, जो स्थिति जांच और अपील के लिए अनिवार्य है।",
    statutoryContext: "Standard e-District & Central Portal Acknowledgement",
  },
  {
    term: "CPGRAMS",
    termHi: "केंद्रीकृत लोक शिकायत निवारण प्रणाली",
    category: "Grievance",
    definition:
      "Centralized Public Grievance Redress and Monitoring System (pgportal.gov.in) operated by DARPG for filing and escalating public service grievances.",
    definitionHi:
      "भारत सरकार के प्रशासनिक सुधार विभाग द्वारा संचालित ऑनलाइन लोक शिकायत निवारण और निगरानी पोर्टल।",
    statutoryContext: "DARPG Grievance Redressal Guidelines",
  },
  {
    term: "CPIO / SPIO",
    termHi: "केंद्रीय / राज्य जन सूचना अधिकारी",
    category: "RTI & Legal",
    definition:
      "Central or State Public Information Officer designated inside every public authority to receive and respond to RTI requests within 30 days.",
    definitionHi:
      "प्रत्येक सरकारी विभाग में आरटीआई आवेदनों का 30 दिनों में उत्तर देने के लिए नामित अधिकारी।",
    statutoryContext: "Right to Information Act, 2005 (Section 5)",
  },
  {
    term: "DBT & NPCI Mapper",
    termHi: "प्रत्यक्ष लाभ अंतरण एवं एनपीसीआई मैपर",
    category: "Welfare",
    definition:
      "Direct Benefit Transfer routing mechanism where Aadhaar links to a single primary bank account via the National Payments Corporation of India mapper for subsidies and pensions.",
    definitionHi:
      "वह व्यवस्था जिसके तहत सरकारी सब्सिडी और सहायता राशि आधार से जुड़े प्राथमिक बैंक खाते में सीधे भेजी जाती है।",
    statutoryContext: "DBT Bharat & NPCI Operational Framework",
  },
  {
    term: "e-District",
    termHi: "ई-डिस्ट्रिक्ट पोर्टल",
    category: "Revenue",
    definition:
      "State-level citizen portal delivering income, caste, domicile, birth/death, and land certificates online through Tehsils and Common Service Centres.",
    definitionHi:
      "राज्य सरकार का पोर्टल जहाँ आय, जाति, निवास और जन्म/मृत्यु प्रमाण पत्र ऑनलाइन जारी किए जाते हैं।",
    statutoryContext: "National e-Governance Plan (NeGP)",
  },
  {
    term: "First Appellate Authority",
    termHi: "प्रथम अपीलीय अधिकारी",
    category: "RTI & Legal",
    definition:
      "Senior officer within a department empowered to review appeals when an RTI request is unanswered/rejected or an RTSA certificate crosses its statutory deadline.",
    definitionHi:
      "आरटीआई या लोक सेवा गारंटी में देरी/अस्वीकृति के विरुद्ध पहली अपील सुनने वाला वरिष्ठ अधिकारी।",
    statutoryContext: "RTI Act 2005 Sec 19(1) & State RTS Acts",
  },
  {
    term: "Gram Sabha",
    termHi: "ग्राम सभा",
    category: "Local Governance",
    definition:
      "Constitutional body consisting of all registered adult voters of a village Panchayat empowered to approve local works, priorities, and social audits.",
    definitionHi:
      "ग्राम पंचायत के सभी पंजीकृत मतदाताओं की संवैधानिक सभा, जो स्थानीय विकास कार्यों और सामाजिक ऑडिट को मंजूरी देती है।",
    statutoryContext: "73rd Constitutional Amendment (Article 243A)",
  },
  {
    term: "Khasra / Khatauni / Patta",
    termHi: "खसरा / खतौनी / पट्टा",
    category: "Land & Revenue",
    definition:
      "Core revenue land records identifying plot numbers (Khasra), cultivator/ownership ledger (Khatauni), and land ownership title documents (Patta / 7/12 / RTC).",
    definitionHi:
      "भूमि का विवरण दर्शाने वाले प्रमुख राजस्व अभिलेख—प्लॉट संख्या (खसरा), स्वामित्व रजिस्टर (खतौनी) और पट्टा।",
    statutoryContext: "State Land Revenue Codes",
  },
  {
    term: "MBU (Mandatory Biometric Update)",
    termHi: "अनिवार्य बायोमेट्रिक अपडेट",
    category: "Identity",
    definition:
      "Free Aadhaar fingerprint, iris, and photograph refresh required when a child turns 5 years and again at 15 years of age.",
    definitionHi:
      "बच्चों के 5 वर्ष और 15 वर्ष के होने पर आधार में फिंगरप्रिंट, आईरिस और फोटो का नि:शुल्क नवीनीकरण।",
    statutoryContext: "UIDAI Enrolment & Update Regulations",
  },
  {
    term: "Mutation (Namantaran)",
    termHi: "नामांतरण (म्यूटेशन)",
    category: "Land & Revenue",
    definition:
      "Official updating of land ownership or taxpayer name in revenue/municipal records following a registered sale deed, inheritance, gift, or partition.",
    definitionHi:
      "बिक्री, विरासत या बंटवारे के बाद राजस्व अभिलेखों में भूमि के नए स्वामी का नाम दर्ज करने की प्रक्रिया।",
    statutoryContext: "State Land Revenue & Municipal Acts",
  },
  {
    term: "NCL (Non-Creamy Layer)",
    termHi: "नॉन-क्रीमी लेयर प्रमाण पत्र",
    category: "Revenue",
    definition:
      "Annual eligibility certificate for OBC candidates confirming household income falls below notified threshold for reservation in admissions and government recruitment.",
    definitionHi:
      "ओबीसी श्रेणी के पात्र आवेदकों के लिए वार्षिक आय आधारित प्रमाण पत्र।",
    statutoryContext: "DoPT & State Reservation Notifications",
  },
  {
    term: "RTSA / Right to Service",
    termHi: "लोक सेवा गारंटी अधिनियम",
    category: "Accountability",
    definition:
      "State laws guaranteeing time-bound delivery of notified public services (such as Sakala in Karnataka, Aaple Sarkar in Maharashtra, or UP Janhit Guarantee), with appeal rights on delay.",
    definitionHi:
      "तय समयसीमा में सरकारी सेवाएं पाने का नागरिकों का कानूनी अधिकार, देरी होने पर अपील व दंड का प्रावधान।",
    statutoryContext: "State Public Service Guarantee Acts",
  },
  {
    term: "Rule 9A (DigiLocker)",
    termHi: "नियम 9A (डिजीलॉकर मान्यता)",
    category: "Digital Services",
    definition:
      "Legal rule giving issuer-fetched electronic records inside DigiLocker and mParivahan equal standing with physical original documents across India.",
    definitionHi:
      "वह नियम जिसके तहत डिजीलॉकर में जारी डिजिटल दस्तावेज मूल भौतिक दस्तावेजों के बराबर कानूनी रूप से मान्य होते हैं।",
    statutoryContext: "IT (Digital Locker) Rules, 2016",
  },
  {
    term: "Self-Attestation",
    termHi: "स्व-सत्यापन",
    category: "Documentation",
    definition:
      "Practice allowing citizens to sign and date photocopies of their own documents ('Self-attested') without needing a gazetted officer's stamp unless specifically mandated by law.",
    definitionHi:
      "राजपत्रित अधिकारी की मुहर के बिना नागरिक द्वारा स्वयं अपने दस्तावेज की फोटोकॉपी पर हस्ताक्षर कर सत्यापित करने की व्यवस्था।",
    statutoryContext: "DARPG Administrative Simplification Directives",
  },
];
