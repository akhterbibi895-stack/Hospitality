import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import type {
  ActivityFeedItem,
  Appointment,
  AppointmentStatus,
  ClinicNotification,
  ClinicReview,
  ClinicSettings,
  DeviceView,
  FeeRecord,
  HomeVisitRequest,
  HomeVisitStatus,
  LabReport,
  Language,
  PageId,
  PatientSummary,
  PaymentStatus,
  ReviewStatus,
  SavedAiCheck,
  ServerConfigStatus,
  SymptomCheckResult,
  ThemeId,
  UserProfile,
  VisitLogEntry,
  VisitType,
  WeeklyProgressReport,
  WeeklyReportApprovalStatus,
  WeeklyReportDeliveryStatus,
} from "../types/clinic";
import {
  DEMO_PATIENTS,
  INITIAL_ACTIVITY_FEED,
  INITIAL_CLINIC_SETTINGS,
  createDemoAppointments,
  createDemoFeeRecords,
  createDemoHomeVisits,
  createDemoLabReports,
  createDemoReviews,
  createDemoVisitLogs,
  createInitialNotifications,
} from "../data/seedData";
import { TRANSLATIONS, type TranslationDict } from "../data/translations";
import {
  generateNextReceiptNumber,
  generateNextToken,
  getTodayISO,
  isValidOptionalEmail,
} from "../utils/clinicLogic";
import { getSupabaseClient } from "../lib/supabase";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const STORAGE_THEME = "ncg_theme_v2";
const STORAGE_LANG = "ncg_lang";
const STORAGE_VIEW = "ncg_device_view";
const STORAGE_SETTINGS = "ncg_clinic_settings_v3";

const VALID_THEMES: ThemeId[] = [
  "clinic-blue",
  "emerald-care",
  "royal-indigo",
  "midnight-navy",
  "deep-teal",
  "charcoal-slate",
];

const DARK_THEMES = new Set<ThemeId>(["midnight-navy", "deep-teal", "charcoal-slate"]);

function mapLegacyTheme(raw: string | null): ThemeId {
  if (!raw) return "clinic-blue";
  if (VALID_THEMES.includes(raw as ThemeId)) return raw as ThemeId;
  if (raw === "medical-blue" || raw === "premium-light") return "clinic-blue";
  if (raw === "emerald-green") return "emerald-care";
  if (raw === "navy-white") return "royal-indigo";
  if (raw === "modern-teal") return "deep-teal";
  if (raw === "midnight-dark") return "midnight-navy";
  return "clinic-blue";
}

