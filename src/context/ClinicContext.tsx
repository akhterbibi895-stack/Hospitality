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
import { generateNextReceiptNumber, generateNextToken, getTodayISO } from "../utils/clinicLogic";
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
  clinicSettings: ClinicSettings;
  updateClinicSettings: (next: ClinicSettings) => void;
  resetClinicDefaults: () => void;
  patients: PatientSummary[];
  selectedPatientId: string;
  setSelectedPatientId: (id: string) => void;
  appointments: Appointment[];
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
  const [reviews, setReviews] = useState<ClinicReview[]>(() => createDemoReviews());
  const [homeVisits, setHomeVisits] = useState<HomeVisitRequest[]>(() => createDemoHomeVisits());
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>(() => createDemoFeeRecords());
  const [notifications, setNotifications] = useState<ClinicNotification[]>(() =>
    createInitialNotifications()
  );
  const [visitLogs] = useState<VisitLogEntry[]>(() => createDemoVisitLogs());
  const [labReports, setLabReports] = useState<LabReport[]>(() => createDemoLabReports());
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

  const setAuthSession = useCallback((token: string | null, nextUser: UserProfile | null) => {
    setAuthToken(token);
    setUser(nextUser);
    if (nextUser?.role === "patient") {
      setSelectedPatientId(nextUser.id);
    }
  }, []);

  const loginDemoPatient = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/demo-patient", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Unable to open patient preview.");
        return false;
      }
      setAuthSession(data.token, data.user);
      setActivePage("dashboard");
      showToast(
        language === "ur"
          ? `صارف (${data.user.name}) کے طور پر سائن ان ہو گیا`
          : `Signed in as User (${data.user.name})`
      );
      return true;
    } catch {
      showToast("Connection error. Please try again.");
      return false;
    }
  }, [language, setAuthSession, showToast]);

  const loginDemoAdmin = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch("/api/auth/demo-admin", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Please sign in via Admin Login.");
        setAuthMode("admin-login");
        setActivePage("auth");
        return false;
      }
      setAuthSession(data.token, data.user);
      setActivePage("dashboard");
      showToast(
        language === "ur"
          ? `ایڈمن (${data.user.name}) کے طور پر سائن ان ہو گیا`
          : `Signed in as Admin (${data.user.name})`
      );
      return true;
    } catch {
      showToast("Connection error. Please try again.");
      return false;
    }
  }, [language, setAuthSession, showToast]);

  const logout = useCallback(async () => {
    if (authToken) {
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
    setActivePage("home");
    showToast(language === "ur" ? "لاگ آؤٹ مکمل ہو گیا" : "Signed out successfully.");
  }, [authToken, language, showToast]);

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
      const patientId =
        user?.role === "patient"
          ? user.id
          : `NV-${Math.floor(10300 + Math.random() * 89000)}`;
      const aptFee = clinicSettings.consultationFee || 500;
      const normalizedEmail = (input.patientEmail || "").trim().toLowerCase();
      const supabasePatientId =
        user?.id && UUID_REGEX.test(user.id) ? user.id : null;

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
            ? "Supabase میں appointments ٹیبل نہیں ملا۔ براہ کرم Settings والا SQL چلائیں۔"
            : "The appointments table was not found in Supabase. Run the SQL from Settings in Supabase SQL Editor."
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
      setAppointments((prev) =>
        prev.map((apt) => {
          if (apt.id === id) {
            target = apt;
            return { ...apt, status };
          }
          return apt;
        })
      );
      if (target) {
        pushNotification({
          targetRole: "all",
          patientId: target.patientId,
          patientName: target.patientName,
          patientPhone: target.phone,
          category: "status",
          titleEn: `Token ${target.tokenNumber}: ${status}`,
          titleUr: `ٹوکن ${target.tokenNumber}: ${TRANSLATIONS.ur.statuses[status] || status}`,
          messageEn: `Appointment for ${target.patientName} is now ${status}.`,
          messageUr: `${target.patientName} کی اپائنٹمنٹ اب ${TRANSLATIONS.ur.statuses[status] || status} ہے۔`,
        });
        pushActivity({
          patientName: target.patientName,
          patientId: target.patientId,
          activity: `Token ${target.tokenNumber} marked ${status}`,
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
            .then(({ error }) => {
              if (error) {
                console.warn("[Supabase appointments update]", error.message);
                showToast(
                  language === "ur"
                    ? `اسٹیٹس صرف مقامی طور پر بدلا۔ Supabase اپ ڈیٹ کے لیے ایڈمن لاگ ان درکار ہے۔`
                    : `Status changed locally only. Supabase update requires authenticated admin access.`
                );
              }
            });
        } else {
          showToast(
            language === "ur"
              ? `ٹوکن ${target.tokenNumber} کا اسٹیٹس صرف مقامی اسکرین پر بدلا ہے (Supabase میں اپ ڈیٹ نہیں ہوا)۔`
              : `Token ${target.tokenNumber} status updated locally only (not synced to Supabase).`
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
      clinicSettings,
      updateClinicSettings,
      resetClinicDefaults,
      patients,
      selectedPatientId,
      setSelectedPatientId,
      appointments,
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
      clinicSettings,
      updateClinicSettings,
      resetClinicDefaults,
      patients,
      selectedPatientId,
      appointments,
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
