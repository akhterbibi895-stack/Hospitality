import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  BarChart3,
  Calendar,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Lock,
  LogIn,
  Pill,
  Plus,
  Receipt,
  RefreshCw,
  Sparkles,
  Thermometer,
  User,
  Users,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useClinic } from "../context/ClinicContext";
import {
  DAILY_APPOINTMENTS_BAR_SEED,
  MONTHLY_VISITS_PATIENT_SEED,
  WEEKLY_PATIENTS_LINE_SEED,
  DEFAULT_DOCTOR_PHOTO_URL,
} from "../data/seedData";
import { computeFeeTotals, getTodayISO, isValidOptionalEmail, sanitizeUrl } from "../utils/clinicLogic";
import { StatusText } from "../components/StatusText";

export const DashboardPage: React.FC = () => {
  const {
    language,
    user,
    setAuthMode,
    setActivePage,
    loginDemoPatient,
    loginDemoAdmin,
    setBookingModalOpen,
    clinicSettings,
    patients,
    appointments,
    appointmentsLoading,
    appointmentsSyncError,
    appointmentsFromSupabase,
    refreshAppointments,
    updateAppointmentStatus,
    supabaseAuthenticated,
    supabaseAuthEmail,
    weeklyReports,
    weeklyReportsLoading,
    weeklyReportsSyncError,
    weeklyReportsLoaded,
    refreshWeeklyReports,
    createWeeklyReport,
    updateWeeklyReportApproval,
    feeRecords,
    visitLogs,
    labReports,
    savedAiChecks,
    activityFeed,
    setSelectedPatientId,
  } = useClinic();

  const isUr = language === "ur";
  const [aptFilter, setAptFilter] = useState<
    "all" | "Pending" | "Confirmed" | "Completed" | "Cancelled"
  >("all");
  const [reportFilter, setReportFilter] = useState<
    "all" | "Pending Approval" | "Approved" | "Rejected"
  >("all");
  const [reportFormOpen, setReportFormOpen] = useState(false);
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportFormError, setReportFormError] = useState<string | null>(null);
  const defaultWeekEnd = getTodayISO();
  const defaultWeekStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return getTodayISO(d);
  }, []);
  const [reportAppointmentId, setReportAppointmentId] = useState<string>("");
  const [reportPatientName, setReportPatientName] = useState<string>("");
  const [reportPhone, setReportPhone] = useState<string>("");
  const [reportEmail, setReportEmail] = useState<string>("");
  const [reportWeekStart, setReportWeekStart] = useState<string>(defaultWeekStart);
  const [reportWeekEnd, setReportWeekEnd] = useState<string>(defaultWeekEnd);
  const [reportSummary, setReportSummary] = useState<string>("");
  const [reportNotes, setReportNotes] = useState<string>("");
  const [approvingReportId, setApprovingReportId] = useState<string | null>(null);

  const feeTotals = useMemo(() => computeFeeTotals(feeRecords), [feeRecords]);

  useEffect(() => {
    if (user?.role === "admin") {
      void refreshAppointments();
      if (supabaseAuthenticated) {
        void refreshWeeklyReports();
      }
    }
  }, [user?.role, supabaseAuthenticated, refreshAppointments, refreshWeeklyReports]);

  // 1. Login Required Gate (Screenshot 275)
  if (!user) {
    return (
      <div className="min-h-[62vh] flex items-center justify-center py-10">
        <div
          className="w-full max-w-[460px] rounded-2xl border p-8 text-center space-y-5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div
            className="mx-auto h-14 w-14 rounded-2xl flex items-center justify-center"
            style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
          >
            <Lock className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-bold text-[var(--text)]">
              {isUr ? "لاگ ان درکار ہے" : "Login Required"}
            </h1>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {isUr
                ? "اس اسکرین کو محفوظ طریقے سے کھولنے کے لیے اپنے صارف (مریض) یا ڈاکٹر نوید (ایڈمن) اکاؤنٹ سے سائن ان کریں۔"
                : `Please sign in with your User (Patient) or ${clinicSettings.doctorName} (${clinicSettings.doctorQualification} / Admin) account to open this screen securely.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                setAuthMode("patient-login");
                setActivePage("auth");
              }}
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold theme-btn-primary"
            >
              <LogIn className="h-4 w-4" />
              <span>{isUr ? "لاگ ان صفحہ" : "Go to Login"}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setActivePage("auth");
              }}
              className="rounded-lg border px-5 py-2.5 text-sm font-semibold hover:bg-[var(--surface-alt)]"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              {isUr ? "سائن اپ" : "Sign Up"}
            </button>
          </div>

          <div className="border-t pt-5 space-y-3" style={{ borderColor: "var(--border)" }}>
            <div className="text-xs font-medium text-[var(--text-subtle)]">
              {isUr ? "فوری ڈیمو رسائی" : "Quick Demo Access"}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={loginDemoPatient}
                className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold hover:bg-[var(--primary-soft)] transition-colors"
                style={{
                  backgroundColor: "var(--surface-alt)",
                  borderColor: "var(--border)",
                  color: "var(--primary)",
                }}
              >
                <User className="h-4 w-4" />
                <span>{isUr ? "یوزر ڈیش بورڈ" : "User Dashboard"}</span>
              </button>
              <button
                type="button"
                onClick={loginDemoAdmin}
                className="inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold hover:bg-[var(--primary-soft)] transition-colors"
                style={{
                  backgroundColor: "var(--surface-alt)",
                  borderColor: "var(--border)",
                  color: "var(--primary)",
                }}
              >
                <LayoutDashboard className="h-4 w-4" />
                <span>{isUr ? "ایڈمن ڈیش بورڈ" : "Admin Dashboard"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 2. USER / PATIENT DASHBOARD (Screenshots 276–278)
  if (user.role === "patient") {
    const patientRecord = patients.find((p) => p.id === user.id) || {
      id: user.id,
      name: user.name,
      age: user.age || 28,
      gender: user.gender || "Male",
      bloodGroup: user.bloodGroup || "B+",
      phone: user.phone || "0301 2345678",
      address: user.address || "Mohalla Khas, Gunjial",
      latestBp: "120/80",
      primaryDisease: "Seasonal Viral Fever",
    };

    const myVisits = visitLogs.filter((v) => v.patientId === patientRecord.id);
    const displayVisits = myVisits.length > 0 ? myVisits : visitLogs.slice(0, 2);
    const myPrescriptions = displayVisits.flatMap((v) => v.prescriptions);
    const myReports = labReports.filter((r) => r.patientId === patientRecord.id);
    const myAppointments = appointments.filter((a) => a.patientId === patientRecord.id);
    const myUpcoming =
      myAppointments.find((a) => a.status !== "Completed" && a.status !== "Cancelled") || null;
    const mySavedAi = savedAiChecks.filter((c) => !c.patientId || c.patientId === patientRecord.id);
    const latestVitals = displayVisits[0]?.vitals || {
      bp: "120/80",
      heartRate: "74 bpm",
      temp: "98.6°F",
      spo2: "98%",
    };

    const diseaseData = [
      { name: "Seasonal Viral Fever", value: 1, color: "#145fe0" },
      { name: "Mild Gastritis", value: 1, color: "#0ea5e9" },
    ];

    const initials = patientRecord.name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return (
      <div className="space-y-6">
        {/* Patient Profile Header Banner */}
        <div
          className="rounded-2xl border p-6 space-y-5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="h-16 w-16 rounded-2xl flex items-center justify-center text-white font-display font-bold text-2xl shrink-0"
                style={{ backgroundColor: "var(--primary)" }}
              >
                {initials}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--text)]">
                  {patientRecord.name}
                </h1>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
                  ID:{" "}
                  <span className="font-mono-num font-bold" style={{ color: "var(--primary)" }}>
                    {patientRecord.id}
                  </span>{" "}
                  · {patientRecord.age} Years ({patientRecord.gender}) · Blood Group:{" "}
                  <strong className="text-[var(--text)]">{patientRecord.bloodGroup}</strong>
                </p>
                <p className="text-xs text-[var(--text-subtle)] mt-0.5">
                  <span className="font-mono-num">{patientRecord.phone}</span> · {patientRecord.address}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedPatientId(patientRecord.id);
                  setActivePage("visit-history");
                }}
                className="rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-[var(--surface-alt)]"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {isUr ? "مکمل ریکارڈ دیکھیں" : "View Full Record"}
              </button>
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold theme-btn-primary"
              >
                {isUr ? "اگلا ٹوکن بک کریں" : "Book Next Token"}
              </button>
            </div>
          </div>

          {/* 4 KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                label: isUr ? "بلڈ پریشر" : "Blood Pressure",
                val: latestVitals.bp,
                sub: isUr ? "mmHg (آخری ریڈنگ)" : "mmHg (latest reading)",
              },
              {
                label: isUr ? "کل وزٹس" : "Total Visits",
                val: String(displayVisits.length),
                sub: isUr ? `${clinicSettings.doctorNameUr} کا ریکارڈ` : `Recorded by ${clinicSettings.doctorName}`,
              },
              {
                label: isUr ? "نسخہ جات" : "Prescriptions",
                val: String(myPrescriptions.length),
                sub: isUr ? "فعال اور حالیہ ادویات" : "Active & recent items",
              },
              {
                label: isUr ? "لیب رپورٹس" : "Lab Reports",
                val: String(myReports.length || 2),
                sub: isUr ? "محفوظ ذاتی ریکارڈ" : "Private vault records",
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl p-4 border"
                style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
              >
                <div className="text-xs text-[var(--text-muted)]">{kpi.label}</div>
                <div className="font-display font-bold text-2xl font-mono-num text-[var(--text)] mt-1">
                  {kpi.val}
                </div>
                <div className="text-[11px] text-[var(--text-subtle)] mt-0.5">{kpi.sub}</div>
              </div>
            ))}
          </div>
        </div>

        {/* 2 Charts Row: Monthly Visits Bar + Disease Report Donut */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div
            className="lg:col-span-7 rounded-2xl border p-6"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <h2 className="font-display font-bold text-base text-[var(--text)]">
              {isUr ? "ماہانہ وزٹس" : "Monthly Visits"}
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-4">
              {isUr ? "پچھلے 6 مہینوں کے آپ کے کلینک وزٹس" : "Your clinic visits over the last 6 months"}
            </p>
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY_VISITS_PATIENT_SEED} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border)",
                      borderRadius: "10px",
                      color: "var(--text)",
                    }}
                  />
                  <Bar dataKey="visits" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={54} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className="lg:col-span-5 rounded-2xl border p-6 flex flex-col justify-between"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text)]">
                {isUr ? "بیماری کی رپورٹ" : "Disease Report"}
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {isUr ? "آپ کے وزٹس سے ریکارڈ شدہ علامات" : "Conditions recorded from your visits"}
              </p>
            </div>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={diseaseData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={74}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {diseaseData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5 text-xs">
              {diseaseData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-[var(--text-muted)]">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    {item.name}
                  </span>
                  <span className="font-mono-num font-bold text-[var(--text)]">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3-Column Row: Upcoming Token + Recent Vitals + Follow-Up Advice */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div
            className="rounded-2xl border p-5 flex flex-col justify-between gap-4"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <div className="space-y-3">
              <div className="rounded-xl p-4" style={{ backgroundColor: "var(--primary-soft)" }}>
                {myUpcoming ? (
                  <>
                    <div className="text-xs font-semibold" style={{ color: "var(--primary)" }}>
                      Token {myUpcoming.tokenNumber} · {myUpcoming.status.toLowerCase()}
                    </div>
                    <div className="font-display font-bold text-base text-[var(--text)] mt-1">
                      {myUpcoming.visitType}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">
                      {myUpcoming.date} · {myUpcoming.preferredTime}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-semibold" style={{ color: "var(--primary)" }}>
                      {isUr ? "آنے والی اپائنٹمنٹ" : "Upcoming Appointment"}
                    </div>
                    <div className="font-display font-bold text-base text-[var(--text)] mt-1">
                      {isUr ? "کوئی آنے والی اپائنٹمنٹ نہیں" : "No upcoming appointment"}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] mt-1">
                      {isUr
                        ? "نیا ٹوکن بک کرنے کے لیے 'اگلا ٹوکن بک کریں' پر کلک کریں۔"
                        : "Use Book Next Token to schedule a visit."}
                    </div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3 px-1">
                <img
                  src={sanitizeUrl(clinicSettings.doctorPhotoUrl, true) || DEFAULT_DOCTOR_PHOTO_URL}
                  alt={clinicSettings.doctorName}
                  className="h-10 w-10 rounded-full object-cover object-[75%_18%]"
                />
                <div>
                  <div className="text-sm font-bold text-[var(--text)]">
                    {clinicSettings.doctorName}, {clinicSettings.doctorQualification}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">{clinicSettings.address}</div>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("queue")}
              className="w-full rounded-lg border py-2 text-xs font-semibold hover:bg-[var(--surface-alt)]"
              style={{ borderColor: "var(--border)", color: "var(--primary)" }}
            >
              {isUr ? "قطار دیکھیں" : "Manage Queue"}
            </button>
          </div>

          <div
            className="rounded-2xl border p-5 space-y-3"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <h3 className="font-display font-bold text-sm text-[var(--text)]">
              {isUr ? "تازہ علامات (وائٹلز)" : "Recent Vitals"}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl p-3 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
                <div className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
                  <Activity className="h-3.5 w-3.5" /> Blood Pressure
                </div>
                <div className="font-display font-bold text-lg font-mono-num text-[var(--text)] mt-1">
                  {latestVitals.bp}
                </div>
              </div>
              <div className="rounded-xl p-3 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
                <div className="text-[11px] text-[var(--text-muted)]">Heart Rate</div>
                <div className="font-display font-bold text-lg font-mono-num text-[var(--text)] mt-1">
                  {latestVitals.heartRate}
                </div>
              </div>
              <div className="rounded-xl p-3 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
                <div className="text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
                  <Thermometer className="h-3.5 w-3.5" /> Temp
                </div>
                <div className="font-display font-bold text-lg font-mono-num text-[var(--text)] mt-1">
                  {latestVitals.temp}
                </div>
              </div>
              <div className="rounded-xl p-3 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
                <div className="text-[11px] text-[var(--text-muted)]">Oxygen SpO2</div>
                <div className="font-display font-bold text-lg font-mono-num text-[var(--text)] mt-1">
                  {latestVitals.spo2}
                </div>
              </div>
            </div>
          </div>

          <div
            className="rounded-2xl border p-5 flex flex-col justify-between gap-4"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <div className="space-y-3">
              <h3 className="font-display font-bold text-sm text-[var(--text)]">
                {isUr ? "فالو اپ اور اے آئی مشورہ" : "Follow-Up & AI Advisor"}
              </h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {displayVisits[0]?.notes || "Rest advised, plenty of fluids."}
              </p>
              <div className="rounded-xl px-4 py-3 text-xs font-medium" style={{ backgroundColor: "var(--surface-alt)" }}>
                Follow-up on record:{" "}
                <strong className="font-mono-num text-[var(--text)]">
                  {displayVisits[0]?.followUpDate || "2027-01-07"}
                </strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("ai-check")}
              className="w-full rounded-lg py-2.5 text-xs font-semibold theme-btn-primary inline-flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isUr ? "اے آئی چیک اپ ایڈوائزر" : "Ask AI Checkup Advisor"}</span>
            </button>
          </div>
        </div>

        {/* Prescriptions & Lab Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base inline-flex items-center gap-2 text-[var(--text)]">
                <Pill className="h-4 w-4" style={{ color: "var(--primary)" }} />
                <span>{isUr ? "نسخہ جات" : "Prescriptions"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setActivePage("visit-history")}
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--primary)" }}
              >
                {isUr ? "سب دیکھیں" : "View All"}
              </button>
            </div>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {myPrescriptions.map((rx) => (
                <div key={rx.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[var(--text)]">{rx.medicine}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {rx.dosage} · {rx.timing}
                    </div>
                  </div>
                  <span className="text-xs font-mono-num text-[var(--text-subtle)] shrink-0">
                    {rx.date}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-base inline-flex items-center gap-2 text-[var(--text)]">
                <FileText className="h-4 w-4" style={{ color: "var(--primary)" }} />
                <span>{isUr ? "لیب رپورٹس" : "Lab Reports"}</span>
              </h3>
              <button
                type="button"
                onClick={() => setActivePage("visit-history")}
                className="text-xs font-semibold hover:underline"
                style={{ color: "var(--primary)" }}
              >
                {isUr ? "سب دیکھیں" : "View All"}
              </button>
            </div>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {(myReports.length > 0 ? myReports : labReports.slice(0, 2)).map((rep) => (
                <div key={rep.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[var(--text)]">{rep.title}</div>
                    <div className="text-xs text-[var(--text-muted)]">{rep.summary}</div>
                  </div>
                  <span className="text-xs font-mono-num text-[var(--text-subtle)] shrink-0">
                    {rep.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* My Appointments Table */}
        <div
          className="rounded-2xl border p-6 space-y-4"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--text)]">
                {isUr ? "میری اپائنٹمنٹس" : "My Appointments"}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? "صرف آپ کے اکاؤنٹ سے بک کردہ ٹوکن اور اپائنٹمنٹس"
                  : "Tokens and appointments booked from your account"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBookingModalOpen(true)}
              className="text-xs font-semibold hover:underline whitespace-nowrap"
              style={{ color: "var(--primary)" }}
            >
              {isUr ? "+ نیا ٹوکن" : "+ Book Token"}
            </button>
          </div>
          {myAppointments.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] py-2">
              {isUr
                ? "ابھی تک آپ کے اکاؤنٹ پر کوئی اپائنٹمنٹ محفوظ نہیں ہے۔"
                : "No appointments found for your account yet."}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-start">
                <thead>
                  <tr className="border-b text-xs text-[var(--text-muted)]" style={{ borderColor: "var(--border)" }}>
                    <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "ٹوکن" : "Token"}</th>
                    <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "تاریخ اور وقت" : "Date & Time"}</th>
                    <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "وزٹ کی قسم" : "Visit Type"}</th>
                    <th className="py-2.5 text-end font-semibold">{isUr ? "سٹیٹس" : "Status"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                  {myAppointments.map((apt) => (
                    <tr key={apt.id}>
                      <td className="py-3 pe-4 font-mono-num font-bold text-[var(--text)] whitespace-nowrap">
                        {apt.tokenNumber}
                      </td>
                      <td className="py-3 pe-4 font-mono-num text-xs text-[var(--text-muted)] whitespace-nowrap">
                        {apt.date} · {apt.preferredTime}
                      </td>
                      <td className="py-3 pe-4 text-xs font-medium text-[var(--text)]">
                        {apt.visitType}
                      </td>
                      <td className="py-3 text-end whitespace-nowrap">
                        <StatusText status={apt.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* My Visit History Table */}
        <div
          className="rounded-2xl border p-6 space-y-4"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-base text-[var(--text)]">
                {isUr ? "میری وزٹ ہسٹری" : "My Visit History"}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? "آپ کے ذاتی کلینک وزٹس، بی پی ریڈنگ اور فالو اپ تاریخیں"
                  : "Your personal clinic visits, BP readings, diagnosis, and follow-up dates"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("visit-history")}
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--primary)" }}
            >
              {isUr ? "مکمل ہسٹری" : "Full History"}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead>
                <tr className="border-b text-xs text-[var(--text-muted)]" style={{ borderColor: "var(--border)" }}>
                  <th className="py-2.5 pe-4 text-start font-semibold">Date</th>
                  <th className="py-2.5 pe-4 text-start font-semibold">Diagnosis / Symptoms</th>
                  <th className="py-2.5 pe-4 text-start font-semibold">BP</th>
                  <th className="py-2.5 text-end font-semibold">Follow-Up</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {displayVisits.map((v) => (
                  <tr key={v.id}>
                    <td className="py-3 pe-4 font-mono-num text-xs text-[var(--text-muted)] whitespace-nowrap">{v.date}</td>
                    <td className="py-3 pe-4">
                      <div className="font-bold text-[var(--text)]">{v.diagnosis}</div>
                      <div className="text-xs text-[var(--text-muted)]">{v.symptoms}</div>
                    </td>
                    <td className="py-3 pe-4 font-mono-num font-semibold text-[var(--text)]">{v.vitals.bp}</td>
                    <td className="py-3 text-end font-mono-num font-semibold whitespace-nowrap" style={{ color: "var(--primary)" }}>
                      {v.followUpDate}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* My Saved AI Checks */}
        <div
          className="rounded-2xl border p-6 space-y-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display font-bold text-base inline-flex items-center gap-2 text-[var(--text)]">
                <Sparkles className="h-4 w-4" style={{ color: "var(--primary)" }} />
                <span>{isUr ? "میرے محفوظ اے آئی چیکس" : "My Saved AI Checks"}</span>
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? "اے آئی علامات چیک سے محفوظ کردہ نتائج"
                  : "Your saved results from AI Symptom Check and Checkup Advisor"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage("ai-check")}
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--primary)" }}
            >
              {isUr ? "اے آئی چیک کھولیں" : "Open AI Check"}
            </button>
          </div>
          {mySavedAi.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] pt-1">
              {isUr
                ? "ابھی تک کوئی اے آئی نتیجہ محفوظ نہیں ہوا۔"
                : "No saved AI results yet. Run AI Check or AI Checkup Advisor to save results here."}
            </p>
          ) : (
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {mySavedAi.map((c) => (
                <div key={c.id} className="py-2.5 text-xs">
                  <div className="font-bold text-[var(--text)]">{c.result.careLevelTitle}</div>
                  <div className="text-[var(--text-muted)]">{c.symptoms}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. ADMIN DASHBOARD (Screenshots 279–281)
  const diseasePieData = [
    { name: "Seasonal Fever", value: 1, color: "#145fe0" },
    { name: "Hypertension", value: 1, color: "#0ea5e9" },
    { name: "Diabetes", value: 1, color: "#10b981" },
    { name: "Gastritis", value: 1, color: "#6366f1" },
    { name: "Asthma", value: 1, color: "#f59e0b" },
  ];

  const completedCount = appointments.filter((a) => a.status === "Completed").length;
  const confirmedCount = appointments.filter((a) => a.status === "Confirmed" || a.status === "Serving").length;
  const waitingCount = appointments.filter((a) => a.status === "Waiting" || a.status === "Pending").length;
  const pendingOnlyCount = appointments.filter((a) => a.status === "Pending").length;
  const statusDonutData = [
    { name: "Completed", value: Math.max(completedCount, 1), color: "#10b981" },
    { name: "Confirmed", value: Math.max(confirmedCount, 2), color: "#145fe0" },
    { name: "Waiting", value: Math.max(waitingCount, 3), color: "#f59e0b" },
  ];
  const totalRingTokens = statusDonutData.reduce((s, d) => s + d.value, 0);

  const filteredAppointments =
    aptFilter === "all"
      ? appointments
      : appointments.filter((a) => a.status === aptFilter);

  const statusColorFor = (status: string) => {
    switch (status) {
      case "Confirmed":
      case "Serving":
        return "var(--primary)";
      case "Completed":
        return "var(--success)";
      case "Cancelled":
        return "var(--danger)";
      case "Pending":
      case "Waiting":
      default:
        return "var(--warning)";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {isUr
              ? `ایڈمن ڈیش بورڈ — ${clinicSettings.doctorNameUr}`
              : `Admin Dashboard — ${clinicSettings.doctorName}`}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">
            {isUr
              ? "کلینک کا لائیو خلاصہ: مریض، اپائنٹمنٹس، آمدنی، ادویات اور تازہ ریکارڈ۔"
              : "Live clinic overview: patients, appointments, revenue, pharmacy, and latest records."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActivePage("visit-history")}
            className="rounded-lg border px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-[var(--surface-alt)]"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            {isUr ? "مریض" : "Patients"}
          </button>
          <button
            type="button"
            onClick={() => setBookingModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs sm:text-sm font-semibold theme-btn-primary"
          >
            <Plus className="h-4 w-4" />
            <span>{isUr ? "نئی اپائنٹمنٹ" : "New Appointment"}</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Cards (Screenshot 279) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="rounded-2xl border p-5 flex items-start justify-between gap-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {isUr ? "کل مریض" : "Total Patients"}
            </div>
            <div className="font-display font-bold text-3xl font-mono-num text-[var(--text)] mt-2">
              {patients.length}
            </div>
            <div className="text-xs text-[var(--text-subtle)] mt-1">
              {savedAiChecks.length} saved AI checks
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}>
            <Users className="h-5 w-5" />
          </div>
        </div>

        <div
          className="rounded-2xl border p-5 flex items-start justify-between gap-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {isUr ? "اپائنٹمنٹس" : "Appointments"}
            </div>
            <div className="font-display font-bold text-3xl font-mono-num text-[var(--text)] mt-2">
              {appointments.length}
            </div>
            <div className="text-xs text-[var(--text-subtle)] mt-1">
              {confirmedCount} confirmed · {pendingOnlyCount} pending
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}>
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        <div
          className="rounded-2xl border p-5 flex items-start justify-between gap-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {isUr ? "آمدنی" : "Revenue"}
            </div>
            <div className="font-display font-bold text-3xl font-mono-num text-[var(--text)] mt-2">
              Rs. {feeTotals.paid.toLocaleString()}
            </div>
            <div className="text-xs font-medium mt-1" style={{ color: "var(--warning)" }}>
              Pending: Rs. {feeTotals.pending.toLocaleString()}
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--success-soft)", color: "var(--success)" }}>
            <Receipt className="h-5 w-5" />
          </div>
        </div>

        <div
          className="rounded-2xl border p-5 flex items-start justify-between gap-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div>
            <div className="text-xs font-medium text-[var(--text-muted)]">
              {isUr ? "ادویات" : "Medicines"}
            </div>
            <div className="font-display font-bold text-3xl font-mono-num text-[var(--text)] mt-2">
              271
            </div>
            <div className="text-xs font-medium mt-1" style={{ color: "var(--danger)" }}>
              3 item(s) low stock
            </div>
          </div>
          <div className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "var(--primary-soft)", color: "#6366f1" }}>
            <Pill className="h-5 w-5" />
          </div>
        </div>
      </div>

      {/* 2x2 Charts Grid (Screenshots 279–280) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* A. Weekly Patients Line Chart */}
        <div
          className="rounded-2xl border p-6"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <h2 className="font-display font-bold text-base text-[var(--text)]">
            {isUr ? "ہفتہ وار مریض (لائن چارٹ)" : "Weekly Patients (Line Chart)"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-4">
            {isUr ? "گزشتہ 7 دنوں کا رجحان" : "Patient visits trend over the last 7 days"}
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={WEEKLY_PATIENTS_LINE_SEED} margin={{ top: 10, right: 16, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "10px",
                    color: "var(--text)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="patients"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "var(--chart-1)" }}
                  activeDot={{ r: 6 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* B. Daily Appointments Bar Chart */}
        <div
          className="rounded-2xl border p-6"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <h2 className="font-display font-bold text-base text-[var(--text)] inline-flex items-center gap-2">
            <BarChart3 className="h-4 w-4" style={{ color: "var(--primary)" }} />
            <span>{isUr ? "روزانہ اپائنٹمنٹس (بار چارٹ)" : "Daily Appointments (Bar Chart)"}</span>
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-4">
            {isUr ? "اس ہفتے روزانہ جاری کردہ ٹوکن" : "Tokens issued each day this week"}
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DAILY_APPOINTMENTS_BAR_SEED} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    borderRadius: "10px",
                    color: "var(--text)",
                  }}
                />
                <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} maxBarSize={48} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* C. Diseases Distribution Pie Chart */}
        <div
          className="rounded-2xl border p-6"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <h2 className="font-display font-bold text-base text-[var(--text)]">
            {isUr ? "بیماریوں کی تقسیم (پائی چارٹ)" : "Diseases Distribution (Pie Chart)"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-2">
            {isUr ? "رجسٹرڈ مریضوں کی بنیادی علامات" : "Primary conditions across registered patients"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={diseasePieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={76}
                    stroke="var(--surface)"
                    strokeWidth={2}
                    isAnimationActive={false}
                  >
                    {diseasePieData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 text-xs">
              {diseasePieData.map((d) => (
                <div key={d.name} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[var(--text-muted)]">
                    <span className="h-2.5 w-2.5 rounded-[2px] shrink-0" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                  <span className="font-mono-num font-bold text-[var(--text)]">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* D. Appointments Status Circle / Donut Chart */}
        <div
          className="rounded-2xl border p-6"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <h2 className="font-display font-bold text-base text-[var(--text)]">
            {isUr ? "اپائنٹمنٹس کی حیثیت (سرکل چارٹ)" : "Appointments Status (Circle Chart)"}
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5 mb-2">
            {isUr ? "لائیو ٹوکن کی حیثیت کا خلاصہ" : "Live token status ring breakdown"}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="relative h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusDonutData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={78}
                    stroke="var(--surface)"
                    strokeWidth={3}
                    isAnimationActive={false}
                  >
                    {statusDonutData.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display font-bold text-2xl font-mono-num text-[var(--text)] leading-none">
                  {totalRingTokens}
                </span>
                <span className="text-[11px] text-[var(--text-muted)] mt-0.5">Tokens</span>
              </div>
            </div>
            <div className="space-y-2.5 text-xs">
              {statusDonutData.map((d) => (
                <div key={d.name} className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[var(--text-muted)]">
                    <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                    {d.name}
                  </span>
                  <span className="font-mono-num font-bold text-[var(--text)]">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Saved Appointments & Pending Requests */}
      <div
        id="admin-appointments-card"
        className="rounded-2xl border p-6 space-y-4"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[var(--text)]">
              {isUr
                ? "اپائنٹمنٹس اور زیر التواء درخواستیں"
                : "Appointments & Pending Requests"}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {appointmentsFromSupabase
                ? isUr
                  ? `Supabase سے ${appointments.filter((a) => !a.isDemo).length} محفوظ شدہ اپائنٹمنٹس لوڈ ہوئیں`
                  : `Showing saved appointments loaded from Supabase (${pendingOnlyCount} pending)`
                : isUr
                ? "Supabase سے ڈیٹا لوڈ نہیں ہو سکا — نیچے ڈیمو ڈیٹا دکھایا جا رہا ہے۔"
                : "No rows returned from Supabase yet — showing preview demo records below."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void refreshAppointments()}
            disabled={appointmentsLoading}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--surface-alt)] disabled:opacity-60 shrink-0"
            style={{ borderColor: "var(--border)", color: "var(--text)" }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${appointmentsLoading ? "animate-spin" : ""}`} />
            <span>{appointmentsLoading ? (isUr ? "لوڈ ہو رہا ہے..." : "Refreshing...") : (isUr ? "ریفریش" : "Refresh")}</span>
          </button>
        </div>

        {appointmentsSyncError ? (
          <div
            className="flex items-start gap-2.5 rounded-xl border p-3 text-xs"
            style={{
              backgroundColor: "var(--surface-alt)",
              borderColor: "var(--danger)",
              color: "var(--danger)",
            }}
          >
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {isUr
                ? `Supabase سے اپائنٹمنٹس لوڈ کرنے میں مسئلہ: ${appointmentsSyncError}`
                : `Could not fetch appointments from Supabase: ${appointmentsSyncError}`}
            </span>
          </div>
        ) : !appointmentsFromSupabase ? (
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 text-xs"
            style={{
              backgroundColor: "var(--surface-alt)",
              borderColor: "var(--warning)",
              color: "var(--text)",
            }}
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--warning)" }} />
              {!supabaseAuthenticated ? (
                <span>
                  {isUr
                    ? "آپ ابھی پری ویو / ڈیمو موڈ میں ہیں (Supabase Auth سیشن نہیں ہے)۔ مریضوں کا محفوظ ڈیٹا (جیسے patient 1) صرف مستند ایڈمن لاگ ان سے نظر آتا ہے۔"
                    : "You are viewing preview/demo mode (no Supabase Auth session). Protected bookings like patient 1 stay hidden by Row-Level Security (RLS) until you sign in with a Supabase admin account."}
                </span>
              ) : (
                <span>
                  {isUr
                    ? `آپ ${supabaseAuthEmail || "Supabase"} سے لاگ ان ہیں، لیکن 0 اپائنٹمنٹس ملیں۔ چیک کریں کہ public.profiles میں اس صارف کا role = 'admin' سیٹ ہے اور RLS پالیسی public.is_admin() چلائی گئی ہے۔`
                    : `Signed in to Supabase as ${supabaseAuthEmail || "user"}, but 0 rows were returned. Verify this user has role = 'admin' in public.profiles and that public.appointments SELECT policy allows public.is_admin().`}
                </span>
              )}
            </div>
            {!supabaseAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("admin-login");
                  setActivePage("auth");
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold theme-btn-primary shrink-0"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>{isUr ? "ایڈمن سائن ان" : "Supabase Admin Login"}</span>
              </button>
            )}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-4 border-b text-xs font-semibold" style={{ borderColor: "var(--border)" }}>
          {(["all", "Pending", "Confirmed", "Completed", "Cancelled"] as const).map((tab) => {
            const count =
              tab === "all"
                ? appointments.length
                : appointments.filter((a) => a.status === tab).length;
            const active = aptFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setAptFilter(tab)}
                className="pb-2.5 -mb-px border-b-2 transition-colors whitespace-nowrap"
                style={{
                  borderColor: active ? "var(--primary)" : "transparent",
                  color: active ? "var(--primary)" : "var(--text-muted)",
                }}
              >
                {tab === "all" ? (isUr ? "تمام" : "All") : tab} ({count})
              </button>
            );
          })}
        </div>

        {filteredAppointments.length === 0 ? (
          <p className="py-6 text-center text-xs text-[var(--text-muted)]">
            {isUr
              ? "اس فلٹر میں کوئی اپائنٹمنٹ نہیں ملی۔"
              : "No appointments match this filter."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-start">
              <thead>
                <tr className="border-b text-xs text-[var(--text-muted)]" style={{ borderColor: "var(--border)" }}>
                  <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "ٹوکن" : "Token"}</th>
                  <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "مریض" : "Patient"}</th>
                  <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "تاریخ و وقت" : "Date & Time"}</th>
                  <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "قسم" : "Visit Type"}</th>
                  <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "حیثیت" : "Status"}</th>
                  <th className="py-2.5 text-end font-semibold">{isUr ? "ایکشن" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                {filteredAppointments.map((apt) => (
                  <tr key={apt.id}>
                    <td className="py-3.5 pe-4 whitespace-nowrap align-top">
                      <div className="font-mono-num font-bold text-[var(--text)]">{apt.tokenNumber}</div>
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">
                        {apt.isDemo ? "Demo" : "Saved"}
                      </div>
                    </td>
                    <td className="py-3.5 pe-4 align-top">
                      <div className="font-bold text-[var(--text)]">{apt.patientName}</div>
                      <div className="text-xs font-mono-num text-[var(--text-muted)]">{apt.phone}</div>
                      {apt.patientEmail ? (
                        <div className="text-xs text-[var(--text-subtle)] break-all">{apt.patientEmail}</div>
                      ) : null}
                    </td>
                    <td className="py-3.5 pe-4 whitespace-nowrap align-top text-xs">
                      <div className="font-mono-num font-medium text-[var(--text)]">{apt.date}</div>
                      <div className="text-[var(--text-muted)]">{apt.preferredTime}</div>
                    </td>
                    <td className="py-3.5 pe-4 align-top text-xs text-[var(--text)]">
                      <div>{String(apt.visitType)}</div>
                      {apt.notes ? (
                        <div className="text-[var(--text-subtle)] mt-0.5 max-w-[200px] truncate" title={apt.notes}>
                          {apt.notes}
                        </div>
                      ) : null}
                    </td>
                    <td className="py-3.5 pe-4 whitespace-nowrap align-top text-xs font-bold" style={{ color: statusColorFor(apt.status) }}>
                      {apt.status}
                    </td>
                    <td className="py-3.5 text-end whitespace-nowrap align-top">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {(apt.status === "Pending" || apt.status === "Waiting") && (
                          <button
                            type="button"
                            onClick={() => updateAppointmentStatus(apt.id, "Confirmed")}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold theme-btn-primary"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{isUr ? "تصدیق" : "Confirm"}</span>
                          </button>
                        )}
                        {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => updateAppointmentStatus(apt.id, "Completed")}
                            className="rounded-md border px-2.5 py-1.5 text-xs font-semibold hover:bg-[var(--surface-alt)]"
                            style={{ borderColor: "var(--border)", color: "var(--success)" }}
                          >
                            {isUr ? "مکمل" : "Complete"}
                          </button>
                        )}
                        {apt.status !== "Completed" && apt.status !== "Cancelled" && (
                          <button
                            type="button"
                            onClick={() => updateAppointmentStatus(apt.id, "Cancelled")}
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs font-semibold hover:bg-[var(--surface-alt)]"
                            style={{ borderColor: "var(--border)", color: "var(--danger)" }}
                            title={isUr ? "منسوخ کریں" : "Cancel"}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">{isUr ? "منسوخ" : "Cancel"}</span>
                          </button>
                        )}
                        {!apt.isDemo && (
                          <button
                            type="button"
                            onClick={() => {
                              setReportAppointmentId(apt.id);
                              setReportPatientName(apt.patientName);
                              setReportPhone(apt.phone);
                              setReportEmail(apt.patientEmail || "");
                              setReportFormError(null);
                              setReportFormOpen(true);
                              document
                                .getElementById("admin-weekly-reports-card")
                                ?.scrollIntoView({ behavior: "smooth", block: "start" });
                            }}
                            className="inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs font-semibold hover:bg-[var(--surface-alt)]"
                            style={{ borderColor: "var(--border)", color: "var(--primary)" }}
                            title={isUr ? "ہفتہ وار رپورٹ بنائیں" : "Create weekly progress report"}
                          >
                            <FileText className="h-3.5 w-3.5" />
                            <span className="hidden md:inline">{isUr ? "رپورٹ" : "+ Report"}</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Weekly Progress Reports & Doctor Approval (Clinic 3) */}
      {(() => {
        const filteredReports =
          reportFilter === "all"
            ? weeklyReports
            : weeklyReports.filter((r) => r.approvalStatus === reportFilter);
        const pendingReportsCount = weeklyReports.filter(
          (r) => r.approvalStatus === "Pending Approval"
        ).length;

        const approvalColor = (status: string) => {
          if (status === "Approved") return "var(--success)";
          if (status === "Rejected") return "var(--danger)";
          return "var(--warning)";
        };

        const deliveryColor = (status: string) => {
          if (status === "Sent") return "var(--success)";
          if (status === "Queued") return "var(--primary)";
          if (status === "Failed") return "var(--danger)";
          return "var(--text-muted)";
        };

        const handleCreateReport = async (e: React.FormEvent) => {
          e.preventDefault();
          setReportFormError(null);
          if (!reportPatientName.trim() || !reportSummary.trim()) {
            setReportFormError(
              isUr
                ? "مریض کا نام اور پیشرفت کا خلاصہ لازمی ہیں۔"
                : "Patient name and progress summary are required."
            );
            return;
          }
          if (!isValidOptionalEmail(reportEmail)) {
            setReportFormError(
              isUr
                ? "براہ کرم درست ای میل درج کریں یا خالی چھوڑ دیں۔"
                : "Please enter a valid email address or leave it blank."
            );
            return;
          }
          if (!reportWeekStart || !reportWeekEnd || reportWeekEnd < reportWeekStart) {
            setReportFormError(
              isUr
                ? "ہفتے کی اختتامی تاریخ ابتدائی تاریخ کے برابر یا بعد کی ہونی چاہیے۔"
                : "Week end date must be on or after week start date."
            );
            return;
          }

          setReportSubmitting(true);
          try {
            const res = await createWeeklyReport({
              appointmentId: reportAppointmentId || undefined,
              patientName: reportPatientName,
              phone: reportPhone,
              patientEmail: reportEmail,
              weekStart: reportWeekStart,
              weekEnd: reportWeekEnd,
              summary: reportSummary,
              notes: reportNotes,
            });
            if (res.error) {
              setReportFormError(res.error);
              return;
            }
            setReportAppointmentId("");
            setReportPatientName("");
            setReportPhone("");
            setReportEmail("");
            setReportSummary("");
            setReportNotes("");
            setReportFormOpen(false);
          } finally {
            setReportSubmitting(false);
          }
        };

        const handleApproval = async (id: string, status: "Approved" | "Rejected") => {
          setApprovingReportId(id);
          try {
            await updateWeeklyReportApproval(id, status);
          } finally {
            setApprovingReportId(null);
          }
        };

        return (
          <div
            id="admin-weekly-reports-card"
            className="rounded-2xl border p-6 space-y-4"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--text)]">
                  {isUr
                    ? "ہفتہ وار پیشرفت رپورٹس اور ڈاکٹر کی منظوری"
                    : "Weekly Progress Reports & Doctor Approval"}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {weeklyReportsLoaded
                    ? isUr
                      ? `${weeklyReports.length} محفوظ شدہ رپورٹس (${pendingReportsCount} منظوری کی منتظر) · ای میل n8n کے ذریعے بعد میں بھیجی جائے گی`
                      : `${weeklyReports.length} saved report(s) (${pendingReportsCount} pending approval) · Delivery tracked for n8n (no emails sent here)`
                    : isUr
                    ? "Supabase weekly_reports ٹیبل سے منسلک — صرف مستند ایڈمن رپورٹس بنا اور منظور کر سکتے ہیں۔"
                    : "Backed by Supabase weekly_reports — only authenticated admins can create and approve reports."}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void refreshWeeklyReports()}
                  disabled={weeklyReportsLoading || !supabaseAuthenticated}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-[var(--surface-alt)] disabled:opacity-60"
                  style={{ borderColor: "var(--border)", color: "var(--text)" }}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${weeklyReportsLoading ? "animate-spin" : ""}`} />
                  <span>{isUr ? "ریفریش" : "Refresh"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReportFormError(null);
                    setReportFormOpen((prev) => !prev);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold theme-btn-primary"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{isUr ? "نئی رپورٹ" : "New Weekly Report"}</span>
                </button>
              </div>
            </div>

            {!supabaseAuthenticated ? (
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-3.5 text-xs"
                style={{
                  backgroundColor: "var(--surface-alt)",
                  borderColor: "var(--warning)",
                  color: "var(--text)",
                }}
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--warning)" }} />
                  <span>
                    {isUr
                      ? "ہفتہ وار رپورٹس بنانے اور ڈاکٹر کی منظوری محفوظ کرنے کے لیے Supabase ایڈمن اکاؤنٹ سے سائن ان کریں۔"
                      : "Sign in with your Supabase admin account to load, create, and approve real weekly progress reports."}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode("admin-login");
                    setActivePage("auth");
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold theme-btn-primary shrink-0"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>{isUr ? "ایڈمن سائن ان" : "Supabase Admin Login"}</span>
                </button>
              </div>
            ) : weeklyReportsSyncError ? (
              <div
                className="flex items-start gap-2.5 rounded-xl border p-3 text-xs"
                style={{
                  backgroundColor: "var(--surface-alt)",
                  borderColor: "var(--danger)",
                  color: "var(--danger)",
                }}
              >
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{weeklyReportsSyncError}</span>
              </div>
            ) : null}

            {reportFormOpen && (
              <form
                onSubmit={handleCreateReport}
                className="rounded-xl border p-4 sm:p-5 space-y-4"
                style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-sm text-[var(--text)]">
                    {isUr ? "نئی ہفتہ وار پیشرفت رپورٹ" : "Create Weekly Progress Report"}
                  </h3>
                  <span className="text-[11px] font-medium text-[var(--text-muted)]">
                    {isUr
                      ? "محفوظ ہونے پر حیثیت: Pending Approval · Delivery: Not Sent"
                      : "Saves as Pending Approval · Delivery: Not Sent"}
                  </span>
                </div>

                {reportFormError && (
                  <div
                    className="rounded-lg border px-3 py-2 text-xs font-medium"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--danger)",
                      color: "var(--danger)",
                    }}
                  >
                    {reportFormError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                    <span>{isUr ? "مریض کا نام *" : "Patient Name *"}</span>
                    <input
                      type="text"
                      required
                      value={reportPatientName}
                      onChange={(e) => setReportPatientName(e.target.value)}
                      placeholder="e.g. patient 1"
                      className="w-full rounded-lg border px-3 py-2 text-sm font-normal text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                    <span>{isUr ? "فون نمبر" : "Phone"}</span>
                    <input
                      type="tel"
                      value={reportPhone}
                      onChange={(e) => setReportPhone(e.target.value)}
                      placeholder="0300 1234567"
                      className="w-full rounded-lg border px-3 py-2 text-sm font-normal font-mono-num text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                    <span>{isUr ? "مریض ای میل (اختیاری)" : "Patient Email (Optional)"}</span>
                    <input
                      type="email"
                      value={reportEmail}
                      onChange={(e) => setReportEmail(e.target.value)}
                      placeholder="patient@example.com"
                      className="w-full rounded-lg border px-3 py-2 text-sm font-normal text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                    <span>{isUr ? "ہفتے کی شروعات *" : "Week Start *"}</span>
                    <input
                      type="date"
                      required
                      value={reportWeekStart}
                      onChange={(e) => setReportWeekStart(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm font-normal font-mono-num text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </label>
                  <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                    <span>{isUr ? "ہفتے کا اختتام *" : "Week End *"}</span>
                    <input
                      type="date"
                      required
                      value={reportWeekEnd}
                      onChange={(e) => setReportWeekEnd(e.target.value)}
                      className="w-full rounded-lg border px-3 py-2 text-sm font-normal font-mono-num text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </label>
                </div>

                <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "ہفتہ وار پیشرفت کا خلاصہ *" : "Weekly Progress Summary *"}</span>
                  <textarea
                    rows={3}
                    required
                    value={reportSummary}
                    onChange={(e) => setReportSummary(e.target.value)}
                    placeholder={
                      isUr
                        ? "مریض کی حالت، بی پی/شوگر، ادویات کا اثر اور بہتری لکھیں..."
                        : "Summarize symptom recovery, BP/sugar trend, medication adherence, and progress..."
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "ڈاکٹر کے نوٹس / فالو اپ (اختیاری)" : "Doctor Notes / Follow-up (Optional)"}</span>
                  <input
                    type="text"
                    value={reportNotes}
                    onChange={(e) => setReportNotes(e.target.value)}
                    placeholder={
                      isUr
                        ? "مثلاً: اگلا فالو اپ 7 دن بعد"
                        : "e.g. Recheck BP next Friday"
                    }
                    className="w-full rounded-lg border px-3 py-2 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setReportFormOpen(false);
                      setReportFormError(null);
                    }}
                    className="rounded-lg border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--surface)]"
                    style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  >
                    {isUr ? "منسوخ" : "Cancel"}
                  </button>
                  <button
                    type="submit"
                    disabled={reportSubmitting || !supabaseAuthenticated}
                    className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold theme-btn-primary disabled:opacity-60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>
                      {reportSubmitting
                        ? isUr
                          ? "محفوظ ہو رہا ہے..."
                          : "Saving..."
                        : isUr
                        ? "رپورٹ محفوظ کریں (Pending Approval)"
                        : "Save Report (Pending Approval)"}
                    </span>
                  </button>
                </div>
              </form>
            )}

            <div className="flex flex-wrap items-center gap-4 border-b text-xs font-semibold" style={{ borderColor: "var(--border)" }}>
              {(["all", "Pending Approval", "Approved", "Rejected"] as const).map((tab) => {
                const count =
                  tab === "all"
                    ? weeklyReports.length
                    : weeklyReports.filter((r) => r.approvalStatus === tab).length;
                const active = reportFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setReportFilter(tab)}
                    className="pb-2.5 -mb-px border-b-2 transition-colors whitespace-nowrap"
                    style={{
                      borderColor: active ? "var(--primary)" : "transparent",
                      color: active ? "var(--primary)" : "var(--text-muted)",
                    }}
                  >
                    {tab === "all" ? (isUr ? "تمام" : "All") : tab} ({count})
                  </button>
                );
              })}
            </div>

            {filteredReports.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                {weeklyReportsSyncError
                  ? isUr
                    ? "SQL migration چلانے کے بعد Refresh دبائیں۔"
                    : "Run the SQL migration in Supabase, then click Refresh."
                  : !supabaseAuthenticated
                  ? isUr
                    ? "رپورٹس دیکھنے کے لیے ایڈمن سائن ان درکار ہے۔"
                    : "Sign in as a Supabase admin to view weekly progress reports."
                  : isUr
                  ? "ابھی اس فلٹر میں کوئی ہفتہ وار رپورٹ نہیں ہے۔"
                  : "No weekly progress reports match this filter yet."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-start">
                  <thead>
                    <tr className="border-b text-xs text-[var(--text-muted)]" style={{ borderColor: "var(--border)" }}>
                      <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "مریض" : "Patient"}</th>
                      <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "ہفتہ" : "Week"}</th>
                      <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "خلاصہ" : "Summary"}</th>
                      <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "منظوری" : "Approval"}</th>
                      <th className="py-2.5 pe-4 text-start font-semibold">{isUr ? "ترسیل (n8n)" : "Delivery"}</th>
                      <th className="py-2.5 text-end font-semibold">{isUr ? "ایکشن" : "Actions"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
                    {filteredReports.map((rep) => (
                      <tr key={rep.id}>
                        <td className="py-3.5 pe-4 align-top">
                          <div className="font-bold text-[var(--text)]">{rep.patientName}</div>
                          {rep.phone ? (
                            <div className="text-xs font-mono-num text-[var(--text-muted)]">{rep.phone}</div>
                          ) : null}
                          {rep.patientEmail ? (
                            <div className="text-xs text-[var(--text-subtle)] break-all">{rep.patientEmail}</div>
                          ) : null}
                        </td>
                        <td className="py-3.5 pe-4 whitespace-nowrap align-top text-xs font-mono-num text-[var(--text)]">
                          <div>{rep.weekStart}</div>
                          <div className="text-[var(--text-muted)]">→ {rep.weekEnd}</div>
                        </td>
                        <td className="py-3.5 pe-4 align-top text-xs text-[var(--text)] max-w-[260px]">
                          <div className="leading-relaxed">{rep.summary}</div>
                          {rep.notes ? (
                            <div className="text-[var(--text-subtle)] mt-1">{rep.notes}</div>
                          ) : null}
                        </td>
                        <td className="py-3.5 pe-4 whitespace-nowrap align-top text-xs">
                          <div className="font-bold" style={{ color: approvalColor(rep.approvalStatus) }}>
                            {rep.approvalStatus}
                          </div>
                          {rep.approvedAt ? (
                            <div className="text-[11px] font-mono-num text-[var(--text-subtle)] mt-0.5">
                              {new Date(rep.approvedAt).toLocaleDateString()}
                            </div>
                          ) : null}
                        </td>
                        <td className="py-3.5 pe-4 whitespace-nowrap align-top text-xs font-semibold" style={{ color: deliveryColor(rep.deliveryStatus) }}>
                          {rep.deliveryStatus}
                        </td>
                        <td className="py-3.5 text-end whitespace-nowrap align-top">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            {rep.approvalStatus !== "Approved" && (
                              <button
                                type="button"
                                disabled={approvingReportId === rep.id}
                                onClick={() => void handleApproval(rep.id, "Approved")}
                                className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold theme-btn-primary disabled:opacity-60"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>{isUr ? "منظور کریں" : "Approve"}</span>
                              </button>
                            )}
                            {rep.approvalStatus === "Pending Approval" && (
                              <button
                                type="button"
                                disabled={approvingReportId === rep.id}
                                onClick={() => void handleApproval(rep.id, "Rejected")}
                                className="inline-flex items-center gap-1 rounded-md border px-2 py-1.5 text-xs font-semibold hover:bg-[var(--surface-alt)] disabled:opacity-60"
                                style={{ borderColor: "var(--border)", color: "var(--danger)" }}
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>{isUr ? "مسترد" : "Reject"}</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })()}

      {/* Latest Records (Taza Tareen Records) (Screenshots 280–281) */}
      <div
        className="rounded-2xl border p-6 space-y-4"
        style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-[var(--text)]">
              {isUr
                ? "تازہ ترین ریکارڈز (Latest Records)"
                : "Latest Records (Taza Tareen Records)"}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {isUr
                ? "مریض، ٹوکن، فیس، اے آئی اور فارمیسی کی تازہ اپ ڈیٹس"
                : "Latest patient, token, fee, AI, and pharmacy updates"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage("notifications")}
            className="text-xs font-semibold hover:underline whitespace-nowrap"
            style={{ color: "var(--primary)" }}
          >
            {isUr ? "تمام نوٹیفکیشنز" : "All Notifications"}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-start">
            <thead>
              <tr className="border-b text-xs text-[var(--text-muted)]" style={{ borderColor: "var(--border)" }}>
                <th className="py-2.5 pe-4 text-start font-semibold">Patient</th>
                <th className="py-2.5 pe-4 text-start font-semibold">Record / Activity</th>
                <th className="py-2.5 pe-4 text-start font-semibold">Date & Time</th>
                <th className="py-2.5 text-end font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {activityFeed.slice(0, 8).map((row) => {
                const statusColor =
                  row.status === "Completed"
                    ? "var(--success)"
                    : row.status === "Scheduled"
                    ? "var(--primary)"
                    : row.status === "Alert"
                    ? "var(--danger)"
                    : "var(--warning)";
                return (
                  <tr key={row.id}>
                    <td className="py-3.5 pe-4 whitespace-nowrap">
                      <div className="font-bold text-[var(--text)]">{row.patientName}</div>
                      <div className="text-[11px] font-mono-num text-[var(--text-subtle)]">{row.patientId}</div>
                    </td>
                    <td className="py-3.5 pe-4 text-[var(--text)]">{row.activity}</td>
                    <td className="py-3.5 pe-4 font-mono-num text-xs text-[var(--text-muted)] whitespace-nowrap">
                      {row.dateTime}
                    </td>
                    <td className="py-3.5 text-end text-xs font-bold whitespace-nowrap" style={{ color: statusColor }}>
                      {row.status}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
