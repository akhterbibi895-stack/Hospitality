import test from "node:test";
import assert from "node:assert/strict";
import {
  generateNextToken,
  generateNextReceiptNumber,
  sanitizeUrl,
  buildWhatsAppUrl,
  buildPhoneUrl,
  isValidOptionalEmail,
  filterAppointmentsByDate,
  computeAdminSummary,
  buildAppointmentsLineData,
  buildDailyVisitsBarData,
  buildVisitTypePieData,
  buildStatusDonutData,
  computeFeeTotals,
  computeReviewSummary,
  queryLatestRecords,
  filterPatientRecords,
  computeQueueSnapshot,
} from "./clinicLogic";
import type { Appointment, FeeRecord } from "../types/clinic";

const sampleApts: Appointment[] = [
  {
    id: "1",
    tokenNumber: "A-1",
    patientId: "P1",
    patientName: "Ali",
    phone: "0300-1111111",
    date: "2026-12-29",
    preferredTime: "Morning (9 AM - 11 AM)",
    visitType: "General Consultation",
    fee: 500,
    status: "Completed",
    createdAt: "2026-12-29T09:00:00Z",
  },
  {
    id: "2",
    tokenNumber: "A-2",
    patientId: "P2",
    patientName: "Sara",
    phone: "0300-2222222",
    date: "2026-12-29",
    preferredTime: "Morning (9 AM - 11 AM)",
    visitType: "Follow-up",
    fee: 300,
    status: "Serving",
    createdAt: "2026-12-29T09:15:00Z",
  },
  {
    id: "3",
    tokenNumber: "A-3",
    patientId: "P1",
    patientName: "Ali",
    phone: "0300-1111111",
    date: "2026-12-29",
    preferredTime: "Morning (9 AM - 11 AM)",
    visitType: "General Consultation",
    fee: 500,
    status: "Pending",
    createdAt: "2026-12-29T09:30:00Z",
  },
  {
    id: "4",
    tokenNumber: "A-1",
    patientId: "P3",
    patientName: "Usman",
    phone: "0300-3333333",
    date: "2026-12-25",
    preferredTime: "Evening (4 PM - 7 PM)",
    visitType: "BP & Sugar Check",
    fee: 600,
    status: "Completed",
    createdAt: "2026-12-25T11:00:00Z",
  },
];

const sampleFees: FeeRecord[] = [
  {
    id: "f1",
    receiptNumber: "NCG-2026-001",
    patientId: "P1",
    visitDate: "2026-12-29",
    dueDate: "2026-12-29",
    tokenNumber: "A-1",
    patientName: "Ali",
    description: "Consultation + BP Check",
    amount: 500,
    paymentStatus: "Paid",
    createdAt: "2026-12-29T09:05:00Z",
  },
  {
    id: "f2",
    receiptNumber: "NCG-2026-002",
    patientId: "P2",
    visitDate: "2026-12-29",
    dueDate: "2026-12-30",
    tokenNumber: "A-2",
    patientName: "Sara",
    description: "Checkup + Pharmacy",
    amount: 760,
    paymentStatus: "Pending",
    createdAt: "2026-12-29T09:20:00Z",
  },
  {
    id: "f3",
    receiptNumber: "NCG-2026-003",
    patientId: "P3",
    visitDate: "2026-12-26",
    dueDate: "2026-12-26",
    tokenNumber: "A-3",
    patientName: "Fatima",
    description: "Hypertension Follow-up",
    amount: 500,
    paymentStatus: "Overdue",
    createdAt: "2026-12-26T09:20:00Z",
  },
];

test("generateNextToken increments A-1, A-2 per date without duplicates", () => {
  assert.equal(generateNextToken(sampleApts, "2026-12-29"), "A-4");
  assert.equal(generateNextToken(sampleApts, "2026-12-30"), "A-1");
});

test("generateNextReceiptNumber increments NCG-YEAR-NNN", () => {
  assert.equal(generateNextReceiptNumber(sampleFees, 2026), "NCG-2026-004");
  assert.equal(generateNextReceiptNumber([], 2026), "NCG-2026-001");
});

