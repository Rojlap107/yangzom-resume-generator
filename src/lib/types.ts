export type RoleType =
  | "ba_da"
  | "admin"
  | "it_tech"
  | "customer_service"
  | "accounting"
  | "data_entry";

export interface JDAnalysis {
  jobTitle: string;
  companyName: string;
  roleType: RoleType;
  requiredSkills: string[];
  preferredSkills: string[];
  matchedSkills: string[];
  keyExpectations: string[];
  toneKeywords: string[];
  locationInfo: string;
  salaryRange: string | null;
  rawText: string;
}

export interface ResumeContact {
  name: string;
  location: string;
  phone: string;
  email: string;
  github: string;
}

export interface ResumeExperience {
  id: string;
  company: string;
  role: string;
  location: string;
  dateRange: string;
  bullets: string[];
}

export interface ResumeProject {
  id: string;
  title: string;
  description: string;
  technologies: string[];
}

export interface ResumeEducation {
  id: string;
  degree: string;
  institution: string;
  year: string;
  gpa?: string;
}

export interface ResumeCertification {
  id: string;
  name: string;
}

export interface ResumeSkills {
  databases: string[];
  programming: string[];
  visualisation: string[];
  tools: string[];
  softSkills: string[];
}

export interface ResumeData {
  contact: ResumeContact;
  profileSummary: string;
  skills: ResumeSkills;
  experience: ResumeExperience[];
  keyProjects: ResumeProject[];
  education: ResumeEducation[];
  certifications: ResumeCertification[];
}

export interface CoverLetterData {
  date: string;
  recipientLine: string;
  openingParagraph: string;
  experienceParagraph: string;
  skillsParagraph: string;
  closingParagraph: string;
  signOff: string;
  senderName: string;
  senderContact: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  documentType: "resume" | "cover_letter";
}

export interface SavedDocumentPair {
  id: string;
  createdAt: string;
  updatedAt: string;
  companyName: string;
  jobTitle: string;
  roleType: RoleType;
  jdAnalysis: JDAnalysis;
  resumeData: ResumeData;
  coverLetterData: CoverLetterData | null;
  chatHistory: ChatMessage[];
}

export interface DocumentIndexEntry {
  id: string;
  companyName: string;
  jobTitle: string;
  roleType: RoleType;
  createdAt: string;
  updatedAt: string;
}

export type WorkspaceStep =
  | "analyzing"
  | "resume_editing"
  | "cover_letter_editing"
  | "complete";
