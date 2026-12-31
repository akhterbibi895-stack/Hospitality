import type {
  Appointment,
  AppointmentStatus,
  DateFilterPreset,
  FeeRecord,
  HomeVisitRequest,
} from "../types/clinic";

/**
 * Generates an automatic daily token number like "A-1", "A-2", "A-3" with zero duplicates.
 */
export function generateNextToken(appointments: Appointment[], date: string): string {
  const dayApts = appointments.filter((a) => a.date === date);
  let maxNum = 0;
  for (const apt of dayApts) {
    const match = apt.tokenNumber.match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  }
  const next = Math.max(maxNum, dayApts.length) + 1;
  return `A-${next}`;
}

/**
 * Generates the next sequential fee receipt ID like "NCG-2026-005".
 */
export function generateNextReceiptNumber(records: FeeRecord[], year = new Date().getFullYear()): string {
  let maxNum = 0;
  for (const rec of records) {
    const match = rec.receiptNumber?.match(/(\d+)$/);
    if (match) {
      const parsed = parseInt(match[1], 10);
      if (parsed > maxNum) maxNum = parsed;
    }
  }
  return `NCG-${year}-${String(Math.max(maxNum, records.length) + 1).padStart(3, "0")}`;
}

/**
 * Validates that a URL uses http/https, a safe relative path, or an explicit image data URL.
 * Blocks javascript:, data:text/html, vbscript:, etc.
 */
export function sanitizeUrl(raw: string, allowImageDataUrl = false): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if ((trimmed.startsWith("/") && !trimmed.startsWith("//")) || trimmed.startsWith("./")) {
    return trimmed;
  }
  if (allowImageDataUrl && /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }
  return "";
}

/**
 * Builds a clean WhatsApp click-to-chat URL from an editable phone number.
 */
