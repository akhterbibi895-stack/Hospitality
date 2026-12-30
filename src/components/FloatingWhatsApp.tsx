import React, { useState } from "react";
import { MessageCircle } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { WHATSAPP_ICON_URL } from "../data/seedData";
import { buildWhatsAppUrl } from "../utils/clinicLogic";

export const FloatingWhatsApp: React.FC = () => {
  const { clinicSettings, language, setActivePage, showToast } = useClinic();
  const [imgFailed, setImgFailed] = useState(false);

  const greeting =
    language === "ur"
      ? "السلام علیکم، میں نوید کلینک گنجیال سے اپائنٹمنٹ یا معلومات چاہتا ہوں۔"
      : "Assalam-o-Alaikum, I would like information or an appointment at Naveed Clinic Gunjial.";

  const waUrl = buildWhatsAppUrl(clinicSettings.whatsapp || clinicSettings.phone, greeting);

  const handleClick = (e: React.MouseEvent) => {
    if (!waUrl) {
      e.preventDefault();
      showToast(
        language === "ur"
          ? "براہ کرم سیٹنگز میں کلینک کا واٹس ایپ نمبر شامل کریں۔"
          : "Please add the clinic WhatsApp number in Settings first."
      );
      setActivePage("location");
    }
  };

  return (
    <a
      href={waUrl || "#location"}
      target={waUrl ? "_blank" : undefined}
      rel={waUrl ? "noopener noreferrer" : undefined}
      onClick={handleClick}
      aria-label={language === "ur" ? "واٹس ایپ رابطہ" : "Contact on WhatsApp"}
      className="fixed bottom-4 sm:bottom-5 z-50 h-12 w-12 sm:h-14 sm:w-14 rounded-full overflow-hidden shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] bg-[#25D366] flex items-center justify-center"
      style={{
        [language === "ur" ? "left" : "right"]: "1.25rem",
      }}
    >
      {!imgFailed ? (
        <img
          src={WHATSAPP_ICON_URL}
          alt="WhatsApp"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <MessageCircle className="h-7 w-7 text-white" />
      )}
    </a>
  );
};
