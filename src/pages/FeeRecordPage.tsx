import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  FileText,
  MessageCircle,
  Plus,
  Printer,
  Receipt,
  X,
} from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import type { FeeRecord, PaymentStatus } from "../types/clinic";
import {
  buildWhatsAppUrl,
  computeFeeTotals,
  filterPatientRecords,
  getTodayISO,
} from "../utils/clinicLogic";
import { ClinicLogo } from "../components/ClinicLogo";

const STATUS_BADGE_STYLE: Record<PaymentStatus, { bg: string; color: string }> = {
  Paid: { bg: "var(--success-soft)", color: "var(--success)" },
  Pending: { bg: "var(--warning-soft)", color: "var(--warning)" },
  Overdue: { bg: "var(--danger-soft)", color: "var(--danger)" },
  Waived: { bg: "var(--surface-alt)", color: "var(--text-muted)" },
};

export const FeeRecordPage: React.FC = () => {
  const {
    t,
    language,
    user,
    feeRecords,
    addFeeRecord,
    updateFeeStatus,
    clinicSettings,
    showToast,
  } = useClinic();

  const isUr = language === "ur";
  const isPatient = user?.role === "patient";

  const scopedRecords = useMemo(() => {
    const base = isPatient && user ? filterPatientRecords(feeRecords, user.id) : feeRecords;
    return [...base].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [feeRecords, isPatient, user]);

  const [statusFilter, setStatusFilter] = useState<"All" | PaymentStatus>("All");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [previewReceipt, setPreviewReceipt] = useState<FeeRecord | null>(null);

  // Add fee form state
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [tokenNumber, setTokenNumber] = useState("A-1");
  const [description, setDescription] = useState("General Consultation");
  const [amount, setAmount] = useState<string>(String(clinicSettings.consultationFee || 500));
  const [dueDate, setDueDate] = useState(getTodayISO());
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("Pending");

  const totals = useMemo(() => computeFeeTotals(scopedRecords), [scopedRecords]);

  const filteredRecords = useMemo(() => {
    if (statusFilter === "All") return scopedRecords;
    return scopedRecords.filter((r) => r.paymentStatus === statusFilter);
  }, [scopedRecords, statusFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !Number(amount)) {
      showToast(
        isUr
          ? "براہ کرم مریض کا نام اور درست فیس درج کریں۔"
          : "Please enter a patient name and valid fee amount."
      );
      return;
    }
    const created = addFeeRecord({
      visitDate: dueDate || getTodayISO(),
      dueDate: dueDate || getTodayISO(),
      tokenNumber: tokenNumber.trim() || "A-1",
      patientName: patientName.trim(),
      patientPhone: patientPhone.trim() || clinicSettings.phone,
      description: description.trim() || "General Consultation",
      amount: Number(amount) || 0,
      paymentStatus,
    });
    setAddModalOpen(false);
    setPatientName("");
    setPatientPhone("");
    setDescription("General Consultation");
    setAmount(String(clinicSettings.consultationFee || 500));
    setPaymentStatus("Pending");
    showToast(
      isUr
        ? `فیس رسید ${created.receiptNumber} شامل کر دی گئی۔`
        : `Fee receipt ${created.receiptNumber} added.`
    );
  };

  const buildReminderUrl = (rec: FeeRecord) => {
    const phone = rec.patientPhone || clinicSettings.phone;
    const msg = isUr
      ? `السلام علیکم ${rec.patientName}، ${clinicSettings.clinicNameUr} کی رسید ${rec.receiptNumber} (${rec.description}) کے لیے ${rec.amount} روپے واجب الادا ہیں۔`
      : `Assalam-o-Alaikum ${rec.patientName}, fee receipt ${rec.receiptNumber} (${rec.description}) for Rs. ${rec.amount.toLocaleString()} is currently ${rec.paymentStatus} at ${clinicSettings.clinicName}.`;
    return buildWhatsAppUrl(phone, msg);
  };

  const tabs: Array<"All" | PaymentStatus> = ["All", "Paid", "Pending", "Overdue", "Waived"];

  return (
    <div className="space-y-6 pb-10">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {isUr ? "فیس ریکارڈ اور رسیدیں" : "Fee Records & Receipts"}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isUr
              ? "معائنہ فیس، بقایا یاددہانی اور پرنٹ ایبل رسیدوں کا انتظام کریں۔"
              : "Manage consultation fees, overdue reminders, and printable receipts."}
          </p>
        </div>

        {!isPatient && (
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold theme-btn-primary"
          >
            <Plus className="h-4 w-4" />
            {isUr ? "فیس ریکارڈ شامل کریں" : "Add Fee Record"}
          </button>
        )}
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            {isUr ? "کل وصول شدہ رقم" : "Total Collected"}
          </div>
          <div
            className="font-mono-num text-3xl font-bold mt-2"
            style={{ color: "var(--success)" }}
          >
            Rs. {totals.paid.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-subtle)] mt-1.5 font-mono-num">
            {isUr
              ? `${totals.paidCount} ادا شدہ رسیدیں`
              : `${totals.paidCount} paid receipt(s)`}
          </div>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            {isUr ? "بقایا / واجب الادا" : "Pending / Due"}
          </div>
          <div
            className="font-mono-num text-3xl font-bold mt-2"
            style={{ color: "var(--warning)" }}
          >
            Rs. {totals.pending.toLocaleString()}
          </div>
          <div className="text-xs text-[var(--text-subtle)] mt-1.5 font-mono-num">
            {isUr
              ? `${totals.unpaidCount} غیر ادا شدہ ریکارڈ`
              : `${totals.unpaidCount} unpaid record(s)`}
          </div>
        </div>

        <div
          className="rounded-2xl border p-5"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            {isUr ? "تاخیر شدہ (اوور ڈیو)" : "Overdue"}
          </div>
          <div
            className="font-mono-num text-3xl font-bold mt-2"
            style={{ color: "var(--danger)" }}
          >
            {totals.overdueCount}
          </div>
          <div className="text-xs text-[var(--text-subtle)] mt-1.5">
            {isUr
              ? "اطلاع دینے کے لیے واٹس ایپ ریمائنڈر استعمال کریں"
              : "Use WhatsApp reminder to notify"}
          </div>
        </div>
      </div>

      {/* Filter Row + Table Card */}
      <div
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div
          className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }}
        >
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--text)]">
            <Receipt className="h-4 w-4" style={{ color: "var(--primary)" }} />
            <span>{isUr ? "فیس رسیدوں کی فہرست" : "Receipts Ledger"}</span>
            <span className="font-mono-num text-xs font-medium text-[var(--text-muted)]">
              ({filteredRecords.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {tabs.map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: active ? "var(--primary)" : "var(--surface)",
                    color: active ? "var(--primary-fg)" : "var(--text-muted)",
                    border: `1px solid ${active ? "transparent" : "var(--border)"}`,
                  }}
                >
                  {tab === "All" ? t.common.all : t.statuses[tab] || tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[780px] text-start text-sm">
            <thead>
              <tr
                className="border-b text-xs font-semibold text-[var(--text-muted)]"
                style={{ borderColor: "var(--border)", backgroundColor: "var(--surface-alt)" }}
              >
                <th className="py-3 px-4 text-start">{isUr ? "رسید" : "Receipt"}</th>
                <th className="py-3 px-4 text-start">{isUr ? "مریض" : "Patient"}</th>
                <th className="py-3 px-4 text-start">{isUr ? "تفصیل" : "Description"}</th>
                <th className="py-3 px-4 text-start">{isUr ? "آخری تاریخ" : "Due Date"}</th>
                <th className="py-3 px-4 text-start">{isUr ? "رقم" : "Amount"}</th>
                <th className="py-3 px-4 text-start">{isUr ? "حیثیت" : "Status"}</th>
                <th className="py-3 px-4 text-end">{isUr ? "عمل" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: "var(--border)" }}>
              {filteredRecords.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[var(--text-muted)]">
                    {t.feeRecord.emptyState}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => {
                  const badge = STATUS_BADGE_STYLE[rec.paymentStatus] || STATUS_BADGE_STYLE.Pending;
                  const waUrl = buildReminderUrl(rec);
                  return (
                    <tr key={rec.id} className="hover:bg-[var(--surface-alt)] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-mono-num text-xs font-bold" style={{ color: "var(--primary)" }}>
                          {rec.receiptNumber}
                        </div>
                        {rec.isDemo && (
                          <span className="text-[10px] font-medium text-[var(--text-subtle)]">
                            Demo
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[var(--text)]">{rec.patientName}</div>
                        <div className="font-mono-num text-[11px] text-[var(--text-muted)]">
                          {rec.patientId} · {rec.tokenNumber}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-muted)]">{rec.description}</td>
                      <td className="py-3.5 px-4 font-mono-num text-xs text-[var(--text-muted)]">
                        {rec.dueDate || rec.visitDate}
                      </td>
                      <td className="py-3.5 px-4 font-mono-num font-bold text-[var(--text)]">
                        Rs. {Number(rec.amount).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap"
                          style={{ backgroundColor: badge.bg, color: badge.color }}
                        >
                          {t.statuses[rec.paymentStatus] || rec.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-1.5">
                          {!isPatient &&
                            rec.paymentStatus !== "Paid" &&
                            rec.paymentStatus !== "Waived" && (
                              <button
                                type="button"
                                onClick={() => {
                                  updateFeeStatus(rec.id, "Paid");
                                  showToast(
                                    isUr
                                      ? `رسید ${rec.receiptNumber} ادا شدہ نشان زد کر دی گئی۔`
                                      : `Receipt ${rec.receiptNumber} marked as Paid.`
                                  );
                                }}
                                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap"
                                style={{
                                  backgroundColor: "var(--success-soft)",
                                  color: "var(--success)",
                                }}
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                {t.feeRecord.markPaid}
                              </button>
                            )}

                          {waUrl && (
                            <a
                              href={waUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={isUr ? "واٹس ایپ ریمائنڈر" : "Send WhatsApp Reminder"}
                              aria-label="Send WhatsApp Reminder"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg theme-btn-whatsapp"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => setPreviewReceipt(rec)}
                            className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap"
                            style={{
                              backgroundColor: "var(--surface)",
                              borderColor: "var(--border-strong)",
                              color: "var(--text)",
                            }}
                          >
                            <FileText className="h-3.5 w-3.5" />
                            {isUr ? "رسید" : "Receipt"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Fee Record Modal */}
      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border p-5 sm:p-6 space-y-4"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--text)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--border)" }}>
              <h2 className="font-display text-lg font-bold">
                {isUr ? "نیا فیس ریکارڈ شامل کریں" : "Add Fee Record"}
              </h2>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">{t.feeRecord.patientName} *</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Muhammad Usman"
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.auth.phone}</label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="0301 6773765"
                    className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{t.feeRecord.tokenNumber}</label>
                  <input
                    type="text"
                    value={tokenNumber}
                    onChange={(e) => setTokenNumber(e.target.value)}
                    placeholder="A-1"
                    className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  {isUr ? "تفصیل" : "Description"} *
                </label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{isUr ? "رقم (روپے)" : "Amount (Rs.)"} *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{isUr ? "آخری تاریخ" : "Due Date"}</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2 text-sm font-mono-num"
                    style={{
                      backgroundColor: "var(--surface)",
                      borderColor: "var(--border-strong)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">{t.feeRecord.paymentStatus}</label>
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full rounded-lg border px-3 py-2 text-sm"
                  style={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-strong)",
                    color: "var(--text)",
                  }}
                >
                  <option value="Pending">{t.statuses.Pending}</option>
                  <option value="Paid">{t.statuses.Paid}</option>
                  <option value="Overdue">{t.statuses.Overdue}</option>
                  <option value="Waived">{t.statuses.Waived}</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-lg border px-4 py-2 text-sm font-medium"
                  style={{ borderColor: "var(--border)", color: "var(--text)" }}
                >
                  {t.common.cancel}
                </button>
                <button type="submit" className="rounded-lg px-5 py-2 text-sm font-semibold theme-btn-primary">
                  {t.feeRecord.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Receipt Modal */}
      {previewReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border p-6 space-y-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--text)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <div className="flex items-start justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center gap-3">
                <ClinicLogo size="md" />
                <div>
                  <div className="font-display font-bold text-base">
                    {isUr ? clinicSettings.clinicNameUr : clinicSettings.clinicName}
                  </div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {isUr ? clinicSettings.doctorNameUr : clinicSettings.doctorName} ·{" "}
                    {isUr ? clinicSettings.doctorQualificationUr : clinicSettings.doctorQualification}
                  </div>
                  <div className="text-[11px] text-[var(--text-subtle)] font-mono-num">
                    {clinicSettings.phone}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text)]"
                aria-label={t.common.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">{isUr ? "رسید نمبر" : "Receipt #"}</span>
                <span className="font-mono-num font-bold">{previewReceipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">{isUr ? "مریض کا نام" : "Patient"}</span>
                <span className="font-semibold">{previewReceipt.patientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">{isUr ? "ٹوکن نمبر" : "Token"}</span>
                <span className="font-mono-num font-semibold">{previewReceipt.tokenNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">{isUr ? "تفصیل" : "Service"}</span>
                <span>{previewReceipt.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">{isUr ? "تاریخ" : "Date"}</span>
                <span className="font-mono-num">{previewReceipt.visitDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--text-muted)]">{t.common.status}</span>
                <span
                  className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: (STATUS_BADGE_STYLE[previewReceipt.paymentStatus] || STATUS_BADGE_STYLE.Pending).bg,
                    color: (STATUS_BADGE_STYLE[previewReceipt.paymentStatus] || STATUS_BADGE_STYLE.Pending).color,
                  }}
                >
                  {t.statuses[previewReceipt.paymentStatus] || previewReceipt.paymentStatus}
                </span>
              </div>
              <div
                className="flex justify-between pt-3 border-t text-base font-bold"
                style={{ borderColor: "var(--border)" }}
              >
                <span>{isUr ? "کل رقم" : "Total Amount"}</span>
                <span className="font-mono-num" style={{ color: "var(--primary)" }}>
                  Rs. {Number(previewReceipt.amount).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="text-[11px] text-center text-[var(--text-subtle)]">
              {clinicSettings.addressFull || clinicSettings.address}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {buildReminderUrl(previewReceipt) && (
                <a
                  href={buildReminderUrl(previewReceipt)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold theme-btn-whatsapp"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold theme-btn-primary"
              >
                <Printer className="h-3.5 w-3.5" />
                {isUr ? "رسید پرنٹ کریں" : "Print Receipt"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
