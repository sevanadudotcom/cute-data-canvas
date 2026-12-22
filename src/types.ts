export interface ESevaService {
  id: string;
  title: string;
  department: string;
  description: string;
  category: "IDENTITY" | "FINANCE" | "HEALTH" | "LABOUR" | "LAND" | "WELFARE" | "AGRICULTURE" | "EDUCATION";
  processingTime: string;
  fees: number;
  documentsRequired: string[];
  launchUrlName?: string;
  /** Service name in the jurisdiction's official local language */
  localTitle?: string;
  /** Language code + label for localTitle, e.g. { code: "ta", label: "தமிழ்" } */
  localLanguage?: { code: string; label: string; nativeLabel: string };
  /** Jurisdiction (state/UT) id, empty for central services */
  jurisdictionId?: string;
  /** Official portal + helpline details */
  contact?: {
    portalName: string;
    website: string;
    helpline: string;
    verified: boolean;
  };
}


export interface GrievanceRecord {
  id: string;
  department: string;
  serviceAffected: string;
  refNumber: string; // Grievance Reference Number (like CPGRAMS style)
  subject: string;
  description: string;
  stateOfGrievance: string;
  status: "LODGED" | "ASSIGNED" | "UNDER_INVESTIGATION" | "RESOLVED";
  dateFiled: string;
  officialReply?: string;
  replyDate?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  sources?: { title: string; url: string }[];
}
