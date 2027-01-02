export type ThemeId =
  | "clinic-blue"
  | "emerald-care"
  | "royal-indigo"
  | "midnight-navy"
  | "deep-teal"
  | "charcoal-slate";

export type Language = "en" | "ur";

export type DeviceView = "auto" | "mobile" | "tablet" | "desktop";

export type PageId =
  | "home"
  | "dashboard"
  | "queue"
  | "reviews"
  | "home-visit"
  | "ai-check"
  | "location"
  | "fee-record"
  | "notifications"
  | "visit-history"
  | "settings"
  | "auth";

export type UserRole = "guest" | "patient" | "admin";

export type AppointmentStatus =
  | "Pending"
  | "Confirmed"
  | "Waiting"
  | "Serving"
  | "Completed"
  | "Cancelled";

export type VisitType =
  | "General Consultation"
  | "Fever & Cough Checkup"
  | "BP & Sugar Check"
  | "Follow-up"
  | "Home Visit";

export type HomeVisitStatus = "Pending" | "Accepted" | "Completed" | "Cancelled";

export type PaymentStatus = "Paid" | "Pending" | "Overdue" | "Waived";

export type ReviewStatus = "Pending" | "Approved" | "Rejected";

export type DateFilterPreset = "today" | "week" | "month" | "custom";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "patient" | "admin";
  age?: number;
  gender?: string;
  address?: string;
  bloodGroup?: string;
  cnic?: string;
  dob?: string;
}

export interface ClinicSettings {
  clinicName: string;
  clinicNameUr: string;
  doctorName: string;
  doctorNameUr: string;
  doctorQualification: string;
  doctorQualificationUr: string;
  timings: string;
  timingsUr: string;
  timingsBreakdown: string;
  consultationFee: number;
  homeVisitFee: number;
  phone: string;
  whatsapp: string;
  address: string;
  addressFull: string;
  mapsLink: string;
  logoUrl: string;
  heroImageUrl: string;
  doctorPhotoUrl: string;
  useIllustrationFallback?: boolean;
}

export interface Appointment {
  id: string;
  tokenNumber: string;
  patientId: string;
  patientName: string;
  phone: string;
  patientEmail?: string;
  date: string; // YYYY-MM-DD
  preferredTime: string;
  visitType: VisitType | string;
  fee: number;
  status: AppointmentStatus;
  notes?: string;
  createdAt: string; // ISO string
  isDemo?: boolean;
}

export interface ClinicReview {
  id: string;
  patientId?: string;
  patientName: string;
  area?: string;
  avatarUrl?: string;
  rating: number; // 1-5
  comment: string;
  date: string; // YYYY-MM-DD
  status: ReviewStatus;
  createdAt: string;
  isDemo?: boolean;
}

export interface HomeVisitRequest {
  id: string;
  patientId?: string;
  patientName: string;
  phone: string;
  address: string;
  area: string;
  preferredDate: string; // YYYY-MM-DD
  preferredTime?: string;
  notes: string;
  status: HomeVisitStatus;
  createdAt: string;
  isDemo?: boolean;
}

export interface FeeRecord {
  id: string;
  receiptNumber: string;
  patientId: string;
  patientPhone?: string;
  appointmentId?: string;
  visitDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  tokenNumber: string;
  patientName: string;
  description: string;
  amount: number;
  paymentStatus: PaymentStatus;
  createdAt: string;
  isDemo?: boolean;
}

export type NotificationCategory =
  | "token_confirmed"
  | "fee_reminder"
  | "weekly_report"
  | "appointment"
  | "status"
  | "queue"
  | "home-visit"
  | "review";

export interface ClinicNotification {
  id: string;
  targetRole: "patient" | "admin" | "all";
  patientId?: string;
  patientName?: string;
  patientPhone?: string;
  category: NotificationCategory;
  titleEn: string;
  titleUr: string;
  messageEn: string;
  messageUr: string;
  whatsappSent?: boolean;
  isRead: boolean;
  createdAt: string;
}

export interface PatientVitals {
  bp: string;
  heartRate: string;
  temp: string;
  spo2: string;
}

export interface PrescriptionItem {
  id: string;
  medicine: string;
  dosage: string;
  duration: string;
  timing: string;
  date: string;
}

export interface LabReport {
  id: string;
  patientId: string;
  title: string;
  summary: string;
  fileName: string;
  date: string;
  reviewedBy: string;
  isDemo?: boolean;
}

export interface VisitLogEntry {
  id: string;
  patientId: string;
  diagnosis: string;
  date: string;
  vitals: PatientVitals;
  symptoms: string;
  notes: string;
  prescriptions: PrescriptionItem[];
  followUpDate: string;
  isDemo?: boolean;
}

export interface PatientSummary {
  id: string;
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
  address: string;
  latestBp: string;
  primaryDisease: string;
  isDemo?: boolean;
}

export interface SymptomCheckResult {
  careLevel: "self_care" | "clinic_visit" | "urgent_emergency";
  careLevelTitle: string;
  summary: string;
  generalGuidance: string[];
  warningSigns: string[];
  whenToVisitClinic: string;
}

export interface SavedAiCheck {
  id: string;
  patientId?: string;
  patientName: string;
  symptoms: string;
  language: Language;
  result: SymptomCheckResult;
  createdAt: string;
}

export interface ServerConfigStatus {
  geminiConfigured: boolean;
  supabaseConfigured: boolean;
  supabaseUrl: string;
  supabasePublishableKey: string;
  adminEnvConfigured: boolean;
  adminClaimed: boolean;
  previewMode: boolean;
}

export interface ActivityFeedItem {
  id: string;
  patientName: string;
  patientId: string;
  activity: string;
  dateTime: string;
  status: "Completed" | "Scheduled" | "Pending" | "Alert";
}

export type WeeklyReportApprovalStatus =
  | "Pending Approval"
  | "Approved"
  | "Rejected";

export type WeeklyReportDeliveryStatus =
  | "Not Sent"
  | "Queued"
  | "Sent"
  | "Failed";

export interface WeeklyProgressReport {
  id: string;
  appointmentId?: string;
  patientId?: string;
  patientName: string;
  phone: string;
  patientEmail?: string;
  weekStart: string; // YYYY-MM-DD
  weekEnd: string; // YYYY-MM-DD
  summary: string;
  notes?: string;
  approvalStatus: WeeklyReportApprovalStatus;
  deliveryStatus: WeeklyReportDeliveryStatus;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}