export function buildWhatsAppUrl(phone: string, message?: string): string {
  const digits = (phone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  const normalized = digits.startsWith("0") ? `92${digits.slice(1)}` : digits;
  const textParam = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${normalized}${textParam}`;
}

/**
 * Builds a safe tel: link from an editable phone number.
 */
export function buildPhoneUrl(phone: string): string {
  const cleaned = (phone || "").replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  return `tel:${cleaned}`;
}

/**
 * Returns true if the email string is empty (optional) or matches a valid email format.
 */
export function isValidOptionalEmail(raw: string): boolean {
  const trimmed = (raw || "").trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

/**
 * Returns today's date in YYYY-MM-DD local format.
 */
export function getTodayISO(referenceDate: Date = new Date()): string {
  const y = referenceDate.getFullYear();
  const m = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const d = String(referenceDate.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Shifts a YYYY-MM-DD date string by delta days.
 */
export function shiftDateISO(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return getTodayISO(dt);
}

/**
 * Filters appointments according to the selected date preset.
 */
export function filterAppointmentsByDate(
  appointments: Appointment[],
  preset: DateFilterPreset,
  todayISO: string,
  customStart?: string,
  customEnd?: string
): Appointment[] {
  if (preset === "today") {
    return appointments.filter((a) => a.date === todayISO);
  }
  if (preset === "week") {
    const start = shiftDateISO(todayISO, -6);
    return appointments.filter((a) => a.date >= start && a.date <= todayISO);
  }
  if (preset === "month") {
    const start = shiftDateISO(todayISO, -29);
    return appointments.filter((a) => a.date >= start && a.date <= todayISO);
  }
  if (preset === "custom") {
    return appointments.filter((a) => {
      if (customStart && a.date < customStart) return false;
      if (customEnd && a.date > customEnd) return false;
      return true;
    });
  }
  return appointments;
}

export interface AdminSummaryStats {
  totalPatients: number;
  todaysAppointments: number;
  todaysQueue: number;
  completedVisits: number;
  pendingAppointments: number;
  todaysFees: number;
}

export function computeAdminSummary(
  appointments: Appointment[],
  feeRecords: FeeRecord[],
  todayISO: string
): AdminSummaryStats {
  const uniquePatients = new Set(
    appointments.map((a) => a.patientId || a.phone || a.patientName.toLowerCase())
  );
  const todayApts = appointments.filter((a) => a.date === todayISO);
  const todaysQueue = todayApts.filter(
    (a) => a.status === "Waiting" || a.status === "Serving" || a.status === "Confirmed"
  ).length;
  const completedVisits = appointments.filter((a) => a.status === "Completed").length;
  const pendingAppointments = appointments.filter((a) => a.status === "Pending").length;
  const todaysFees = feeRecords
    .filter((f) => f.visitDate === todayISO && f.paymentStatus === "Paid")
    .reduce((sum, f) => sum + Number(f.amount || 0), 0);

  return {
    totalPatients: uniquePatients.size,
    todaysAppointments: todayApts.length,
    todaysQueue,
    completedVisits,
    pendingAppointments,
    todaysFees,
  };
}

export function buildAppointmentsLineData(appointments: Appointment[]) {
  const byDate = new Map<string, number>();
  for (const apt of appointments) {
    byDate.set(apt.date, (byDate.get(apt.date) || 0) + 1);
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, count]) => ({
      date: date.slice(5),
      fullDate: date,
      appointments: count,
    }));
}

export function buildDailyVisitsBarData(appointments: Appointment[]) {
  const byDate = new Map<string, { visits: number; completed: number }>();
  for (const apt of appointments) {
    const entry = byDate.get(apt.date) || { visits: 0, completed: 0 };
    entry.visits += 1;
    if (apt.status === "Completed") entry.completed += 1;
    byDate.set(apt.date, entry);
  }
  return Array.from(byDate.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([date, stats]) => ({
      date: date.slice(5),
      visits: stats.visits,
      completed: stats.completed,
    }));
}

export function buildVisitTypePieData(appointments: Appointment[]) {
  const counts = new Map<string, number>();
  for (const apt of appointments) {
    counts.set(apt.visitType, (counts.get(apt.visitType) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function buildStatusDonutData(appointments: Appointment[]) {
  const order: AppointmentStatus[] = [
    "Completed",
    "Confirmed",
    "Waiting",
    "Serving",
    "Pending",
    "Cancelled",
  ];
  const counts = new Map<string, number>();
  for (const apt of appointments) {
    counts.set(apt.status, (counts.get(apt.status) || 0) + 1);
  }
  return order
    .filter((status) => (counts.get(status) || 0) > 0)
    .map((status) => ({ name: status, value: counts.get(status) || 0 }));
}

/**
 * Calculates total paid, pending/due (including overdue), overdue count, and waived amounts.
 */
export function computeFeeTotals(records: FeeRecord[]) {
  let paid = 0;
  let paidCount = 0;
  let pending = 0;
  let unpaidCount = 0;
  let overdue = 0;
  let overdueCount = 0;
  let waived = 0;

  for (const rec of records) {
    const amt = Number(rec.amount || 0);
    if (rec.paymentStatus === "Paid") {
      paid += amt;
      paidCount += 1;
    } else if (rec.paymentStatus === "Pending") {
      pending += amt;
      unpaidCount += 1;
    } else if (rec.paymentStatus === "Overdue") {
      pending += amt;
      unpaidCount += 1;
      overdue += amt;
      overdueCount += 1;
    } else if (rec.paymentStatus === "Waived") {
      waived += amt;
    }
  }
  return { paid, paidCount, pending, unpaidCount, overdue, overdueCount, waived, total: paid + pending };
}

export function computeReviewSummary(reviews: Array<{ rating: number }>) {
  const total = reviews.length;
  const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  if (total === 0) {
    return { average: 0, total: 0, counts };
  }
  let sum = 0;
  for (const rev of reviews) {
    const clamped = Math.max(1, Math.min(5, Math.round(rev.rating)));
    counts[clamped] = (counts[clamped] || 0) + 1;
    sum += clamped;
  }
  return {
    average: Number((sum / total).toFixed(1)),
    total,
    counts,
  };
}

export function queryLatestRecords(
  appointments: Appointment[],
  search: string,
  statusFilter: string,
  page: number,
  pageSize: number
) {
  const q = search.trim().toLowerCase();
  const filtered = [...appointments]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((apt) => {
      if (statusFilter && statusFilter !== "All" && apt.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        apt.patientName.toLowerCase().includes(q) ||
        apt.tokenNumber.toLowerCase().includes(q) ||
        apt.visitType.toLowerCase().includes(q) ||
        apt.phone.toLowerCase().includes(q) ||
        apt.date.includes(q)
      );
    });

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    totalItems,
    totalPages,
    page: safePage,
  };
}

export function filterPatientRecords<T extends { patientId?: string }>(
  records: T[],
  patientId: string
): T[] {
  if (!patientId) return [];
  return records.filter((r) => r.patientId === patientId);
}

export function computeQueueSnapshot(appointments: Appointment[], todayISO: string) {
  const dayApts = appointments
    .filter((a) => a.date === todayISO && a.status !== "Cancelled")
    .sort((a, b) => {
      const na = parseInt(a.tokenNumber.match(/(\d+)$/)?.[1] || "0", 10);
      const nb = parseInt(b.tokenNumber.match(/(\d+)$/)?.[1] || "0", 10);
      return na - nb;
    });

  const current = dayApts.find((a) => a.status === "Serving") || null;
  const waiting = dayApts.filter(
    (a) => a.status === "Waiting" || a.status === "Confirmed" || a.status === "Pending"
  );
  const completed = dayApts.filter((a) => a.status === "Completed");
  const estWaitMinutes = waiting.length * 10;

  return { current, waiting, completed, estWaitMinutes, all: dayApts };
}

export function isValidHomeVisitTransition(status: HomeVisitRequest["status"]): boolean {
  return ["Pending", "Accepted", "Completed", "Cancelled"].includes(status);
}
