import type { Language, ThemeId } from "../types/clinic";

export const THEME_OPTIONS: Array<{
  id: ThemeId;
  labelEn: string;
  labelUr: string;
  group: "light" | "dark";
  subtitleEn: string;
  subtitleUr: string;
  swatches: [string, string, string];
  swatch: string;
}> = [
  {
    id: "clinic-blue",
    labelEn: "Clinic Blue",
    labelUr: "کلینک بلیو",
    group: "light",
    subtitleEn: "Light Clinical",
    subtitleUr: "لائٹ کلینیکل",
    swatches: ["#145fe0", "#0a2558", "#eef4fc"],
    swatch: "#145fe0",
  },
  {
    id: "emerald-care",
    labelEn: "Emerald Care",
    labelUr: "ایمرلڈ کیئر",
    group: "light",
    subtitleEn: "Light Clinical",
    subtitleUr: "لائٹ کلینیکل",
    swatches: ["#047857", "#063d2d", "#e9f5ef"],
    swatch: "#047857",
  },
  {
    id: "royal-indigo",
    labelEn: "Royal Indigo",
    labelUr: "رائل انڈیگو",
    group: "light",
    subtitleEn: "Light Clinical",
    subtitleUr: "لائٹ کلینیکل",
    swatches: ["#4338ca", "#1e1b4b", "#eceffa"],
    swatch: "#4338ca",
  },
  {
    id: "midnight-navy",
    labelEn: "Midnight Navy",
    labelUr: "مڈ نائٹ نیوی",
    group: "dark",
    subtitleEn: "Dark Executive",
    subtitleUr: "ڈارک ایگزیکٹو",
    swatches: ["#0a1222", "#3b82f6", "#1d4ed8"],
    swatch: "#0a1222",
  },
  {
    id: "deep-teal",
    labelEn: "Deep Teal Pro",
    labelUr: "ڈیپ ٹیل پرو",
    group: "dark",
    subtitleEn: "Dark Executive",
    subtitleUr: "ڈارک ایگزیکٹو",
    swatches: ["#081818", "#14b8a6", "#0f766e"],
    swatch: "#0f766e",
  },
  {
    id: "charcoal-slate",
    labelEn: "Charcoal Slate",
    labelUr: "چارکول سلیٹ",
    group: "dark",
    subtitleEn: "Dark Executive",
    subtitleUr: "ڈارک ایگزیکٹو",
    swatches: ["#11131a", "#6366f1", "#4338ca"],
    swatch: "#1e1f2e",
  },
];