test("sanitizeUrl blocks unsafe schemes and supports optional data image urls", () => {
  assert.equal(sanitizeUrl("javascript:alert(1)"), "");
  assert.equal(sanitizeUrl("data:text/html,hi"), "");
  assert.equal(sanitizeUrl("//evil.com/x.png"), "");
  assert.equal(sanitizeUrl("/assets/logo.png"), "/assets/logo.png");
  assert.equal(sanitizeUrl("./assets/logo.png"), "./assets/logo.png");
  assert.equal(sanitizeUrl("https://maps.google.com/?q=gunjial"), "https://maps.google.com/?q=gunjial");
  assert.equal(sanitizeUrl("data:image/png;base64,iVBORw0KGgo=", true), "data:image/png;base64,iVBORw0KGgo=");
  assert.equal(sanitizeUrl("data:image/png;base64,iVBORw0KGgo=", false), "");
});

test("WhatsApp and phone URL formatters normalize Pakistan local numbers", () => {
  assert.equal(
    buildWhatsAppUrl("0301 6773765", "Hello"),
    "https://wa.me/923016773765?text=Hello"
  );
  assert.equal(buildWhatsAppUrl(""), "");
  assert.equal(buildPhoneUrl("0301 6773765"), "tel:03016773765");
});

test("filterAppointmentsByDate supports today, week, month, and custom ranges", () => {
  assert.equal(filterAppointmentsByDate(sampleApts, "today", "2026-12-29").length, 3);
  assert.equal(filterAppointmentsByDate(sampleApts, "week", "2026-12-29").length, 4);
  assert.equal(
    filterAppointmentsByDate(sampleApts, "custom", "2026-12-29", "2026-12-25", "2026-12-26").length,
    1
  );
});

test("computeAdminSummary and computeFeeTotals calculate accurately including overdue", () => {
  const summary = computeAdminSummary(sampleApts, sampleFees, "2026-12-29");
  assert.equal(summary.totalPatients, 3);
  assert.equal(summary.todaysAppointments, 3);
  assert.equal(summary.todaysFees, 500);

  const totals = computeFeeTotals(sampleFees);
  assert.equal(totals.paid, 500);
  assert.equal(totals.paidCount, 1);
  assert.equal(totals.pending, 1260);
  assert.equal(totals.unpaidCount, 2);
  assert.equal(totals.overdueCount, 1);
});

test("computeReviewSummary, chart builders, pagination, isolation, and queue work", () => {
  const rev = computeReviewSummary([
    { rating: 5 },
    { rating: 5 },
    { rating: 5 },
    { rating: 5 },
    { rating: 5 },
    { rating: 4 },
  ]);
  assert.equal(rev.average, 4.8);
  assert.equal(rev.total, 6);
  assert.equal(rev.counts[5], 5);
  assert.equal(rev.counts[4], 1);

  assert.equal(buildAppointmentsLineData(sampleApts).length, 2);
  assert.equal(buildDailyVisitsBarData(sampleApts)[1].visits, 3);
  assert.equal(buildVisitTypePieData(sampleApts)[0].name, "General Consultation");
  assert.ok(buildStatusDonutData(sampleApts).some((d) => d.name === "Completed" && d.value === 2));

  const page1 = queryLatestRecords(sampleApts, "ali", "All", 1, 1);
  assert.equal(page1.totalItems, 2);
  assert.equal(page1.items[0].id, "3");

  assert.equal(filterPatientRecords(sampleApts, "P1").length, 2);
  const queue = computeQueueSnapshot(sampleApts, "2026-12-29");
  assert.equal(queue.current?.tokenNumber, "A-2");
  assert.equal(queue.waiting.length, 1);
});

test("isValidOptionalEmail allows blank and valid emails and rejects invalid formats", () => {
  assert.equal(isValidOptionalEmail(""), true);
  assert.equal(isValidOptionalEmail("   "), true);
  assert.equal(isValidOptionalEmail("patient@example.com"), true);
  assert.equal(isValidOptionalEmail("ali.khan+1@clinic.pk"), true);
  assert.equal(isValidOptionalEmail("not-an-email"), false);
  assert.equal(isValidOptionalEmail("missing@domain"), false);
  assert.equal(isValidOptionalEmail("bad @example.com"), false);
});
