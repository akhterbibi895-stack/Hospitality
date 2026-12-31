import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  Copy,
  Database,
  Globe,
  Laptop,
  LogIn,
  LogOut,
  MonitorSmartphone,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Upload,
  UserPlus,
} from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { THEME_OPTIONS } from "../data/translations";
import type { ClinicSettings, DeviceView } from "../types/clinic";
import { sanitizeUrl } from "../utils/clinicLogic";

const SUPABASE_SCHEMA_PREVIEW = `-- Paste and run in Supabase Dashboard -> SQL Editor (full script in supabase/schema.sql)
create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  token_number text not null,
  patient_id uuid,
  patient_name text not null,
  phone text not null,
  patient_email text,
  appointment_date date not null,
  preferred_time text not null,
  visit_type text not null,
  fee numeric not null default 0,
  status text not null default 'Confirmed'
    check (status in ('Pending', 'Confirmed', 'Waiting', 'Serving', 'Completed', 'Cancelled')),
  notes text not null default '',
  created_at timestamptz default now()
);

alter table public.appointments enable row level security;

drop policy if exists "Anyone can book appointment" on public.appointments;
create policy "Anyone can book appointment" on public.appointments
  for insert with check (true);`;

const MedicalDoctorIllustration: React.FC = () => (
  <svg
    viewBox="0 0 280 220"
    className="h-full w-full"
    role="img"
    aria-label="Medical illustration"
  >
    <rect width="280" height="220" fill="#eef4fc" />
    <circle cx="140" cy="96" r="56" fill="#dbeafe" />
    <rect x="208" y="24" width="44" height="44" rx="10" fill="#ffffff" />
    <path d="M230 34v24M218 46h24" stroke="#145fe0" strokeWidth="5" strokeLinecap="round" />
    <circle cx="140" cy="84" r="28" fill="#1e3a8a" opacity="0.12" />
    <circle cx="140" cy="82" r="24" fill="#f1c6a8" />
    <path d="M116 78c4-18 44-20 48 0-8-7-15-9-24-9s-16 2-24 9z" fill="#1e293b" />
    <path d="M84 210c4-46 28-72 56-72s52 26 56 72z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
    <path d="M122 138l18 32 18-32" fill="#145fe0" />
    <path d="M126 144c-10 18-8 34-2 46" fill="none" stroke="#0a2558" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M154 144c10 18 8 34 2 46" fill="none" stroke="#0a2558" strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="156" cy="192" r="7" fill="#0e7490" stroke="#0a2558" strokeWidth="2.5" />
    <rect x="36" y="152" width="38" height="28" rx="6" fill="#ffffff" />
    <path d="M43 166h7l4-7 5 14 4-7h8" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const SettingsPage: React.FC = () => {
  const {
    t,
    theme,
    setTheme,
    language,
    setLanguage,
    deviceView,
    setDeviceView,
    clinicSettings,
    updateClinicSettings,
    resetClinicDefaults,
    user,
    logout,
    serverConfig,
    setAuthMode,
    setActivePage,
    showToast,
  } = useClinic();

  const isUr = language === "ur";
  const isAdmin = user?.role === "admin";
  // Allow editing in preview mode (browser localStorage only) or when authenticated as Admin
  const canEditClinic = isAdmin || serverConfig.previewMode;

  const [draft, setDraft] = useState<ClinicSettings>(clinicSettings);
  const [copiedSql, setCopiedSql] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(clinicSettings);
  }, [clinicSettings]);

  const handleSaveClinic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditClinic) return;
    const safeDoctorUrl = draft.doctorPhotoUrl
      ? sanitizeUrl(draft.doctorPhotoUrl, true)
      : "";
    updateClinicSettings({
      ...draft,
      consultationFee: Number(draft.consultationFee) || 0,
      homeVisitFee: Number(draft.homeVisitFee) || 0,
      doctorPhotoUrl: safeDoctorUrl || clinicSettings.doctorPhotoUrl,
    });
    showToast(t.settings.savedToast);
  };

  const handleDoctorPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast(isUr ? "براہ کرم صرف تصویر کی فائل منتخب کریں۔" : "Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const safe = sanitizeUrl(dataUrl, true);
      if (!safe) {
        showToast(isUr ? "تصویر محفوظ نہ ہو سکی۔" : "Unsupported image format.");
        return;
      }
      const next: ClinicSettings = {
        ...draft,
        doctorPhotoUrl: safe,
        useIllustrationFallback: false,
      };
      setDraft(next);
      updateClinicSettings(next);
      showToast(isUr ? "ڈاکٹر کی تصویر اپ ڈیٹ ہو گئی۔" : "Doctor photo updated.");
    };
    reader.readAsDataURL(file);
  };

  const handleUseIllustration = () => {
    const next: ClinicSettings = {
      ...draft,
      useIllustrationFallback: true,
    };
    setDraft(next);
    updateClinicSettings(next);
    showToast(isUr ? "میڈیکل السٹریشن فعال کر دی گئی۔" : "Medical illustration enabled.");
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SCHEMA_PREVIEW);
      setCopiedSql(true);
      window.setTimeout(() => setCopiedSql(false), 2000);
    } catch {
      showToast("Copy unavailable in this browser.");
    }
  };

  const lightThemes = THEME_OPTIONS.filter((opt) => opt.group === "light");
  const darkThemes = THEME_OPTIONS.filter((opt) => opt.group === "dark");

  const viewOptions: Array<{ id: DeviceView; label: string; icon: React.ReactNode }> = [
    { id: "auto", label: t.views.auto, icon: <MonitorSmartphone className="h-4 w-4" /> },
    { id: "mobile", label: t.views.mobile, icon: <Smartphone className="h-4 w-4" /> },
    { id: "tablet", label: t.views.tablet, icon: <Tablet className="h-4 w-4" /> },
    { id: "desktop", label: t.views.desktop, icon: <Laptop className="h-4 w-4" /> },
  ];

  const previewPhotoUrl = sanitizeUrl(draft.doctorPhotoUrl, true);

  return (
    <div className="space-y-6 pb-12">
      {/* Header Card */}
      <section
        className="rounded-2xl border p-5 sm:p-6"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
          {isUr ? "سیٹنگز" : "Settings"}
        </h1>
        <p className="text-sm text-[var(--text-muted)] mt-1">
          {isUr
            ? "کلینک کی تفصیلات تبدیل کریں، ڈاکٹر کی تصویر اپ لوڈ کریں، تھیمز، زبان اور اکاؤنٹ رسائی منظم کریں۔"
            : "Edit clinic details, replace the doctor hero photo, switch themes, language, and account access."}
        </p>
      </section>

      {/* Clinic Details & Doctor Photo (Editable) */}
      <section
        className="rounded-2xl border p-5 sm:p-6 space-y-5"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text)]">
              {isUr
                ? "ڈاکٹر نوید (اکلوتے اے ایم ڈاکٹر) اور کلینک کی تفصیلات (قابل ترمیم)"
                : "Solo AM Doctor & Clinic Details (Editable)"}
            </h2>
            {!canEditClinic && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                {t.settings.clinicConfigAdminOnly}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={!canEditClinic}
            onClick={resetClinicDefaults}
            className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold disabled:opacity-50"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-strong)",
              color: "var(--text)",
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isUr ? "ڈیفالٹ بحال کریں" : "Reset Defaults"}
          </button>
        </div>

        <form onSubmit={handleSaveClinic} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Photo Preview & Upload Controls */}
          <div className="lg:col-span-4 space-y-3">
            <div
              className="aspect-[4/3] w-full overflow-hidden rounded-2xl border"
              style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }}
            >
              {draft.useIllustrationFallback || !previewPhotoUrl ? (
                <MedicalDoctorIllustration />
              ) : (
                <img
                  src={previewPhotoUrl}
                  alt={draft.doctorName}
                  className="h-full w-full object-cover object-[75%_18%]"
                />
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleDoctorPhotoUpload}
            />

            <button
              type="button"
              disabled={!canEditClinic}
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold theme-btn-primary disabled:opacity-50"
            >
              <Upload className="h-4 w-4" />
              {isUr ? "ڈاکٹر کی تصویر اپ لوڈ کریں" : "Upload Doctor Photo"}
            </button>

            <button
              type="button"
              disabled={!canEditClinic}
              onClick={handleUseIllustration}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold disabled:opacity-50"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border-strong)",
                color: "var(--text)",
              }}
            >
              <Sparkles className="h-4 w-4" style={{ color: "var(--primary)" }} />
              {isUr ? "میڈیکل السٹریشن استعمال کریں" : "Use Medical Illustration"}
            </button>
          </div>

          {/* Right Editable Fields */}
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "ڈاکٹر کا نام (اردو)" : "Doctor Name (Urdu)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.doctorNameUr}
                onChange={(e) => setDraft({ ...draft, doctorNameUr: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "ڈاکٹر کا نام (انگریزی)" : "Doctor Name (English)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.doctorName}
                onChange={(e) => setDraft({ ...draft, doctorName: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "عہدہ / قابلیت (اردو)" : "Role (Urdu)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.doctorQualificationUr}
                onChange={(e) => setDraft({ ...draft, doctorQualificationUr: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "عہدہ / قابلیت (انگریزی)" : "Role (English)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.doctorQualification}
                onChange={(e) => setDraft({ ...draft, doctorQualification: e.target.value })}
                placeholder="AM Doctor"
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "معائنہ فیس (روپے)" : "Consultation Fee (Rs.)"}
              </label>
              <input
                type="number"
                min={0}
                disabled={!canEditClinic}
                value={draft.consultationFee}
                onChange={(e) =>
                  setDraft({ ...draft, consultationFee: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "ہوم وزٹ فیس (روپے)" : "Home Visit Fee (Rs.)"}
              </label>
              <input
                type="number"
                min={0}
                disabled={!canEditClinic}
                value={draft.homeVisitFee}
                onChange={(e) =>
                  setDraft({ ...draft, homeVisitFee: Number(e.target.value) || 0 })
                }
                className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "اوقات (اردو)" : "Timings (Urdu)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.timingsUr}
                onChange={(e) => setDraft({ ...draft, timingsUr: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "اوقات (انگریزی)" : "Timings (English)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.timings}
                onChange={(e) => setDraft({ ...draft, timings: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.settings.phone}</label>
              <input
                type="tel"
                disabled={!canEditClinic}
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">{t.settings.whatsapp}</label>
              <input
                type="tel"
                disabled={!canEditClinic}
                value={draft.whatsapp}
                onChange={(e) => setDraft({ ...draft, whatsapp: e.target.value })}
                className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "ڈاکٹر کی تصویر کا لنک (اختیاری)" : "Custom Doctor Photo URL (Optional)"}
              </label>
              <input
                type="text"
                disabled={!canEditClinic}
                value={draft.doctorPhotoUrl}
                onChange={(e) =>
                  setDraft({ ...draft, doctorPhotoUrl: e.target.value, useIllustrationFallback: false })
                }
                placeholder="https://..."
                className="w-full rounded-lg border px-3 py-2 text-sm disabled:opacity-60"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11px] text-[var(--text-subtle)]">
                {t.settings.qualificationHint}
              </span>
              {canEditClinic && (
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold theme-btn-primary"
                >
                  <Save className="h-4 w-4" />
                  {isUr ? "تفصیلات محفوظ کریں" : "Save Details"}
                </button>
              )}
            </div>
          </div>
        </form>
      </section>

      {/* 6 Themes Card (Light Clinical + Dark Executive) */}
      <section
        className="rounded-2xl border p-5 sm:p-6 space-y-5"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div>
          <h2 className="font-display text-lg font-bold text-[var(--text)]">
            {isUr ? "6 پیشہ ورانہ تھیمز" : "Professional Themes (6 Presets)"}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
            {isUr
              ? "اپنی پسند کی تھیم منتخب کریں۔ یہ آپ کے براؤزر میں محفوظ رہتی ہے۔"
              : "Choose between 3 light clinical themes and 3 dark executive themes."}
          </p>
        </div>

        <div className="space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-subtle)]">
            {isUr ? "لائٹ کلینیکل تھیمز" : "LIGHT CLINICAL THEMES"}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {lightThemes.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className="rounded-2xl border p-4 text-start transition-colors space-y-3"
                  style={{
                    backgroundColor: active ? "var(--primary-soft)" : "var(--surface-alt)",
                    borderColor: active ? "var(--primary)" : "var(--border)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {opt.swatches.map((hex, idx) => (
                        <span
                          key={idx}
                          className="h-5 w-7 rounded-md border border-black/10"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    {active && <Check className="h-4 w-4" style={{ color: "var(--primary)" }} />}
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[var(--text)]">
                      {isUr ? opt.labelUr : opt.labelEn}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {isUr ? opt.subtitleUr : opt.subtitleEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-subtle)]">
            {isUr ? "ڈارک پروفیشنل تھیمز" : "DARK PROFESSIONAL THEMES"}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {darkThemes.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className="rounded-2xl border p-4 text-start transition-colors space-y-3"
                  style={{
                    backgroundColor: active ? "var(--primary-soft)" : "var(--surface-alt)",
                    borderColor: active ? "var(--primary)" : "var(--border)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {opt.swatches.map((hex, idx) => (
                        <span
                          key={idx}
                          className="h-5 w-7 rounded-md border border-white/15"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    {active && <Check className="h-4 w-4" style={{ color: "var(--primary)" }} />}
                  </div>
                  <div>
                    <div className="font-display text-sm font-bold text-[var(--text)]">
                      {isUr ? opt.labelUr : opt.labelEn}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {isUr ? opt.subtitleUr : opt.subtitleEn}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2-Column Row: Language Selection & Account / Dashboards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section
          className="rounded-2xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <h2 className="font-display text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Globe className="h-5 w-5" style={{ color: "var(--primary)" }} />
            {isUr ? "زبان کا انتخاب" : "Language Selection"}
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            {isUr
              ? "انگریزی (بائیں سے دائیں) اور اردو (دائیں سے بائیں) میں فوری تبدیلی۔"
              : "Switch instantly between English (LTR) and Urdu (RTL)."}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setLanguage("en")}
              className="rounded-xl border py-3 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: language === "en" ? "var(--primary)" : "var(--surface-alt)",
                color: language === "en" ? "var(--primary-fg)" : "var(--text)",
                borderColor: language === "en" ? "transparent" : "var(--border)",
              }}
            >
              English (LTR)
            </button>
            <button
              type="button"
              onClick={() => setLanguage("ur")}
              className="rounded-xl border py-3 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: language === "ur" ? "var(--primary)" : "var(--surface-alt)",
                color: language === "ur" ? "var(--primary-fg)" : "var(--text)",
                borderColor: language === "ur" ? "transparent" : "var(--border)",
              }}
            >
              اردو (RTL)
            </button>
          </div>
        </section>

        <section
          className="rounded-2xl border p-5 sm:p-6 space-y-4 flex flex-col justify-between"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--text)] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5" style={{ color: "var(--primary)" }} />
              {isUr ? "اکاؤنٹ اور ڈیش بورڈز" : "Account & Dashboards"}
            </h2>

            {user ? (
              <div
                className="rounded-xl border p-3.5 text-sm space-y-1"
                style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
              >
                <div className="font-bold text-[var(--text)]">{user.name}</div>
                <div className="text-xs text-[var(--text-muted)]">
                  {user.email} · {user.role === "admin" ? "Administrator" : "Patient"}
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? "اپنا ذاتی یا ایڈمن ڈیش بورڈ کھولنے کے لیے لاگ ان یا سائن اپ کریں۔"
                  : "Sign in or register to access your personal Patient or Admin dashboard."}
              </p>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActivePage("dashboard")}
                className="rounded-xl px-4 py-2 text-xs font-semibold theme-btn-primary"
              >
                {t.nav.dashboard}
              </button>
              {user ? (
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--danger)",
                  }}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t.auth.logout}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("patient-login");
                      setActivePage("auth");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {t.auth.login}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthMode("signup");
                      setActivePage("auth");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {t.auth.signUp}
                  </button>
                </>
              )}
            </div>
          </div>

          <div
            className="text-[11px] text-[var(--text-subtle)] pt-3 border-t font-mono-num"
            style={{ borderColor: "var(--border)" }}
          >
            {clinicSettings.address} · {clinicSettings.timings} · {clinicSettings.phone}
          </div>
        </section>
      </div>

      {/* Device View Preview */}
      <section
        className="rounded-2xl border p-5 sm:p-6 space-y-3"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-[var(--text)]">
              {t.settings.deviceViewLabel}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {isUr
                ? "مختلف اسکرین سائز پر ویب سائٹ کا پیش نظارہ کریں۔"
                : "Preview the layout across mobile, tablet, and laptop widths."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {viewOptions.map((opt) => {
              const active = deviceView === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDeviceView(opt.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: active ? "var(--primary)" : "var(--surface-alt)",
                    color: active ? "var(--primary-fg)" : "var(--text)",
                    borderColor: active ? "transparent" : "var(--border)",
                  }}
                >
                  {opt.icon}
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supabase Setup Status & Instructions */}
      <section
        className="rounded-2xl border p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold flex items-center gap-2 text-[var(--text)]">
            <Database className="h-5 w-5" style={{ color: "var(--primary)" }} />
            {t.settings.supabaseTitle}
          </h2>
          <span
            className="text-xs font-bold"
            style={{
              color: serverConfig.supabaseConfigured ? "var(--success)" : "var(--warning)",
            }}
          >
            {serverConfig.supabaseConfigured ? t.settings.connected : t.settings.notConnected}
          </span>
        </div>

        {!serverConfig.supabaseConfigured && (
          <div
            className="rounded-xl border p-3.5 text-xs sm:text-sm font-medium"
            style={{
              backgroundColor: "var(--warning-soft)",
              borderColor: "color-mix(in srgb, var(--warning) 30%, transparent)",
              color: "var(--warning)",
            }}
          >
            {isUr
              ? "یہ ویب سائٹ ابھی Supabase سے منسلک نہیں ہے۔ GitHub repo میں Settings → Secrets and variables → Actions میں VITE_SUPABASE_URL اور VITE_SUPABASE_ANON_KEY شامل کر کے دوبارہ deploy کریں۔"
              : "Supabase is not configured in this build. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in GitHub Settings → Secrets and variables → Actions and redeploy."}
          </div>
        )}

        <div className="text-sm text-[var(--text-muted)] space-y-2">
          <p className="font-semibold text-[var(--text)]">{t.settings.remainingSteps}:</p>
          <ol className="list-decimal ps-5 space-y-1.5 text-xs sm:text-sm">
            <li>Create a Supabase project and open the SQL Editor.</li>
            <li>
              Run the schema file provided in this project (<code>supabase/schema.sql</code>) to
              create tables with Row-Level Security (RLS).
            </li>
            <li>
              Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in
              environment variables.
            </li>
            <li>
              Promote your first clinic administrator account by updating{" "}
              <code>role = &apos;admin&apos;</code> in the <code>public.profiles</code> table.
            </li>
          </ol>
        </div>

        <div
          className="rounded-xl border p-3.5 font-mono-num text-xs overflow-x-auto thin-scroll"
          style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
        >
          <pre className="whitespace-pre">{SUPABASE_SCHEMA_PREVIEW}</pre>
        </div>

        <button
          type="button"
          onClick={handleCopySql}
          className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold"
          style={{ borderColor: "var(--border-strong)", color: "var(--text)" }}
        >
          {copiedSql ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
          {copiedSql ? t.settings.copied : t.settings.copySql}
        </button>
      </section>
    </div>
  );
};
