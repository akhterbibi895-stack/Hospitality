import type {
  ActivityFeedItem,
  Appointment,
  ClinicNotification,
  ClinicReview,
  ClinicSettings,
  FeeRecord,
  HomeVisitRequest,
  LabReport,
  PatientSummary,
  VisitLogEntry,
} from "../types/clinic";
import { getTodayISO, shiftDateISO } from "../utils/clinicLogic";

export const DEFAULT_LOGO_URL =
  "./assets/aistudio/WhatsApp_Image_2026-12-28_at_11.52.34_PM__2__151d4792.jpeg";
export const WHATSAPP_ICON_URL =
  "./assets/aistudio/WhatsApp_Image_2026-12-28_at_11.55.29_PM__2__dd3ea405.jpeg";

// Unified clean Dr. Naveed photo served from /public/assets/clinic/ for safe production & GitHub builds
export const DEFAULT_DOCTOR_PHOTO_URL = "./assets/clinic/dr-naveed-hero.jpg";
export const DEFAULT_DOCTOR_DESK_URL = DEFAULT_DOCTOR_PHOTO_URL;
export const SERVICE_CONSULT_ROOM_URL = "./assets/clinic/service-general-consult.jpg";
export const SERVICE_BP_HOMECARE_URL = "./assets/clinic/service-home-care.jpg";
export const SERVICE_PHARMACY_URL = "./assets/clinic/service-tests-medicine.jpg";

// Reviewer DP portrait avatars
export const REVIEWER_AVATAR_TARIQ = "./assets/clinic/dp-tariq.jpg";
export const REVIEWER_AVATAR_AMINA = "./assets/clinic/dp-amina.jpg";
export const REVIEWER_AVATAR_AKRAM = "./assets/clinic/dp-akram.jpg";
export const REVIEWER_AVATAR_SADIA = "./assets/clinic/dp-sadia.jpg";
export const REVIEWER_AVATAR_IMRAN = "./assets/clinic/dp-imran.jpg";
export const REVIEWER_AVATAR_FARZANA = "./assets/clinic/dp-farzana.jpg";

// Editable clinic defaults — solo AM Doctor clinic (Dr. Naveed only, no staff members).
// Never invents MBBS/FCPS degrees.
export const INITIAL_CLINIC_SETTINGS: ClinicSettings = {
  clinicName: "Naveed Clinic Gunjial",
  clinicNameUr: "نوید کلینک گنجیال",
  doctorName: "Dr. Naveed",
  doctorNameUr: "ڈاکٹر نوید",
  doctorQualification: "AM Doctor",
  doctorQualificationUr: "اے ایم ڈاکٹر",
  timings: "9 AM - 9 PM",
  timingsUr: "صبح 9 سے رات 9 بجے",
  timingsBreakdown: "Morning 9:00 AM - 2:00 PM · Evening 4:00 PM - 9:00 PM",
  consultationFee: 500,
  homeVisitFee: 1000,
  phone: "0301 6773765",
  whatsapp: "0301 6773765",
  address: "Naveed Clinic, Gunjial",
  addressFull: "Gunjial, District Khushab, Punjab, Pakistan",
  mapsLink: "https://www.google.com/maps/search/?api=1&query=Gunjial+Khushab+Punjab+Pakistan",
  logoUrl: DEFAULT_LOGO_URL,
  heroImageUrl: DEFAULT_DOCTOR_PHOTO_URL,
  doctorPhotoUrl: DEFAULT_DOCTOR_PHOTO_URL,
  useIllustrationFallback: false,
};