interface ClinicContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: TranslationDict;
  deviceView: DeviceView;
  setDeviceView: (view: DeviceView) => void;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  authMode: "patient-login" | "signup" | "admin-login" | "forgot" | "profile";
  setAuthMode: (mode: "patient-login" | "signup" | "admin-login" | "forgot" | "profile") => void;
  user: UserProfile | null;
  authToken: string | null;
  setAuthSession: (token: string | null, user: UserProfile | null) => void;
  loginDemoPatient: () => Promise<boolean>;
  loginDemoAdmin: () => Promise<boolean>;
  logout: () => Promise<void>;
  serverConfig: ServerConfigStatus;
  refreshServerConfig: () => Promise<void>;
  supabaseAuthenticated: boolean;
  supabaseAuthEmail: string | null;
  clinicSettings: ClinicSettings;
  updateClinicSettings: (next: ClinicSettings) => void;
  resetClinicDefaults: () => void;
  patients: PatientSummary[];
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
  appointments: Appointment[];
  appointmentsLoading: boolean;
  appointmentsSyncError: string | null;
  appointmentsFromSupabase: boolean;
  refreshAppointments: () => Promise<void>;
  bookAppointment: (input: {
    patientName: string;
    phone: string;
    patientEmail?: string;
    date: string;
    preferredTime: string;
    visitType: VisitType | string;
    notes?: string;
  }) => Promise<{ appointment: Appointment | null; savedToSupabase: boolean; error?: string }>;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  callNextQueueToken: (date: string) => Appointment | null;
  reviews: ClinicReview[];
  submitReview: (input: { patientName: string; area?: string; avatarUrl?: string; rating: number; comment: string }) => ClinicReview;
  updateReviewStatus: (id: string, status: ReviewStatus) => void;
  homeVisits: HomeVisitRequest[];
  submitHomeVisit: (input: {
    patientName: string;
    phone: string;
    address: string;
    area: string;
    preferredDate: string;
    preferredTime?: string;
    notes: string;
  }) => HomeVisitRequest;
  updateHomeVisitStatus: (id: string, status: HomeVisitStatus) => void;
  feeRecords: FeeRecord[];
  addFeeRecord: (input: {
    visitDate: string;
    dueDate?: string;
    tokenNumber?: string;
    patientName: string;
    patientPhone?: string;
    patientId?: string;
    description: string;
    amount: number;
    paymentStatus: PaymentStatus;
  }) => FeeRecord;
  updateFeeStatus: (id: string, status: PaymentStatus) => void;
  notifications: ClinicNotification[];
  visibleNotifications: ClinicNotification[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markNotificationWhatsAppSent: (id: string) => void;
  markAllNotificationsRead: () => void;
  runFeeReminders: () => number;
  generateWeeklyReports: () => number;
  weeklyReports: WeeklyProgressReport[];
  weeklyReportsLoading: boolean;
  weeklyReportsSyncError: string | null;
  weeklyReportsLoaded: boolean;
  refreshWeeklyReports: () => Promise<void>;
  createWeeklyReport: (input: {
    appointmentId?: string;
    patientId?: string;
    patientName: string;
    phone?: string;
    patientEmail?: string;
    weekStart: string;
    weekEnd: string;
    summary: string;
    notes?: string;
  }) => Promise<{ report: WeeklyProgressReport | null; error?: string }>;
  updateWeeklyReportApproval: (
    id: string,
    status: "Approved" | "Rejected"
  ) => Promise<{ ok: boolean; error?: string }>;
  visitLogs: VisitLogEntry[];
  labReports: LabReport[];
  addLabReport: (input: { patientId: string; title: string; summary: string; fileName: string }) => LabReport;
  savedAiChecks: SavedAiCheck[];
  saveAiCheck: (input: { symptoms: string; language: Language; result: SymptomCheckResult }) => SavedAiCheck;
  activityFeed: ActivityFeedItem[];
  bookingModalOpen: boolean;
  setBookingModalOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  aiSeedPrompt: string;
  setAiSeedPrompt: (prompt: string) => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeLocalSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore storage quota errors
  }
}

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeId>(() => mapLegacyTheme(safeLocalGet(STORAGE_THEME)));
  const [language, setLanguageState] = useState<Language>(() =>
    safeLocalGet(STORAGE_LANG) === "ur" ? "ur" : "en"
  );
  const [deviceView, setDeviceViewState] = useState<DeviceView>(() => {
    const saved = safeLocalGet(STORAGE_VIEW) as DeviceView | null;
    if (saved === "mobile" || saved === "tablet" || saved === "desktop" || saved === "auto") {
      return saved;
    }
    return "auto";
  });

  const [activePage, setActivePage] = useState<PageId>("home");
  const [authMode, setAuthMode] = useState<
    "patient-login" | "signup" | "admin-login" | "forgot" | "profile"
  >("patient-login");
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [aiSeedPrompt, setAiSeedPrompt] = useState("");

  // Auth token stays strictly in React memory (never localStorage).
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [supabaseAuthenticated, setSupabaseAuthenticated] = useState<boolean>(false);
  const [supabaseAuthEmail, setSupabaseAuthEmail] = useState<string | null>(null);

  const [serverConfig, setServerConfig] = useState<ServerConfigStatus>(() => {
    const viteUrl = (import.meta.env.VITE_SUPABASE_URL || "").trim();
    const viteKey = (
      import.meta.env.VITE_SUPABASE_ANON_KEY ||
      import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
      ""
    ).trim();
    return {
      geminiConfigured: true,
      supabaseConfigured: Boolean(viteUrl && viteKey),
      supabaseUrl: viteUrl,
      supabasePublishableKey: viteKey,
      adminEnvConfigured: false,
      adminClaimed: false,
      previewMode: true,
    };
  });

  const [clinicSettings, setClinicSettings] = useState<ClinicSettings>(() => {
    try {
      const saved = safeLocalGet(STORAGE_SETTINGS);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ClinicSettings>;
        const normalizeAsset = (val?: string) =>
          typeof val === "string" && val.startsWith("/assets/") ? `.${val}` : val;
        return {
          ...INITIAL_CLINIC_SETTINGS,
          ...parsed,
          logoUrl: normalizeAsset(parsed.logoUrl) || INITIAL_CLINIC_SETTINGS.logoUrl,
          heroImageUrl:
            normalizeAsset(parsed.heroImageUrl) || INITIAL_CLINIC_SETTINGS.heroImageUrl,
          doctorPhotoUrl:
            normalizeAsset(parsed.doctorPhotoUrl) || INITIAL_CLINIC_SETTINGS.doctorPhotoUrl,
        };
      }
    } catch {
      // ignore
    }
    return INITIAL_CLINIC_SETTINGS;
  });

  const [patients] = useState<PatientSummary[]>(DEMO_PATIENTS);
  const [selectedPatientId, setSelectedPatientId] = useState<string>("NV-10241");
  const [appointments, setAppointments] = useState<Appointment[]>(() => createDemoAppointments());
  const [appointmentsLoading, setAppointmentsLoading] = useState<boolean>(false);
  const [appointmentsSyncError, setAppointmentsSyncError] = useState<string | null>(null);
  const [appointmentsFromSupabase, setAppointmentsFromSupabase] = useState<boolean>(false);
  const [reviews, setReviews] = useState<ClinicReview[]>(() => createDemoReviews());
  const [homeVisits, setHomeVisits] = useState<HomeVisitRequest[]>(() => createDemoHomeVisits());
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>(() => createDemoFeeRecords());
  const [notifications, setNotifications] = useState<ClinicNotification[]>(() =>
    createInitialNotifications()
  );
  const [visitLogs] = useState<VisitLogEntry[]>(() => createDemoVisitLogs());
  const [labReports, setLabReports] = useState<LabReport[]>(() => createDemoLabReports());
  const [weeklyReports, setWeeklyReports] = useState<WeeklyProgressReport[]>([]);
  const [weeklyReportsLoading, setWeeklyReportsLoading] = useState<boolean>(false);
  const [weeklyReportsSyncError, setWeeklyReportsSyncError] = useState<string | null>(null);
  const [weeklyReportsLoaded, setWeeklyReportsLoaded] = useState<boolean>(false);
  const [savedAiChecks, setSavedAiChecks] = useState<SavedAiCheck[]>([]);
  const [activityFeed, setActivityFeed] = useState<ActivityFeedItem[]>(INITIAL_ACTIVITY_FEED);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  // Apply theme attribute & .dark class for Tailwind v4 custom-variant
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    if (DARK_THEMES.has(theme)) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    safeLocalSet(STORAGE_THEME, theme);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("lang", language);
    root.setAttribute("dir", language === "ur" ? "rtl" : "ltr");
    safeLocalSet(STORAGE_LANG, language);
  }, [language]);

  useEffect(() => {
    safeLocalSet(STORAGE_VIEW, deviceView);
  }, [deviceView]);

  const setTheme = useCallback((next: ThemeId) => setThemeState(next), []);
  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);
  const setDeviceView = useCallback((next: DeviceView) => setDeviceViewState(next), []);

  const refreshServerConfig = useCallback(async () => {
    if (typeof window !== "undefined" && window.location.hostname.endsWith(".github.io")) {
      return;
    }
    try {
      const res = await fetch("/api/config/status");
      if (res.ok) {
        const data = (await res.json()) as ServerConfigStatus;
        setServerConfig(data);
      }
    } catch {
      // keep default preview state
    }
  }, []);

  useEffect(() => {
    refreshServerConfig();
  }, [refreshServerConfig]);

  const refreshAppointments = useCallback(async () => {
    const supabase = getSupabaseClient(
      serverConfig.supabaseUrl,
      serverConfig.supabasePublishableKey
    );
    if (!supabase) {
      setAppointmentsFromSupabase(false);
      setAppointmentsSyncError(
        language === "ur"
          ? "Supabase کنیکٹ نہیں ہے۔"
          : "Supabase is not configured."
      );
      return;
    }

    setAppointmentsLoading(true);
    setAppointmentsSyncError(null);
    try {
      let authUserId: string | null = null;
      try {
        const { data: authData } = await supabase.auth.getUser();
        authUserId = authData?.user?.id || null;
      } catch {
        authUserId = null;
      }

      let isPatientScoped = false;
      if (authUserId) {
        let isAdminUser = user?.id === authUserId && user.role === "admin";
        if (!isAdminUser) {
          const { data: profile } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", authUserId)
            .maybeSingle();
          isAdminUser = profile?.role === "admin";
        }
        isPatientScoped = !isAdminUser;
      }

      let query = supabase
        .from("appointments")
        .select(
          "id, token_number, patient_id, patient_name, phone, patient_email, appointment_date, preferred_time, visit_type, fee, status, notes, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(100);

      if (isPatientScoped && authUserId) {
        query = query.eq("patient_id", authUserId);
      }

      const { data, error } = await query;

      if (error) {
        console.warn("[Supabase appointments select]", error.message);
        if (isPatientScoped) {
          setAppointments([]);
        }
        setAppointmentsFromSupabase(false);
        setAppointmentsSyncError(error.message);
        return;
      }

      const validStatuses: AppointmentStatus[] = [
        "Pending",
        "Confirmed",
        "Waiting",
        "Serving",
        "Completed",
        "Cancelled",
      ];

      if (Array.isArray(data) && (data.length > 0 || isPatientScoped)) {
        const mapped: Appointment[] = data.map((row) => {
          const rawStatus = String(row.status || "Pending");
          const status: AppointmentStatus = validStatuses.includes(rawStatus as AppointmentStatus)
            ? (rawStatus as AppointmentStatus)
            : "Pending";
          return {
            id: String(row.id),
            tokenNumber: String(row.token_number || "A-1"),
            patientId: row.patient_id ? String(row.patient_id) : "SUPA-GUEST",
            patientName: String(row.patient_name || "Patient"),
            phone: String(row.phone || ""),
            patientEmail: row.patient_email ? String(row.patient_email) : undefined,
            date: String(row.appointment_date || getTodayISO()),
            preferredTime: String(row.preferred_time || ""),
            visitType: String(row.visit_type || "General Consultation"),
            fee: Number(row.fee) || clinicSettings.consultationFee || 500,
            status,
            notes: row.notes ? String(row.notes) : "",
            createdAt: row.created_at ? String(row.created_at) : new Date().toISOString(),
            isDemo: false,
          };
        });

        if (isPatientScoped) {
          setAppointments(mapped);
        } else {
          setAppointments((prev) => {
            const remoteKeys = new Set(
              mapped.map((m) => `${m.tokenNumber}|${m.date}|${m.phone.trim()}`)
            );
            const remoteIds = new Set(mapped.map((m) => m.id));
            const extraSessionRows = prev.filter(
              (p) =>
                !p.isDemo &&
                !remoteIds.has(p.id) &&
                !remoteKeys.has(`${p.tokenNumber}|${p.date}|${p.phone.trim()}`)
            );
            return [...mapped, ...extraSessionRows];
          });
        }
        setAppointmentsFromSupabase(true);
      } else {
        setAppointmentsFromSupabase(false);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load appointments from Supabase.";
      console.warn("[Supabase appointments select exception]", msg);
      setAppointmentsFromSupabase(false);
      setAppointmentsSyncError(msg);
    } finally {
      setAppointmentsLoading(false);
    }
  }, [
    clinicSettings.consultationFee,
    language,
    serverConfig.supabasePublishableKey,
    serverConfig.supabaseUrl,
    user?.id,
    user?.role,
  ]);

  useEffect(() => {
    void refreshAppointments();
  }, [refreshAppointments, user?.id, supabaseAuthenticated]);

  // Keep React auth state synced with real Supabase Auth sessions (needed for RLS admin access).
  useEffect(() => {
    const supabase = getSupabaseClient(
      serverConfig.supabaseUrl,
      serverConfig.supabasePublishableKey
    );
    if (!supabase) {
      setSupabaseAuthenticated(false);
      setSupabaseAuthEmail(null);
      return;
    }

    let cancelled = false;
    let hadSupabaseSession = false;

    const applySupabaseSession = async (
      session: { access_token: string; user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } } | null
    ) => {
      if (cancelled) return;
      if (!session) {
        setSupabaseAuthenticated(false);
        setSupabaseAuthEmail(null);
        if (hadSupabaseSession) {
          hadSupabaseSession = false;
          setAuthToken(null);
          setUser(null);
        }
        return;
      }

      hadSupabaseSession = true;
      setSupabaseAuthenticated(true);
      setSupabaseAuthEmail(session.user.email || null);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email, phone, role, age, gender, address, blood_group")
        .eq("id", session.user.id)
        .maybeSingle();

      if (cancelled) return;
      if (profileError) {
        console.warn("[Supabase profiles select]", profileError.message);
      }

      // Least-privilege: only grant admin UI when public.profiles explicitly confirms role = 'admin'.
      const verifiedRole: "admin" | "patient" =
        profile && profile.role === "admin" ? "admin" : "patient";

      const meta = session.user.user_metadata || {};
      const nextUser: UserProfile = {
        id: session.user.id,
        name: String(profile?.full_name || meta.full_name || session.user.email?.split("@")[0] || "Clinic User"),
        email: String(profile?.email || session.user.email || ""),
        phone: String(profile?.phone || meta.phone || ""),
        role: verifiedRole,
        age: typeof profile?.age === "number" ? profile.age : undefined,
        gender: profile?.gender ? String(profile.gender) : undefined,
        address: profile?.address ? String(profile.address) : undefined,
        bloodGroup: profile?.blood_group ? String(profile.blood_group) : undefined,
      };

      setAuthToken(session.access_token);
      setUser(nextUser);
      if (verifiedRole === "patient") {
        setSelectedPatientId(nextUser.id);
      }
    };

    void supabase.auth.getSession().then(({ data }) => {
      void applySupabaseSession(data.session);
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, session) => {
      void applySupabaseSession(session);
    });

    return () => {
      cancelled = true;
      authSub.subscription.unsubscribe();
    };
  }, [serverConfig.supabasePublishableKey, serverConfig.supabaseUrl]);

  const setAuthSession = useCallback((token: string | null, nextUser: UserProfile | null) => {
    setAuthToken(token);
    setUser(nextUser);
    if (nextUser?.role === "patient") {
      setSelectedPatientId(nextUser.id);
    }
  }, []);

  const loginDemoPatient = useCallback(async (): Promise<boolean> => {
    if (typeof window !== "undefined" && window.location.hostname.endsWith(".github.io")) {
      setAuthMode("patient-login");
      setActivePage("auth");
      showToast(
        language === "ur"
          ? "براہ کرم اپنے مریض اکاؤنٹ سے سائن ان کریں۔"
          : "Please sign in with your patient account."
      );
      return false;
    }
    try {
      const res = await fetch("/api/auth/demo-patient", { method: "POST" });
      if (!res.ok) {
        setAuthMode("patient-login");
        setActivePage("auth");
        showToast(
          language === "ur"
            ? "براہ کرم اپنے مریض اکاؤنٹ سے سائن ان کریں۔"
            : "Please sign in with your patient account."
        );
        return false;
      }
      const data = await res.json();
      setAuthSession(data.token, data.user);
      setActivePage("dashboard");
      showToast(
        language === "ur"
          ? `صارف (${data.user.name}) کے طور پر سائن ان ہو گیا`
          : `Signed in as User (${data.user.name})`
      );
      return true;
    } catch {
      setAuthMode("patient-login");
      setActivePage("auth");
      showToast(
        language === "ur"
          ? "براہ کرم اپنے مریض اکاؤنٹ سے سائن ان کریں۔"
          : "Please sign in with your patient account."
      );
      return false;
    }
  }, [language, setAuthSession, showToast]);

  const loginDemoAdmin = useCallback(async (): Promise<boolean> => {
    if (typeof window !== "undefined" && window.location.hostname.endsWith(".github.io")) {
      setAuthMode("admin-login");
      setActivePage("auth");
      showToast(
        language === "ur"
          ? "براہ کرم ایڈمن لاگ ان سے سائن ان کریں۔"
          : "Please sign in via Admin Login."
      );
      return false;
    }
    try {
      const res = await fetch("/api/auth/demo-admin", { method: "POST" });
      if (!res.ok) {
        setAuthMode("admin-login");
        setActivePage("auth");
        showToast(
          language === "ur"
            ? "براہ کرم ایڈمن لاگ ان سے سائن ان کریں۔"
            : "Please sign in via Admin Login."
        );
        return false;
      }
      const data = await res.json();
      setAuthSession(data.token, data.user);
      setActivePage("dashboard");
      showToast(
        language === "ur"
          ? `ایڈمن (${data.user.name}) کے طور پر سائن ان ہو گیا`
          : `Signed in as Admin (${data.user.name})`
      );
      return true;
    } catch {
      setAuthMode("admin-login");
      setActivePage("auth");
      showToast(
        language === "ur"
          ? "براہ کرم ایڈمن لاگ ان سے سائن ان کریں۔"
          : "Please sign in via Admin Login."
      );
      return false;
    }
  }, [language, setAuthSession, showToast]);

  const logout = useCallback(async () => {
    const supabase = getSupabaseClient(
      serverConfig.supabaseUrl,
      serverConfig.supabasePublishableKey
    );
    if (supabase && supabaseAuthenticated) {
      try {
        await supabase.auth.signOut();
      } catch {
        // ignore network error on signOut
      }
      setSupabaseAuthenticated(false);
      setSupabaseAuthEmail(null);
    } else if (authToken) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${authToken}` },
        });
      } catch {
        // ignore network error on logout
      }
    }
    setAuthToken(null);
    setUser(null);
    setAppointments([]);
    setAppointmentsFromSupabase(false);
    setAppointmentsSyncError(null);
    setActivePage("home");
    showToast(language === "ur" ? "لاگ آؤٹ مکمل ہو گیا" : "Signed out successfully.");
  }, [
    authToken,
    language,
    serverConfig.supabasePublishableKey,
    serverConfig.supabaseUrl,
    showToast,
    supabaseAuthenticated,
  ]);

  const pushActivity = useCallback((item: Omit<ActivityFeedItem, "id" | "dateTime">) => {
    const now = new Date();
    const dtStr = `${getTodayISO(now)} · ${now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    })}`;
    setActivityFeed((prev) => [{ ...item, id: `act-${Date.now()}`, dateTime: dtStr }, ...prev]);
  }, []);

  const pushNotification = useCallback(
    (entry: Omit<ClinicNotification, "id" | "isRead" | "createdAt">) => {
      const notif: ClinicNotification = {
        ...entry,
        id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [notif, ...prev]);
    },
    []
  );

  const updateClinicSettings = useCallback((next: ClinicSettings) => {
    setClinicSettings(next);
    safeLocalSet(STORAGE_SETTINGS, JSON.stringify(next));
  }, []);

  const resetClinicDefaults = useCallback(() => {
    setClinicSettings(INITIAL_CLINIC_SETTINGS);
    safeLocalSet(STORAGE_SETTINGS, JSON.stringify(INITIAL_CLINIC_SETTINGS));
    showToast(
      language === "ur"
        ? "کلینک کی تفصیلات ڈیفالٹ پر بحال کر دی گئیں"
        : "Clinic details reset to defaults."
    );
  }, [language, showToast]);

  const bookAppointment = useCallback(
    async (input: {
      patientName: string;
      phone: string;
      patientEmail?: string;
      date: string;
      preferredTime: string;
      visitType: VisitType | string;
      notes?: string;
    }): Promise<{ appointment: Appointment | null; savedToSupabase: boolean; error?: string }> => {
      const supabase = getSupabaseClient(
        serverConfig.supabaseUrl,
        serverConfig.supabasePublishableKey
      );
      if (!supabase) {
        const msg =
          language === "ur"
            ? "Supabase کنیکٹ نہیں ہے۔ براہ کرم GitHub Secrets میں VITE_SUPABASE_URL اور VITE_SUPABASE_ANON_KEY شامل کریں۔"
            : "Supabase is not configured. Please add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment / GitHub Secrets.";
        showToast(msg);
        return { appointment: null, savedToSupabase: false, error: msg };
      }

      const tokenNumber = generateNextToken(appointments, input.date);
      let authUserId: string | null = null;
      try {
        const { data: authData } = await supabase.auth.getUser();
        authUserId = authData?.user?.id || null;
      } catch {
        authUserId = null;
      }
      const supabasePatientId =
        authUserId && UUID_REGEX.test(authUserId) ? authUserId : null;
      const patientId =
        supabasePatientId ||
        (user?.role === "patient"
          ? user.id
          : `NV-${Math.floor(10300 + Math.random() * 89000)}`);
      const aptFee = clinicSettings.consultationFee || 500;
      const normalizedEmail = (input.patientEmail || "").trim().toLowerCase();

      const { error } = await supabase.from("appointments").insert({
        token_number: tokenNumber,
        patient_id: supabasePatientId,
        patient_name: input.patientName.trim(),
        phone: input.phone.trim(),
        patient_email: normalizedEmail || null,
        appointment_date: input.date,
        preferred_time: input.preferredTime,
        visit_type: String(input.visitType),
        fee: aptFee,
        status: "Pending",
        notes: input.notes?.trim() || "",
      });

      if (error) {
        console.warn("[Supabase appointments insert]", error.message);
        const missingTable =
          error.code === "PGRST205" ||
          error.code === "42P01" ||
          error.message.toLowerCase().includes("could not find the table");
        const msg = missingTable
          ? language === "ur"
            ? "Supabase میں appointments ٹیبل نہیں ملا۔ براہ کرم supabase/schema.sql چلائیں۔"
            : "The appointments table was not found in Supabase. Run supabase/schema.sql in Supabase SQL Editor."
          : language === "ur"
          ? `Supabase میں بکنگ محفوظ نہ ہو سکی: ${error.message}`
          : `Could not save booking to Supabase: ${error.message}`;
        showToast(msg);
        return { appointment: null, savedToSupabase: false, error: msg };
      }

      const newApt: Appointment = {
        id: `apt-${Date.now()}`,
        tokenNumber,
        patientId,
        patientName: input.patientName.trim(),
        phone: input.phone.trim(),
        patientEmail: normalizedEmail || undefined,
        date: input.date,
        preferredTime: input.preferredTime,
        visitType: input.visitType,
        fee: aptFee,
        status: "Pending",
        notes: input.notes?.trim() || "",
        createdAt: new Date().toISOString(),
        isDemo: false,
      };
      setAppointments((prev) => [newApt, ...prev]);

      const nextReceipt = generateNextReceiptNumber(feeRecords);
      setFeeRecords((prev) => [
        {
          id: `fee-${Date.now()}`,
          receiptNumber: nextReceipt,
          patientId,
          patientPhone: newApt.phone,
          appointmentId: newApt.id,
          visitDate: input.date,
          dueDate: input.date,
          tokenNumber,
          patientName: newApt.patientName,
          description: String(input.visitType),
          amount: aptFee,
          paymentStatus: "Pending",
          createdAt: new Date().toISOString(),
          isDemo: false,
        },
        ...prev,
      ]);

      pushNotification({
        targetRole: "all",
        patientId,
        patientName: newApt.patientName,
        patientPhone: newApt.phone,
        category: "token_confirmed",
        titleEn: `Token ${tokenNumber} Submitted`,
        titleUr: `ٹوکن ${tokenNumber} محفوظ ہو گیا`,
        messageEn: `Assalam-o-Alaikum ${newApt.patientName}, aapka Token ${tokenNumber} (${input.date}, ${input.preferredTime}) Supabase mein Pending status ke sath save ho gaya hai. ${clinicSettings.clinicName}.`,
        messageUr: `السلام علیکم ${newApt.patientName}، آپ کا ٹوکن ${tokenNumber} (${input.date}، ${input.preferredTime}) سپابیس میں زیر التواء (Pending) کے طور پر محفوظ ہو گیا ہے۔ ${clinicSettings.clinicNameUr}۔`,
        whatsappSent: false,
      });

      pushActivity({
        patientName: newApt.patientName,
        patientId,
        activity: `Token ${tokenNumber} Saved (Pending) — ${input.visitType}`,
        status: "Scheduled",
      });

      showToast(
        language === "ur"
          ? `ٹوکن ${tokenNumber} کامیابی سے سپابیس ڈیٹا بیس میں محفوظ ہو گیا!`
          : `Token ${tokenNumber} saved to Supabase database!`
      );

      return { appointment: newApt, savedToSupabase: true };
    },
    [
      appointments,
      clinicSettings.clinicName,
      clinicSettings.clinicNameUr,
      clinicSettings.consultationFee,
      feeRecords,
      language,
      pushActivity,
      pushNotification,
      serverConfig.previewMode,
      serverConfig.supabasePublishableKey,
      serverConfig.supabaseUrl,
      showToast,
      user,
    ]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      let target: Appointment | undefined;
      let previousStatus: AppointmentStatus | undefined;
      setAppointments((prev) =>
        prev.map((apt) => {
          if (apt.id === id) {
            target = apt;
            previousStatus = apt.status;
            return { ...apt, status };
          }
          return apt;
        })
      );
      if (target) {
        const snapshotTarget = target;
        const snapshotPrevStatus = previousStatus;
        pushNotification({
          targetRole: "all",
          patientId: snapshotTarget.patientId,
          patientName: snapshotTarget.patientName,
          patientPhone: snapshotTarget.phone,
          category: "status",
          titleEn: `Token ${snapshotTarget.tokenNumber}: ${status}`,
          titleUr: `ٹوکن ${snapshotTarget.tokenNumber}: ${TRANSLATIONS.ur.statuses[status] || status}`,
          messageEn: `Appointment for ${snapshotTarget.patientName} is now ${status}.`,
          messageUr: `${snapshotTarget.patientName} کی اپائنٹمنٹ اب ${TRANSLATIONS.ur.statuses[status] || status} ہے۔`,
        });
        pushActivity({
          patientName: snapshotTarget.patientName,
          patientId: snapshotTarget.patientId,
          activity: `Token ${snapshotTarget.tokenNumber} marked ${status}`,
          status: status === "Completed" ? "Completed" : status === "Cancelled" ? "Alert" : "Scheduled",
        });

        const supabase = getSupabaseClient(
          serverConfig.supabaseUrl,
          serverConfig.supabasePublishableKey
        );
        if (supabase && UUID_REGEX.test(id)) {
          void supabase
            .from("appointments")
            .update({ status })
            .eq("id", id)
            .select("id")
            .then(({ data, error }) => {
              if (error || !data || data.length === 0) {
                console.warn(
                  "[Supabase appointments update]",
                  error?.message || "0 rows updated (check admin RLS policy)"
                );
                if (snapshotPrevStatus) {
                  setAppointments((prev) =>
                    prev.map((apt) =>
                      apt.id === id ? { ...apt, status: snapshotPrevStatus } : apt
                    )
                  );
                }
                showToast(
                  language === "ur"
                    ? `Supabase میں اپ ڈیٹ نہیں ہو سکا۔ اسٹیٹس تبدیل کرنے کے لیے ایڈمن لاگ ان (RLS) درکار ہے۔`
                    : `Could not update in Supabase. Authenticated admin access (RLS) is required.`
                );
              } else {
                showToast(
                  language === "ur"
                    ? `ٹوکن ${snapshotTarget.tokenNumber} Supabase میں ${TRANSLATIONS.ur.statuses[status] || status} ہو گیا!`
                    : `Token ${snapshotTarget.tokenNumber} updated to ${status} in Supabase!`
                );
              }
            });
        } else {
          showToast(
            language === "ur"
              ? `ٹوکن ${snapshotTarget.tokenNumber} کا اسٹیٹس صرف مقامی اسکرین پر بدلا ہے (Supabase میں اپ ڈیٹ نہیں ہوا)۔`
              : `Token ${snapshotTarget.tokenNumber} status updated locally only (not synced to Supabase).`
          );
        }
      }
    },
    [
      language,
      pushActivity,
      pushNotification,
      serverConfig.supabasePublishableKey,
      serverConfig.supabaseUrl,
      showToast,
    ]
  );

  const callNextQueueToken = useCallback(
    (date: string): Appointment | null => {
      const dayApts = appointments
        .filter((a) => a.date === date && a.status !== "Cancelled")
        .sort((a, b) => {
          const na = parseInt(a.tokenNumber.match(/(\d+)$/)?.[1] || "0", 10);
          const nb = parseInt(b.tokenNumber.match(/(\d+)$/)?.[1] || "0", 10);
          return na - nb;
        });
      const currentlyServing = dayApts.find((a) => a.status === "Serving");
      const nextWaiting = dayApts.find(
        (a) => a.status === "Waiting" || a.status === "Confirmed" || a.status === "Pending"
      );
      if (!currentlyServing && !nextWaiting) return null;

      setAppointments((prev) =>
        prev.map((apt) => {
          if (currentlyServing && apt.id === currentlyServing.id) {
            return { ...apt, status: "Completed" };
          }
          if (nextWaiting && apt.id === nextWaiting.id) {
            return { ...apt, status: "Serving" };
          }
          return apt;
        })
      );

      if (nextWaiting) {
        pushNotification({
          targetRole: "all",
          patientId: nextWaiting.patientId,
          patientName: nextWaiting.patientName,
          patientPhone: nextWaiting.phone,
          category: "token_confirmed",
          titleEn: `Now Serving Token ${nextWaiting.tokenNumber}`,
          titleUr: `اب ٹوکن ${nextWaiting.tokenNumber} جاری ہے`,
          messageEn: `${nextWaiting.patientName}, please proceed to ${clinicSettings.doctorName} for consultation.`,
          messageUr: `${nextWaiting.patientName}، براہ کرم ${clinicSettings.doctorNameUr} کے کمرے میں تشریف لائیں۔`,
        });
      }
      return nextWaiting || null;
    },
    [appointments, clinicSettings.doctorName, clinicSettings.doctorNameUr, pushNotification]
  );

  const submitReview = useCallback(
    (input: { patientName: string; area?: string; avatarUrl?: string; rating: number; comment: string }): ClinicReview => {
      const today = getTodayISO();
      const rev: ClinicReview = {
        id: `rev-${Date.now()}`,
        patientId: user?.id,
        patientName: input.patientName.trim(),
        area: input.area?.trim() || "Gunjial",
        avatarUrl: input.avatarUrl || undefined,
        rating: Math.max(1, Math.min(5, Math.round(input.rating))),
        comment: input.comment.trim(),
        date: today,
        status: "Approved",
        createdAt: new Date().toISOString(),
        isDemo: false,
      };
      setReviews((prev) => [rev, ...prev]);
      pushNotification({
        targetRole: "admin",
        patientName: rev.patientName,
        category: "review",
        titleEn: "New Patient Review Posted",
        titleUr: "نیا مریض ریویو شائع ہوا",
        messageEn: `${rev.patientName} posted a ${rev.rating}-star review.`,
        messageUr: `${rev.patientName} نے ${rev.rating} اسٹار ریویو جمع کرایا۔`,
      });
      return rev;
    },
    [pushNotification, user?.id]
  );

  const updateReviewStatus = useCallback((id: string, status: ReviewStatus) => {
    setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  }, []);

  const submitHomeVisit = useCallback(
    (input: {
      patientName: string;
      phone: string;
      address: string;
      area: string;
      preferredDate: string;
      preferredTime?: string;
      notes: string;
    }): HomeVisitRequest => {
      const hv: HomeVisitRequest = {
        id: `hv-${Date.now()}`,
        patientId: user?.id,
        patientName: input.patientName.trim(),
        phone: input.phone.trim(),
        address: input.address.trim(),
        area: input.area.trim() || "Gunjial",
        preferredDate: input.preferredDate,
        preferredTime: input.preferredTime || "Morning (9 AM - 11 AM)",
        notes: input.notes.trim(),
        status: "Pending",
        createdAt: new Date().toISOString(),
        isDemo: serverConfig.previewMode,
      };
      setHomeVisits((prev) => [hv, ...prev]);
      pushNotification({
        targetRole: "all",
        patientId: user?.id,
        patientName: hv.patientName,
        patientPhone: hv.phone,
        category: "home-visit",
        titleEn: "Home Visit Request Received",
        titleUr: "ہوم وزٹ درخواست موصول ہوئی",
        messageEn: `${hv.patientName} requested a home visit at ${hv.address} (${hv.preferredTime}).`,
        messageUr: `${hv.patientName} نے ${hv.address} میں ہوم وزٹ کی درخواست کی۔`,
      });
      pushActivity({
        patientName: hv.patientName,
        patientId: user?.id || "HOME",
        activity: `Home Visit Request — ${hv.area}`,
        status: "Pending",
      });
      return hv;
    },
    [pushActivity, pushNotification, serverConfig.previewMode, user?.id]
  );

  const updateHomeVisitStatus = useCallback((id: string, status: HomeVisitStatus) => {
    setHomeVisits((prev) => prev.map((hv) => (hv.id === id ? { ...hv, status } : hv)));
  }, []);

  const addFeeRecord = useCallback(
    (input: {
      visitDate: string;
      dueDate?: string;
      tokenNumber?: string;
      patientName: string;
      patientPhone?: string;
      patientId?: string;
      description: string;
      amount: number;
      paymentStatus: PaymentStatus;
    }): FeeRecord => {
      const receiptNumber = generateNextReceiptNumber(feeRecords);
      const rec: FeeRecord = {
        id: `fee-${Date.now()}`,
        receiptNumber,
        patientId: input.patientId || user?.id || "WALK-IN",
        patientPhone: input.patientPhone || clinicSettings.phone,
        visitDate: input.visitDate,
        dueDate: input.dueDate || input.visitDate,
        tokenNumber: input.tokenNumber?.trim() || "A-1",
        patientName: input.patientName.trim(),
        description: input.description.trim() || "Consultation",
        amount: Number(input.amount) || 0,
        paymentStatus: input.paymentStatus,
        createdAt: new Date().toISOString(),
        isDemo: serverConfig.previewMode,
      };
      setFeeRecords((prev) => [rec, ...prev]);
      if (rec.paymentStatus === "Paid") {
        pushActivity({
          patientName: rec.patientName,
          patientId: rec.patientId,
          activity: `Payment Received — Rs. ${rec.amount}`,
          status: "Completed",
        });
      }
      return rec;
    },
    [clinicSettings.phone, feeRecords, pushActivity, serverConfig.previewMode, user?.id]
  );

  const updateFeeStatus = useCallback(
    (id: string, paymentStatus: PaymentStatus) => {
      let target: FeeRecord | undefined;
      setFeeRecords((prev) =>
        prev.map((r) => {
          if (r.id === id) {
            target = r;
            return { ...r, paymentStatus };
          }
          return r;
        })
      );
      if (target && paymentStatus === "Paid") {
        pushActivity({
          patientName: target.patientName,
          patientId: target.patientId,
          activity: `Payment Received — Rs. ${target.amount}`,
          status: "Completed",
        });
      }
    },
    [pushActivity]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  }, []);

  const markNotificationWhatsAppSent = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, whatsappSent: true, isRead: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  }, []);

  const runFeeReminders = useCallback((): number => {
    const unpaid = feeRecords.filter(
      (f) => f.paymentStatus === "Pending" || f.paymentStatus === "Overdue"
    );
    unpaid.forEach((rec) => {
      pushNotification({
        targetRole: "admin",
        patientId: rec.patientId,
        patientName: rec.patientName,
        patientPhone: rec.patientPhone || clinicSettings.phone,
        category: "fee_reminder",
        titleEn: `Fee Reminder — ${rec.receiptNumber}`,
        titleUr: `فیس ریمائنڈر — ${rec.receiptNumber}`,
        messageEn: `Assalam-o-Alaikum ${rec.patientName}, ${clinicSettings.clinicName} ki fee Rs. ${rec.amount} (Receipt ${rec.receiptNumber}) pending hai. Barah-e-karam Dr. Naveed ke clinic par ada karein.`,
        messageUr: `السلام علیکم ${rec.patientName}، ${clinicSettings.clinicNameUr} کی فیس ${rec.amount} روپے (رسید ${rec.receiptNumber}) باقی ہے۔ براہ کرم ڈاکٹر نوید کے کلینک پر جمع کرائیں۔`,
        whatsappSent: false,
      });
    });
    return unpaid.length;
  }, [clinicSettings.clinicName, clinicSettings.clinicNameUr, clinicSettings.phone, feeRecords, pushNotification]);

  const generateWeeklyReports = useCallback((): number => {
    const targetPatient = patients[0];
    if (!targetPatient) return 0;
    pushNotification({
      targetRole: "all",
      patientId: targetPatient.id,
      patientName: targetPatient.name,
      patientPhone: targetPatient.phone,
      category: "weekly_report",
      titleEn: `Weekly Health Summary — ${targetPatient.name}`,
      titleUr: `ہفتہ وار صحت رپورٹ — ${targetPatient.name}`,
      messageEn: `Assalam-o-Alaikum ${targetPatient.name}, is hafte aapka visit summary tayar hai. Aakhri BP: ${targetPatient.latestBp}. Aapki Sehat, Hamari Zimmedari!`,
      messageUr: `السلام علیکم ${targetPatient.name}، اس ہفتے کی صحت رپورٹ تیار ہے۔ آخری بی پی: ${targetPatient.latestBp}۔ آپ کی صحت، ہماری ذمہ داری!`,
      whatsappSent: false,
    });
    return 1;
  }, [patients, pushNotification]);

  const mapWeeklyReportRow = useCallback(
    (row: Record<string, unknown>): WeeklyProgressReport => {
      const validApproval: WeeklyReportApprovalStatus[] = [
        "Pending Approval",
        "Approved",
        "Rejected",
      ];
      const validDelivery: WeeklyReportDeliveryStatus[] = [
        "Not Sent",
        "Queued",
        "Sent",
        "Failed",
      ];
      const rawApproval = String(row.approval_status || "Pending Approval");
      const rawDelivery = String(row.delivery_status || "Not Sent");
      return {
        id: String(row.id),
        appointmentId: row.appointment_id ? String(row.appointment_id) : undefined,
        patientId: row.patient_id ? String(row.patient_id) : undefined,
        patientName: String(row.patient_name || "Patient"),
        phone: String(row.phone || ""),
        patientEmail: row.patient_email ? String(row.patient_email) : undefined,
        weekStart: String(row.week_start || getTodayISO()),
        weekEnd: String(row.week_end || getTodayISO()),
        summary: String(row.summary || ""),
        notes: row.notes ? String(row.notes) : "",
        approvalStatus: validApproval.includes(rawApproval as WeeklyReportApprovalStatus)
          ? (rawApproval as WeeklyReportApprovalStatus)
          : "Pending Approval",
        deliveryStatus: validDelivery.includes(rawDelivery as WeeklyReportDeliveryStatus)
          ? (rawDelivery as WeeklyReportDeliveryStatus)
          : "Not Sent",
        approvedBy: row.approved_by ? String(row.approved_by) : undefined,
        approvedAt: row.approved_at ? String(row.approved_at) : undefined,
        createdAt: row.created_at ? String(row.created_at) : new Date().toISOString(),
      };
    },
    []
  );

  const refreshWeeklyReports = useCallback(async () => {
    const supabase = getSupabaseClient(
      serverConfig.supabaseUrl,
      serverConfig.supabasePublishableKey
    );
    if (!supabase) {
      setWeeklyReportsLoaded(false);
      setWeeklyReportsSyncError(
        language === "ur" ? "Supabase کنیکٹ نہیں ہے۔" : "Supabase is not configured."
      );
      return;
    }

    setWeeklyReportsLoading(true);
    setWeeklyReportsSyncError(null);
    try {
      const { data, error } = await supabase
        .from("weekly_reports")
        .select(
          "id, appointment_id, patient_id, patient_name, phone, patient_email, week_start, week_end, summary, notes, approval_status, delivery_status, approved_by, approved_at, created_at"
        )
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) {
        const missingTable =
          error.code === "PGRST205" ||
          error.code === "42P01" ||
          error.message.toLowerCase().includes("could not find the table");
        setWeeklyReportsLoaded(false);
        setWeeklyReportsSyncError(
          missingTable
            ? language === "ur"
              ? "Supabase میں weekly_reports ٹیبل ابھی موجود نہیں ہے۔ براہ کرم پہلے migration SQL کا جائزہ لے کر چلائیں۔"
              : "Table public.weekly_reports does not exist yet. Review and run the SQL migration in Supabase SQL Editor first."
            : error.message
        );
        return;
      }

      setWeeklyReports(
        Array.isArray(data)
          ? data.map((row) => mapWeeklyReportRow(row as Record<string, unknown>))
          : []
      );
      setWeeklyReportsLoaded(true);
    } catch (err) {
      setWeeklyReportsLoaded(false);
      setWeeklyReportsSyncError(
        err instanceof Error ? err.message : "Failed to load weekly reports."
      );
    } finally {
      setWeeklyReportsLoading(false);
    }
  }, [
    language,
    mapWeeklyReportRow,
    serverConfig.supabasePublishableKey,
    serverConfig.supabaseUrl,
  ]);

  useEffect(() => {
    if (supabaseAuthenticated) {
      void refreshWeeklyReports();
    } else {
      setWeeklyReports([]);
      setWeeklyReportsLoaded(false);
      setWeeklyReportsSyncError(null);
    }
  }, [refreshWeeklyReports, supabaseAuthenticated, user?.id]);

  const createWeeklyReport = useCallback(
    async (input: {
      appointmentId?: string;
      patientId?: string;
      patientName: string;
      phone?: string;
      patientEmail?: string;
      weekStart: string;
      weekEnd: string;
      summary: string;
      notes?: string;
    }): Promise<{ report: WeeklyProgressReport | null; error?: string }> => {
      const supabase = getSupabaseClient(
        serverConfig.supabaseUrl,
        serverConfig.supabasePublishableKey
      );
      if (!supabase) {
        const msg =
          language === "ur" ? "Supabase کنیکٹ نہیں ہے۔" : "Supabase is not configured.";
        showToast(msg);
        return { report: null, error: msg };
      }
      if (!supabaseAuthenticated || user?.role !== "admin") {
        const msg =
          language === "ur"
            ? "رپورٹ محفوظ کرنے کے لیے مستند Supabase ایڈمن لاگ ان درکار ہے۔"
            : "Authenticated Supabase admin sign-in is required to create weekly reports.";
        showToast(msg);
        return { report: null, error: msg };
      }
      const cleanName = input.patientName.trim();
      const cleanSummary = input.summary.trim();
      const cleanEmail = (input.patientEmail || "").trim().toLowerCase();
      if (!cleanName || !cleanSummary) {
        return {
          report: null,
          error:
            language === "ur"
              ? "مریض کا نام اور رپورٹ کا خلاصہ درج کریں۔"
              : "Patient name and progress summary are required.",
        };
      }
      if (!isValidOptionalEmail(cleanEmail)) {
        return {
          report: null,
          error:
            language === "ur"
              ? "براہ کرم درست ای میل ایڈریس درج کریں۔"
              : "Please enter a valid email address or leave it blank.",
        };
      }
      if (!input.weekStart || !input.weekEnd || input.weekEnd < input.weekStart) {
        return {
          report: null,
          error:
            language === "ur"
              ? "ہفتے کی اختتامی تاریخ ابتدائی تاریخ کے برابر یا بعد کی ہونی چاہیے۔"
              : "Week end date must be on or after week start date.",
        };
      }

      const payload = {
        appointment_id:
          input.appointmentId && UUID_REGEX.test(input.appointmentId)
            ? input.appointmentId
            : null,
        patient_id:
          input.patientId && UUID_REGEX.test(input.patientId) ? input.patientId : null,
        patient_name: cleanName,
        phone: (input.phone || "").trim(),
        patient_email: cleanEmail || null,
        week_start: input.weekStart,
        week_end: input.weekEnd,
        summary: cleanSummary,
        notes: (input.notes || "").trim(),
        approval_status: "Pending Approval",
        delivery_status: "Not Sent",
        approved_by: null,
        approved_at: null,
      };

      const { data, error } = await supabase
        .from("weekly_reports")
        .insert(payload)
        .select(
          "id, appointment_id, patient_id, patient_name, phone, patient_email, week_start, week_end, summary, notes, approval_status, delivery_status, approved_by, approved_at, created_at"
        )
        .single();

      if (error || !data) {
        const msg = error?.message || "Failed to save weekly report.";
        console.warn("[Supabase weekly_reports insert]", msg);
        showToast(msg);
        return { report: null, error: msg };
      }

      const created = mapWeeklyReportRow(data as Record<string, unknown>);
      setWeeklyReports((prev) => [created, ...prev]);
      setWeeklyReportsLoaded(true);
      setWeeklyReportsSyncError(null);
      pushActivity({
        patientName: created.patientName,
        patientId: created.appointmentId || "REPORT",
        activity: `Weekly Report Created (Pending Approval) — ${created.weekStart}`,
        status: "Pending",
      });
      showToast(
        language === "ur"
          ? "ہفتہ وار رپورٹ Supabase میں Pending Approval کے طور پر محفوظ ہو گئی!"
          : "Weekly report saved to Supabase (Pending Approval)."
      );
      return { report: created };
    },
    [
      language,
      mapWeeklyReportRow,
      pushActivity,
      serverConfig.supabasePublishableKey,
      serverConfig.supabaseUrl,
      showToast,
      supabaseAuthenticated,
      user?.role,
    ]
  );

  const updateWeeklyReportApproval = useCallback(
    async (
      id: string,
      approvalStatus: "Approved" | "Rejected"
    ): Promise<{ ok: boolean; error?: string }> => {
      const supabase = getSupabaseClient(
        serverConfig.supabaseUrl,
        serverConfig.supabasePublishableKey
      );
      if (!supabase || !UUID_REGEX.test(id)) {
        const msg =
          language === "ur"
            ? "اس رپورٹ کو Supabase میں اپ ڈیٹ نہیں کیا جا سکتا۔"
            : "This report cannot be updated in Supabase.";
        showToast(msg);
        return { ok: false, error: msg };
      }
      if (!supabaseAuthenticated || user?.role !== "admin") {
        const msg =
          language === "ur"
            ? "رپورٹ منظور کرنے کے لیے مستند Supabase ایڈمن لاگ ان درکار ہے۔"
            : "Authenticated Supabase admin access is required to approve or reject reports.";
        showToast(msg);
        return { ok: false, error: msg };
      }

      const approvedAt = approvalStatus === "Approved" ? new Date().toISOString() : null;
      const approvedBy =
        approvalStatus === "Approved" && user?.id && UUID_REGEX.test(user.id)
          ? user.id
          : null;

      const { data, error } = await supabase
        .from("weekly_reports")
        .update({
          approval_status: approvalStatus,
          approved_by: approvedBy,
          approved_at: approvedAt,
        })
        .eq("id", id)
        .select("id, approval_status, approved_by, approved_at");

      if (error || !data || data.length === 0) {
        const msg =
          error?.message || "0 rows updated (check admin RLS policy for weekly_reports).";
        console.warn("[Supabase weekly_reports approve]", msg);
        showToast(
          language === "ur"
            ? "رپورٹ کی حیثیت Supabase میں اپ ڈیٹ نہیں ہو سکی۔ ایڈمن RLS چیک کریں۔"
            : `Could not update report approval in Supabase: ${msg}`
        );
        return { ok: false, error: msg };
      }

      const updated = data[0];
      let targetName = "Patient";
      setWeeklyReports((prev) =>
        prev.map((r) => {
          if (r.id === id) {
            targetName = r.patientName;
            return {
              ...r,
              approvalStatus: String(updated.approval_status) as WeeklyReportApprovalStatus,
              approvedBy: updated.approved_by ? String(updated.approved_by) : undefined,
              approvedAt: updated.approved_at ? String(updated.approved_at) : undefined,
            };
          }
          return r;
        })
      );

      pushActivity({
        patientName: targetName,
        patientId: "REPORT",
        activity: `Weekly Report ${approvalStatus}`,
        status: approvalStatus === "Approved" ? "Completed" : "Alert",
      });
      showToast(
        language === "ur"
          ? approvalStatus === "Approved"
            ? "ہفتہ وار رپورٹ ڈاکٹر کی جانب سے منظور ہو گئی!"
            : "ہفتہ وار رپورٹ مسترد کر دی گئی۔"
          : `Weekly report marked ${approvalStatus} in Supabase.`
      );
      return { ok: true };
    },
    [
      language,
      pushActivity,
      serverConfig.supabasePublishableKey,
      serverConfig.supabaseUrl,
      showToast,
      supabaseAuthenticated,
      user?.id,
      user?.role,
    ]
  );

  const addLabReport = useCallback(
    (input: { patientId: string; title: string; summary: string; fileName: string }): LabReport => {
      const report: LabReport = {
        id: `lab-${Date.now()}`,
        patientId: input.patientId,
        title: input.title.trim(),
        summary: input.summary.trim(),
        fileName: input.fileName || "uploaded_report.pdf",
        date: getTodayISO(),
        reviewedBy: `${clinicSettings.doctorName} (${clinicSettings.doctorQualification})`,
        isDemo: false,
      };
      setLabReports((prev) => [report, ...prev]);
      return report;
    },
    [clinicSettings.doctorName, clinicSettings.doctorQualification]
  );

  const saveAiCheck = useCallback(
    (input: { symptoms: string; language: Language; result: SymptomCheckResult }): SavedAiCheck => {
      const entry: SavedAiCheck = {
        id: `ai-${Date.now()}`,
        patientId: user?.id || selectedPatientId,
        patientName: user?.name || "Walk-in Patient",
        symptoms: input.symptoms,
        language: input.language,
        result: input.result,
        createdAt: new Date().toISOString(),
      };
      setSavedAiChecks((prev) => [entry, ...prev]);
      return entry;
    },
    [selectedPatientId, user?.id, user?.name]
  );

  const visibleNotifications = useMemo(() => {
    return notifications.filter((n) => {
      if (user?.role === "admin") return true;
      if (user?.role === "patient") {
        return n.targetRole === "all" || n.patientId === user.id;
      }
      return n.targetRole === "all" || n.category === "token_confirmed" || n.category === "fee_reminder";
    });
  }, [notifications, user]);

  const unreadCount = useMemo(
    () => visibleNotifications.filter((n) => !n.isRead).length,
    [visibleNotifications]
  );

  const t = TRANSLATIONS[language];

  const value = useMemo<ClinicContextValue>(
    () => ({
      theme,
      setTheme,
      language,
      setLanguage,
      t,
      deviceView,
      setDeviceView,
      activePage,
      setActivePage,
      authMode,
      setAuthMode,
      user,
      authToken,
      setAuthSession,
      loginDemoPatient,
      loginDemoAdmin,
      logout,
      serverConfig,
      refreshServerConfig,
      supabaseAuthenticated,
      supabaseAuthEmail,
      clinicSettings,
      updateClinicSettings,
      resetClinicDefaults,
      patients,
      selectedPatientId,
      setSelectedPatientId,
      appointments,
      appointmentsLoading,
      appointmentsSyncError,
      appointmentsFromSupabase,
      refreshAppointments,
      bookAppointment,
      updateAppointmentStatus,
      callNextQueueToken,
      reviews,
      submitReview,
      updateReviewStatus,
      homeVisits,
      submitHomeVisit,
      updateHomeVisitStatus,
      feeRecords,
      addFeeRecord,
      updateFeeStatus,
      notifications,
      visibleNotifications,
      unreadCount,
      markNotificationRead,
      markNotificationWhatsAppSent,
      markAllNotificationsRead,
      runFeeReminders,
      generateWeeklyReports,
      weeklyReports,
      weeklyReportsLoading,
      weeklyReportsSyncError,
      weeklyReportsLoaded,
      refreshWeeklyReports,
      createWeeklyReport,
      updateWeeklyReportApproval,
      visitLogs,
      labReports,
      addLabReport,
      savedAiChecks,
      saveAiCheck,
      activityFeed,
      bookingModalOpen,
      setBookingModalOpen,
      toastMessage,
      showToast,
      aiSeedPrompt,
      setAiSeedPrompt,
    }),
    [
      theme,
      setTheme,
      language,
      setLanguage,
      t,
      deviceView,
      setDeviceView,
      activePage,
      authMode,
      user,
      authToken,
      setAuthSession,
      loginDemoPatient,
      loginDemoAdmin,
      logout,
      serverConfig,
      refreshServerConfig,
      supabaseAuthenticated,
      supabaseAuthEmail,
      clinicSettings,
      updateClinicSettings,
      resetClinicDefaults,
      patients,
      selectedPatientId,
      appointments,
      appointmentsLoading,
      appointmentsSyncError,
      appointmentsFromSupabase,
      refreshAppointments,
      bookAppointment,
      updateAppointmentStatus,
      callNextQueueToken,
      reviews,
      submitReview,
      updateReviewStatus,
      homeVisits,
      submitHomeVisit,
      updateHomeVisitStatus,
      feeRecords,
      addFeeRecord,
      updateFeeStatus,
      notifications,
      visibleNotifications,
      unreadCount,
      markNotificationRead,
      markNotificationWhatsAppSent,
      markAllNotificationsRead,
      runFeeReminders,
      generateWeeklyReports,
      weeklyReports,
      weeklyReportsLoading,
      weeklyReportsSyncError,
      weeklyReportsLoaded,
      refreshWeeklyReports,
      createWeeklyReport,
      updateWeeklyReportApproval,
      visitLogs,
      labReports,
      addLabReport,
      savedAiChecks,
      saveAiCheck,
      activityFeed,
      bookingModalOpen,
      toastMessage,
      showToast,
      aiSeedPrompt,
    ]
  );

  return <ClinicContext.Provider value={value}>{children}</ClinicContext.Provider>;
};

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) {
    throw new Error("useClinic must be used within a ClinicProvider");
  }
  return ctx;
}
