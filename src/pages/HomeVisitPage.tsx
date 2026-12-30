import React, { useState } from "react";
import { CheckCircle2, Home, MapPin, Phone } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { DEFAULT_DOCTOR_PHOTO_URL } from "../data/seedData";
import { buildPhoneUrl, getTodayISO, sanitizeUrl } from "../utils/clinicLogic";

export const HomeVisitPage: React.FC = () => {
  const { language, clinicSettings, submitHomeVisit, showToast } = useClinic();
  const isUr = language === "ur";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [slot, setSlot] = useState("Morning (9 AM - 11 AM)");
  const [notes, setNotes] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const phoneUrl = buildPhoneUrl(clinicSettings.phone);
  const doctorPhoto =
    sanitizeUrl(clinicSettings.doctorPhotoUrl, true) || DEFAULT_DOCTOR_PHOTO_URL;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || phone.trim().length < 7 || !address.trim()) {
      showToast(
        isUr
          ? "براہ کرم نام، فون نمبر اور مکمل پتہ درج کریں۔"
          : "Please enter patient name, mobile number, and home address."
      );
      return;
    }
    submitHomeVisit({
      patientName: name,
      phone,
      address,
      area: "Gunjial",
      preferredDate: getTodayISO(),
      preferredTime: slot,
      notes,
    });
    setName("");
    setPhone("");
    setAddress("");
    setNotes("");
    setSubmitted(true);
    showToast(
      isUr
        ? "ہوم وزٹ درخواست موصول ہو گئی ہے!"
        : `Home visit request confirmed! ${clinicSettings.doctorName} will contact you shortly.`
    );
  };

  const included = isUr
    ? [
        `${clinicSettings.doctorNameUr} کے ذریعہ گھر پر عمومی جسمانی معائنہ`,
        "ڈیجیٹل بلڈ پریشر، ٹمپریچر، پلس اور آکسیجن چیک",
        "ضرورت کے مطابق بنیادی کلینک ادویات کی فراہمی",
        "تحریری فالو اپ مشورہ اور اگلی چیک اپ یاد دہانی",
      ]
    : [
        `General physical checkup by ${clinicSettings.doctorName} (${clinicSettings.doctorQualification})`,
        "Digital blood pressure, temperature, pulse & oxygen check",
        "Basic essential clinic medicines provided if needed",
        "Written follow-up advice & next checkup reminder",
      ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Info Card (Screenshots 284–286) */}
      <div
        className="lg:col-span-5 rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="aspect-[16/9] w-full overflow-hidden bg-[var(--surface-alt)]">
          <img
            src={doctorPhoto}
            alt={clinicSettings.doctorName}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[75%_18%]"
          />
        </div>
        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: "var(--primary)" }}>
              <Home className="h-3.5 w-3.5" />
              <span>{isUr ? "گنجیال میں دہلیز پر سہولت" : "Doorstep Care in Gunjial"}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              {isUr ? "ڈاکٹر ہوم وزٹ سروس" : "Doctor Home Visit Service"}
            </h1>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {isUr
                ? "بڑھتی عمر، کمزوری یا تیز بخار کی وجہ سے کلینک آنا مشکل ہے؟ گنجیال اور قریبی دیہات میں گھر پر معائنے کی درخواست دیں۔"
                : `Unable to travel due to age, weakness, or high fever? Request ${clinicSettings.doctorName} for a safe checkup at your home in Gunjial & nearby villages.`}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-3.5 border" style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)" }}>
              <div className="text-[11px] text-[var(--text-muted)]">{isUr ? "ہوم وزٹ فیس" : "Home Visit Fee"}</div>
              <div className="font-display font-bold text-lg font-mono-num mt-0.5" style={{ color: "var(--primary)" }}>
                Rs. {clinicSettings.homeVisitFee.toLocaleString()}
              </div>
            </div>
            <div className="rounded-xl p-3.5 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
              <div className="text-[11px] text-[var(--text-muted)]">{isUr ? "روزانہ دستیاب" : "Available Daily"}</div>
              <div className="font-display font-bold text-lg mt-0.5" style={{ color: "var(--primary)" }}>
                {isUr ? clinicSettings.timingsUr : clinicSettings.timings}
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <h2 className="font-display font-bold text-sm text-[var(--text)]">
              {isUr ? "کیا شامل ہے" : "What Is Included"}
            </h2>
            <ul className="space-y-2 text-xs sm:text-[13px] text-[var(--text-muted)]">
              {included.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t pt-4 space-y-1 text-xs" style={{ borderColor: "var(--border)" }}>
            <div className="font-bold text-[var(--text)] inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" style={{ color: "var(--primary)" }} />
              <span>{isUr ? "سروس ایریا" : "Service Areas"}</span>
            </div>
            <p className="text-[var(--text-muted)]">
              {isUr
                ? "گنجیال خاص، محلہ مسجد اور قریبی علاقے (5 کلومیٹر کے اندر)۔"
                : "Gunjial Khas, Mohalla Masjid & nearby areas (within 5 km)."}
            </p>
          </div>
        </div>
      </div>

      {/* Right Booking Form Card */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 rounded-2xl border p-6 sm:p-8 space-y-5"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <h2 className="font-display text-2xl font-bold text-[var(--text)]">
          {isUr ? "ہوم وزٹ بک کریں" : "Book a Home Visit"}
        </h2>

        {submitted && (
          <div
            className="rounded-xl border p-3.5 text-sm font-medium"
            style={{ backgroundColor: "var(--success-soft)", borderColor: "var(--success)", color: "var(--success)" }}
          >
            {isUr
              ? "آپ کی ہوم وزٹ درخواست موصول ہو گئی ہے اور جلد رابطہ کیا جائے گا۔"
              : "Your home visit request has been received. Our clinic will call you shortly to confirm."}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
            <span>{isUr ? "مریض کا پورا نام" : "Patient Full Name"}</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isUr ? "پورا نام لکھیں" : "Patient Full Name"}
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
            <span>{isUr ? "موبائل / واٹس ایپ نمبر" : "Mobile / WhatsApp Number"}</span>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={clinicSettings.phone}
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal font-mono-num text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
          </label>
        </div>

        <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
          <span>{isUr ? "گھر کا مکمل پتہ / مشہور مقام" : "Complete Home Address / Landmark"}</span>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={isUr ? "گھر، گلی، محلہ..." : "Complete Home Address / Landmark"}
            className="w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal text-[var(--text)]"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
            <span>{isUr ? "پسندیدہ وزٹ وقت" : "Preferred Visit Time"}</span>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            >
              <option value="Morning (9 AM - 11 AM)">Morning (9 AM - 11 AM)</option>
              <option value="Midday (11 AM - 2 PM)">Midday (11 AM - 2 PM)</option>
              <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
              <option value="Night (7 PM - 9 PM)">Night (7 PM - 9 PM)</option>
            </select>
          </label>

          <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
            <span>{isUr ? "علامات / وزٹ کی وجہ" : "Symptoms / Reason for Visit"}</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isUr ? "وجہ (بخار، بی پی...)" : "Reason (Fever, BP...)"}
              className="w-full rounded-lg border px-3.5 py-2.5 text-sm font-normal text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg px-5 py-2.5 text-sm font-semibold theme-btn-primary"
          >
            {isUr ? "ہوم وزٹ درخواست کنفرم کریں" : "Confirm Home Visit Request"}
          </button>
          <a
            href={phoneUrl || "#location"}
            className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white font-mono-num theme-btn-whatsapp"
          >
            <Phone className="h-4 w-4" />
            <span>{clinicSettings.phone}</span>
          </a>
        </div>
      </form>
    </div>
  );
};
