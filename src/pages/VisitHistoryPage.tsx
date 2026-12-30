import React, { useMemo, useRef, useState } from "react";
import {
  Activity,
  Calendar,
  FileText,
  Pill,
  Sparkles,
  Upload,
} from "lucide-react";
import { useClinic } from "../context/ClinicContext";

export const VisitHistoryPage: React.FC = () => {
  const {
    language,
    user,
    patients,
    selectedPatientId,
    setSelectedPatientId,
    visitLogs,
    labReports,
    addLabReport,
    setActivePage,
    setAiSeedPrompt,
    showToast,
  } = useClinic();

  const isUr = language === "ur";
  const isPatient = user?.role === "patient";

  const visiblePatients = useMemo(() => {
    if (isPatient && user) {
      const match = patients.filter((p) => p.id === user.id);
      if (match.length > 0) return match;
      return [
        {
          id: user.id,
          name: user.name,
          age: user.age || 30,
          gender: user.gender || "Not set",
          bloodGroup: user.bloodGroup || "—",
          phone: user.phone,
          address: user.address || "Gunjial",
          latestBp: "120/80",
          primaryDisease: "General Checkup",
        },
      ];
    }
    return patients;
  }, [isPatient, patients, user]);

  const activePatient = useMemo(
    () => visiblePatients.find((p) => p.id === selectedPatientId) || visiblePatients[0],
    [selectedPatientId, visiblePatients]
  );

  const patientVisits = useMemo(
    () =>
      visitLogs
        .filter((v) => v.patientId === activePatient?.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [activePatient?.id, visitLogs]
  );

  const patientReports = useMemo(
    () =>
      labReports
        .filter((r) => r.patientId === activePatient?.id)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [activePatient?.id, labReports]
  );

  // Add Report form state
  const [reportTitle, setReportTitle] = useState("");
  const [reportSummary, setReportSummary] = useState("");
  const [chosenFileName, setChosenFileName] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePatient) return;
    if (!reportTitle.trim()) {
      showToast(isUr ? "براہ کرم رپورٹ کا عنوان لکھیں۔" : "Please enter a report title.");
      return;
    }
    addLabReport({
      patientId: activePatient.id,
      title: reportTitle.trim(),
      summary: reportSummary.trim() || (isUr ? "کلینک رپورٹ اپلوڈ کی گئی۔" : "Clinic report uploaded."),
      fileName: chosenFileName || "clinic_report.pdf",
    });
    setReportTitle("");
    setReportSummary("");
    setChosenFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast(isUr ? "میڈیکل رپورٹ محفوظ ہو گئی۔" : "Lab report saved successfully.");
  };

  const handleOpenAdvisor = () => {
    if (activePatient) {
      setAiSeedPrompt(
        isUr
          ? `${activePatient.name} (${activePatient.primaryDisease}، آخری بی پی ${activePatient.latestBp}) کے لیے عمومی احتیاطی رہنمائی`
          : `General health follow-up guidance for ${activePatient.primaryDisease} (Latest BP: ${activePatient.latestBp})`
      );
    }
    setActivePage("ai-check");
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Header Card */}
      <section
        className="rounded-2xl border p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text)]">
            {isUr ? "وزٹ ہسٹری اور رپورٹس" : "Visit History & Reports"}
          </h1>
          {activePatient && (
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {isUr ? (
                <>
                  مریض: <strong className="text-[var(--text)]">{activePatient.name}</strong>{" "}
                  <span className="font-mono-num">({activePatient.id})</span> · آخری بی پی:{" "}
                  <strong className="font-mono-num text-[var(--text)]">{activePatient.latestBp}</strong>
                </>
              ) : (
                <>
                  Showing records for{" "}
                  <strong className="text-[var(--text)]">{activePatient.name}</strong>{" "}
                  <span className="font-mono-num">({activePatient.id})</span> · Latest BP:{" "}
                  <strong className="font-mono-num text-[var(--text)]">{activePatient.latestBp}</strong>
                </>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isPatient && visiblePatients.length > 1 && (
            <select
              value={activePatient?.id || ""}
              onChange={(e) => setSelectedPatientId(e.target.value)}
              aria-label="Select patient"
              className="rounded-xl border px-3 py-2 text-sm font-medium"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border-strong)",
                color: "var(--text)",
              }}
            >
              {visiblePatients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={handleOpenAdvisor}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold theme-btn-primary whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4" />
            {isUr ? "اے آئی چیک اپ ایڈوائزر" : "AI Checkup Advisor"}
          </button>
        </div>
      </section>

      {/* Main 2-column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Visit Timeline */}
        <section className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-lg font-bold text-[var(--text)] flex items-center gap-2">
            <Activity className="h-5 w-5" style={{ color: "var(--primary)" }} />
            {isUr ? "وزٹ ٹائم لائن" : "Visit Timeline"}
          </h2>

          {patientVisits.length === 0 ? (
            <div
              className="rounded-2xl border p-8 text-center text-sm text-[var(--text-muted)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              {isUr
                ? "اس مریض کے لیے ابھی کوئی وزٹ ریکارڈ نہیں ہے۔"
                : "No visit timeline records yet for this patient."}
            </div>
          ) : (
            patientVisits.map((visit) => (
              <article
                key={visit.id}
                className="rounded-2xl border p-5 space-y-4"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--text)]">
                      {visit.diagnosis}
                    </h3>
                    {visit.isDemo && (
                      <span className="text-[10px] font-medium text-[var(--text-subtle)]">
                        Demo Record
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono-num text-xs font-medium text-[var(--text-muted)]">
                    <Calendar className="h-3.5 w-3.5" />
                    {visit.date}
                  </span>
                </div>

                {/* Vitals strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div
                    className="rounded-xl px-3 py-2 border"
                    style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
                  >
                    <div className="text-[10px] font-semibold uppercase text-[var(--text-subtle)]">BP</div>
                    <div className="font-mono-num text-sm font-bold text-[var(--text)]">
                      {visit.vitals.bp}
                    </div>
                  </div>
                  <div
                    className="rounded-xl px-3 py-2 border"
                    style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
                  >
                    <div className="text-[10px] font-semibold uppercase text-[var(--text-subtle)]">Temp</div>
                    <div className="font-mono-num text-sm font-bold text-[var(--text)]">
                      {visit.vitals.temp}
                    </div>
                  </div>
                  <div
                    className="rounded-xl px-3 py-2 border"
                    style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
                  >
                    <div className="text-[10px] font-semibold uppercase text-[var(--text-subtle)]">Pulse</div>
                    <div className="font-mono-num text-sm font-bold text-[var(--text)]">
                      {visit.vitals.heartRate}
                    </div>
                  </div>
                  <div
                    className="rounded-xl px-3 py-2 border"
                    style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
                  >
                    <div className="text-[10px] font-semibold uppercase text-[var(--text-subtle)]">SpO2</div>
                    <div className="font-mono-num text-sm font-bold text-[var(--text)]">
                      {visit.vitals.spo2}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm">
                  <p className="text-[var(--text-muted)]">
                    <strong className="text-[var(--text)]">{isUr ? "علامات:" : "Symptoms:"}</strong>{" "}
                    {visit.symptoms}
                  </p>
                  <p className="text-[var(--text-muted)]">
                    <strong className="text-[var(--text)]">{isUr ? "نوٹس:" : "Notes:"}</strong>{" "}
                    {visit.notes}
                  </p>
                </div>

                {/* Prescription */}
                {visit.prescriptions.length > 0 && (
                  <div
                    className="rounded-xl border p-3.5 space-y-2"
                    style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)" }}
                  >
                    <div
                      className="text-xs font-bold flex items-center gap-1.5"
                      style={{ color: "var(--primary)" }}
                    >
                      <Pill className="h-3.5 w-3.5" />
                      {isUr ? "تجویز کردہ نسخہ" : "Prescription"}
                    </div>
                    <ul className="space-y-1 text-xs text-[var(--text)] list-disc ps-4">
                      {visit.prescriptions.map((rx) => (
                        <li key={rx.id}>
                          <strong>{rx.medicine}</strong> — {rx.dosage} ({rx.duration}, {rx.timing})
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="text-xs text-[var(--text-muted)] pt-1 border-t" style={{ borderColor: "var(--border)" }}>
                  <strong className="text-[var(--text)]">
                    {isUr ? "فالو اپ تاریخ:" : "Follow-up Date:"}
                  </strong>{" "}
                  <span className="font-mono-num">{visit.followUpDate}</span>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Right: Lab & Medical Reports + Add Report Form */}
        <section className="lg:col-span-5 space-y-5">
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[var(--text)] flex items-center gap-2">
              <FileText className="h-5 w-5" style={{ color: "var(--primary)" }} />
              {isUr ? "لیب اور میڈیکل رپورٹس" : "Lab & Medical Reports"}
            </h2>

            {patientReports.length === 0 ? (
              <div
                className="rounded-2xl border p-6 text-center text-sm text-[var(--text-muted)]"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                {isUr ? "کوئی لیب رپورٹ موجود نہیں ہے۔" : "No medical reports uploaded yet."}
              </div>
            ) : (
              patientReports.map((rep) => (
                <article
                  key={rep.id}
                  className="rounded-2xl border p-4 space-y-2"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-sm font-bold text-[var(--text)]">
                      {rep.title}
                    </h3>
                    <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
                      {rep.date}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{rep.summary}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-subtle)] pt-1 border-t" style={{ borderColor: "var(--border)" }}>
                    <span className="font-mono-num truncate max-w-[60%]">{rep.fileName}</span>
                    <span>
                      {isUr ? "جائزہ:" : "By"} {rep.reviewedBy}
                    </span>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Add Report Card Form */}
          <form
            onSubmit={handleSaveReport}
            className="rounded-2xl border p-5 space-y-3.5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <h3 className="font-display text-base font-bold text-[var(--text)] flex items-center gap-2">
              <Upload className="h-4 w-4" style={{ color: "var(--primary)" }} />
              {isUr ? "نئی رپورٹ شامل کریں" : "Add Report"}
            </h3>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "رپورٹ کا عنوان" : "Report Title"} *
              </label>
              <input
                type="text"
                required
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                placeholder={isUr ? "مثال: سی بی سی بلڈ ٹیسٹ" : "e.g. CBC Blood Test"}
                className="w-full rounded-lg border px-3 py-2 text-sm"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "خلاصہ / نوٹس" : "Summary notes"}
              </label>
              <textarea
                rows={3}
                value={reportSummary}
                onChange={(e) => setReportSummary(e.target.value)}
                placeholder={
                  isUr
                    ? "ٹیسٹ کے اہم نتائج یا ڈاکٹر کی ہدایت..."
                    : "Key lab findings or doctor observations..."
                }
                className="w-full rounded-lg border px-3 py-2 text-sm resize-none"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border-strong)",
                  color: "var(--text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                {isUr ? "رپورٹ فائل منتخب کریں" : "Attach File"}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setChosenFileName(file ? file.name : "");
                }}
                className="block w-full text-xs text-[var(--text-muted)] file:me-3 file:rounded-lg file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:bg-[var(--surface-alt)] file:text-[var(--text)]"
              />
              {chosenFileName && (
                <p className="text-[11px] font-mono-num text-[var(--text-subtle)] mt-1">
                  {chosenFileName}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full rounded-xl py-2.5 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: "var(--navy, #0a2558)",
                color: "#ffffff",
              }}
            >
              {isUr ? "رپورٹ محفوظ کریں" : "Save Report"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
