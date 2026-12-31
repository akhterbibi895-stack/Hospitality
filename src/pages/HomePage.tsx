import React, { useState } from "react";
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  HeartPulse,
  Home,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Phone,
  Pill,
  Settings,
  ShieldCheck,
  Star,
  Stethoscope,
} from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import {
  DEFAULT_DOCTOR_PHOTO_URL,
  SERVICE_BP_HOMECARE_URL,
  SERVICE_CONSULT_ROOM_URL,
  SERVICE_PHARMACY_URL,
} from "../data/seedData";
import {
  buildPhoneUrl,
  buildWhatsAppUrl,
  getTodayISO,
  isValidOptionalEmail,
  sanitizeUrl,
} from "../utils/clinicLogic";

export const HomePage: React.FC = () => {
  const {
    language,
    clinicSettings,
    setActivePage,
    setAuthMode,
    setBookingModalOpen,
    bookAppointment,
    reviews,
    showToast,
  } = useClinic();

  const isUr = language === "ur";
  const heroPhoto =
    sanitizeUrl(clinicSettings.doctorPhotoUrl, true) || DEFAULT_DOCTOR_PHOTO_URL;

  const phoneUrl = buildPhoneUrl(clinicSettings.phone);
  const waUrl = buildWhatsAppUrl(
    clinicSettings.whatsapp || clinicSettings.phone,
    isUr
      ? "السلام علیکم، مجھے نوید کلینک گنجیال میں اپائنٹمنٹ یا معلومات چاہئیں۔"
      : "Assalam-o-Alaikum, I would like to book an appointment at Naveed Clinic Gunjial."
  );

  // Quick Token Booking form state
  const [quickName, setQuickName] = useState("");
  const [quickPhone, setQuickPhone] = useState("");
  const [quickEmail, setQuickEmail] = useState("");
  const [quickSlot, setQuickSlot] = useState("Morning (9 AM - 11 AM)");
  const [quickType, setQuickType] = useState("General Consultation");
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [lastToken, setLastToken] = useState<string | null>(null);

  const handleQuickToken = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickName.trim() || quickPhone.trim().length < 7) {
      showToast(
        isUr
          ? "براہ کرم مریض کا نام اور درست موبائل نمبر درج کریں۔"
          : "Please enter patient name and a valid mobile number."
      );
      return;
    }
    if (!isValidOptionalEmail(quickEmail)) {
      showToast(
        isUr
          ? "براہ کرم درست ای میل لکھیں یا اس خانے کو خالی چھوڑ دیں۔"
          : "Please enter a valid email address or leave it empty."
      );
      return;
    }
    setQuickSubmitting(true);
    try {
      const result = await bookAppointment({
        patientName: quickName,
        phone: quickPhone,
        patientEmail: quickEmail.trim() || undefined,
        date: getTodayISO(),
        preferredTime: quickSlot,
        visitType: quickType,
      });
      if (result.savedToSupabase && result.appointment) {
        setLastToken(result.appointment.tokenNumber);
        setQuickName("");
        setQuickPhone("");
        setQuickEmail("");
      }
    } finally {
      setQuickSubmitting(false);
    }
  };

  const approvedReviews = reviews.filter((r) => r.status === "Approved").slice(0, 3);

  const serviceCards = [
    {
      title: isUr ? "جنرل کنسلٹیشن" : "General Consultation",
      desc: isUr
        ? "بخار، کھانسی، فلو، معدے کے مسائل، بی پی اور شوگر کا روزانہ او پی ڈی معائنہ۔"
        : `Daily OPD checkup for fever, cough, flu, stomach issues, BP, and sugar monitoring with ${clinicSettings.doctorName} (${clinicSettings.doctorQualification}).`,
      cta: isUr ? "چیک اپ بک کریں" : "Book Checkup",
      icon: <Stethoscope className="h-5 w-5" />,
      tintBg: "var(--success-soft)",
      tintColor: "var(--success)",
      image: SERVICE_CONSULT_ROOM_URL,
      onClick: () => setBookingModalOpen(true),
    },
    {
      title: isUr ? "فیملی اور ہوم کیئر" : "Family & Home Care",
      desc: isUr
        ? "بزرگ یا چلنے سے قاصر مریضوں کے لیے گنجیال بھر میں ڈاکٹر نوید کے ذاتی ہوم وزٹ اور فالو اپ۔"
        : `Direct personal follow-ups, child & elder health care, BP logs, and convenient home visits by ${clinicSettings.doctorName} across Gunjial for weak or elderly patients.`,
      cta: isUr ? "ہوم وزٹ بک کریں" : "Book Home Visit",
      icon: <HeartPulse className="h-5 w-5" />,
      tintBg: "var(--success-soft)",
      tintColor: "var(--success)",
      image: SERVICE_BP_HOMECARE_URL,
      onClick: () => setActivePage("home-visit"),
    },
    {
      title: isUr ? "ٹیسٹ اور ادویات" : "Tests & Medicine",
      desc: isUr
        ? "کلینک میں دستیاب ضروری ادویات، لیب رپورٹس کا ریکارڈ اور محفوظ نسخہ جات۔"
        : `Essential clinic medicines dispensed directly by ${clinicSettings.doctorName} alongside lab report tracking and safe prescription records.`,
      cta: isUr ? "رپورٹس اور ریکارڈ دیکھیں" : "View Pharmacy",
      icon: <Pill className="h-5 w-5" />,
      tintBg: "var(--success-soft)",
      tintColor: "var(--success)",
      image: SERVICE_PHARMACY_URL,
      onClick: () => setActivePage("visit-history"),
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* 1. Full-Bleed Medical Hero Banner (Screenshot 269) */}
      <section className="relative w-full overflow-hidden min-h-[500px] sm:min-h-[540px] flex items-end">
        <img
          src={heroPhoto}
          alt={clinicSettings.doctorName}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-[75%_18%]"
        />
        {/* Light edge scrim only behind left text so Dr. Naveed & clinic sign stay crystal clear */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(7, 22, 49, 0.72) 0%, rgba(7, 22, 49, 0.36) 36%, rgba(7, 22, 49, 0.0) 56%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(to top, rgba(7, 22, 49, 0.56) 0%, rgba(7, 22, 49, 0.14) 24%, transparent 45%)",
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 pt-32 pb-8 sm:pt-44 sm:pb-10" dir="ltr">
          <div className={`space-y-3.5 text-white ${isUr ? "max-w-[470px] text-right" : "max-w-[540px] text-left"}`} dir={isUr ? "rtl" : "ltr"}>
            <h1
              className={`font-display font-bold tracking-tight [text-shadow:0_2px_12px_rgba(6,18,40,0.75)] ${
                isUr
                  ? "text-2xl sm:text-3xl lg:text-[38px] leading-[1.7]"
                  : "text-3xl sm:text-4xl lg:text-[46px] leading-[1.08]"
              }`}
            >
              {isUr ? "آپ کی صحت، ہماری ذمہ داری" : "Aapki Sehat, Hamari Zimmedari"}
            </h1>

            <p className={`text-sm text-white/95 leading-relaxed [text-shadow:0_1px_8px_rgba(6,18,40,0.8)] ${isUr ? "max-w-[400px]" : "max-w-md"}`}>
              {isUr
                ? "نوید کلینک گنجیال میں روزمرہ طبی معائنہ، آن لائن ٹوکن اور اپائنٹمنٹ کی مکمل معلومات حاصل کریں۔"
                : "Get general medical checkup and appointment information at Naveed Clinic Gunjial."}
            </p>

            {/* 3 Hero Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors theme-btn-primary shadow-sm"
              >
                <Calendar className="h-4 w-4" />
                <span>{isUr ? "اپائنٹمنٹ بک کریں" : "Book Appointment"}</span>
              </button>

              <a
                href={phoneUrl || "#location"}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-[#0f1f3a] whitespace-nowrap transition-colors hover:bg-blue-50 shadow-sm"
              >
                <Phone className="h-4 w-4 text-[var(--primary)]" />
                <span>{isUr ? "ابھی کال کریں" : "Call Now"}</span>
              </a>

              <a
                href={waUrl || "#location"}
                target={waUrl ? "_blank" : undefined}
                rel={waUrl ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap transition-colors theme-btn-whatsapp shadow-sm"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{isUr ? "واٹس ایپ رابطہ" : "Contact on WhatsApp"}</span>
              </a>
            </div>

            {/* Short location & timings placed cleanly below the buttons */}
            <p className="text-xs font-medium text-blue-50/95 tracking-wide pt-1 [text-shadow:0_1px_6px_rgba(6,18,40,0.85)]">
              {isUr
                ? `گنجیال · ${clinicSettings.timingsUr}`
                : `Gunjial · Daily ${clinicSettings.timings}`}
            </p>

            {/* Bottom inline clinic metadata */}
            <div className="border-t border-white/25 pt-3.5 mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-[13px] text-white [text-shadow:0_1px_6px_rgba(6,18,40,0.85)]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-blue-200" />
                <span>
                  {isUr ? clinicSettings.doctorNameUr : clinicSettings.doctorName} (
                  {isUr ? clinicSettings.doctorQualificationUr : clinicSettings.doctorQualification})
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-blue-200" />
                <span>{isUr ? clinicSettings.timingsUr : clinicSettings.timings}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-num">
                <span>
                  {isUr ? "فیس" : "Fee"} Rs. <strong>{clinicSettings.consultationFee}</strong>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-blue-200" />
                <span>Gunjial</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Our Clinic Services (Screenshot 270) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className={`font-display text-2xl sm:text-3xl font-bold text-[var(--text)] ${isUr ? "leading-[1.8]" : ""}`}>
              {isUr ? "ہماری کلینک سروسز" : "Our Clinic Services"}
            </h2>
            <p className={`text-sm text-[var(--text-muted)] ${isUr ? "mt-2" : "mt-1"}`}>
              {isUr
                ? "گنجیال کے خاندانوں کے لیے سادہ، صاف اور قابل اعتماد طبی سہولیات۔"
                : "Simple, clean indoor healthcare for families in Gunjial."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage("ai-check")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-80"
            style={{ color: "var(--primary)" }}
          >
            <MessageSquareText className="h-4 w-4" />
            <span>{isUr ? "اے آئی علامات چیک آزمائیں" : "Try AI Symptom Check"}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {serviceCards.map((card) => (
            <article
              key={card.title}
              className="rounded-2xl border overflow-hidden flex flex-col transition-shadow hover:shadow-md"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-alt)]">
                <img
                  src={card.image}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div
                  className="h-10 w-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: card.tintBg, color: card.tintColor }}
                >
                  {card.icon}
                </div>
                <h3 className="font-display font-bold text-lg text-[var(--text)]">{card.title}</h3>
                <p className="text-sm text-[var(--text-muted)] mt-2 flex-1 leading-relaxed">
                  {card.desc}
                </p>
                <button
                  type="button"
                  onClick={card.onClick}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap self-start hover:opacity-80"
                  style={{ color: "var(--primary)" }}
                >
                  <span>{card.cta}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 3. Doctor Profile Card (Screenshot 271) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div
          className="rounded-2xl border p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[var(--surface-alt)]">
              <img
                src={heroPhoto}
                alt={clinicSettings.doctorName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-[75%_18%]"
              />
            </div>
          </div>
          <div className="lg:col-span-7 space-y-4">
            <div
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold"
              style={{ backgroundColor: "var(--success-soft)", color: "var(--success)" }}
            >
              <Stethoscope className="h-3.5 w-3.5" />
              <span>{isUr ? "اکلوتے اے ایم ڈاکٹر" : "Solo AM Doctor"}</span>
            </div>

            <div>
              <h2 className="font-display text-3xl font-bold text-[var(--text)]">
                {isUr ? clinicSettings.doctorNameUr : clinicSettings.doctorName}
              </h2>
              <p className="text-sm font-semibold mt-1" style={{ color: "var(--primary)" }}>
                {isUr ? clinicSettings.doctorQualificationUr : clinicSettings.doctorQualification} ·{" "}
                {clinicSettings.address}
              </p>
            </div>

            <p className="text-sm text-[var(--text-muted)] leading-relaxed max-w-xl">
              {isUr
                ? "بخار، کھانسی، فلو، بلڈ پریشر، شوگر اور فیملی چیک اپ کے لیے صاف ستھرے ماحول میں براہ راست معائنہ۔ بزرگ یا کمزور مریضوں کے لیے ہوم وزٹ دستیاب ہے۔"
                : "Consult directly for daily fever, cough, flu, blood pressure, sugar monitoring, and family checkups in a clean indoor clinic setting. Home visits are available for elderly or weak patients."}
            </p>

            {/* 3 Tinted Info Boxes */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div
                className="rounded-xl p-3.5 border"
                style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)" }}
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {isUr ? "معائنہ فیس" : "Consultation Fee"}
                </div>
                <div className="font-display font-bold text-base font-mono-num mt-0.5" style={{ color: "var(--primary)" }}>
                  Rs. {clinicSettings.consultationFee}
                </div>
              </div>

              <div
                className="rounded-xl p-3.5 border"
                style={{ backgroundColor: "var(--success-soft)", borderColor: "var(--border)" }}
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {isUr ? "اوقات" : "Timings"}
                </div>
                <div className="font-display font-bold text-base mt-0.5" style={{ color: "var(--success)" }}>
                  {isUr ? clinicSettings.timingsUr : clinicSettings.timings}
                </div>
              </div>

              <div
                className="rounded-xl p-3.5 border"
                style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
              >
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  {isUr ? "فون / واٹس ایپ" : "Phone / WhatsApp"}
                </div>
                <div className="font-display font-bold text-base font-mono-num text-[var(--text)] mt-0.5">
                  {clinicSettings.phone}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setBookingModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold theme-btn-primary"
              >
                <Calendar className="h-4 w-4" />
                <span>{isUr ? "اپائنٹمنٹ بک کریں" : "Book Appointment"}</span>
              </button>
              <button
                type="button"
                onClick={() => setActivePage("settings")}
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--surface-alt)]"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                  color: "var(--text)",
                }}
              >
                <Settings className="h-4 w-4 text-[var(--text-muted)]" />
                <span>{isUr ? "تصویر اور تفصیلات بدلیں" : "Edit Photo & Details"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Location & Home Visit 2-Column Row (Screenshot 272) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Clinic Location & Timings */}
          <div
            className="rounded-2xl border p-6 flex flex-col justify-between gap-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--success)" }}>
                <Clock className="h-3.5 w-3.5" />
                <span>{isUr ? "روزانہ اوقات" : "Daily Timings"}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--text)]">
                {isUr ? "کلینک کا مقام اور اوقات" : "Clinic Location & Timings"}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {isUr
                  ? "گنجیال میں مرکزی مقام پر، آسانی سے رسائی۔ لائیو قطار یا راستہ معلوم کرنے کے لیے پہلے کال یا واٹس ایپ کریں۔"
                  : "Located centrally in Gunjial, easily accessible by foot, bike, or car. Call or message on WhatsApp before visiting if you need live queue status or directions."}
              </p>

              <div className="space-y-2.5 pt-2">
                <div
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm"
                  style={{ backgroundColor: "var(--success-soft)" }}
                >
                  <span className="font-medium text-[var(--text)]">
                    {isUr ? "روزانہ کھلا" : "Open Daily"}
                  </span>
                  <span className="font-bold font-mono-num" style={{ color: "var(--success)" }}>
                    {isUr ? clinicSettings.timingsUr : clinicSettings.timings}
                  </span>
                </div>
                <div
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm"
                  style={{ backgroundColor: "var(--primary-soft)" }}
                >
                  <span className="font-medium text-[var(--text-muted)]">
                    {isUr ? "پتہ" : "Address"}
                  </span>
                  <span className="font-bold" style={{ color: "var(--primary)" }}>
                    {clinicSettings.address}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActivePage("location")}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold theme-btn-primary"
              >
                <MapPin className="h-4 w-4" />
                <span>{isUr ? "مکمل مقام اور نقشہ" : "Full Location & Map"}</span>
              </button>
              <a
                href={sanitizeUrl(clinicSettings.mapsLink) || "#location"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-[var(--surface-alt)]"
                style={{ borderColor: "var(--border)", color: "var(--text)" }}
              >
                <ExternalLink className="h-4 w-4 text-[var(--text-muted)]" />
                <span>{isUr ? "گوگل میپس میں کھولیں" : "Open in Google Maps"}</span>
              </a>
            </div>
          </div>

          {/* Right: Doctor Home Visit Service */}
          <div
            className="rounded-2xl border p-6 flex flex-col justify-between gap-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--primary)" }}>
                <Home className="h-3.5 w-3.5" />
                <span>{isUr ? "گنجیال میں دہلیز پر سہولت" : "Doorstep Care in Gunjial"}</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--text)]">
                {isUr ? "ڈاکٹر ہوم وزٹ سروس" : "Doctor Home Visit Service"}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {isUr
                  ? "عمر، کمزوری یا تیز بخار کی وجہ سے کلینک نہیں آ سکتے؟ گنجیال اور قریبی دیہات میں محفوظ ہوم وزٹ کے لیے درخواست دیں۔"
                  : `Unable to travel due to age, weakness, or high fever? Request ${clinicSettings.doctorName} for a safe checkup at your home in Gunjial & nearby villages.`}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div
                  className="rounded-xl p-4 border"
                  style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)" }}
                >
                  <div className="text-xs text-[var(--text-muted)]">
                    {isUr ? "ہوم وزٹ فیس" : "Home Visit Fee"}
                  </div>
                  <div className="font-display font-bold text-lg font-mono-num mt-0.5" style={{ color: "var(--primary)" }}>
                    Rs. {clinicSettings.homeVisitFee.toLocaleString()}
                  </div>
                </div>
                <div
                  className="rounded-xl p-4 border"
                  style={{ backgroundColor: "var(--success-soft)", borderColor: "var(--border)" }}
                >
                  <div className="text-xs text-[var(--text-muted)]">
                    {isUr ? "روزانہ دستیاب" : "Available Daily"}
                  </div>
                  <div className="font-display font-bold text-lg mt-0.5" style={{ color: "var(--success)" }}>
                    {isUr ? clinicSettings.timingsUr : clinicSettings.timings}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setActivePage("home-visit")}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white theme-btn-whatsapp"
              >
                <Home className="h-4 w-4" />
                <span>{isUr ? "ہوم وزٹ کی درخواست" : "Request Home Visit"}</span>
              </button>
              <a
                href={phoneUrl || "#location"}
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white theme-btn-whatsapp"
              >
                <Phone className="h-4 w-4" />
                <span>{isUr ? "ابھی کال کریں" : "Call Now"}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Quick Token Booking Inline Bar (Screenshot 272) */}
        <div
          className="rounded-2xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: "var(--success-soft)",
            borderColor: "color-mix(in srgb, var(--success) 25%, transparent)",
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--text)]">
                {isUr ? "فوری ٹوکن بکنگ" : "Quick Token Booking"}
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? "بغیر کسی ڈپلیکیٹ کے خودکار روزانہ ٹوکن (A-1, A-2...) حاصل کریں۔"
                  : "Get an automatic daily token (A-1, A-2...) with zero duplicates."}
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold">
              <a
                href={phoneUrl || "#location"}
                className="inline-flex items-center gap-1.5 font-mono-num"
                style={{ color: "var(--primary)" }}
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{clinicSettings.phone}</span>
              </a>
              <a
                href={waUrl || "#location"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5"
                style={{ color: "var(--success)" }}
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <form
            onSubmit={handleQuickToken}
            noValidate
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3"
          >
            <input
              type="text"
              value={quickName}
              onChange={(e) => setQuickName(e.target.value)}
              placeholder={isUr ? "مریض کا نام" : "Patient Name"}
              aria-label={isUr ? "مریض کا نام" : "Patient Name"}
              className="lg:col-span-2 rounded-lg border px-3 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
            <input
              type="tel"
              value={quickPhone}
              onChange={(e) => setQuickPhone(e.target.value)}
              placeholder={isUr ? `موبائل (${clinicSettings.phone})` : `Mobile (${clinicSettings.phone})`}
              aria-label={isUr ? "موبائل نمبر" : "Mobile number"}
              className="lg:col-span-2 rounded-lg border px-3 py-2.5 text-sm text-[var(--text)] font-mono-num"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
            <input
              type="email"
              value={quickEmail}
              onChange={(e) => setQuickEmail(e.target.value)}
              placeholder={isUr ? "ای میل (اختیاری)" : "Email (Optional)"}
              aria-label={isUr ? "مریض کی ای میل (اختیاری)" : "Patient Email (Optional)"}
              autoComplete="email"
              className="lg:col-span-2 rounded-lg border px-3 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
            <select
              value={quickSlot}
              onChange={(e) => setQuickSlot(e.target.value)}
              aria-label={isUr ? "وقت کا انتخاب" : "Time slot"}
              className="lg:col-span-2 rounded-lg border px-3 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <option value="Morning (9 AM - 11 AM)">Morning (9 AM - 11 AM)</option>
              <option value="Midday (11 AM - 2 PM)">Midday (11 AM - 2 PM)</option>
              <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
              <option value="Night (7 PM - 9 PM)">Night (7 PM - 9 PM)</option>
            </select>
            <select
              value={quickType}
              onChange={(e) => setQuickType(e.target.value)}
              aria-label={isUr ? "معائنہ کی قسم" : "Visit type"}
              className="lg:col-span-2 rounded-lg border px-3 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <option value="General Consultation">General Consultation</option>
              <option value="Fever & Cough Checkup">Fever & Cough Checkup</option>
              <option value="BP & Sugar Check">BP & Sugar Check</option>
              <option value="Follow-up">Follow-up</option>
            </select>
            <button
              type="submit"
              disabled={quickSubmitting}
              className="sm:col-span-2 lg:col-span-2 rounded-lg px-4 py-2.5 text-sm font-semibold whitespace-nowrap theme-btn-primary disabled:opacity-60"
            >
              {quickSubmitting ? "..." : isUr ? "ٹوکن حاصل کریں" : "Get Token Now"}
            </button>
          </form>

          {lastToken && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold pt-1" style={{ color: "var(--success)" }}>
              <span>
                {isUr
                  ? `آپ کا ٹوکن ${lastToken} Supabase میں محفوظ ہو گیا (Pending)۔`
                  : `Token ${lastToken} saved to Supabase (Pending)!`}
              </span>
              <button
                type="button"
                onClick={() => setActivePage("queue")}
                className="underline"
                style={{ color: "var(--primary)" }}
              >
                {isUr ? "لائیو قطار دیکھیں" : "View Live Queue"}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 5. Patient Testimonials & Reviews (Screenshot 273) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              {isUr ? "مریضوں کے تاثرات اور ریویوز" : "Patient Testimonials & Reviews"}
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {isUr
                ? "نوید کلینک گنجیال کے مریضوں کے تاثرات (نمونہ ریویوز پر Demo درج ہے)۔"
                : "Feedback from families treated at Naveed Clinic Gunjial."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActivePage("reviews")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap hover:opacity-80"
            style={{ color: "var(--primary)" }}
          >
            <span>{isUr ? "تمام ریویوز دیکھیں" : "See All Reviews"}</span>
            <ArrowRight className="h-4 w-4 rtl:rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {approvedReviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border p-6 flex flex-col justify-between gap-5"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div className="space-y-3">
                <div className="flex items-center gap-0.5 text-amber-400" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-[var(--border-strong)]"}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-[var(--text)] leading-relaxed">“{rev.comment}”</p>
              </div>
              <div className="border-t pt-3.5 flex items-center justify-between gap-3" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-3 min-w-0">
                  {(() => {
                    const avatar = sanitizeUrl(rev.avatarUrl || "", true);
                    const initials = rev.patientName
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();
                    return avatar ? (
                      <img
                        src={avatar}
                        alt={rev.patientName}
                        referrerPolicy="no-referrer"
                        className="h-11 w-11 rounded-full object-cover object-top border shrink-0"
                        style={{ borderColor: "var(--border)" }}
                      />
                    ) : (
                      <div
                        className="h-11 w-11 rounded-full flex items-center justify-center font-display font-bold text-xs shrink-0"
                        style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
                      >
                        {initials}
                      </div>
                    );
                  })()}
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[var(--text)] truncate">{rev.patientName}</div>
                    <div className="text-xs text-[var(--text-muted)] truncate">{rev.area || "Gunjial"}</div>
                  </div>
                </div>
                {rev.isDemo && (
                  <span className="text-[11px] font-medium text-[var(--text-subtle)] shrink-0">Demo</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 6. Dark Navy CTA Banner (Screenshot 273–274) */}
      <section className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <div
          className="rounded-2xl px-6 sm:px-10 py-8 sm:py-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          style={{
            backgroundColor: "var(--banner-bg)",
            color: "var(--banner-fg)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {isUr ? "نوید کلینک گنجیال کے اندر" : "Inside Naveed Clinic Gunjial"}
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              {isUr
                ? `${clinicSettings.doctorNameUr} کے ساتھ براہ راست معائنہ · ڈیجیٹل بی پی چیک · کلینک ادویات · ہوم وزٹ دستیاب · روزانہ ${clinicSettings.timingsUr}۔`
                : `Direct consultation with ${clinicSettings.doctorName} (${clinicSettings.doctorQualification}) · Digital BP checks · In-clinic medicine dispensing · Home visits available · Open 7 days, ${clinicSettings.timings}.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setAuthMode("patient-login");
                setActivePage("auth");
              }}
              className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#0a2558] hover:bg-blue-50 whitespace-nowrap transition-colors"
            >
              {isUr ? "مریض اور ڈاکٹر لاگ ان" : "Patient & Doctor Login"}
            </button>
            <a
              href={waUrl || "#location"}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap theme-btn-whatsapp"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{isUr ? "واٹس ایپ رابطہ" : "Contact on WhatsApp"}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