export const DEMO_PATIENTS: PatientSummary[] = [
  {
    id: "NV-10241",
    name: "Ali Raza",
    age: 28,
    gender: "Male",
    bloodGroup: "B+",
    phone: "0301 2345678",
    address: "Mohalla Khas, Gunjial",
    latestBp: "120/80",
    primaryDisease: "Seasonal Viral Fever",
    isDemo: true,
  },
  {
    id: "NV-10197",
    name: "Haji Muhammad Akram",
    age: 62,
    gender: "Male",
    bloodGroup: "O+",
    phone: "0300 4411223",
    address: "Gunjial Khas",
    latestBp: "138/86",
    primaryDisease: "Hypertension",
    isDemo: true,
  },
  {
    id: "NV-10215",
    name: "Ayesha Siddiqui",
    age: 34,
    gender: "Female",
    bloodGroup: "A+",
    phone: "0301 7788990",
    address: "Gunjial",
    latestBp: "118/78",
    primaryDisease: "Gastritis",
    isDemo: true,
  },
  {
    id: "NV-10238",
    name: "Fatima Bibi",
    age: 54,
    gender: "Female",
    bloodGroup: "AB+",
    phone: "0302 9876543",
    address: "Mohalla Masjid, Gunjial",
    latestBp: "142/90",
    primaryDisease: "Diabetes",
    isDemo: true,
  },
  {
    id: "NV-10244",
    name: "Muhammad Tariq",
    age: 41,
    gender: "Male",
    bloodGroup: "O+",
    phone: "0301 5566778",
    address: "Gunjial",
    latestBp: "124/82",
    primaryDisease: "Asthma",
    isDemo: true,
  },
  {
    id: "NV-10250",
    name: "Sadia Parveen",
    age: 29,
    gender: "Female",
    bloodGroup: "B+",
    phone: "0303 1122334",
    address: "Mohalla Khas, Gunjial",
    latestBp: "116/76",
    primaryDisease: "Seasonal Fever",
    isDemo: true,
  },
];

export const WEEKLY_PATIENTS_LINE_SEED = [
  { day: "Mon", patients: 18 },
  { day: "Tue", patients: 24 },
  { day: "Wed", patients: 21 },
  { day: "Thu", patients: 29 },
  { day: "Fri", patients: 26 },
  { day: "Sat", patients: 32 },
  { day: "Today", patients: 12 },
];

export const DAILY_APPOINTMENTS_BAR_SEED = [
  { day: "Mon", count: 14 },
  { day: "Tue", count: 19 },
  { day: "Wed", count: 16 },
  { day: "Thu", count: 22 },
  { day: "Fri", count: 18 },
  { day: "Sat", count: 25 },
  { day: "Today", count: 6 },
];

export const MONTHLY_VISITS_PATIENT_SEED = [
  { month: "Jul", visits: 1 },
  { month: "Aug", visits: 2 },
  { month: "Sep", visits: 1 },
  { month: "Oct", visits: 2 },
  { month: "Nov", visits: 3 },
  { month: "Dec", visits: 2 },
];

