import { ESevaService } from "@/types";
import { JURISDICTIONS } from "@/services-data";
import { DOCUMENTS_REGISTRY } from "@/components/documents-registry-data";

export interface ServiceDossierKnowledge {
  agencyName: string;
  agencyRole: string;
  address: string;
  website: string;
  helpline: string;
  socialX: string;
  socialTelegram: string;
  eligibilityConditions: string[];
  updateDocuments: string[];
  tatkalOption: {
    available: boolean;
    time: string;
    extraFee: number;
    description: string;
  };
  isStateService: boolean;
  matchedState: (typeof JURISDICTIONS)[number] | undefined;
  regionName: string;
  designatedOffice: { en: string; hi: string };
  feesNotes: { en: string; hi: string };
  stepByStep: { en: string[]; hi: string[] };
  externalLinks: { label: string; url: string }[];
  faqs: { q: string; a: string }[];
}

export function buildServiceDossierKnowledge(
  service: ESevaService,
  language: string = "en",
): ServiceDossierKnowledge {
  const sId = service.id.toLowerCase();

  const matchedState = JURISDICTIONS.find((j) => sId.startsWith(j.id));
  const isStateService = !!matchedState;
  const regionName = matchedState ? matchedState.name : "Central Govt (India)";

  let agencyName = service.department;
  let agencyRole =
    "Nodal statutory body overseeing standard documentation under central electronic governance mandates.";
  let address = "Ministry of Electronics & Information Technology, CGO Complex, New Delhi";
  let website = service.contact?.website || "https://www.india.gov.in";
  let helpline = service.contact?.helpline || "1800-111-555";
  let socialX = "@GoI_MeitY";
  const socialTelegram = "https://t.me/eSewaCitizenHelp";

  let eligibilityConditions = [
    language === "hi"
      ? "आवेदक को भारत का वैध नागरिक या निवासी होना चाहिए।"
      : "Applicant must be a valid resident or citizen of India.",
    language === "hi"
      ? "दस्तावेज बनाने के लिए आवश्यक जन्म या पते का सहायक प्रमाण उपलब्ध हो।"
      : "Possession of basic support certificate for Date of Birth and Address checks.",
    language === "hi"
      ? "सभी सहायक संलग्नक डिजिटल नियमों (pdf, jpg < 2MB) के अनुकूल होने चाहिए।"
      : "Supporting uploads must meet digital scan standards (PDF/JPG under 2 MB).",
  ];

  let updateDocuments = [
    language === "hi"
      ? "मूल पुराने सरकारी दस्तावेज/कार्ड की स्कैन कॉपी।"
      : "Scanned color copy of the original existing document/certificate.",
    language === "hi"
      ? "परिवर्तन का कानूनी प्रमाण (उदा. विवाह प्रमाण पत्र या राजपत्र अधिसूचना)।"
      : "Legal certificate confirming changed parameters (e.g., Marriage Certificate for name changes, Registered Lease/Registry for address changes).",
    language === "hi"
      ? "आधार ई-केवाईसी या मोबाइल नंबर बायोमेट्रिक प्रमाणीकरण पर्ची।"
      : "Aadhaar e-KYC or official biometric authentication verified reference.",
    language === "hi"
      ? "पते/नाम सुधार हेतु स्व-घोषणा पत्र (अभिलेख संशोधन हेतु)।"
      : "Self-declaration affidavit confirming the veracity of revised fields.",
  ];

  let tatkalOption = {
    available: false,
    time: "N/A",
    extraFee: 0,
    description:
      "Standard processing is expedited automatically under Public Services Guarantee Act SLAs.",
  };

  let faqs = [
    {
      q:
        language === "hi"
          ? "आवेदन जमा करने के बाद उसकी स्थिति कैसे ट्रैक करें?"
          : "How do I track the status of my application after submission?",
      a:
        language === "hi"
          ? "आप आवेदन जमा करने के बाद जनरेट हुए रसीद संख्या (Application Reference Number) का उपयोग करके संबंधित राज्य या केंद्रीय पोर्टल पर रियल-टाइम स्थिति ट्रैक कर सकते हैं।"
          : "You can track the live status on the respective state or central portal using the unique Application Reference Number generated after submission.",
    },
    {
      q:
        language === "hi"
          ? "क्या डिजीलॉकर (DigiLocker) के दस्तावेज़ सत्यापन के लिए कानूनी रूप से मान्य हैं?"
          : "Are DigiLocker documents legally valid for verification?",
      a:
        language === "hi"
          ? "हाँ, सूचना प्रौद्योगिकी अधिनियम 2000 के तहत डिजीलॉकर ऐप में जारी सभी डिजिटल दस्तावेज़ मूल कागजी दस्तावेजों के समान ही कानूनी रूप से मान्य हैं।"
          : "Yes, under the IT Act 2000, documents issued in your official DigiLocker account are legally on par with original physical certificates.",
    },
    {
      q:
        language === "hi"
          ? "यदि मैं अपना संदर्भ संख्या (Reference Number) खो देता हूँ तो क्या होगा?"
          : "What happens if I lose my application reference number?",
      a:
        language === "hi"
          ? "आप अपने पंजीकृत मोबाइल नंबर या ईमेल आईडी का उपयोग करके संबंधित नागरिक पोर्टल पर लॉगिन कर सकते हैं और इतिहास टैब से इसे पुनः प्राप्त कर सकते हैं।"
          : "You can retrieve it by logging into the citizen application portal using your registered mobile number/email and visiting the history logs tab.",
    },
  ];

  if (sId.includes("uidai") || sId.includes("aadhaar")) {
    agencyName = "Unique Identification Authority of India (UIDAI)";
    agencyRole =
      "Statutory authority established under the Aadhaar Act, 2016 to issue unique 12-digit identities with individual biometric and demographic templates.";
    address = "UIDAI Head Office, Bangla Sahib Road, Gole Market, New Delhi - 110001";
    website = "https://uidai.gov.in";
    helpline = "1947";
    socialX = "@UIDAI";
    eligibilityConditions = [
      language === "hi"
        ? "भारत के सभी निवासी (नवजात शिशुओं सहित) आधार कार्ड के पात्र हैं।"
        : "Every individual residing in India (including infants/newborns) is eligible.",
      language === "hi"
        ? "अनिवासी भारतीय (NRI) भी आगमन पर वैध भारतीय पते के साथ पात्र हैं।"
        : "Non-Resident Indians (NRIs) hold entitlement upon entry with valid Indian address proofs.",
      language === "hi"
        ? "नामांकन के समय वास्तविक उंगलियों के निशान और आईरिस स्कैन (बायोमेट्रिक्स) अनिवार्य हैं।"
        : "Mandatory biometric capture (fingerprints & iris scans) at verified enrollment offices.",
    ];
    updateDocuments = [
      language === "hi"
        ? "बायोमेट्रिक अपडेट के लिए नागरिक की भौतिक उपस्थिति आवश्यक है।"
        : "Physical presence of resident at center is mandatory for biometric profile updates.",
      language === "hi"
        ? "नाम परिवर्तन हेतु मान्यता प्राप्त राजपत्र (Gazette Notification) दस्तावेज।"
        : "Sovereign Gazette notification proof for legal spelling or name corrections.",
      language === "hi"
        ? "पते में सुधार हेतु बिजली/पानी बिल, पासपोर्ट या पंजीकृत किराया विलेख आवश्यक है।"
        : "Certified utilities invoice, active Indian Passport or registered lease deed for address updates.",
    ];
    tatkalOption = {
      available: true,
      extraFee: 100,
      time: "3-5 Working Days",
      description:
        "Priority processing slot is allocated at UIDAI Aadhaar Seva Kendras for select urgent demographic modifications.",
    };
    faqs = [
      {
        q:
          language === "hi"
            ? "आधार सुधार अपडेट होने में कितना समय लगता है?"
            : "How long does an Aadhaar correction update take?",
        a:
          language === "hi"
            ? "जनसांख्यिकी सुधार (नाम/पता) सामान्यतः 5-15 कार्य दिवसों में हो जाता है, जबकि बायोमेट्रिक अपडेट में 30 दिन तक का समय लग सकता है।"
            : "Demographic updates (name/address) are typically completed within 5-15 working days, while biometric updates may take up to 30 days.",
      },
      {
        q:
          language === "hi"
            ? "क्या बायोमेट्रिक और मोबाइल नंबर सुधार के लिए व्यक्तिगत उपस्थिति आवश्यक है?"
            : "Is physical presence required for biometrics or mobile verification?",
        a:
          language === "hi"
            ? "हाँ, सुरक्षा कारणों और उंगलियों/आंखों के स्कैन की लाइव रिकॉर्डिंग के लिए अधिकृत आधार सेवा केंद्र पर व्यक्तिगत उपस्थिति अनिवार्य है।"
            : "Yes, physical biometric capture (iris/fingerprints) and mobile linking cannot be done online and require verified in-person center presence.",
      },
      {
        q:
          language === "hi"
            ? "क्या मैं अपना मोबाइल नंबर खुद ऑनलाइन अपडेट कर सकता हूँ?"
            : "Can I update my mobile number in Aadhaar online?",
        a:
          language === "hi"
            ? "सुरक्षा कारणों से ऑनलाइन मोबाइल नंबर अपडेट निलंबित है। आपको अपने नजदीकी प्रमाणित ई-सेवा केंद्र या आधार केंद्र जाना होगा।"
            : "No, direct online mobile number update is suspended for security reasons. You must visit the nearest authorized enrollment desk.",
      },
    ];
  } else if (sId.includes("pan") || sId.includes("nsdl")) {
    agencyName = "Income Tax Department, Ministry of Finance (NSDL Nodal Agency)";
    agencyRole =
      "National treasury authority responsible for direct tax operations, utilizing NSDL and UTITSL for issuing 10-character alphanumeric Permanent Account Numbers.";
    address = "Central Board of Direct Taxes, North Block, Raisina Hill, New Delhi";
    website = "https://www.onlineservices.nsdl.com";
    helpline = "1800-180-1961";
    socialX = "@IncomeTaxIndia";
    eligibilityConditions = [
      language === "hi"
        ? "सभी व्यक्तिगत करदाता, व्यवसाय, भागीदारी फर्में और हिंदू अविभाजित परिवार (HUF) पात्र हैं।"
        : "All corporate entities, legal Hindu Undivided Families (HUF), trusts and individual taxpayers.",
      language === "hi"
        ? "अल्पवयस्क (नाबालिग) माता-पिता के माध्यम से पैन कार्ड का आवेदन कर सकते हैं।"
        : "Minors are fully eligible through authorized application representation from guardians.",
      language === "hi"
        ? "आवेदक के पास आधार संख्या अनिवार्य रूप से होनी चाहिए।"
        : "Valid Aadhaar Number is strictly mandated for instant digital PAN e-KYC.",
    ];
    updateDocuments = [
      language === "hi"
        ? "विभिन्न विवाहों के उपरांत नाम बदलने हेतु विवाह पंजीकरण प्रमाण पत्र।"
        : "Certified Marriage registration credentials for surname changes post-marriage.",
      language === "hi"
        ? "नाम सुधार के नियम के तहत मूल विलेख की सत्यापित प्रति।"
        : "Deed Poll or sovereign gazette notification copy for substantial corrections.",
      language === "hi"
        ? "मोबाइल ओटीपी के मिलान द्वारा तत्काल डिजिलॉकर डेटा सत्यापन।"
        : "Instant digital validation of old fields via mobile OTP-linked DigiLocker dossier.",
    ];
    faqs = [
      {
        q:
          language === "hi"
            ? "क्या मैं दो पैन कार्ड या एक से अधिक पैन कार्ड रख सकता हूँ?"
            : "Can I hold multiple physical PAN cards legally?",
        a:
          language === "hi"
            ? "नहीं, आयकर अधिनियम की धारा 272B के तहत दो या अधिक पैन कार्ड रखना अवैध है। पकड़े जाने पर ₹10,000 का दंडात्मक जुर्माना लागू होगा।"
            : "No, possessing more than one PAN card is strictly illegal under Section 272B of the Income Tax Act, attracting a penalty of ₹10,000.",
      },
      {
        q:
          language === "hi"
            ? "ई-पैन (e-PAN) और नॉर्मल भौतिक पैन कार्ड में क्या अंतर है?"
            : "What is the difference between e-PAN and physical PAN card?",
        a:
          language === "hi"
            ? "दोनों समान रूप से मान्य हैं। ई-पैन तत्काल जारी होने वाला डिजिटल हस्ताक्षरित पीडीएफ है, जबकि भौतिक कार्ड डाक द्वारा गृह पते पर भेजा जाता है।"
            : "Both hold equal legal validity. e-PAN is an instant electronic PDF, whereas physical PAN is plastic-printed and delivered within 10 days.",
      },
      {
        q:
          language === "hi"
            ? "क्या पैन कार्ड बनवाने के लिए आधार कार्ड होना अनिवार्य है?"
            : "Is an Aadhaar Card mandatory for a PAN Card application?",
        a:
          language === "hi"
            ? "हाँ, आयकर नियमों के अनुसार नया पैन कार्ड बनाने अथवा इसे लिंक करने के लिए आपके पास एक वैध आधार संख्या होना आवश्यक है।"
            : "Yes, quoting a valid Aadhaar Number is strictly mandated for real-time digital e-KYC or standard PAN card processing.",
      },
    ];
  } else if (sId.includes("passport")) {
    agencyName = "Consular, Passport and Visa (CPV) Division, Ministry of External Affairs";
    agencyRole =
      "Federal regulatory authority managing international travel clearances, utilizing integrated Passport Seva Kendras (PSK) and Post Office Seva Kendras (POPSK).";
    address = "Patiala House Annexe, Tilak Marg, New Delhi - 110001";
    website = "https://passportindia.gov.in";
    helpline = "1800-258-1800";
    socialX = "@passportsevamea";
    eligibilityConditions = [
      language === "hi"
        ? "आवेदक अनिवार्य रूप से भारत संघ का संप्रभु नागरिक होना चाहिए।"
        : "Applicant must be a sovereign citizen of the Republic of India.",
      language === "hi"
        ? "आवेदक के विरुद्ध न्यायालय में कोई भी आपराधिक शिकायत लंबित या सक्रिय नहीं होनी चाहिए।"
        : "No pending criminal trials or active warrants on the applicant in any Indian court.",
      language === "hi"
        ? "पुलिस सत्यापन के समय वर्तमान पते पर निवास संबंधी न्यूनतम 1 वर्ष का साक्ष्य हो।"
        : "Min. 1-year residency trace proof at current location for external police verification.",
    ];
    updateDocuments = [
      language === "hi"
        ? "पुराने पासपोर्ट का मूल बुकलेट (Expired / Damaged Passport Booklet)।"
        : "Original physical expired or near-expiry passport booklet.",
      language === "hi"
        ? "पते के मिलान हेतु वर्तमान पते के साक्ष्य का नया राजपत्रित प्रमाण पत्र।"
        : "Primary address verification certificate matches reflecting the newly updated domicile.",
      language === "hi"
        ? "शैक्षणिक श्रेणी में परिवर्तन (Non-ECR status) हेतु मैट्रिक प्रमाणपत्र।"
        : "Matriculation / Graduation certificate for Non-ECR statutory category updates.",
    ];
    tatkalOption = {
      available: true,
      extraFee: 2000,
      time: "1-3 Working Days",
      description:
        "Tatkal Passport scheme permits accelerated production within 72 hours subject to clean central verification checks.",
    };
    faqs = [
      {
        q:
          language === "hi"
            ? "तत्काल पासपोर्ट (Tatkal Passport) योजना में पुलिस सत्यापन कब होता है?"
            : "When does police verification happen in the Tatkal scheme?",
        a:
          language === "hi"
            ? "तत्काल योजना के अंतर्गत नागरिक का पासपोर्ट पहले प्रिंट होकर डाक द्वारा भेज दिया जाता है, और पुलिस स्टेशन भौतिक सत्यापन बाद में करता है।"
            : "Under the expedited Tatkal passport scheme, the passport is issued first on a post-police verification basis and verified later.",
      },
      {
        q:
          language === "hi"
            ? "पासपोर्ट के क्षतिग्रस्त होने या खो जाने पर क्या कार्रवाई करें?"
            : "What is the procedure for a damaged or lost passport?",
        a:
          language === "hi"
            ? "आपको तुरंत स्थानीय पुलिस थाने में शिकायत दर्ज करानी चाहिए और पासपोर्ट सेवा पोर्टल पर 'Lost/Damaged Re-issue' श्रेणी में नया फॉर्म भरना होगा।"
            : "File a Police Complaint (FIR) immediately and apply for a 'Re-issue of Passport' under the lost/damaged category on the portal.",
      },
      {
        q:
          language === "hi"
            ? "क्या मैं अपने पुराने पासपोर्ट में ही नया पता बदलवा सकता हूँ?"
            : "Can I change my residential address on an existing passport?",
        a:
          language === "hi"
            ? "नहीं, इसके लिए आपको नए पते के साक्ष्य के साथ पासपोर्ट के 'पुनः जारी (Re-issue)' का आवेदन शुल्क भुगतान करके नया बुकलेट प्राप्त करना होगा।"
            : "No, you must undergo a complete passport re-issue application, submitting valid address credentials to print a new booklet.",
      },
    ];
  } else if (sId.includes("-caste") || sId.includes("caste-cert")) {
    agencyName = isStateService
      ? `Revenue & Social Justice Welfare, Government of ${matchedState.name}`
      : "State Directorate of Revenue, District Revenue Commissionerate";
    agencyRole =
      "Authorized district revenue administration validating historical ancestral community descent records for social welfare representation.";
    website = isStateService
      ? `https://edistrict.${matchedState.id}.gov.in`
      : "https://india.gov.in";
    eligibilityConditions = [
      language === "hi"
        ? `आवेदक मूल रूप से ${regionName} का निवासी होना चाहिए।`
        : `Applicant must be a native citizen residing permanently in ${regionName}.`,
      language === "hi"
        ? "आवेदक के परिवार का नाम राज्य या केंद्रीय आरक्षित सूची (SC/ST/OBC) में शामिल हो।"
        : "Family lineage must be actively listed in the state or central Scheduled reservation lists.",
      language === "hi"
        ? "पिछड़ा वर्ग (OBC नॉन-क्रीमी लेयर) प्रमाणपत्र के लिए पारिवारिक आय की सीमा ₹8 लाख से कम हो।"
        : "Annual household income must be strictly below ₹8 Lakhs for OBC Non-Creamy Layer certificates.",
    ];
  } else if (sId.includes("-income") || sId.includes("income-cert")) {
    agencyName = isStateService
      ? `Revenue Department & District Magistrate, Government of ${matchedState.name}`
      : "Municipal Revenue Board / Local Taluk Revenue Office";
    agencyRole =
      "Statutory district authority verifying physical land holding yields, wage structures, and retail income parameters of residents.";
    website = isStateService
      ? `https://edistrict.${matchedState.id}.gov.in`
      : "https://india.gov.in";
    eligibilityConditions = [
      language === "hi"
        ? `आवेदक ${regionName} क्षेत्र में वर्तमान में निवास कर रहा हो।`
        : `Applicant must be an active resident within the territory boundaries of ${regionName}.`,
      language === "hi"
        ? "परिवार के आय के सभी स्रोतों (कृषि, व्यापार, वेतन, पेंशन) का कुल योग घोषित हो।"
        : "Declaration of all combined wage channels (agricultural, investments, salaries).",
      language === "hi"
        ? "आय सत्यापन हेतु स्थानीय पटवारी या राजस्व निरीक्षक की जांच रिपोर्ट आवश्यक है।"
        : "Local Patwari/Tehsildar physical site and asset inquiry clearance.",
    ];
  } else if (
    sId.includes("-domicile") ||
    sId.includes("residence") ||
    sId.includes("domicile-cert")
  ) {
    agencyName = isStateService
      ? `Department of District Administration & Revenue, Government of ${matchedState.name}`
      : "Local Circle Executive Magistrate / Sub-Divisional Office";
    agencyRole =
      "State regulatory body validating long-term continuous residence of a citizen within regional state borders.";
    website = isStateService
      ? `https://edistrict.${matchedState.id}.gov.in`
      : "https://india.gov.in";
    eligibilityConditions = [
      language === "hi"
        ? `आवेदक ${regionName} में न्यूनतम 15 वर्षों से लगातार रह रहा हो (या वहां पैदा हुआ हो)।`
        : `Applicant must have resided continuously in ${regionName} for at least 15 years (or is an active native born citizen).`,
      language === "hi"
        ? "आवेदक की अपनी भूमि संपत्ति हो या राज्य के स्थानीय विद्यालय से निरंतर 10वीं/12वीं तक पढ़ाई की हो।"
        : "Owns agricultural/residential property or finished Grade 10/12 exams from active regional schools.",
      language === "hi"
        ? "आवेदक का नाम स्थानीय राज्य मतदाता सूची (Voter List) में पंजीकृत हो।"
        : "Electoral enrollment in the local municipal voter lists is required.",
    ];
  } else if (
    sId.includes("rto") ||
    sId.includes("driving") ||
    sId.includes("-dl") ||
    sId.includes("licence")
  ) {
    agencyName =
      "Ministry of Road Transport and Highways (MoRTH) & Regional Transport Officer (RTO)";
    agencyRole =
      "State Transport Authority enforcing national driving fitness, motor licensing standards, and smart-card permit issuance under the Motor Vehicles Act, 1988.";
    address = "SARATHI Central Database Hub, MoRTH, New Delhi";
    website = "https://parivahan.gov.in";
    helpline = "1033";
    socialX = "@morthindia";
    eligibilityConditions = [
      language === "hi"
        ? "गियर रहित वाहनों के लिए आयु न्यूनतम 16 वर्ष और अन्य वाणिज्यिक/परिवहन वाहनों के लिए न्यूनतम 20 वर्ष हो।"
        : "Ages 16+ for gearless small engines, 18+ for normal gears, and 20+ for heavy commercial transport licences.",
      language === "hi"
        ? "स्थायी ड्राइविंग लाइसेंस के आवेदन से पूर्व वैध शिक्षार्थी (Learner's Licence) पहचान पत्र होना अनिवार्य है।"
        : "Possession of a valid Learner's Licence for at least 30 active days prior to driving test scheduling.",
      language === "hi"
        ? "आवेदक को आरटीओ परिसर में प्रायोगिक ड्राइविंग टेस्ट को अनिवार्य रूप से उत्तीर्ण करना होगा।"
        : "Must successfully clear the live computerized and on-road driving test under RTO guidance.",
    ];
    updateDocuments = [
      language === "hi"
        ? "मूल समाप्त होने जा रहा (Expired) ड्राइविंग लाइसेंस पत्रक।"
        : "Original expired or active smart-card driving licence copy.",
      language === "hi"
        ? "चिकित्सीय उपयुक्तता हेतु फॉर्म 1A फिटनेस सर्टिफिकेट (40 वर्ष से अधिक आयु वालों के लिए)।"
        : "Medical fitness certificate on Form 1A certified by matching govt panel doctor (Mandatory for ages 40+).",
      language === "hi"
        ? "नाम या पते में बदलाव हेतु राजपत्र या मतदाता पहचान पत्र प्रमाण।"
        : "Gazette of India, marriage details, or Aadhaar for name modifications.",
    ];
  } else if (sId.includes("voter") || sId.includes("eci")) {
    agencyName = "Election Commission of India (ECI)";
    agencyRole =
      "Sovereign constitutional authority superintending, directing, and controlling national and state assembly elections, establishing voters database grids.";
    address = "Nirvachan Sadan, Ashoka Road, New Delhi - 110001";
    website = "https://voters.eci.gov.in";
    helpline = "1950";
    socialX = "@ECISVEEP";
    eligibilityConditions = [
      language === "hi"
        ? "आवेदक अनिवार्य रूप से भारत का नागरिक हो तथा आवेदन की तिथि तक आयु 18 वर्ष या अधिक हो।"
        : "Applicant must be an Indian citizen aged 18+ on the qualifying date.",
      language === "hi"
        ? "आवेदक अपने घोषित सामान्य निवास के मतदान केंद्र में पंजीकरण का हकदार है।"
        : "Applicant is eligible to enroll only at their primary ordinary place of residence.",
      language === "hi"
        ? "आवेदक कानूनन मानसिक रूप से अस्वस्थ या आपराधिक गतिविधि के कारण मतदान से वंचित नहीं होना चाहिए।"
        : "No statutory voter exclusions under electoral laws.",
    ];
    updateDocuments = [
      language === "hi"
        ? "मूल वोटर आईडी कार्ड (EPIC Card) की प्रति।"
        : "Copy of original voter identity card (EPIC number references).",
      language === "hi"
        ? "नए विधानसभा क्षेत्र में स्थानांतरण की पुष्टि हेतु निवास का नया मूल प्रमाण।"
        : "Valid residential occupancy proof for constituency migration cases (Form 8 routing).",
      language === "hi"
        ? "स्वयं की रंगीन पासपोर्ट फोटो (सुधार एवं नए कार्ड मुद्रण हेतु)।"
        : "Recent colored passport photograph.",
    ];
  } else if (sId.includes("ration") || sId.includes("pds")) {
    agencyName = isStateService
      ? `Department of Food, Civil Supplies & Consumer Protection, Government of ${matchedState.name}`
      : "National Public Distribution Directorate & State Civil Supplies Authority";
    agencyRole =
      "Government nodal board mapping household economic parameters to distribute subsidized essential commodities under National Food Security Act codes.";
    website = isStateService
      ? `https://edistrict.${matchedState.id}.gov.in`
      : "https://nfsa.gov.in";
    eligibilityConditions = [
      language === "hi"
        ? "परिवार के मुख्य आवेदक के रूप में परिवार की सबसे वरिष्ठ महिला (18+) का विवरण अनिवार्य है।"
        : "The eldest female member of the family (aged 18+) must ideally be registered as the Head of Household.",
      language === "hi"
        ? "सभी सदस्यों के आधार कार्ड मोबाइल नंबर और व्यक्तिगत खातों से लिंक होने चाहिए।"
        : "Aadhaar Card copy of every member proposed on the ration lists is mandatory.",
      language === "hi"
        ? "आवेदक परिवार के पास राज्य के भीतर कोई अन्य राशन कार्ड पंजीकृत नहीं होना चाहिए (दोहरा नामांकन प्रतिबंधित)।"
        : "Strict prohibition of dual enrollment. No prior card must be active in another town/location.",
    ];
    updateDocuments = [
      language === "hi"
        ? "परिवार में जन्म लिए नए शिशु का जन्म प्रमाण पत्र (नया नाम जोड़ने हेतु)।"
        : "Newborn birth certificate issued by municipal ward authorities (for family member additions).",
      language === "hi"
        ? "महिला सदस्य के विवाह के उपरांत नाम हटाने हेतु डिलीशन सर्टिफिकेट या ट्रांसफर आर्डर।"
        : "Official community deletion certificate of spouse from previous state family list (for marriage migrations).",
      language === "hi"
        ? "अधिकार संशोधन पत्रक (नए सदस्यों के बायोमेट्रिक्स सहमति)।"
        : "Updated biometric sync reference and Aadhaar linking certificates on PDS database.",
    ];
  } else if (isStateService) {
    agencyName = `Directorate of Citizen e-District Services, Government of ${matchedState.name}`;
    address = `State Nodal IT Headquarters, Capital Complex, ${matchedState.name}`;
    website = `https://edistrict.${matchedState.id}.gov.in`;
    helpline = "1800-" + (matchedState.id.length * 123 + 100);
  }

  if (
    sId.includes("-caste") ||
    sId.includes("caste-cert") ||
    sId.includes("-income") ||
    sId.includes("income-cert") ||
    sId.includes("-domicile") ||
    sId.includes("residence") ||
    sId.includes("domicile-cert")
  ) {
    faqs = [
      {
        q:
          language === "hi"
            ? "आय प्रमाणपत्र (Income Certificate) की वैधता अवधि कितनी होती है?"
            : "What is the validity period of an Income Certificate?",
        a:
          language === "hi"
            ? "सामान्यतः राज्य सरकार द्वारा जारी आय प्रमाणपत्र केवल उसी चालू वित्तीय वर्ष के लिए यानी 31 मार्च तक ही प्रशासनिक कार्यों में वैध माना जाता है।"
            : "An Income Certificate is generally valid only for the specific financial year in which it was issued (typically expiring on March 31st).",
      },
      {
        q:
          language === "hi"
            ? "क्या मैं एक साथ दो विभिन्न राज्यों के लिए मूल निवास प्रमाणपत्र बनवा सकता हूँ?"
            : "Can I apply for a Domicile Certificate in two different states?",
        a:
          language === "hi"
            ? "नहीं, कानूनी रूप से आप एक ही समय में केवल एक राज्य के मूल निवासी बन सकते हैं। दो या अधिक राज्यों में मूल निवास दर्ज करना कानूनी अपराध है।"
            : "No, you can only hold a Domicile/Residence certificate for one state at a time. Multi-state residency claims invite legal penalty.",
      },
      {
        q:
          language === "hi"
            ? "क्या जाति प्रमाणपत्र (Caste Certificate) को समय-समय पर नवीनीकृत करना पड़ता है?"
            : "Does a Caste Certificate require periodic renewal?",
        a:
          language === "hi"
            ? "अनुसूचित जाति (SC) और जनजाति (ST) प्रमाणपत्रों की वैधता आजीवन होती है। हालांकि, OBC नॉन-क्रीमी लेयर के लिए आय सीमा अनुसार वार्षिक नवीनीकरण आवश्यक है।"
            : "Caste certificates for SC/ST are typically valid for life. However, OBC Non-Creamy Layer certificates require annual income updates.",
      },
    ];
  } else if (
    sId.includes("rto") ||
    sId.includes("driving") ||
    sId.includes("-dl") ||
    sId.includes("licence")
  ) {
    faqs = [
      {
        q:
          language === "hi"
            ? "क्या राज्य द्वारा जारी ड्राइविंग लाइसेंस पूरे भारत में मान्य होता है?"
            : "Is a state-issued driving license valid all over India?",
        a:
          language === "hi"
            ? "हाँ, मोटर वाहन अधिनियम 1988 के तहत भारत के किसी भी क्षेत्रीय परिवहन कार्यालय (RTO) द्वारा जारी स्थायी लाइसेंस पूरे भारत क्षेत्र में मान्य है।"
            : "Yes, under the Motor Vehicles Act 1988, a permanent driving license issued by any authorized regional RTO is valid across India.",
      },
      {
        q:
          language === "hi"
            ? "स्थायी ड्राइविंग लाइसेंस (Permanent DL) की कुल वैधता कितनी होती है?"
            : "What is the physical validity of a permanent driving license?",
        a:
          language === "hi"
            ? "गैर-परिवहन (निजी) वाहनों के लिए यह लाइसेंस 20 वर्ष या व्यक्ति की आयु 40 वर्ष होने (जो भी पहले हो) तक ही मान्य होता है।"
            : "For private non-transport vehicles, it is valid for 20 years from issuance or until the driver reaches 40 years of age, whichever is earlier.",
      },
      {
        q:
          language === "hi"
            ? "यदि लर्निंग लाइसेंस की अवधि 6 महीने समाप्त हो जाए तो क्या होगा?"
            : "What happens if my 6-month Learner's License expires?",
        a:
          language === "hi"
            ? "लर्निंग लाइसेंस रीन्यू नहीं हो सकता। समय समाप्त होने के बाद आपको शुरुआत से ऑनलाइन प्रक्रिया कर नया लर्निंग लाइसेंस स्लॉट निकालना होगा।"
            : "A Learner's License cannot be renewed. If it expires, you must apply for a fresh Learner's License from the beginning.",
      },
    ];
  } else if (sId.includes("ration") || sId.includes("pds")) {
    faqs = [
      {
        q:
          language === "hi"
            ? "क्या परिवार के सदस्य का नाम एक ही समय पर दो अलग राशन कार्डों में हो सकता है?"
            : "Can a member be listed on two ration cards simultaneously?",
        a:
          language === "hi"
            ? "नहीं, यह सार्वजनिक वितरण प्रणाली (PDS) नियमों के तहत गैर-कानूनी है। नया नाम जोड़ने से पहले पुराने पते/कार्ड से नाम हटाने का प्रमाण देना होगा।"
            : "No, dual enrollment is strictly prohibited. You must obtain a Deletion Certificate from the current card before adding to another.",
      },
      {
        q:
          language === "hi"
            ? "क्या राशन कार्ड में परिवार का मुखिया केवल महिला सदस्य ही हो सकती है?"
            : "Is it mandatory for the head of household to be a woman?",
        a:
          language === "hi"
            ? "हाँ, राष्ट्रीय खाद्य सुरक्षा अधिनियम (NFSA) के अंतर्गत महिलाओं के सशक्तिकरण हेतु परिवार की सबसे वरिष्ठ महिला (18+) को मुखिया बनाया जाता है।"
            : "Yes, under the National Food Security Act (NFSA), the eldest female (aged 18+) is legally designated as the Head of Household.",
      },
      {
        q:
          language === "hi"
            ? "क्या मैं भारत के किसी भी राज्य में इस राशन कार्ड से अनाज ले सकता हूँ?"
            : "Can I procure food grains in other states under One Nation One Ration Card?",
        a:
          language === "hi"
            ? "हाँ, भारत सरकार की 'वन नेशन वन राशन कार्ड' योजना के तहत आप उचित मूल्य की किसी भी राशन दुकान से बायोमेट्रिक्स का मिलान कर राशन उठा सकते हैं।"
            : "Yes, under the nationwide 'One Nation One Ration Card' system, citizens can withdraw entitled grains from any fair price shop in India.",
      },
    ];
  }

  let designatedOffice = {
    en: "Local Tehsildar / Block Development Officer Desk (Sub-Divisional District Administration)",
    hi: "स्थानीय तहसीलदार / ब्लॉक विकास अधिकारी डेस्क (अनुविभागीय जिला प्रशासन)",
  };
  let feesNotes = {
    en: "₹15-₹65 standard state portal processing fee.",
    hi: "₹15-₹65 मानक राज्य पोर्टल प्रसंस्करण सेवा शुल्क।",
  };
  let stepByStep = {
    en: [
      "Access Official Portal: Click on your resident state's official digital directory or e-District service desk.",
      "Identify Specific Service: Filter and select the exact application category and enter your demographic profile.",
      "Upload Support Criteria: Attach scanned PDF or JPEG proofs of target address, name, and background references.",
      "Verify Demographics: Provide Aadhaar-linked OTP authentication to establish instant biometric and e-KYC credentials.",
      "Processing & Dispatch: Regional administrative officers verify files and signed-off certificate is dispatched to your portal.",
    ],
    hi: [
      "आधिकारिक पोर्टल पर जाएं: अपने मूल राज्य के आधिकारिक डिजिटल डायरेक्टरी अथवा ई-डिस्ट्रिक्ट सर्विस डेस्क लिंक पर क्लिक करें।",
      "विशिष्ट सेवा का चयन करें: सूची में से आवश्यक सेवा श्रेणी चुनें और अपना सामान्य जनसांख्यिकी विवरण दर्ज करें।",
      "सक्षम दस्तावेज संलग्न करें: पते, नाम तथा अन्य आवश्यक योग्यता मानदंडों के पीडीएफ या जेपीईजी प्रारूप में दस्तावेज अपलोड करें।",
      "ई-केवाईसी पुष्टि करें: आधार से लिंक मोबाइल पर प्राप्त ओटीपी का मिलान कर ऑनलाइन तत्काल बायोमेट्रिक क्रेडेंशियल सत्यापित करें।",
      "सत्यापन व वितरण: क्षेत्रीय संबंधित प्रशासनिक अधिकारी आपकी फाइलों की भौतिक या डिजिटल जांच कर क्रेडेंशियल जारी करते हैं।",
    ],
  };
  let externalLinks =
    isStateService && matchedState
      ? [
          {
            label: `${matchedState.name} e-District Portal`,
            url: `https://edistrict.${matchedState.id}.gov.in`,
          },
          { label: "National Government Services India", url: "https://services.india.gov.in" },
        ]
      : [
          { label: "National Government Services India", url: "https://services.india.gov.in" },
          { label: "Digital India Single-Sign-On Platform", url: "https://www.india.gov.in" },
        ];

  if (sId.includes("uidai") || sId.includes("aadhaar")) {
    designatedOffice = {
      en: "Authorized Aadhaar Seva Kendra (ASK) / Permanent Enrollment Center",
      hi: "अधिकृत आधार सेवा केंद्र (ASK) / स्थायी नामांकन केंद्र",
    };
    feesNotes = {
      en: "₹50 for demographic updates, ₹100 for biometric updates. Fresh enrollment is completely free.",
      hi: "जनसांख्यिकी सुधार हेतु ₹50, बायोमेट्रिक अपडेट हेतु ₹100। नया नामांकन पूर्णतः निःशुल्क है।",
    };
    stepByStep = {
      en: [
        "Book Slot or Visit Center: Schedule an appointment online on the UIDAI portal or visit the nearest permanent enrollment desk directly.",
        "Submit Enrollment Form: Fill the demographic info correction sheet, attaching valid original address evidence.",
        "Biometric Validation: Authenticate using live fingerprints, high-definition iris scan, and fresh passport photo capture.",
        "Acknowledgment Receipt: Obtain an EID acknowledgment slip containing your 14-digit update reference code.",
        "UIDAI Database Update: System verifies the request against back-end security tables and dispatches updated card within 15-30 days.",
      ],
      hi: [
        "स्लॉट बुक करें अथवा केंद्र जाएं: यूआईडीएआई (UIDAI) पोर्टल पर ऑनलाइन समय आरक्षित करें या सीधे नजदीकी आधार केंद्र पर जाएं।",
        "आवेदन प्रपत्र जमा करें: आवश्यक सुधार विवरण भरकर मूल दस्तावेज पत्राचारों (वोटर कार्ड, राशन कार्ड आदि) के साथ जमा करें।",
        "बायोमेट्रिक प्रमाणीकरण: फिंगरप्रिंट, आईरिस (आंखों) का स्कैन और ताजा वेबकैम फोटो कैप्चर करवाएं।",
        "पावती पर्ची (Aadhaar Slip): 14-अंकीय अपडेट संदर्भ कोड (URN) अंकित पावती रसीद प्राप्त करें।",
        "सिस्टम सत्यापन: यूआईडीएआई डेटाबेस द्वारा आंतरिक समीक्षा संपन्न होने के उपरांत 15-30 दिनों के भीतर नया आधार कार्ड पंजीकृत पते पर भेज दिया जाता है।",
      ],
    };
    externalLinks = [
      { label: "UIDAI Appointment Booking", url: "https://appointments.uidai.gov.in" },
      { label: "UIDAI MyAadhaar Portal", url: "https://myaadhaar.uidai.gov.in" },
    ];
  } else if (sId.includes("pan") || sId.includes("nsdl")) {
    designatedOffice = {
      en: "NSDL / Protean eGov Technologies or UTITSL authorized centers",
      hi: "एनएसडीएल (NSDL / Protean) या यूटीआईआईटीएसएल (UTITSL) अधिकृत पैन सुविधा केंद्र",
    };
    feesNotes = {
      en: "₹110 standard government charge for physical dispatch inside India.",
      hi: "भारतीय पते पर भौतिक कार्ड डिलीवरी के लिए ₹110 मानक सरकारी सेवा शुल्क।",
    };
    stepByStep = {
      en: [
        "Select Application Type: Choose Form 49A for fresh citizens or correction form for existing card updates.",
        "Demographic Matching: Link your 12-digit Aadhaar Card, spelling must exactly match Aadhaar records.",
        "Direct Online Payment: Pay the standard regulatory processing fee of ₹110 via credit card/UPI/net-banking.",
        "E-Sign E-KYC: Complete instant digital authentication using security OTP sent to Aadhaar-registered mobile number.",
        "Alphanumeric Generation: Income Tax Dept issues official 10-char PAN in 3-5 days. Physical card delivered in 10 days.",
      ],
      hi: [
        "आवेदन श्रेणी चुनें: नए आवेदकों के लिए फॉर्म 49A अथवा मौजूदा कार्ड सुधार हेतु 'Pan Correction Form' चुनें।",
        "नाम और वर्तनी मिलान: आधार कार्ड संख्या दर्ज करें, याद रहे कि नाम और जन्मतिथि आधार डेटा से बिल्कुल मेल खानी चाहिए।",
        "शुल्क भुगतान: क्रेडिट कार्ड, डेबिट कार्ड या यूपीआई के माध्यम से ₹110 का आवश्यक सरकारी शुल्क भरें।",
        "डिजिटल ई-हस्ताक्षर (e-Sign): आधार से पंजीकृत मोबाइल नंबर पर आए सुरक्षित ओटीपी का मिलान कर ऑनलाइन ई-केवाईसी प्रक्रिया पूर्ण करें।",
        "अल्फा-न्यूमेरिक आवंटन: आयकर विभाग द्वारा 3-5 दिनों में वर्चुअल ई-पैन जारी कर दिया जाता है तथा 10 दिनों में भौतिक कार्ड घर पहुंचता है।",
      ],
    };
    externalLinks = [
      {
        label: "NSDL Online PAN Application",
        url: "https://www.onlineservices.nsdl.com/paam/endUserRegisterWithSSO.html",
      },
      { label: "UTITSL PAN Portal", url: "https://www.pan.utiitsl.com" },
    ];
  } else if (sId.includes("passport")) {
    designatedOffice = {
      en: "Regional Passport Office (RPO) / Passport Seva Kendra (PSK) desk",
      hi: "क्षेत्रीय पासपोर्ट कार्यालय (RPO) / पासपोर्ट सेवा केंद्र (PSK)",
    };
    feesNotes = {
      en: "₹1,505 for normal application, ₹3,500 under expedited Tatkal scheme.",
      hi: "सामान्य आवेदन के लिए ₹1,505 तथा तत्काल (Tatkal Scheme) के तहत ₹3,500।",
    };
    stepByStep = {
      en: [
        "Register on Passport Seva: Complete online profile registration on CPV portal, detailing state and district of residence.",
        "Complete Form & Pay: Submit details of parentage, siblings, and age, then pay fees to generate appointment booking.",
        "Visit PSK Desk: Present original files (DOB, address proofs, qualifications) at the designated PSK.",
        "Police Verification: Local station authorities visit residency address to establish citizenship and clean criminal record.",
        "Sovereign Dispatch: Upon clearance from SP/Security nodal unit, the printing division dispatches passport via speed-post.",
      ],
      hi: [
        "पासपोर्ट सेवा पर ऑनलाइन पंजीकरण: CPV MEA आधिकारिक पोर्टल पर पंजीकरण कर नया लॉगिन क्रेडेंशियल बनाएं।",
        "शुल्क और नियुक्त स्लॉट: पारिवारिक संबंध, शैक्षणिक योग्यता भरकर सुरक्षा शुल्क भुगतान करें और अप्वाइंटमेंट रसीद प्रिंट करें।",
        "पासपोर्ट सेवा केंद्र (PSK) पर व्यक्तिगत समीक्षा: चुने गए समय पर मूल प्रमाणपत्रों के साथ केंद्र जाकर बायोमेट्रिक्स और दस्तावेज सत्यापित करवाएं।",
        "आरक्षी सत्यापन (Police Verification): स्थानीय पुलिस थाना अधिकारी पते की सत्यता व आपराधिक इतिहास की भौतिक जांच करके रिपोर्ट सबमिट करते हैं।",
        "सुरक्षित प्रेषण: पुलिस और सुरक्षा विंग द्वारा हरी झंडी मिलने के बाद, पासपोर्ट मुद्रण संकाय द्वारा स्पीड पोस्ट द्वारा दस्तावेज घर भेजा जाता है।",
      ],
    };
    externalLinks = [{ label: "Passport Seva Portal", url: "https://www.passportindia.gov.in" }];
  } else if (
    sId.includes("rto") ||
    sId.includes("driving") ||
    sId.includes("-dl") ||
    sId.includes("licence")
  ) {
    designatedOffice = {
      en: "Regional Transport Office (RTO) licensing branch",
      hi: "क्षेत्रीय परिवहन कार्यालय (RTO) लाइसेंसिंग शाखा",
    };
    feesNotes = {
      en: "₹250 learner license fee, ₹500 standard smart-card permanent driving license test fee.",
      hi: "लर्निंग लाइसेंस शुल्क ₹250, भौतिक स्मार्ट-कार्ड डीएल टेस्ट और वितरण हेतु ₹500 शुल्क।",
    };
    stepByStep = {
      en: [
        "Online Learner's License: Register on Sarathi, pass the simulated traffic signals theory exam, and print the LL permit.",
        "Practical Training Period: Practice driving on public roads for at least 30 mandatory calendar days under supervisor sign-off.",
        "Book RTO Test Slot: Select an available date on the Parivahan RTO schedule tracker for on-road tests.",
        "Clear Driving Evaluation: Navigate the designated test track (like an '8' or 'H' layout) in front of the Motor Vehicles Inspector.",
        "Smart-Card Issuance: RTO issues the official digital smart-card DL, loaded instantly on central Sarathi servers.",
      ],
      hi: [
        "लर्नर लाइसेंस प्रक्रिया: सारथी (Sarathi) पोर्टल पर रजिस्टर करें, यातायात संकेत ऑनलाइन लिखित परीक्षा उत्तीर्ण कर 6 महीने का शिक्षार्थी परमिट प्रिंट करें।",
        "प्रायोगिक अभ्यास काल: कानूनन कम से कम 30 दिनों तक कार/मोटरसाइकिल पर लर्निंग चिन्ह लगाकर मुख्य चालक की उपस्थिति में अभ्यास करें।",
        "इंसाइटर वाहन टेस्ट स्लॉट बुकिंग: परिवहन कार्यालय (RTO) की वेबसाइट पर परमानेंट ड्राइविंग लाइसेंस परीक्षण शुल्क भरकर स्लॉट चुनें।",
        "ड्राइविंग परीक्षण उत्तीर्ण करें: मोटर वाहन निरीक्षक (MVI) के समक्ष आरटीओ ट्रैक (जैसी '8' आकार या 'H' ट्रैक) पर वाहन चलाकर टेस्ट पास करें।",
        "स्मार्ट-कार्ड वितरण: परीक्षण क्लियर होने के उपरांत आरटीओ अधिकारी द्वारा डिजिटल हस्ताक्षरित स्मार्ट कार्ड डीएल जारी किया जाता है।",
      ],
    };
    externalLinks = [
      { label: "Parivahan Sarathi Licensing", url: "https://sarathi.parivahan.gov.in" },
    ];
  } else if (sId.includes("voter") || sId.includes("eci")) {
    designatedOffice = {
      en: "Local Block Booth Level Officer (BLO) / Electoral Registration Officer (ERO)",
      hi: "स्थानीय बूथ स्तर के अधिकारी (BLO) / निर्वाचक पंजीकरण अधिकारी (ERO)",
    };
    feesNotes = {
      en: "100% Free of Cost. No charges are billed for voter enrollment or address shift.",
      hi: "पूर्णतः निःशुल्क। मतदाता पंजीकरण या स्थानांतरण प्रक्रिया हेतु कोई शुल्क देय नहीं है।",
    };
    stepByStep = {
      en: [
        "Fill ECI Form 6: Register on Voters portal and fill Form 6 for fresh registration (or Form 8 for name/address changes).",
        "Upload Support Files: Attach scanned color passport photo, proof of age (18+), and municipal residence proof.",
        "Electoral verification: The request is routed to your polling booth's designated Booth Level Officer (BLO) for physical verification.",
        "Electoral Roll Enlistment: Upon BLO approval, your name is published in the active regional Assembly Electoral Roll constituency.",
        "EPIC Card Print: ECI prints the highly secure holographic Voter Identity card and dispatches it via Post Office within 30 days.",
      ],
      hi: [
        "निर्वाचन प्रपत्र 6 भरें: वोटर्स पोर्टल पर लॉगिन करें। नए पंजीकरण के लिए फॉर्म 6 चुनें (अथवा सुधार/स्थानांतरण के लिए फॉर्म 8 चुनें)।",
        "दस्तावेज अपलोड: ताजा रंगीन पासपोर्ट फोटो, आयु का प्रमाण (18 वर्ष पूरा होने का आधार कार्ड) तथा निवास स्थान का साक्ष्य अपलोड करें।",
        "आधिकारिक समीक्षा (BLO Verification): आपका आवेदन संबंधित बूथ लेवल अधिकारी (BLO) को भौतिक निवास स्थल सत्यापन हेतु भेजा जाता है।",
        "मतदाता सूची में प्रकाशन: भौतिक पुष्टि होने पर निर्वाचक पंजीकरण अधिकारी विधानसभा क्षेत्र की आधिकारिक सूची में आपका नाम प्रकाशित करते हैं।",
        "EPIC सुरक्षा कार्ड मुद्रण: भारत निर्वाचन आयोग (ECI) द्वारा नया डिजिटल सुरक्षा होलोग्राम से लैस वोटर आईडी कार्ड डाक द्वारा डिलीवर किया जाता है।",
      ],
    };
    externalLinks = [{ label: "ECI Voters Service Portal", url: "https://voters.eci.gov.in" }];
  } else if (sId.includes("ration") || sId.includes("pds")) {
    designatedOffice = {
      en: "Office of District Food and Civil Supplies / Local Ration Supply Inspector Desk",
      hi: "जिला खाद्य एवं नागरिक आपूर्ति कार्यालय / स्थानीय राशन आपूर्ति निरीक्षक डेस्क",
    };
    feesNotes = {
      en: "₹20 processing charge. Biometric updating or name deletion is free.",
      hi: "₹20 प्रसंस्करण शुल्क। परिवार के सदस्यों का बायोमेट्रिक सीडिंग या नाम विलोपन पूर्णतः निःशुल्क है।",
    };
    stepByStep = {
      en: [
        "Collect Family Documents: Compile Aadhaar cards of each sibling, child, and family head with linked active mobile lines.",
        "Attach Income Classification Proof: Secure an income bracket certificate (APL, BPL, or Antyodaya Category) from the Circle Desk.",
        "Submit National PDS Portal: Lodge electronic Form-A on your resident State Food and Supplies e-District dashboard.",
        "PDS Inspector Audit: Supply officers inspect household structures and verify cooking gas connections to prevent double allotments.",
        "Fair Price Shop Linking: Food Card is signed, printed, and linked to your local neighborhood Fair Price Shop (Ration Dealer).",
      ],
      hi: [
        "पारिवारिक प्रमाण पत्र एकत्र करें: परिवार के सभी सदस्यों के आधार कार्ड की प्रतियां तथा बैंक खाता विवरण संकलित करें।",
        "श्रेणी वर्गीकरण प्रमाण: सर्कल कार्यालय से परिवार की सत्यापित श्रेणी (APL, BPL अत्यंत गरीब परिवार या अंत्योदय) का आय प्रमाण जोड़ें।",
        "नागरिक आपूर्ति पोर्टल आवेदन: राज्य खाद्य एवं नागरिक आपूर्ति अनुभाग के पोर्टल पर अथवा नजदीकी जन सेवा केंद्र (CSC) में जाकर राशन प्रपत्र भरें।",
        "आपूर्ति निरीक्षक सत्यापन: रसद विभाग के निरीक्षक कोटे के दुरुपयोग और दोहरे आवंटन को रोकने के लिए रसोई गैस कनेक्शन जांच करते हैं।",
        "डिपो (Fair Price Shop) आवंटन: अनुमोदन मिलने पर परिवार का डिजिटल राशन कार्ड जनरेट कर नजदीकी उचित दर सरकारी डिपो डीलर से लिंक कर दिया जाता है।",
      ],
    };
    externalLinks = [{ label: "National Food Security Portal", url: "https://nfsa.gov.in" }];
  } else if (sId.includes("abha") || sId.includes("health") || sId.includes("pmjay")) {
    designatedOffice = {
      en: "National Health Authority (NHA) / District Hospital / Public Health Center (PHC)",
      hi: "राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA) / जिला सरकारी अस्पताल / प्राथमिक स्वास्थ्य केंद्र (PHC)",
    };
    feesNotes = {
      en: "100% Free of Cost. No hidden charges apply for generating or printing ABHA Cards.",
      hi: "पूर्णतः निःशुल्क। आभा स्वास्थ्य कार्ड बनाने या डिजिटल मुद्रण के लिए कोई शुल्क नहीं लिया जाता है।",
    };
    stepByStep = {
      en: [
        "Enter Aadhaar credentials: Log into the National Health Account registration portal and input your 12-digit UIDAI identity.",
        "Aadhaar OTP verification: Receive a digital OTP on the active mobile number linked with your biometric profile.",
        "Verify Demographics: National Health Authority retrieves your name, DOB, and photo directly from secure UIDAI registries.",
        "Assign Health Address: Set up your customizable clinical health email address (like name@abdm) for hospital records sync.",
        "Instant Card Download: Download your unified 14-digit ABHA Card loaded with barcode security stamps.",
      ],
      hi: [
        "आधार संख्या प्रविष्टि: राष्ट्रीय आभा स्वास्थ्य पंजीकरण अनुभाग में लॉगिन करें और अपनी 12-अंकीय आधार संख्या दर्ज करें।",
        "ओटीपी सत्यापन: आधार डेटाबेस में पंजीकृत आपके सक्रिय मोबाइल नंबर पर प्राप्त वन-टाइम पासवर्ड (OTP) दर्ज करें।",
        "जनसांख्यिकी पुष्टीकरण: नेशनल हेल्थ अथॉरिटी सीधे सुरक्षित यूआईडीएआई डेटाबेस से आपका नाम, जन्मतिथि और फोटो प्राप्त कर प्रदर्शित करती है।",
        "हेल्थ हैंडल निर्मित करें: अस्पतालों के बीच पर्चियां साझा करने हेतु अपना कस्टमाइज्ड डिजिटल स्वास्थ्य पता (जैसे name@abdm) सेट करें।",
        "तत्काल कार्ड डाउनलोड: 14-अंकीय बारकोड से सुरक्षित डिजिटल एबीएचए (ABHA) स्वास्थ्य कार्ड को तत्काल डाउनलोड करें।",
      ],
    };
    externalLinks = [
      { label: "ABDM ABHA Portal", url: "https://abha.abdm.gov.in" },
      { label: "AB-PMJAY Beneficiary Portal", url: "https://beneficiary.nha.gov.in" },
    ];
  } else if (sId.includes("eshram") || sId.includes("workers") || sId.includes("mole-eshram")) {
    designatedOffice = {
      en: "Ministry of Labour & Employment / Nearest Common Service Center (CSC) kiosk",
      hi: "श्रम एवं रोजगार मंत्रालय / नजदीकी प्रज्ञा एवं जन सेवा केंद्र (CSC)",
    };
    feesNotes = {
      en: "100% Free of Cost. Official service fee is zero for unorganized workers registration.",
      hi: "पूर्णतः निःशुल्क। असंगठित कामगारों के राष्ट्रीय ई-श्रम पंजीकरण के लिए सरकार कोई शुल्क नहीं लेती है।",
    };
    stepByStep = {
      en: [
        "Verify Aadhaar with Mobile OTP: Provide UIDAI identity and authenticate using security SMS pin verification.",
        "Profile Setup: Input primary occupation details (e.g. brick kiln, loader, courier driver, farmer) with income scales.",
        "Input Bank Account (IFSC): Set up Direct Benefit Transfer mapping by attaching your secure bank account number and IFSC.",
        "Verify Nominee Details: Fill nominee details (spouse/child) to secure central accidental death benefits (Pramaan Cover).",
        "Download UAN Card: Instantly generate and print your 12-digit Universal Account Number (UAN) e-Shram card.",
      ],
      hi: [
        "आधार और मोबाइल मिलान: श्रम पंजीकरण डेस्क पर आधार संख्या भरें और सक्रिय मोबाइल पर प्राप्त गोपनीय एसएमएस कोड सत्यापित करें।",
        "व्यक्तिगत और कार्य विवरण: अपनी प्राथमिक आजीविका (जैसे निर्माण कार्य, कृषि मजदूर, रेहड़ी-पटरी विक्रेता, घरेलू कामगार) चुनें।",
        "डीबीटी बैंक सब्सिडी खाता (IFSC): भविष्य में आपातकालीन आपदा सहायता भत्ता सीधे प्राप्त करने के लिए अपना सही बैंक खाता विवरण भरें।",
        "नॉमिनी मनोनयन प्रविष्टि: दुर्घटना मृत्यु सुरक्षा कवर सुनिश्चित करने के लिए अपने परिवार के नामांकित सदस्य (पति/पत्नी/संतान) का नाम भरें।",
        "UAN कार्ड डाउनलोड: राष्ट्रीय कामगार डेटाबेस में पंजीकरण होते ही आपका 12-अंकीय यूनिवर्सल अकाउंट नंबर (UAN) ई-श्रम कार्ड तत्काल तैयार हो जाता है।",
      ],
    };
    externalLinks = [{ label: "e-Shram Official Registration", url: "https://eshram.gov.in" }];
  }

  let matchingWizardDoc = null;
  if (
    sId.includes("domicile") ||
    sId.includes("residence") ||
    sId.includes("niwas") ||
    sId.includes("निवास")
  ) {
    matchingWizardDoc = DOCUMENTS_REGISTRY.find((d) => d.id === "domicile");
  } else if (sId.includes("caste") || sId.includes("social") || sId.includes("जाति")) {
    matchingWizardDoc = DOCUMENTS_REGISTRY.find((d) => d.id === "caste-certificate");
  } else if (sId.includes("income") || sId.includes("revenue-income") || sId.includes("आय")) {
    matchingWizardDoc = DOCUMENTS_REGISTRY.find((d) => d.id === "income-certificate");
  } else if (sId.includes("ews") || sId.includes("आर्थिक")) {
    matchingWizardDoc = DOCUMENTS_REGISTRY.find((d) => d.id === "ews-certificate");
  }

  if (matchingWizardDoc) {
    designatedOffice = matchingWizardDoc.designatedOffice;
    feesNotes = matchingWizardDoc.fees.notes;
    stepByStep = matchingWizardDoc.stepByStep;

    const mergedLinks = [...matchingWizardDoc.externalLinks];
    if (isStateService && matchedState) {
      const stateHasAlready = mergedLinks.some(
        (l) =>
          l.label.toLowerCase().includes(matchedState.name.toLowerCase()) ||
          l.url.includes(matchedState.id),
      );
      if (!stateHasAlready) {
        mergedLinks.unshift({
          label: `${matchedState.name} e-District Portal`,
          url: `https://edistrict.${matchedState.id}.gov.in`,
        });
      }
    }
    externalLinks = mergedLinks;
  }

  return {
    agencyName,
    agencyRole,
    address,
    website,
    helpline,
    socialX,
    socialTelegram,
    eligibilityConditions,
    updateDocuments,
    tatkalOption,
    isStateService,
    matchedState,
    regionName,
    designatedOffice,
    feesNotes,
    stepByStep,
    externalLinks,
    faqs,
  };
}
