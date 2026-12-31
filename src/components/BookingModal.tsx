import React, { useState, useEffect } from "react";
import { CalendarCheck, CheckCircle2, X } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import type { Appointment, VisitType } from "../types/clinic";
import { getTodayISO, isValidOptionalEmail } from "../utils/clinicLogic";
import { StatusText } from "./StatusText";

const VISIT_TYPES: VisitType[] = [
  "General Consultation",
  "Fever & Cough Checkup",
  "BP & Sugar Check",
  "Follow-up",
  "Home Visit",
];

export const BookingModal: React.FC = () => {
  const {
    bookingModalOpen,
    setBookingModalOpen,
    bookAppointment,
    user,
    t,
    clinicSettings,
    setActivePage,
  } = useClinic();

  const [patientName, setPatientName] = useState("");
  const [phone, setPhone] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [date, setDate] = useState(getTodayISO());
  const [preferredTime, setPreferredTime] = useState("10:30");
  const [visitType, setVisitType] = useState<VisitType>("General Consultation");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedApt, setConfirmedApt] = useState<Appointment | null>(null);

  useEffect(() => {
    if (bookingModalOpen && user?.role === "patient") {
      setPatientName((prev) => prev || user.name);
      setPhone((prev) => prev || user.phone);
      setPatientEmail((prev) => prev || user.email || "");
    }
  }, [bookingModalOpen, user]);

  if (!bookingModalOpen) return null;

  const resetForm = () => {
    setConfirmedApt(null);
    setError("");
    setNotes("");
    setDate(getTodayISO());
  };

  const handleClose = () => {
    setBookingModalOpen(false);
    setConfirmedApt(null);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || phone.trim().length < 7 || !date || !preferredTime) {
      setError(t.booking.validationError);
      return;
    }
    if (!isValidOptionalEmail(patientEmail)) {
      setError(t.booking.invalidEmail);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const result = await bookAppointment({
        patientName,
        phone,
        patientEmail: patientEmail.trim() || undefined,
        date,
        preferredTime,
        visitType,
        notes,
      });
      if (result.savedToSupabase && result.appointment) {
        setConfirmedApt(result.appointment);
      } else {
        setError(result.error || t.booking.validationError);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border p-5 sm:p-6 max-h-[90vh] overflow-y-auto"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div>
            <h2 id="booking-modal-title" className="font-display text-xl font-bold flex items-center gap-2">
              <CalendarCheck className="h-5 w-5" style={{ color: "var(--primary)" }} />
              {confirmedApt ? t.booking.confirmedTitle : t.booking.title}
            </h2>
            <p className="text-xs mt-1 text-[var(--text-muted)]">{t.booking.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.common.close}
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedApt ? (
          <div className="py-6 space-y-5 text-center">
            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: "var(--success-soft)", color: "var(--success)" }}
            >
              <CheckCircle2 className="h-8 w-8" />
            </div>

            <div
              className="rounded-xl border p-4 space-y-2 text-start"
              style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
            >
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-muted)]">{t.booking.tokenLabel}</span>
                <span className="font-mono-num text-xl font-bold" style={{ color: "var(--primary)" }}>
                  {confirmedApt.tokenNumber}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-muted)]">{t.booking.statusLabel}</span>
                <StatusText status={confirmedApt.status} />
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-muted)]">{t.booking.patientName}</span>
                <span className="font-medium">{confirmedApt.patientName}</span>
              </div>
              {confirmedApt.patientEmail && (
                <div className="flex items-center justify-between text-sm gap-2">
                  <span className="text-[var(--text-muted)]">{t.booking.patientEmail}</span>
                  <span className="font-mono-num text-xs break-all">{confirmedApt.patientEmail}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-muted)]">{t.booking.preferredDate}</span>
                <span className="font-mono-num">
                  {confirmedApt.date} · {confirmedApt.preferredTime}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-muted)]">{t.booking.visitType}</span>
                <span>{confirmedApt.visitType}</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  setActivePage("queue");
                }}
                className="rounded-lg px-4 py-2 text-sm font-semibold theme-btn-primary"
              >
                {t.nav.queue}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-lg border px-4 py-2 text-sm font-medium"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {t.booking.bookAnother}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {error && (
              <div
                className="rounded-lg p-3 text-xs font-medium"
                style={{ backgroundColor: "var(--danger-soft)", color: "var(--danger)" }}
                role="alert"
              >
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">{t.booking.patientName} *</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  required
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.booking.phoneNumber} *</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="03XX-XXXXXXX"
                  required
                  className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div>
                <label htmlFor="booking-patient-email" className="block text-xs font-semibold mb-1">
                  {t.booking.patientEmail}
                </label>
                <input
                  id="booking-patient-email"
                  type="email"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  placeholder={t.booking.emailPlaceholder}
                  autoComplete="email"
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">{t.booking.visitType}</label>
                <select
                  value={visitType}
                  onChange={(e) => setVisitType(e.target.value as VisitType)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                >
                  {VISIT_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.booking.preferredDate} *</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.booking.preferredTime} *</label>
                <input
                  type="time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  required
                  className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">{t.booking.notes}</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm resize-none"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>
            </div>

            {clinicSettings.consultationFee > 0 && (
              <div className="text-xs text-[var(--text-muted)]">
                {t.hero.feeLabel}:{" "}
                <strong className="font-mono-num text-[var(--text)]">
                  {t.common.rs} {clinicSettings.consultationFee}
                </strong>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-lg border px-4 py-2 text-sm font-medium"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                {t.booking.cancel}
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg px-5 py-2 text-sm font-semibold theme-btn-primary disabled:opacity-60"
              >
                {submitting ? "..." : t.booking.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
