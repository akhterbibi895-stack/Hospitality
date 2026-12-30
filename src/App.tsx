import React from "react";
import { ClinicProvider, useClinic } from "./context/ClinicContext";
import { Header } from "./components/Header";
import { FloatingWhatsApp } from "./components/FloatingWhatsApp";
import { BookingModal } from "./components/BookingModal";
import { ClinicLogo } from "./components/ClinicLogo";
import { HomePage } from "./pages/HomePage";
import { DashboardPage } from "./pages/DashboardPage";
import { QueuePage } from "./pages/QueuePage";
import { ReviewsPage } from "./pages/ReviewsPage";
import { HomeVisitPage } from "./pages/HomeVisitPage";
import { AiCheckPage } from "./pages/AiCheckPage";
import { LocationPage } from "./pages/LocationPage";
import { FeeRecordPage } from "./pages/FeeRecordPage";
import { NotificationsPage } from "./pages/NotificationsPage";
import { VisitHistoryPage } from "./pages/VisitHistoryPage";
import { SettingsPage } from "./pages/SettingsPage";
import { AuthPage } from "./pages/AuthPage";

const ClinicShell: React.FC = () => {
  const {
    activePage,
    deviceView,
    language,
    clinicSettings,
    toastMessage,
  } = useClinic();

  const renderPage = () => {
    switch (activePage) {
      case "home":
        return <HomePage />;
      case "dashboard":
        return <DashboardPage />;
      case "queue":
        return <QueuePage />;
      case "reviews":
        return <ReviewsPage />;
      case "home-visit":
        return <HomeVisitPage />;
      case "ai-check":
        return <AiCheckPage />;
      case "location":
        return <LocationPage />;
      case "fee-record":
        return <FeeRecordPage />;
      case "notifications":
        return <NotificationsPage />;
      case "visit-history":
        return <VisitHistoryPage />;
      case "settings":
        return <SettingsPage />;
      case "auth":
        return <AuthPage />;
      default:
        return <HomePage />;
    }
  };

  const frameMaxWidth =
    deviceView === "mobile"
      ? "max-w-[390px]"
      : deviceView === "tablet"
      ? "max-w-[768px]"
      : deviceView === "desktop"
      ? "max-w-[1280px]"
      : "max-w-none";

  const isFramed = deviceView !== "auto";
  const isFullBleedPage = activePage === "home" || activePage === "auth";

  return (
    <div
      className="min-h-screen transition-colors"
      style={{ backgroundColor: isFramed ? "var(--surface-alt)" : "var(--bg)" }}
    >
      <div
        className={`device-frame mx-auto min-h-screen flex flex-col ${frameMaxWidth} ${
          isFramed ? "border-x shadow-xl my-0" : ""
        }`}
        style={{
          backgroundColor: "var(--bg)",
          borderColor: isFramed ? "var(--border-strong)" : "transparent",
        }}
      >
        <Header />

        <main
          className={
            isFullBleedPage
              ? "flex-1 w-full"
              : "flex-1 mx-auto w-full max-w-[1280px] px-4 sm:px-6 pt-6 pb-10"
          }
        >
          {renderPage()}
        </main>

        {/* Clean Footer matching Screenshot 274 */}
        <footer
          className="border-t py-6 px-4 sm:px-6 text-xs"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--text-muted)",
          }}
        >
          <div className="mx-auto max-w-[1400px] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 shrink-0">
              <ClinicLogo size="sm" />
              <div>
                <div className="font-display font-bold text-sm text-[var(--text)]">
                  {language === "ur" ? clinicSettings.clinicNameUr : clinicSettings.clinicName}
                </div>
                <div className="text-[11px] text-[var(--text-muted)]">
                  {language === "ur"
                    ? "آپ کی صحت، ہماری ذمہ داری"
                    : "Aapki Sehat, Hamari Zimmedari"}{" "}
                  · {clinicSettings.address} · <span className="font-mono-num">{clinicSettings.phone}</span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[var(--text-subtle)] text-center sm:text-end pe-14 shrink-0">
              {language === "ur" ? (
                <>ایمرجنسی: <strong className="text-[var(--text)] font-mono-num">1122</strong> · ڈیمو ڈیٹا</>
              ) : (
                <>Emergency: <strong className="text-[var(--text)] font-mono-num">1122</strong> · Demo data</>
              )}
            </div>
          </div>
        </footer>
      </div>

      <BookingModal />
      <FloatingWhatsApp />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 start-1/2 -translate-x-1/2 z-50 rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-medium flex items-center gap-2"
          style={{
            backgroundColor: "var(--success-soft)",
            borderColor: "color-mix(in srgb, var(--success) 30%, transparent)",
            color: "var(--success)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <ClinicProvider>
      <ClinicShell />
    </ClinicProvider>
  );
}
