export type UserRole = 'super_admin' | 'hr_admin' | 'selection_committee' | 'applicant';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  institute?: string;
  phone?: string;
  status: 'Active' | 'Inactive';
  createdAt: string;
  lastLogin?: string;
  // TODO(backend): replace with a real password hash + verification issued server-side.
  passwordHash?: string;
  emailVerified?: boolean;
  verificationCode?: string;
  isGuest?: boolean;
  // Optional candidate master-profile fields (persisted from ProfilePage).
  dob?: string;
  gender?: string;
  nationality?: string;
  currentAddress?: string;
  permanentAddress?: string;
  skills?: string[];
}

export type JobCategory = 'Teaching' | 'Non-Teaching';
export type JobStatus = 'Draft' | 'Published' | 'Closed' | 'Archived';
export type EmploymentType = 'Full-time' | 'Part-time' | 'Contract' | 'Adjunct' | 'Visiting';

export interface Job {
  id: string;
  referenceNumber: string;
  title: string;
  category: JobCategory;
  institute: string;
  department: string;
  employmentType: EmploymentType;
  location: string;
  positions: number;
  deadline: string; // ISO date YYYY-MM-DD
  postedDate: string;
  status: JobStatus;
  minExperience: number; // in years
  maxExperience?: number;
  minQualification: string;
  salaryBand: string;
  overview: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  requiredDocuments: string[];
  applicationsCount: number;
  isClosingSoon?: boolean;
}

export type ApplicationStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Shortlisted'
  | 'Interview Scheduled'
  | 'Interview Completed'
  | 'Selected'
  | 'Waitlisted'
  | 'Not Selected'
  | 'Rejected';

export interface ApplicationDocument {
  id: string;
  documentType: string;
  fileName: string;
  fileSize: string; // e.g. "1.4 MB"
  fileUrl?: string;
  uploadedAt: string;
  verified?: boolean;
}

export interface StatusHistoryItem {
  id: string;
  fromStatus: ApplicationStatus;
  toStatus: ApplicationStatus;
  updatedBy: string;
  updatedByName: string;
  updatedByRole: string;
  updatedAt: string;
  note?: string;
  isCandidateVisible: boolean;
}

export interface HRComment {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: string;
  text: string;
  createdAt: string;
  isInternal: boolean;
}

export interface EducationEntry {
  id: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  universityBoard: string;
  yearOfPassing: string;
  scorePercentageOrCgpa: string;
}

export interface ExperienceEntry {
  id: string;
  designation: string;
  organization: string;
  fromDate: string;
  toDate?: string;
  isCurrent: boolean;
  responsibilitiesSummary: string;
  subjectsTaught?: string;
}

export interface PublicationEntry {
  id: string;
  title: string;
  journalOrConference: string;
  publicationType: 'Journal' | 'Conference' | 'Book Chapter' | 'Patent';
  year: string;
  doiOrLink?: string;
  indexedIn?: string; // Scopus / SCI / UGC-CARE / IEEE
}

export interface ReferenceEntry {
  id: string;
  name: string;
  designation: string;
  organization: string;
  email: string;
  phone: string;
  relation: string;
}

export interface ApplicationPersonalDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  dob: string;
  gender: string;
  nationality: string;
  categoryQuota?: string;
  currentAddress: string;
  permanentAddress: string;
  linkedinUrl?: string;
  googleScholarUrl?: string;
}

export interface Application {
  id: string;
  referenceNumber: string; // e.g., APP-2026-000124
  jobId: string;
  jobTitle: string;
  jobCategory: JobCategory;
  institute: string;
  department: string;
  applicantId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  appliedAt: string;
  updatedAt: string;
  status: ApplicationStatus;
  currentStep?: number;
  personalDetails: ApplicationPersonalDetails;
  education: EducationEntry[];
  experience: ExperienceEntry[];
  publications?: PublicationEntry[];
  skills: string[];
  certifications?: string[];
  references: ReferenceEntry[];
  documents: ApplicationDocument[];
  statusHistory: StatusHistoryItem[];
  comments: HRComment[];
  declarationAgreed: boolean;
  assignedReviewerId?: string;
  assignedReviewerName?: string;
}

export interface InterviewEvaluation {
  id: string;
  evaluatorName: string;
  evaluatorRole: string;
  academicScore: number; // 1-10
  domainScore: number; // 1-10
  communicationScore: number; // 1-10
  recommendation: 'Strongly Recommend' | 'Recommend' | 'Neutral' | 'Do Not Recommend';
  comments: string;
  submittedAt: string;
}

export interface Interview {
  id: string;
  applicationId: string;
  applicationReferenceNumber: string;
  candidateName: string;
  candidateEmail: string;
  jobId: string;
  jobTitle: string;
  institute: string;
  scheduledDate: string; // YYYY-MM-DD
  startTime: string; // e.g. 10:30 AM
  endTime: string;
  mode: 'Online' | 'On-campus' | 'Hybrid';
  meetingLinkOrVenue: string;
  panelMembers: string[];
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  notes?: string;
  evaluations: InterviewEvaluation[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  resource: string;
  resourceId: string;
  ipAddress: string;
  details: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' or specific user id
  recipientRole?: UserRole;
  title: string;
  message: string;
  link?: string;
  type: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}