export function createDemoAppointments(): Appointment[] {
  const today = getTodayISO();
  const d1 = shiftDateISO(today, -1);

  return [
    {
      id: "demo-apt-1",
      tokenNumber: "A-1",
      patientId: "NV-10197",
      patientName: "Haji Muhammad Akram",
      phone: "0300 4411223",
      date: today,
      preferredTime: "Morning (9 AM - 11 AM)",
      visitType: "BP & Sugar Check",
      fee: 500,
      status: "Completed",
      createdAt: `${today}T09:22:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-apt-2",
      tokenNumber: "A-2",
      patientId: "NV-10215",
      patientName: "Ayesha Siddiqui",
      phone: "0301 7788990",
      date: today,
      preferredTime: "Morning (9 AM - 11 AM)",
      visitType: "General Consultation",
      fee: 500,
      status: "Confirmed",
      createdAt: `${today}T09:25:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-apt-3",
      tokenNumber: "A-3",
      patientId: "NV-10241",
      patientName: "Ali Raza",
      phone: "0301 2345678",
      date: today,
      preferredTime: "Morning (9 AM - 11 AM)",
      visitType: "Fever & Cough Checkup",
      fee: 500,
      status: "Confirmed",
      createdAt: `${today}T09:30:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-apt-4",
      tokenNumber: "A-4",
      patientId: "NV-10238",
      patientName: "Fatima Bibi",
      phone: "0302 9876543",
      date: today,
      preferredTime: "Midday (11 AM - 2 PM)",
      visitType: "Follow-up",
      fee: 500,
      status: "Waiting",
      createdAt: `${today}T09:42:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-apt-5",
      tokenNumber: "A-5",
      patientId: "NV-10244",
      patientName: "Muhammad Tariq",
      phone: "0301 5566778",
      date: today,
      preferredTime: "Evening (4 PM - 7 PM)",
      visitType: "General Consultation",
      fee: 500,
      status: "Waiting",
      createdAt: `${today}T10:05:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-apt-6",
      tokenNumber: "A-6",
      patientId: "NV-10250",
      patientName: "Sadia Parveen",
      phone: "0303 1122334",
      date: d1,
      preferredTime: "Evening (4 PM - 7 PM)",
      visitType: "General Consultation",
      fee: 500,
      status: "Waiting",
      createdAt: `${d1}T16:15:00.000Z`,
      isDemo: true,
    },
  ];
}

export function createDemoFeeRecords(): FeeRecord[] {
  const today = getTodayISO();
  const d2 = shiftDateISO(today, -2);
  const d3 = shiftDateISO(today, -3);
  const plus2 = shiftDateISO(today, 2);

  return [
    {
      id: "demo-fee-1",
      receiptNumber: "NCG-2026-001",
      patientId: "NV-10197",
      patientPhone: "0300 4411223",
      visitDate: today,
      dueDate: today,
      tokenNumber: "A-1",
      patientName: "Haji Muhammad Akram",
      description: "Consultation + BP Check",
      amount: 500,
      paymentStatus: "Paid",
      createdAt: `${today}T09:22:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-fee-2",
      receiptNumber: "NCG-2026-002",
      patientId: "NV-10241",
      patientPhone: "0301 2345678",
      visitDate: today,
      dueDate: plus2,
      tokenNumber: "A-3",
      patientName: "Ali Raza",
      description: "General Checkup + Pharmacy",
      amount: 760,
      paymentStatus: "Pending",
      createdAt: `${today}T09:30:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-fee-3",
      receiptNumber: "NCG-2026-003",
      patientId: "NV-10238",
      patientPhone: "0302 9876543",
      visitDate: d2,
      dueDate: d2,
      tokenNumber: "A-4",
      patientName: "Fatima Bibi",
      description: "Hypertension Follow-up",
      amount: 500,
      paymentStatus: "Overdue",
      createdAt: `${d2}T08:15:00.000Z`,
      isDemo: true,
    },
    {
      id: "demo-fee-4",
      receiptNumber: "NCG-2026-004",
      patientId: "NV-10215",
      patientPhone: "0301 7788990",
      visitDate: d3,
      dueDate: d3,
      tokenNumber: "A-2",
      patientName: "Ayesha Siddiqui",
      description: "Gastritis Medicine Pack",
      amount: 620,
      paymentStatus: "Paid",
      createdAt: `${d3}T17:14:00.000Z`,
      isDemo: true,
    },
  ];
}

export function createDemoHomeVisits(): HomeVisitRequest[] {
  const today = getTodayISO();
  return [
    {
      id: "demo-hv-1",
      patientId: "NV-10241",
      patientName: "Ali Raza",
      phone: "0301 2345678",
      address: "Mohalla Khas, Gunjial",
      area: "Gunjial Khas",
      preferredDate: today,
      preferredTime: "Morning (9 AM - 11 AM)",
      notes: "Elderly family member BP and general follow-up check (demo record).",
      status: "Pending",
      createdAt: `${today}T08:30:00.000Z`,
      isDemo: true,
    },
  ];
}

// Clearly labeled "Demo" preview reviews with respectful portrait DPs
export function createDemoReviews(): ClinicReview[] {
  return [
    {
      id: "demo-rev-1",
      patientName: "Muhammad Tariq",
      area: "Mohalla Khas, Gunjial",
      avatarUrl: REVIEWER_AVATAR_TARIQ,
      rating: 5,
      comment:
        "Very polite and caring doctor. Explained everything clearly and checked my father's BP patiently at home when he could not walk.",
      date: "2026-12-18",
      status: "Approved",
      createdAt: "2026-12-18T10:00:00.000Z",
      isDemo: true,
    },
    {
      id: "demo-rev-2",
      patientName: "Amina Bibi",
      area: "Gunjial",
      avatarUrl: REVIEWER_AVATAR_AMINA,
      rating: 5,
      comment:
        "Clean clinic and no long confusion thanks to the online token queue. Getting basic medicines directly from Dr. Naveed saves so much time.",
      date: "2026-12-14",
      status: "Approved",
      createdAt: "2026-12-14T11:30:00.000Z",
      isDemo: true,
    },
    {
      id: "demo-rev-3",
      patientName: "Haji Akram Khan",
      area: "Gunjial",
      avatarUrl: REVIEWER_AVATAR_AKRAM,
      rating: 5,
      comment:
        "Dr. Naveed listens carefully and never rushes patients. Best local clinic for daily fever, BP, and family checkups.",
      date: "2026-12-10",
      status: "Approved",
      createdAt: "2026-12-10T15:00:00.000Z",
      isDemo: true,
    },
    {
      id: "demo-rev-4",
      patientName: "Sadia Parveen",
      area: "Mohalla Masjid, Gunjial",
      avatarUrl: REVIEWER_AVATAR_SADIA,
      rating: 5,
      comment:
        "Affordable Rs. 500 fee and quick service even in the evening timings. WhatsApp token updates are very helpful for families.",
      date: "2026-12-06",
      status: "Approved",
      createdAt: "2026-12-06T18:20:00.000Z",
      isDemo: true,
    },
    {
      id: "demo-rev-5",
      patientName: "Imran Malik",
      area: "Gunjial",
      avatarUrl: REVIEWER_AVATAR_IMRAN,
      rating: 4,
      comment:
        "The bilingual AI symptom checker guided us well at night and told us clearly to visit Dr. Naveed in the morning instead of taking random medicine.",
      date: "2026-12-02",
      status: "Approved",
      createdAt: "2026-12-02T20:10:00.000Z",
      isDemo: true,
    },
    {
      id: "demo-rev-6",
      patientName: "Farzana Kausar",
      area: "Gunjial",
      avatarUrl: REVIEWER_AVATAR_FARZANA,
      rating: 5,
      comment:
        "We always visit Naveed Clinic for our children and elders. Honest advice, respectful environment, and timely follow-up reminders.",
      date: "2026-11-27",
      status: "Approved",
      createdAt: "2026-11-27T12:40:00.000Z",
      isDemo: true,
    },
  ];
}

export function createInitialNotifications(): ClinicNotification[] {
  const today = getTodayISO();
  const yesterday = shiftDateISO(today, -1);
  return [
    {
      id: "demo-notif-1",
      targetRole: "all",
      patientId: "NV-10241",
      patientName: "Ali Raza",
      patientPhone: "0301 2345678",
      category: "token_confirmed",
      titleEn: "Token A-3 Confirmed",
      titleUr: "ٹوکن A-3 کنفرم ہو گیا",
      messageEn:
        "Assalam-o-Alaikum Ali Raza, aapka Token A-3 (Morning 9 AM - 11 AM) Dr. Naveed ne confirm kar diya hai. Naveed Clinic, Gunjial.",
      messageUr:
        "السلام علیکم علی رضا، آپ کا ٹوکن A-3 (صبح 9 تا 11 بجے) ڈاکٹر نوید نے کنفرم کر دیا ہے۔ نوید کلینک، گنجیال۔",
      whatsappSent: false,
      isRead: false,
      createdAt: `${today}T01:30:00.000Z`,
    },
    {
      id: "demo-notif-2",
      targetRole: "admin",
      patientId: "NV-10238",
      patientName: "Fatima Bibi",
      patientPhone: "0302 9876543",
      category: "fee_reminder",
      titleEn: "Fee Reminder — NCG-2026-003",
      titleUr: "فیس ریمائنڈر — NCG-2026-003",
      messageEn:
        "Assalam-o-Alaikum Fatima Bibi, Naveed Clinic Gunjial ki fee Rs. 500 (Receipt NCG-2026-003) pending hai. Barah-e-karam Dr. Naveed ke clinic par ada karein.",
      messageUr:
        "السلام علیکم فاطمہ بی بی، نوید کلینک گنجیال کی فیس 500 روپے (رسید NCG-2026-003) باقی ہے۔ براہ کرم ڈاکٹر نوید کے کلینک پر جمع کرائیں۔",
      whatsappSent: false,
      isRead: false,
      createdAt: `${today}T00:15:00.000Z`,
    },
    {
      id: "demo-notif-3",
      targetRole: "all",
      patientId: "NV-10241",
      patientName: "Ali Raza",
      patientPhone: "0301 2345678",
      category: "weekly_report",
      titleEn: "Weekly Health Summary",
      titleUr: "ہفتہ وار صحت رپورٹ",
      messageEn:
        "Assalam-o-Alaikum Ali Raza, is hafte aapka 1 visit record hua. Aakhri BP: 120/80. Agla checkup: 2027-01-07. Aapki Sehat, Hamari Zimmedari!",
      messageUr:
        "السلام علیکم علی رضا، اس ہفتے آپ کا 1 وزٹ ریکارڈ ہوا۔ آخری بی پی: 120/80۔ اگلا چیک اپ: 2027-01-07۔ آپ کی صحت، ہماری ذمہ داری!",
      whatsappSent: true,
      isRead: true,
      createdAt: `${yesterday}T14:00:00.000Z`,
    },
  ];
}

export function createDemoVisitLogs(): VisitLogEntry[] {
  return [
    {
      id: "vl-1",
      patientId: "NV-10241",
      diagnosis: "Seasonal Viral Fever",
      date: "2026-12-16",
      vitals: { bp: "120/80", temp: "100.2°F", heartRate: "82 bpm", spo2: "98%" },
      symptoms: "Mild fever, body ache, throat irritation for 2 days",
      notes: "Rest advised, plenty of fluids. Follow up if fever continues beyond 3 days.",
      prescriptions: [
        {
          id: "rx-1",
          medicine: "Panadol",
          dosage: "1 tablet as directed",
          duration: "3 days",
          timing: "After meal",
          date: "2026-12-16",
        },
        {
          id: "rx-2",
          medicine: "ORS",
          dosage: "1 sachet in clean water",
          duration: "2 days",
          timing: "During day",
          date: "2026-12-16",
        },
      ],
      followUpDate: "2027-01-07",
      isDemo: true,
    },
    {
      id: "vl-2",
      patientId: "NV-10241",
      diagnosis: "Mild Gastritis",
      date: "2026-11-13",
      vitals: { bp: "118/78", temp: "98.6°F", heartRate: "74 bpm", spo2: "99%" },
      symptoms: "Routine health checkup and acidity after dinner",
      notes: "Avoid oily and spicy food late at night.",
      prescriptions: [
        {
          id: "rx-3",
          medicine: "Omeprazole",
          dosage: "1 capsule",
          duration: "7 days",
          timing: "Before breakfast",
          date: "2026-11-13",
        },
      ],
      followUpDate: "2026-12-13",
      isDemo: true,
    },
    {
      id: "vl-3",
      patientId: "NV-10197",
      diagnosis: "Hypertension Follow-up",
      date: "2026-12-20",
      vitals: { bp: "138/86", temp: "98.4°F", heartRate: "76 bpm", spo2: "97%" },
      symptoms: "Routine BP monitoring and light headache",
      notes: "Continue low-salt diet and daily morning walk.",
      prescriptions: [
        {
          id: "rx-4",
          medicine: "Amlodipine",
          dosage: "As advised by Dr. Naveed",
          duration: "30 days",
          timing: "Morning",
          date: "2026-12-20",
        },
      ],
      followUpDate: "2027-01-20",
      isDemo: true,
    },
  ];
}

export function createDemoLabReports(): LabReport[] {
  return [
    {
      id: "lab-1",
      patientId: "NV-10241",
      title: "Complete Blood Count (CBC)",
      summary: "WBC slightly elevated, hemoglobin normal (14.2 g/dL). Reviewed by Dr. Naveed.",
      fileName: "ali_raza_cbc_report.pdf",
      date: "2026-12-17",
      reviewedBy: "Dr. Naveed (AM Doctor)",
      isDemo: true,
    },
    {
      id: "lab-2",
      patientId: "NV-10241",
      title: "Blood Sugar (Random)",
      summary: "108 mg/dL — Normal range.",
      fileName: "ali_raza_sugar_test.pdf",
      date: "2026-11-13",
      reviewedBy: "Dr. Naveed (AM Doctor)",
      isDemo: true,
    },
    {
      id: "lab-3",
      patientId: "NV-10197",
      title: "Lipid Profile",
      summary: "Total cholesterol 192 mg/dL — Borderline, diet advice provided.",
      fileName: "akram_lipid_profile.pdf",
      date: "2026-12-12",
      reviewedBy: "Dr. Naveed (AM Doctor)",
      isDemo: true,
    },
  ];
}

export const INITIAL_ACTIVITY_FEED: ActivityFeedItem[] = [
  {
    id: "act-1",
    patientName: "Haji Muhammad Akram",
    patientId: "NV-10197",
    activity: "Token A-1 Consultation Completed",
    dateTime: "2026-12-28 · 09:22 AM",
    status: "Completed",
  },
  {
    id: "act-2",
    patientName: "Ali Raza",
    patientId: "NV-10241",
    activity: "Token A-3 Confirmed by Dr. Naveed",
    dateTime: "2026-12-28 · 09:30 AM",
    status: "Scheduled",
  },
  {
    id: "act-3",
    patientName: "Ayesha Siddiqui",
    patientId: "NV-10215",
    activity: "Payment Received — Rs. 620",
    dateTime: "2026-12-25 · 05:14 PM",
    status: "Completed",
  },
  {
    id: "act-4",
    patientName: "Fatima Bibi",
    patientId: "NV-10238",
    activity: "Fee Reminder Queued — Rs. 500",
    dateTime: "2026-12-28 · 08:15 AM",
    status: "Pending",
  },
  {
    id: "act-5",
    patientName: "Clinic Pharmacy",
    patientId: "STOCK",
    activity: "Low Stock Alert — Arinac (9 left)",
    dateTime: "2026-12-28 · 08:00 AM",
    status: "Alert",
  },
];
