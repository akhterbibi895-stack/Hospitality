import React from "react";
import { Clock, ExternalLink, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { DEFAULT_DOCTOR_PHOTO_URL } from "../data/seedData";
import { buildPhoneUrl, buildWhatsAppUrl, sanitizeUrl } from "../utils/clinicLogic";

export const LocationPage: React.FC = () => {
  const { language, clinicSettings } = useClinic();
  const isUr = language === "ur";

  const phoneUrl = buildPhoneUrl(clinicSettings.phone);
  const doctorPhoto =
    sanitizeUrl(clinicSettings.doctorPhotoUrl, true) || DEFAULT_DOCTOR_PHOTO_URL;
  const waUrl = buildWhatsAppUrl(
    clinicSettings.whatsapp || clinicSettings.phone,
    isUr
      ? "السلام علیکم، براہ کرم نوید کلینک گنجیال کا راستہ بتا دیں۔"
      : "Assalam-o-Alaikum, please share directions to Naveed Clinic Gunjial."
  );
  const mapsUrl =
    sanitizeUrl(clinicSettings.mapsLink) ||
    "https://www.google.com/maps/search/?api=1&query=Gunjial+Khushab+Punjab+Pakistan";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {isUr ? "کلینک کا مقام اور اوقات" : "Clinic Location & Timings"}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isUr
              ? "گنجیال میں آسان رسائی — خاندانوں کے لیے ہفتے کے 7 دن کھلا۔"
              : "Easy to reach inside Gunjial — open 7 days a week for families."}
          </p>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap self-start sm:self-auto theme-btn-primary"
        >
          <ExternalLink className="h-4 w-4" />
          <span>{isUr ? "گوگل میپس میں کھولیں" : "Open in Google Maps"}</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Interactive Map Embed (Screenshots 289–290) */}
        <div
          className="lg:col-span-7 rounded-2xl border overflow-hidden min-h-[420px] bg-[var(--surface-alt)]"
          style={{ borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <iframe
            title="Naveed Clinic Gunjial Map"
            src="https://maps.google.com/maps?q=Gunjial,%20Khushab,%20Punjab,%20Pakistan&t=&z=13&ie=UTF8&iwloc=&output=embed"
            className="w-full h-full min-h-[420px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Right Details Card */}
        <div
          className="lg:col-span-5 rounded-2xl border overflow-hidden flex flex-col"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div className="aspect-[16/8] w-full overflow-hidden bg-[var(--surface-alt)]">
            <img
              src={doctorPhoto}
              alt={clinicSettings.doctorName}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-[75%_18%]"
            />
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                <div>
                  <div className="text-xs text-[var(--text-muted)]">{isUr ? "پتہ" : "Address"}</div>
                  <div className="font-display font-bold text-sm text-[var(--text)]">
                    {clinicSettings.address}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    {clinicSettings.addressFull}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                <div>
                  <div className="text-xs text-[var(--text-muted)]">{isUr ? "روزانہ اوقات" : "Daily Timings"}</div>
                  <div className="font-display font-bold text-sm text-[var(--text)]">
                    {isUr ? `روزانہ کھلا · ${clinicSettings.timingsUr}` : `Open Daily · ${clinicSettings.timings}`}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] mt-0.5">
                    {clinicSettings.timingsBreakdown}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                <div>
                  <div className="text-xs text-[var(--text-muted)]">{isUr ? "فون اور واٹس ایپ" : "Phone & WhatsApp"}</div>
                  <a
                    href={phoneUrl || "#location"}
                    className="font-display font-bold text-sm font-mono-num"
                    style={{ color: "var(--primary)" }}
                  >
                    {clinicSettings.phone}
                  </a>
                </div>
              </div>

              <div className="border-t pt-4 space-y-1.5" style={{ borderColor: "var(--border)" }}>
                <div className="text-xs font-bold text-[var(--text)] inline-flex items-center gap-1.5">
                  <Navigation className="h-3.5 w-3.5" style={{ color: "var(--primary)" }} />
                  <span>{isUr ? "پہنچنے کا طریقہ" : "How to Reach"}</span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {isUr
                    ? "گنجیال کے مرکزی علاقے میں واقع ہے، پیدل، موٹر سائیکل یا گاڑی کے ذریعے آسانی سے رسائی۔ آنے سے پہلے لائیو قطار معلوم کرنے کے لیے کال یا واٹس ایپ کریں۔"
                    : "Located centrally in Gunjial, easily accessible by foot, bike, or car. Call or message on WhatsApp before visiting if you need live queue status or directions."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={phoneUrl || "#location"}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white whitespace-nowrap theme-btn-whatsapp"
              >
                <Phone className="h-4 w-4" />
                <span>{isUr ? "ابھی کال کریں" : "Call Clinic Now"}</span>
              </a>
              <a
                href={waUrl || "#location"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold whitespace-nowrap hover:bg-[var(--success-soft)]"
                style={{ borderColor: "var(--success)", color: "var(--success)" }}
              >
                <MessageCircle className="h-4 w-4" />
                <span>{isUr ? "واٹس ایپ راستہ" : "Ask Directions on WhatsApp"}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
