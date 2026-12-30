import React, { useState } from "react";
import { Stethoscope } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { DEFAULT_LOGO_URL } from "../data/seedData";
import { sanitizeUrl } from "../utils/clinicLogic";

interface ClinicLogoProps {
  size?: "sm" | "md" | "lg";
}

export const ClinicLogo: React.FC<ClinicLogoProps> = ({ size = "md" }) => {
  const { clinicSettings } = useClinic();
  const [imgFailed, setImgFailed] = useState(false);
  const src = sanitizeUrl(clinicSettings.logoUrl, true) || DEFAULT_LOGO_URL;

  const sizeClass =
    size === "sm"
      ? "h-9 w-9"
      : size === "md"
      ? "h-11 w-11"
      : "h-12 w-12 sm:h-14 sm:w-14";

  return (
    <div
      className={`${sizeClass} relative shrink-0 overflow-hidden rounded-xl bg-white border border-[var(--border)] flex items-center justify-center`}
      style={{ boxShadow: "var(--shadow-sm)" }}
    >
      {!imgFailed ? (
        <img
          src={src}
          alt={`${clinicSettings.clinicName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-[112%] w-[112%] max-w-none object-cover object-center -translate-y-[2%]"
        />
      ) : (
        <Stethoscope className="h-5 w-5 text-[var(--primary)]" />
      )}
    </div>
  );
};
