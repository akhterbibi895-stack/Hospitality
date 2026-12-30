import React, { useState, useRef, useEffect } from "react";
import { Calendar, Languages, LogIn, LogOut, Palette } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { THEME_OPTIONS } from "../data/translations";
import type { PageId } from "../types/clinic";
import { ClinicLogo } from "./ClinicLogo";

export const Header: React.FC = () => {
  const {
    theme,
    setTheme,
    language,
    setLanguage,
    t,
    deviceView,
    activePage,
    setActivePage,
    setAuthMode,
    user,
    logout,
    unreadCount,
    clinicSettings,
  } = useClinic();

  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const navOrder: Array<{ id: PageId; label: string }> = [
    { id: "home", label: t.nav.home },
    { id: "dashboard", label: t.nav.dashboard },
    { id: "queue", label: t.nav.queue },
    { id: "reviews", label: t.nav.reviews },
    { id: "home-visit", label: t.nav.homeVisit },
    { id: "ai-check", label: t.nav.aiCheck },
    { id: "location", label: t.nav.location },
    { id: "fee-record", label: t.nav.feeRecord },
    { id: "notifications", label: t.nav.notification },
    { id: "visit-history", label: t.nav.visitHistory },
    { id: "settings", label: t.nav.settings },
  ];

  const activeThemeObj = THEME_OPTIONS.find((x) => x.id === theme) || THEME_OPTIONS[0];
  const isCompactPreview = deviceView === "mobile";
  const isTabletPreview = deviceView === "tablet";

  const renderNavItem = (item: { id: PageId; label: string }) => {
    const active = activePage === item.id;
    const isQueue = item.id === "queue";

    if (isQueue) {
      return (
        <button
          key={item.id}
          type="button"
          onClick={() => setActivePage("queue")}
          aria-current={active ? "page" : undefined}
          className="inline-flex items-center gap-1 rounded-lg border px-1.5 xl:px-2 py-1 text-[11px] xl:text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors"
          style={{
            backgroundColor: active ? "var(--primary)" : "var(--primary-soft)",
            borderColor: active ? "var(--primary)" : "color-mix(in srgb, var(--primary) 22%, transparent)",
            color: active ? "var(--primary-fg)" : "var(--primary)",
          }}
        >
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>{item.label}</span>
        </button>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActivePage(item.id)}
        aria-current={active ? "page" : undefined}
        className="relative inline-flex items-center gap-1 py-2 px-0.5 text-[11px] xl:text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors hover:text-[var(--primary)]"
        style={{
          color: active ? "var(--primary)" : "var(--text)",
        }}
      >
        <span>{item.label}</span>
        {item.id === "notifications" && unreadCount > 0 && (
          <span
            className="inline-flex h-[15px] min-w-[15px] items-center justify-center rounded px-1 text-[9px] font-bold text-white font-mono-num"
            style={{ backgroundColor: "var(--primary)" }}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
        {active && (
          <span
            aria-hidden="true"
            className="absolute bottom-0 inset-x-0 h-[2px] rounded-full"
            style={{ backgroundColor: "var(--primary)" }}
          />
        )}
      </button>
    );
  };

  const renderRightControls = () => (
    <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
      {/* Theme Swatch Dropdown */}
      <div className="relative" ref={themeMenuRef}>
        <button
          type="button"
          onClick={() => setThemeMenuOpen((prev) => !prev)}
          aria-label={t.settings.themeLabel}
          aria-expanded={themeMenuOpen}
          title={t.settings.themeLabel}
          className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors hover:opacity-90"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--text)",
          }}
        >
          <span
            className="h-3.5 w-3.5 rounded-[3px] shrink-0 border border-black/15"
            style={{ backgroundColor: activeThemeObj.swatch }}
          />
          <Palette className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--primary)" }} />
        </button>

        {themeMenuOpen && (
          <div
            className="absolute top-full mt-2 w-56 rounded-xl border p-2 z-50"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-md)",
              [language === "ur" ? "left" : "right"]: 0,
            }}
          >
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">
              {language === "ur" ? "لائٹ کلینیکل تھیمز" : "Light Clinical Themes"}
            </div>
            {THEME_OPTIONS.filter((x) => x.group === "light").map((opt) => {
              const active = opt.id === theme;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTheme(opt.id);
                    setThemeMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors text-start"
                  style={{
                    backgroundColor: active ? "var(--primary-soft)" : "transparent",
                    color: active ? "var(--primary)" : "var(--text)",
                  }}
                >
                  <span
                    className="h-3.5 w-3.5 rounded shrink-0 border border-black/15"
                    style={{ backgroundColor: opt.swatches[0] }}
                  />
                  <span className="truncate">{language === "ur" ? opt.labelUr : opt.labelEn}</span>
                </button>
              );
            })}
            <div className="my-1.5 border-t" style={{ borderColor: "var(--border)" }} />
            <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--text-subtle)]">
              {language === "ur" ? "ڈارک ایگزیکٹو تھیمز" : "Dark Executive Themes"}
            </div>
            {THEME_OPTIONS.filter((x) => x.group === "dark").map((opt) => {
              const active = opt.id === theme;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setTheme(opt.id);
                    setThemeMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors text-start"
                  style={{
                    backgroundColor: active ? "var(--primary-soft)" : "transparent",
                    color: active ? "var(--primary)" : "var(--text)",
                  }}
                >
                  <span
                    className="h-3.5 w-3.5 rounded shrink-0 border border-white/20"
                    style={{ backgroundColor: opt.swatches[0] }}
                  />
                  <span className="truncate">{language === "ur" ? opt.labelUr : opt.labelEn}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Language Switcher */}
      <button
        type="button"
        onClick={() => setLanguage(language === "en" ? "ur" : "en")}
        aria-label={t.settings.languageLabel}
        className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          color: "var(--text)",
        }}
      >
        <Languages className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
        <span>{language === "en" ? "اردو" : "EN"}</span>
      </button>

      {/* Login / Sign Up OR Logout */}
      {user ? (
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 sm:px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors hover:bg-[var(--surface-alt)]"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            color: "var(--text)",
          }}
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" />
          <span>{t.auth.logout}</span>
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              setAuthMode("patient-login");
              setActivePage("auth");
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 xl:px-2.5 py-1.5 text-[11.5px] xl:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors theme-btn-primary"
          >
            <LogIn className="h-3.5 w-3.5 shrink-0" />
            <span>{t.auth.login}</span>
          </button>
          {!isCompactPreview && (
            <button
              type="button"
              onClick={() => {
                setAuthMode("signup");
                setActivePage("auth");
              }}
              className="hidden sm:inline-flex items-center rounded-lg border px-2 xl:px-2.5 py-1.5 text-[11.5px] xl:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors hover:bg-[var(--surface-alt)]"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                color: "var(--primary)",
              }}
            >
              {t.auth.signUp}
            </button>
          )}
        </>
      )}
    </div>
  );

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors"
      style={{
        backgroundColor: "var(--header-bg)",
        borderColor: "var(--border)",
      }}
    >
      <div className="mx-auto max-w-[1440px] px-2.5 sm:px-3.5">
        {/* Main single-row bar on lg+ desktop (all 11 items fit without clipping) */}
        <div className="flex items-center justify-between gap-2 h-16">
          {/* Brand Logo + Single-Line Wordmark */}
          <button
            type="button"
            onClick={() => setActivePage("home")}
            className="flex items-center gap-1.5 min-w-0 shrink-0 text-start focus-visible:outline-2 rounded-lg"
            aria-label={t.brandName}
          >
            <ClinicLogo size={isCompactPreview ? "sm" : "md"} />
            <span className="font-display font-bold text-[13px] xl:text-[14px] tracking-tight whitespace-nowrap truncate max-w-[105px] xl:max-w-none text-[var(--text)] hidden sm:inline lg:hidden xl:inline">
              {language === "ur" ? "نوید کلینک" : "Naveed Clinic"}
            </span>
          </button>

          {/* Desktop 1-line Nav (all 11 items including Home, Dashboard & Settings visibly displayed) */}
          {!isCompactPreview && !isTabletPreview && (
            <nav
              aria-label="Primary navigation"
              className="hidden lg:flex items-center gap-1.5 xl:gap-2 2xl:gap-3 min-w-0 overflow-x-auto thin-scroll"
            >
              {navOrder.map(renderNavItem)}
            </nav>
          )}

          {/* Right Controls */}
          {renderRightControls()}
        </div>

        {/* Horizontally scrollable 1-line nav for Mobile/Tablet Screens */}
        <nav
          aria-label="Mobile navigation"
          className={`thin-scroll flex items-center gap-3.5 overflow-x-auto border-t py-1.5 ${
            !isCompactPreview && !isTabletPreview ? "lg:hidden" : ""
          }`}
          style={{ borderColor: "var(--border)" }}
        >
          {navOrder.map(renderNavItem)}
        </nav>
      </div>
    </header>
  );
};