export interface TranslationDict {
  brandName: string;
  brandSubtitle: string;
  demoBanner: string;
  supabaseLiveBanner: string;
  nav: {
    home: string;
    dashboard: string;
    queue: string;
    reviews: string;
    homeVisit: string;
    aiCheck: string;
    location: string;
    feeRecord: string;
    notification: string;
    visitHistory: string;
    settings: string;
  };
  auth: {
    login: string;
    signUp: string;
    logout: string;
    patientLogin: string;
    adminLogin: string;
    forgotPassword: string;
    accountProfile: string;
    fullName: string;
    email: string;
    phone: string;
    password: string;
    age: string;
    gender: string;
    address: string;
    bloodGroup: string;
    signInBtn: string;
    createAccountBtn: string;
    sendResetBtn: string;
    tryDemoPatient: string;
    setupAdminTitle: string;
    setupAdminDesc: string;
    saveAdminPass: string;
    rememberNote: string;
    alreadyAccount: string;
    noAccount: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtext: string;
    bookAppointment: string;
    callNow: string;
    whatsappContact: string;
    doctorLabel: string;
    timingsLabel: string;
    feeLabel: string;
    locationLabel: string;
    notConfigured: string;
    servicesTitle: string;
    servicesSubtitle: string;
    reviewsSectionTitle: string;
    reviewsSectionEmpty: string;
    viewAllReviews: string;
    homeVisitPromoTitle: string;
    homeVisitPromoDesc: string;
    requestHomeVisit: string;
    aiPromoTitle: string;
    aiPromoDesc: string;
    openAiCheck: string;
  };
  services: Array<{ title: string; desc: string }>;
  views: {
    auto: string;
    mobile: string;
    tablet: string;
    desktop: string;
    previewLabel: string;
  };
  booking: {
    title: string;
    subtitle: string;
    patientName: string;
    phoneNumber: string;
    patientEmail: string;
    emailPlaceholder: string;
    preferredDate: string;
    preferredTime: string;
    visitType: string;
    notes: string;
    submit: string;
    cancel: string;
    confirmedTitle: string;
    tokenLabel: string;
    statusLabel: string;
    bookAnother: string;
    validationError: string;
    invalidEmail: string;
  };
  dashboard: {
    adminTitle: string;
    adminSubtitle: string;
    patientTitle: string;
    patientSubtitle: string;
    totalPatients: string;
    todaysAppointments: string;
    todaysQueue: string;
    completedVisits: string;
    pendingAppointments: string;
    todaysFees: string;
    filterToday: string;
    filterWeek: string;
    filterMonth: string;
    filterCustom: string;
    chartLineTitle: string;
    chartBarTitle: string;
    chartPieTitle: string;
    chartDonutTitle: string;
    latestRecords: string;
    searchPlaceholder: string;
    allStatuses: string;
    colDate: string;
    colToken: string;
    colPatient: string;
    colVisitType: string;
    colFee: string;
    colStatus: string;
    colAction: string;
    myProfile: string;
    myAppointmentCount: string;
    upcomingAppointments: string;
    myTokenNumber: string;
    myLineChart: string;
    myDonutChart: string;
    myVisitHistory: string;
    myFeeRecords: string;
    myHomeVisits: string;
    noRecords: string;
    pleaseLoginPrompt: string;
    goToLogin: string;
    prev: string;
    next: string;
    pageOf: string;
  };
  queue: {
    title: string;
    subtitle: string;
    currentToken: string;
    waitingTokens: string;
    completedTokens: string;
    estimatedWait: string;
    minutes: string;
    callNext: string;
    markCompleted: string;
    markWaiting: string;
    cancelToken: string;
    noActiveToken: string;
    yourTokenTitle: string;
    bookNewToken: string;
    emptyQueue: string;
  };
  reviews: {
    title: string;
    subtitle: string;
    submitTitle: string;
    yourName: string;
    rating: string;
    comment: string;
    submitBtn: string;
    pendingNotice: string;
    approved: string;
    pending: string;
    rejected: string;
    approveBtn: string;
    rejectBtn: string;
    emptyState: string;
    realReviewsNote: string;
  };
  homeVisit: {
    title: string;
    subtitle: string;
    patientName: string;
    phone: string;
    address: string;
    area: string;
    preferredDate: string;
    notes: string;
    submitBtn: string;
    submittedMsg: string;
    requestsTitle: string;
    emptyState: string;
  };
  aiCheck: {
    title: string;
    subtitle: string;
    symptomsLabel: string;
    symptomsPlaceholder: string;
    ageLabel: string;
    durationLabel: string;
    generateBtn: string;
    loadingText: string;
    disclaimer: string;
    careLevelLabel: string;
    generalGuidance: string;
    warningSigns: string;
    whenToVisit: string;
    bookAppointmentCta: string;
    serviceUnavailableTitle: string;
    clearBtn: string;
    stepInput: string;
    stepProcess: string;
    stepResult: string;
  };
  location: {
    title: string;
    subtitle: string;
    addressTitle: string;
    timingsTitle: string;
    phoneTitle: string;
    getDirections: string;
    callBtn: string;
    whatsappBtn: string;
    editHint: string;
    mapPlaceholder: string;
  };
  feeRecord: {
    title: string;
    subtitle: string;
    totalPaid: string;
    totalPending: string;
    addRecordTitle: string;
    visitDate: string;
    tokenNumber: string;
    patientName: string;
    amount: string;
    paymentStatus: string;
    saveBtn: string;
    markPaid: string;
    markPending: string;
    emptyState: string;
  };
  notifications: {
    title: string;
    subtitle: string;
    markAllRead: string;
    markRead: string;
    unreadLabel: string;
    emptyState: string;
  };
  visitHistory: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    fromDate: string;
    toDate: string;
    clearFilters: string;
    emptyState: string;
  };
  settings: {
    title: string;
    subtitle: string;
    preferencesTitle: string;
    themeLabel: string;
    languageLabel: string;
    deviceViewLabel: string;
    clinicConfigTitle: string;
    clinicConfigAdminOnly: string;
    clinicName: string;
    doctorName: string;
    doctorQualification: string;
    qualificationHint: string;
    timings: string;
    consultationFee: string;
    phone: string;
    whatsapp: string;
    address: string;
    mapsLink: string;
    logoUrl: string;
    heroImageUrl: string;
    doctorPhotoUrl: string;
    saveSettings: string;
    savedToast: string;
    supabaseTitle: string;
    connected: string;
    notConnected: string;
    remainingSteps: string;
    copySql: string;
    copied: string;
  };
  common: {
    close: string;
    save: string;
    edit: string;
    delete: string;
    cancel: string;
    rs: string;
    all: string;
    status: string;
    date: string;
    optional: string;
  };
  statuses: Record<string, string>;
}

