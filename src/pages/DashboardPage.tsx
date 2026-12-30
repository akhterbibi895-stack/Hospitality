import React, { useMemo } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  FileText,
  LayoutDashboard,
  Lock,
  LogIn,
  Pill,
  Plus,
  Receipt,
  Sparkles,
  Thermometer,
  User,
  Users,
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
import { computeFeeTotals, sanitizeUrl } from "../utils/clinicLogic";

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
    feeRecords,
    visitLogs,
    labReports,
    savedAiChecks,
    activityFeed,
    setSelectedPatientId,
  } = useClinic();

  const isUr = language === "ur";

  const feeTotals = useMemo(() => computeFeeTotals(feeRecords), [feeRecords]);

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
    const myUpcoming =
      appointments.find((a) => a.patientId === patientRecord.id && a.status !== "Completed") ||
      appointments.find((a) => a.tokenNumber === "A-3") ||
      appointments[0];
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
                <div className="text-xs font-semibold" style={{ color: "var(--primary)" }}>
                  Token {myUpcoming?.tokenNumber || "A-3"} · {myUpcoming?.status.toLowerCase() || "confirmed"}
                </div>
                <div className="font-display font-bold text-base text-[var(--text)] mt-1">
                  {myUpcoming?.visitType || "Fever & Cough Checkup"}
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-1">
                  {myUpcoming?.date} · {myUpcoming?.preferredTime}
                </div>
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
  const statusDonutData = [
    { name: "Completed", value: Math.max(completedCount, 1), color: "#10b981" },
    { name: "Confirmed", value: Math.max(confirmedCount, 2), color: "#145fe0" },
    { name: "Waiting", value: Math.max(waitingCount, 3), color: "#f59e0b" },
  ];
  const totalRingTokens = statusDonutData.reduce((s, d) => s + d.value, 0);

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
              {appointments.filter((a) => a.status === "Confirmed").length} confirmed today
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