export const TRANSLATIONS: Record<Language, TranslationDict> = {
  en: {
    brandName: "Naveed Clinic Gunjial",
    brandSubtitle: "ClinicMate AI",
    demoBanner: "Preview Mode — Showing clearly labeled demo data. Records are not permanently saved until Supabase is connected.",
    supabaseLiveBanner: "Connected to Supabase Database",
    nav: {
      home: "Home",
      dashboard: "Dashboard",
      queue: "Queue",
      reviews: "Reviews",
      homeVisit: "Home Visit",
      aiCheck: "AI Check",
      location: "Location",
      feeRecord: "Fee Record",
      notification: "Notification",
      visitHistory: "Visit History",
      settings: "Settings",
    },
    auth: {
      login: "Login",
      signUp: "Sign Up",
      logout: "Logout",
      patientLogin: "Patient Login",
      adminLogin: "Admin Login",
      forgotPassword: "Forgot Password",
      accountProfile: "Account Profile",
      fullName: "Full Name",
      email: "Email Address",
      phone: "Phone Number",
      password: "Password",
      age: "Age",
      gender: "Gender",
      address: "Address",
      bloodGroup: "Blood Group",
      signInBtn: "Sign In",
      createAccountBtn: "Create Patient Account",
      sendResetBtn: "Request Password Reset",
      tryDemoPatient: "Open Demo Patient Preview",
      setupAdminTitle: "First-Time Admin Setup",
      setupAdminDesc: "Set an administrator password for this preview workspace (no default password is stored in code).",
      saveAdminPass: "Claim Admin Access",
      rememberNote: "Preview sessions stay active in memory during your visit. Connect Supabase Auth for permanent accounts.",
      alreadyAccount: "Already have an account?",
      noAccount: "New patient? Create an account",
    },
    hero: {
      badge: "Naveed Clinic, Gunjial · Open Daily · 9 AM - 9 PM",
      headline: "Aapki Sehat, Hamari Zimmedari",
      subtext: "Get general medical checkup and appointment information at Naveed Clinic Gunjial.",
      bookAppointment: "Book Appointment",
      callNow: "Call Now",
      whatsappContact: "WhatsApp Contact",
      doctorLabel: "Practitioner",
      timingsLabel: "Clinic Timings",
      feeLabel: "Consultation Fee",
      locationLabel: "Location",
      notConfigured: "Update in Settings",
      servicesTitle: "Clinic Services",
      servicesSubtitle: "Core everyday care and digital patient conveniences at Naveed Clinic Gunjial.",
      reviewsSectionTitle: "Approved Patient Reviews",
      reviewsSectionEmpty: "No approved reviews yet. Submit the first review after your visit.",
      viewAllReviews: "Open Reviews Page",
      homeVisitPromoTitle: "Need a Home Visit?",
      homeVisitPromoDesc: "Patients unable to travel can submit a home visit request directly for clinic review.",
      requestHomeVisit: "Request Home Visit",
      aiPromoTitle: "ClinicMate AI Symptom Check",
      aiPromoDesc: "Describe symptoms in Urdu or English for general health information and recommended care level.",
      openAiCheck: "Start AI Check",
    },
    services: [
      { title: "General OPD Consultation", desc: "Routine checkups, fever care, and follow-up visits with token scheduling." },
      { title: "Live Queue & Tokens", desc: "Book your visit online and track current waiting tokens from anywhere." },
      { title: "Home Visit Requests", desc: "Submit home care requests for elderly or homebound family members." },
      { title: "AI Symptom Check", desc: "Bilingual general health guidance to help decide when to visit the clinic." },
    ],
    views: {
      auto: "Auto",
      mobile: "Mobile",
      tablet: "Tablet",
      desktop: "Laptop",
      previewLabel: "View",
    },
    booking: {
      title: "Book Appointment",
      subtitle: "Reserve your visit and receive an instant queue token number.",
      patientName: "Patient Name",
      phoneNumber: "Phone Number",
      patientEmail: "Patient Email (Optional)",
      emailPlaceholder: "e.g. patient@example.com",
      preferredDate: "Preferred Date",
      preferredTime: "Preferred Time",
      visitType: "Visit Type",
      notes: "Notes (Optional)",
      submit: "Confirm Appointment",
      cancel: "Cancel",
      confirmedTitle: "Appointment Confirmed",
      tokenLabel: "Token Number",
      statusLabel: "Booking Status",
      bookAnother: "Book Another Visit",
      validationError: "Please fill in patient name, valid phone number, date, and time.",
      invalidEmail: "Please enter a valid email address or leave it empty.",
    },
    dashboard: {
      adminTitle: "Admin Dashboard",
      adminSubtitle: "Clinic operations, appointments, queue metrics, and revenue summary.",
      patientTitle: "Patient Dashboard",
      patientSubtitle: "Your personal appointments, token, charts, visits, and fee history.",
      totalPatients: "Total Patients",
      todaysAppointments: "Today's Appointments",
      todaysQueue: "Today's Queue",
      completedVisits: "Completed Visits",
      pendingAppointments: "Pending Appointments",
      todaysFees: "Today's Fees",
      filterToday: "Today",
      filterWeek: "Week",
      filterMonth: "Month",
      filterCustom: "Custom Date",
      chartLineTitle: "Appointments Over Time",
      chartBarTitle: "Daily Patient Visits",
      chartPieTitle: "Visit Type Distribution",
      chartDonutTitle: "Appointment Status Distribution",
      latestRecords: "Latest Records",
      searchPlaceholder: "Search patient, token, phone, or type...",
      allStatuses: "All Statuses",
      colDate: "Date",
      colToken: "Token Number",
      colPatient: "Patient Name",
      colVisitType: "Visit Type",
      colFee: "Fee",
      colStatus: "Appointment Status",
      colAction: "Actions",
      myProfile: "My Profile",
      myAppointmentCount: "My Appointments",
      upcomingAppointments: "Upcoming Appointments",
      myTokenNumber: "My Token Number",
      myLineChart: "My Visits Over Time",
      myDonutChart: "My Appointment Status",
      myVisitHistory: "My Visit History",
      myFeeRecords: "My Fee Records",
      myHomeVisits: "My Home Visit Requests",
      noRecords: "No records match the selected filters.",
      pleaseLoginPrompt: "Sign in as a Patient or Administrator to view your personal dashboard.",
      goToLogin: "Go to Login",
      prev: "Previous",
      next: "Next",
      pageOf: "Page",
    },
    queue: {
      title: "Live Clinic Queue",
      subtitle: "Track today's active token, waiting patients, and completed visits.",
      currentToken: "Current Token",
      waitingTokens: "Waiting Tokens",
      completedTokens: "Completed Tokens",
      estimatedWait: "Estimated Wait",
      minutes: "min",
      callNext: "Call Next Token",
      markCompleted: "Mark Completed",
      markWaiting: "Move to Waiting",
      cancelToken: "Cancel",
      noActiveToken: "None serving",
      yourTokenTitle: "Your Active Token",
      bookNewToken: "Book Appointment",
      emptyQueue: "No tokens scheduled for today yet.",
    },
    reviews: {
      title: "Reviews & Testimonials",
      subtitle: "Real patient feedback submitted for Naveed Clinic Gunjial.",
      submitTitle: "Share Your Experience",
      yourName: "Your Name",
      rating: "Star Rating",
      comment: "Review Comment",
      submitBtn: "Submit Review",
      pendingNotice: "Submitted reviews appear after administrator approval.",
      approved: "Approved",
      pending: "Pending",
      rejected: "Rejected",
      approveBtn: "Approve",
      rejectBtn: "Reject",
      emptyState: "No reviews have been submitted yet. Be the first to share honest feedback.",
      realReviewsNote: "Only real submitted reviews are shown here. No testimonials are pre-invented.",
    },
    homeVisit: {
      title: "Home Visit Request",
      subtitle: "Request a practitioner visit at your home in Gunjial and nearby areas.",
      patientName: "Patient Name",
      phone: "Phone Number",
      address: "Street / House Address",
      area: "Area / Mohalla",
      preferredDate: "Preferred Date",
      notes: "Additional Notes",
      submitBtn: "Submit Home Visit Request",
      submittedMsg: "Home visit request submitted and awaiting clinic review.",
      requestsTitle: "Home Visit Requests",
      emptyState: "No home visit requests recorded yet.",
    },
    aiCheck: {
      title: "AI Symptom Check",
      subtitle: "General health information and care-level guidance in English or Urdu.",
      symptomsLabel: "Describe your symptoms",
      symptomsPlaceholder: "Example: Mild fever and sore throat since yesterday...",
      ageLabel: "Age (optional)",
      durationLabel: "Duration (optional)",
      generateBtn: "Generate Guidance",
      loadingText: "Processing symptoms with ClinicMate AI...",
      disclaimer: "AI guidance is for general information and cannot replace a qualified doctor.",
      careLevelLabel: "Suggested Care Level",
      generalGuidance: "General Health Guidance",
      warningSigns: "Seek Immediate Attention If You Notice",
      whenToVisit: "When to Visit Naveed Clinic Gunjial",
      bookAppointmentCta: "Book Appointment",
      serviceUnavailableTitle: "AI Service Unavailable",
      clearBtn: "Clear",
      stepInput: "1. Patient Input",
      stepProcess: "2. AI Processing",
      stepResult: "3. Guidance Result",
    },
    location: {
      title: "Location & Contact",
      subtitle: "Visit Naveed Clinic Gunjial or reach out directly.",
      addressTitle: "Clinic Address",
      timingsTitle: "Clinic Timings",
      phoneTitle: "Phone & WhatsApp",
      getDirections: "Get Directions",
      callBtn: "Call Clinic",
      whatsappBtn: "WhatsApp",
      editHint: "Administrators can update address, phone, WhatsApp, and Google Maps link in Settings.",
      mapPlaceholder: "Add a Google Maps link in Settings to link exact clinic coordinates.",
    },
    feeRecord: {
      title: "Fee Records",
      subtitle: "Manage consultation fee logs and view paid or pending balances.",
      totalPaid: "Total Paid",
      totalPending: "Total Pending",
      addRecordTitle: "Record New Consultation Fee",
      visitDate: "Visit Date",
      tokenNumber: "Token Number",
      patientName: "Patient Name",
      amount: "Consultation Fee (PKR)",
      paymentStatus: "Payment Status",
      saveBtn: "Save Fee Record",
      markPaid: "Mark Paid",
      markPending: "Mark Pending",
      emptyState: "No fee records found.",
    },
    notifications: {
      title: "Notifications",
      subtitle: "Updates for appointments, status changes, queue calls, home visits, and reviews.",
      markAllRead: "Mark All Read",
      markRead: "Mark Read",
      unreadLabel: "Unread",
      emptyState: "No notifications yet.",
    },
    visitHistory: {
      title: "Visit History",
      subtitle: "Review past and scheduled clinic visits with date and keyword filters.",
      searchPlaceholder: "Search by patient, token, or visit type...",
      fromDate: "From Date",
      toDate: "To Date",
      clearFilters: "Clear Filters",
      emptyState: "No visits match the selected criteria.",
    },
    settings: {
      title: "Settings & Clinic Configuration",
      subtitle: "Personalize theme, language, device preview, clinic profile, and Supabase database setup.",
      preferencesTitle: "Appearance & View Preferences",
      themeLabel: "Theme Selection",
      languageLabel: "Language (English / Urdu)",
      deviceViewLabel: "Device View Preview",
      clinicConfigTitle: "Clinic & Doctor Profile (Editable)",
      clinicConfigAdminOnly: "Sign in as Administrator to edit clinic details, fee, timings, and images.",
      clinicName: "Clinic Name",
      doctorName: "Doctor Name",
      doctorQualification: "Doctor Qualification",
      qualificationHint: "Enter exact qualification (default: AM Doctor). No degree is invented automatically.",
      timings: "Clinic Timings",
      consultationFee: "Consultation Fee (PKR)",
      phone: "Phone Number",
      whatsapp: "WhatsApp Number",
      address: "Clinic Address",
      mapsLink: "Google Maps Link",
      logoUrl: "Logo Image URL",
      heroImageUrl: "Hero Banner Image URL",
      doctorPhotoUrl: "Doctor Photo URL",
      saveSettings: "Save Clinic Settings",
      savedToast: "Clinic settings updated.",
      supabaseTitle: "Supabase Database Setup",
      connected: "Connected",
      notConnected: "Not Connected (Preview Mode)",
      remainingSteps: "Remaining Setup Steps",
      copySql: "Copy SQL Schema",
      copied: "SQL Copied",
    },
    common: {
      close: "Close",
      save: "Save",
      edit: "Edit",
      delete: "Delete",
      cancel: "Cancel",
      rs: "Rs.",
      all: "All",
      status: "Status",
      date: "Date",
      optional: "Optional",
    },
    statuses: {
      Pending: "Pending",
      Confirmed: "Confirmed",
      Waiting: "Waiting",
      Serving: "Now Serving",
      Completed: "Completed",
      Cancelled: "Cancelled",
      Accepted: "Accepted",
      Paid: "Paid",
      Overdue: "Overdue",
      Waived: "Waived",
      Approved: "Approved",
      Rejected: "Rejected",
    },
  },
  ur: {
    brandName: "نوید کلینک گنجیال",
    brandSubtitle: "کلینک میٹ اے آئی",
    demoBanner: "پری ویو موڈ — ڈیمو ڈیٹا دکھایا جا رہا ہے۔ سپابیس منسلک ہونے تک ریکارڈ مستقل محفوظ نہیں ہوں گے۔",
    supabaseLiveBanner: "سپابیس ڈیٹا بیس منسلک ہے",
    nav: {
      home: "ہوم",
      dashboard: "ڈیش بورڈ",
      queue: "قطار",
      reviews: "ریویوز",
      homeVisit: "ہوم وزٹ",
      aiCheck: "اے آئی چیک",
      location: "مقام",
      feeRecord: "فیس ریکارڈ",
      notification: "نوٹیفکیشن",
      visitHistory: "وزٹ ہسٹری",
      settings: "سیٹنگز",
    },
    auth: {
      login: "لاگ ان",
      signUp: "سائن اپ",
      logout: "لاگ آؤٹ",
      patientLogin: "مریض لاگ ان",
      adminLogin: "ایڈمن لاگ ان",
      forgotPassword: "پاس ورڈ بھول گئے",
      accountProfile: "اکاؤنٹ پروفائل",
      fullName: "پورا نام",
      email: "ای میل ایڈریس",
      phone: "فون نمبر",
      password: "پاس ورڈ",
      age: "عمر",
      gender: "جنس",
      address: "پتہ",
      bloodGroup: "بلڈ گروپ",
      signInBtn: "لاگ ان کریں",
      createAccountBtn: "مریض اکاؤنٹ بنائیں",
      sendResetBtn: "پاس ورڈ ری سیٹ کی درخواست کریں",
      tryDemoPatient: "ڈیمو مریض پری ویو کھولیں",
      setupAdminTitle: "پہلی بار ایڈمن سیٹ اپ",
      setupAdminDesc: "اس پری ویو ورک اسپیس کے لیے اپنا ایڈمن پاس ورڈ مقرر کریں۔",
      saveAdminPass: "ایڈمن رسائی فعال کریں",
      rememberNote: "مستقل اکاؤنٹس کے لیے سپابیس آتھ منسلک کریں۔",
      alreadyAccount: "پہلے سے اکاؤنٹ موجود ہے؟",
      noAccount: "نئے مریض ہیں؟ اکاؤنٹ بنائیں",
    },
    hero: {
      badge: "کلینک میٹ اے آئی · گنجیال",
      headline: "آپ کی صحت، ہماری ذمہ داری",
      subtext: "اپائنٹمنٹ بک کریں، لائیو کلینک ٹوکن دیکھیں، ہوم وزٹ کی درخواست دیں، اور اردو یا انگریزی میں عمومی علامات کی رہنمائی حاصل کریں۔",
      bookAppointment: "اپائنٹمنٹ بک کریں",
      callNow: "ابھی کال کریں",
      whatsappContact: "واٹس ایپ رابطہ",
      doctorLabel: "ڈاکٹر / معالج",
      timingsLabel: "کلینک کے اوقات",
      feeLabel: "معائنہ فیس",
      locationLabel: "مقام",
      notConfigured: "سیٹنگز میں اپ ڈیٹ کریں",
      servicesTitle: "کلینک کی سہولیات",
      servicesSubtitle: "نوید کلینک گنجیال میں روزمرہ علاج اور جدید ڈیجیٹل سہولیات۔",
      reviewsSectionTitle: "منظور شدہ مریضوں کی آراء",
      reviewsSectionEmpty: "ابھی کوئی منظور شدہ رائے موجود نہیں ہے۔ اپنا پہلا ریویو جمع کرائیں۔",
      viewAllReviews: "ریویوز صفحہ کھولیں",
      homeVisitPromoTitle: "گھر پر معائنہ چاہیے؟",
      homeVisitPromoDesc: "جو مریض کلینک نہیں آ سکتے وہ گھر بیٹھے ہوم وزٹ کی درخواست بھیج سکتے ہیں۔",
      requestHomeVisit: "ہوم وزٹ کی درخواست",
      aiPromoTitle: "کلینک میٹ اے آئی علامات چیک",
      aiPromoDesc: "عمومی صحت کی رہنمائی اور مشورے کے لیے اردو یا انگریزی میں اپنی علامات لکھیں۔",
      openAiCheck: "اے آئی چیک شروع کریں",
    },
    services: [
      { title: "جنرل او پی ڈی معائنہ", desc: "روزمرہ چیک اپ، بخار کا علاج اور ٹوکن کے ساتھ فالو اپ وزٹ۔" },
      { title: "لائیو قطار اور ٹوکن", desc: "آن لائن اپائنٹمنٹ بک کریں اور کہیں سے بھی اپنا ٹوکن نمبر دیکھیں۔" },
      { title: "ہوم وزٹ سہولت", desc: "بزرگ یا چلنے سے قاصر مریضوں کے لیے گھر پر وزٹ کی درخواست دیں۔" },
      { title: "اے آئی علامات چیک", desc: "علامات کے متعلق عمومی معلومات اور کلینک آنے کی رہنمائی حاصل کریں۔" },
    ],
    views: {
      auto: "آٹو",
      mobile: "موبائل",
      tablet: "ٹیبلیٹ",
      desktop: "لیپ ٹاپ",
      previewLabel: "منظر",
    },
    booking: {
      title: "اپائنٹمنٹ بک کریں",
      subtitle: "اپنا وزٹ محفوظ کریں اور فوری ٹوکن نمبر حاصل کریں۔",
      patientName: "مریض کا نام",
      phoneNumber: "فون نمبر",
      patientEmail: "مریض کی ای میل (اختیاری)",
      emailPlaceholder: "مثال: patient@example.com",
      preferredDate: "پسندیدہ تاریخ",
      preferredTime: "پسندیدہ وقت",
      visitType: "معائنہ کی قسم",
      notes: "اضافی نوٹ (اختیاری)",
      submit: "اپائنٹمنٹ کنفرم کریں",
      cancel: "منسوخ",
      confirmedTitle: "اپائنٹمنٹ کنفرم ہو گئی",
      tokenLabel: "ٹوکن نمبر",
      statusLabel: "بکنگ کی حیثیت",
      bookAnother: "نئی اپائنٹمنٹ بک کریں",
      validationError: "براہ کرم مریض کا نام، درست فون نمبر، تاریخ اور وقت درج کریں۔",
      invalidEmail: "براہ کرم درست ای میل لکھیں یا اس خانے کو خالی چھوڑ دیں۔",
    },
    dashboard: {
      adminTitle: "ایڈمن ڈیش بورڈ",
      adminSubtitle: "کلینک آپریشنز، اپائنٹمنٹس، قطار اور فیس کی مکمل تفصیلات۔",
      patientTitle: "مریض ڈیش بورڈ",
      patientSubtitle: "آپ کی ذاتی اپائنٹمنٹس، ٹوکن، چارٹس، وزٹ ہسٹری اور فیس ریکارڈ۔",
      totalPatients: "کل مریض",
      todaysAppointments: "آج کی اپائنٹمنٹس",
      todaysQueue: "آج کی قطار",
      completedVisits: "مکمل شدہ وزٹ",
      pendingAppointments: "زیر التواء اپائنٹمنٹس",
      todaysFees: "آج کی فیس",
      filterToday: "آج",
      filterWeek: "ہفتہ",
      filterMonth: "مہینہ",
      filterCustom: "مخصوص تاریخ",
      chartLineTitle: "وقت کے ساتھ اپائنٹمنٹس",
      chartBarTitle: "روزانہ مریضوں کے وزٹ",
      chartPieTitle: "وزٹ کی اقسام کی تقسیم",
      chartDonutTitle: "اپائنٹمنٹ کی حیثیت کی تقسیم",
      latestRecords: "تازہ ترین ریکارڈ",
      searchPlaceholder: "نام، ٹوکن یا فون سے تلاش کریں...",
      allStatuses: "تمام حیثیتیں",
      colDate: "تاریخ",
      colToken: "ٹوکن نمبر",
      colPatient: "مریض کا نام",
      colVisitType: "وزٹ کی قسم",
      colFee: "فیس",
      colStatus: "حیثیت",
      colAction: "عمل",
      myProfile: "میرا پروفائل",
      myAppointmentCount: "میری اپائنٹمنٹس",
      upcomingAppointments: "آنے والی اپائنٹمنٹس",
      myTokenNumber: "میرا ٹوکن نمبر",
      myLineChart: "میرے وزٹ کا گراف",
      myDonutChart: "میری اپائنٹمنٹس کی حیثیت",
      myVisitHistory: "میری وزٹ ہسٹری",
      myFeeRecords: "میرا فیس ریکارڈ",
      myHomeVisits: "میری ہوم وزٹ درخواستیں",
      noRecords: "منتخب فلٹرز کے مطابق کوئی ریکارڈ نہیں ملا۔",
      pleaseLoginPrompt: "اپنا ذاتی ڈیش بورڈ دیکھنے کے لیے مریض یا ایڈمن کے طور پر لاگ ان کریں۔",
      goToLogin: "لاگ ان صفحہ",
      prev: "پچھلا",
      next: "اگلا",
      pageOf: "صفحہ",
    },
    queue: {
      title: "لائیو کلینک قطار",
      subtitle: "آج کا موجودہ ٹوکن، انتظار کرنے والے مریض اور مکمل شدہ وزٹ دیکھیں۔",
      currentToken: "موجودہ ٹوکن",
      waitingTokens: "انتظار میں ٹوکن",
      completedTokens: "مکمل شدہ ٹوکن",
      estimatedWait: "متوقع انتظار",
      minutes: "منٹ",
      callNext: "اگلا ٹوکن بلائیں",
      markCompleted: "مکمل کریں",
      markWaiting: "انتظار میں رکھیں",
      cancelToken: "منسوخ",
      noActiveToken: "کوئی ٹوکن جاری نہیں",
      yourTokenTitle: "آپ کا فعال ٹوکن",
      bookNewToken: "اپائنٹمنٹ بک کریں",
      emptyQueue: "آج کے لیے ابھی کوئی ٹوکن درج نہیں ہے۔",
    },
    reviews: {
      title: "مریضوں کی آراء",
      subtitle: "نوید کلینک گنجیال کے لیے جمع کردہ حقیقی مریضوں کی آراء۔",
      submitTitle: "اپنا تجربہ شیئر کریں",
      yourName: "آپ کا نام",
      rating: "اسٹار ریٹنگ",
      comment: "تبصرہ",
      submitBtn: "رائے جمع کرائیں",
      pendingNotice: "ایڈمن کی منظوری کے بعد آپ کی رائے ہوم پیج پر نظر آئے گی۔",
      approved: "منظور شدہ",
      pending: "زیر التواء",
      rejected: "مسترد",
      approveBtn: "منظور کریں",
      rejectBtn: "مسترد کریں",
      emptyState: "ابھی تک کوئی ریویو جمع نہیں کروایا گیا۔",
      realReviewsNote: "یہاں صرف حقیقی جمع کرائی گئی آراء دکھائی جاتی ہیں۔",
    },
    homeVisit: {
      title: "ہوم وزٹ کی درخواست",
      subtitle: "گنجیال اور قریبی علاقوں میں گھر پر معائنے کی درخواست دیں۔",
      patientName: "مریض کا نام",
      phone: "فون نمبر",
      address: "مکمل پتہ",
      area: "علاقہ / محلہ",
      preferredDate: "پسندیدہ تاریخ",
      notes: "اضافی نوٹ",
      submitBtn: "ہوم وزٹ درخواست بھیجیں",
      submittedMsg: "آپ کی ہوم وزٹ کی درخواست موصول ہو گئی ہے۔",
      requestsTitle: "ہوم وزٹ درخواستیں",
      emptyState: "ابھی کوئی ہوم وزٹ درخواست موجود نہیں ہے۔",
    },
    aiCheck: {
      title: "اے آئی علامات چیک",
      subtitle: "اردو یا انگریزی میں عمومی صحت کی رہنمائی حاصل کریں۔",
      symptomsLabel: "اپنی علامات بیان کریں",
      symptomsPlaceholder: "مثال: کل سے ہلکا بخار اور گلے میں خراش ہے...",
      ageLabel: "عمر (اختیاری)",
      durationLabel: "مدت (اختیاری)",
      generateBtn: "رہنمائی حاصل کریں",
      loadingText: "کلینک میٹ اے آئی آپ کی علامات کا جائزہ لے رہا ہے...",
      disclaimer: "اے آئی کی رہنمائی عمومی معلومات کے لیے ہے اور مستند ڈاکٹر کا متبادل نہیں ہے۔",
      careLevelLabel: "تجویز کردہ نگہداشت",
      generalGuidance: "عمومی صحت کی رہنمائی",
      warningSigns: "ان علامات پر فوراً ایمرجنسی سے رجوع کریں",
      whenToVisit: "نوید کلینک گنجیال کب آئیں",
      bookAppointmentCta: "اپائنٹمنٹ بک کریں",
      serviceUnavailableTitle: "اے آئی سروس دستیاب نہیں",
      clearBtn: "صاف کریں",
      stepInput: "1۔ مریض کی تفصیل",
      stepProcess: "2۔ اے آئی تجزیہ",
      stepResult: "3۔ رہنمائی کا نتیجہ",
    },
    location: {
      title: "مقام اور رابطہ",
      subtitle: "نوید کلینک گنجیال تشریف لائیں یا براہ راست رابطہ کریں۔",
      addressTitle: "کلینک کا پتہ",
      timingsTitle: "کلینک کے اوقات",
      phoneTitle: "فون اور واٹس ایپ",
      getDirections: "راستہ دیکھیں",
      callBtn: "کال کریں",
      whatsappBtn: "واٹس ایپ",
      editHint: "ایڈمن سیٹنگز میں پتہ، فون نمبر اور گوگل میپس لنک تبدیل کر سکتا ہے۔",
      mapPlaceholder: "صحیح لوکیشن دکھانے کے لیے سیٹنگز میں گوگل میپس لنک شامل کریں۔",
    },
    feeRecord: {
      title: "فیس ریکارڈ",
      subtitle: "معائنہ فیس کا اندراج کریں اور ادا شدہ یا واجب الادا رقم دیکھیں۔",
      totalPaid: "کل ادا شدہ",
      totalPending: "کل بقایا",
      addRecordTitle: "نئی فیس درج کریں",
      visitDate: "وزٹ کی تاریخ",
      tokenNumber: "ٹوکن نمبر",
      patientName: "مریض کا نام",
      amount: "معائنہ فیس (روپے)",
      paymentStatus: "ادائیگی کی حیثیت",
      saveBtn: "فیس محفوظ کریں",
      markPaid: "ادا شدہ کریں",
      markPending: "بقایا کریں",
      emptyState: "کوئی فیس ریکارڈ موجود نہیں ہے۔",
    },
    notifications: {
      title: "نوٹیفکیشنز",
      subtitle: "اپائنٹمنٹس، قطار، ہوم وزٹ اور ریویوز کی تمام اطلاعات۔",
      markAllRead: "سب پڑھا ہوا نشان زد کریں",
      markRead: "پڑھا ہوا",
      unreadLabel: "غیر پڑھی ہوئی",
      emptyState: "کوئی نوٹیفکیشن موجود نہیں ہے۔",
    },
    visitHistory: {
      title: "وزٹ ہسٹری",
      subtitle: "تاریخ اور تلاش کے فلٹر کے ساتھ گزشتہ اور موجودہ وزٹس دیکھیں۔",
      searchPlaceholder: "مریض، ٹوکن یا قسم تلاش کریں...",
      fromDate: "شروع کی تاریخ",
      toDate: "آخری تاریخ",
      clearFilters: "فلٹرز صاف کریں",
      emptyState: "کوئی وزٹ ریکارڈ نہیں ملا۔",
    },
    settings: {
      title: "سیٹنگز اور کلینک ترتیب",
      subtitle: "تھیم، زبان، ڈیوائس ویو، کلینک پروفائل اور سپابیس سیٹ اپ منظم کریں۔",
      preferencesTitle: "ظاہری شکل اور زبان",
      themeLabel: "تھیم کا انتخاب",
      languageLabel: "زبان (اردو / انگریزی)",
      deviceViewLabel: "ڈیوائس ویو پری ویو",
      clinicConfigTitle: "کلینک اور ڈاکٹر پروفائل (قابل ترمیم)",
      clinicConfigAdminOnly: "کلینک کی تفصیلات، فیس اور اوقات تبدیل کرنے کے لیے ایڈمن لاگ ان کریں۔",
      clinicName: "کلینک کا نام",
      doctorName: "ڈاکٹر کا نام",
      doctorQualification: "ڈاکٹر کی قابلیت",
      qualificationHint: "اصل قابلیت درج کریں (ڈیفالٹ: AM Doctor)۔ کوئی اضافی ڈگری خود سے شامل نہیں کی گئی۔",
      timings: "کلینک کے اوقات",
      consultationFee: "معائنہ فیس (روپے)",
      phone: "فون نمبر",
      whatsapp: "واٹس ایپ نمبر",
      address: "کلینک کا پتہ",
      mapsLink: "گوگل میپس لنک",
      logoUrl: "لوگو تصویر لنک",
      heroImageUrl: "ہیرو بینر تصویر لنک",
      doctorPhotoUrl: "ڈاکٹر تصویر لنک",
      saveSettings: "سیٹنگز محفوظ کریں",
      savedToast: "کلینک سیٹنگز اپ ڈیٹ ہو گئیں۔",
      supabaseTitle: "سپابیس ڈیٹا بیس سیٹ اپ",
      connected: "منسلک ہے",
      notConnected: "منسلک نہیں (پری ویو موڈ)",
      remainingSteps: "باقی سیٹ اپ مراحل",
      copySql: "ایس کیو ایل اسکیما کاپی کریں",
      copied: "کاپی ہو گیا",
    },
    common: {
      close: "بند کریں",
      save: "محفوظ کریں",
      edit: "ترمیم",
      delete: "حذف",
      cancel: "منسوخ",
      rs: "روپے",
      all: "تمام",
      status: "حیثیت",
      date: "تاریخ",
      optional: "اختیاری",
    },
    statuses: {
      Pending: "زیر التواء",
      Confirmed: "کنفرم شدہ",
      Waiting: "انتظار میں",
      Serving: "جاری ہے",
      Completed: "مکمل",
      Cancelled: "منسوخ",
      Accepted: "منظور شدہ",
      Paid: "ادا شدہ",
      Overdue: "تاخیر شدہ",
      Waived: "معاف",
      Approved: "منظور شدہ",
      Rejected: "مسترد",
    },
  },
};
