import React, { useMemo, useState } from "react";
import {
  Bell,
  CalendarCheck,
  Check,
  CheckCheck,
  FileBarChart2,
  MessageCircle,
  Receipt,
  Sparkles,
} from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import type { ClinicNotification } from "../types/clinic";
import { buildWhatsAppUrl } from "../utils/clinicLogic";

type FilterTab = "all" | "token_confirmed" | "fee_reminder" | "weekly_report";

export const NotificationsPage: React.FC = () => {
  const {
    t,
    language,
    visibleNotifications,
    markNotificationRead,
    markNotificationWhatsAppSent,
    markAllNotificationsRead,
    runFeeReminders,
    generateWeeklyReports,
    clinicSettings,
    showToast,
  } = useClinic();

  const isUr = language === "ur";
  const [activeFilter, setActiveFilter] = useState<FilterTab>("all");

  const filtered = useMemo(() => {
    if (activeFilter === "all") return visibleNotifications;
    return visibleNotifications.filter((n) => n.category === activeFilter);
  }, [activeFilter, visibleNotifications]);

  const handleRunFeeReminders = () => {
    const count = runFeeReminders();
    showToast(
      count > 0
        ? isUr
          ? `${count} فیس ریمائنڈر نوٹیفکیشن بنائے گئے۔`
          : `Generated ${count} fee reminder notification(s).`
        : isUr
        ? "کوئی بقایا فیس ریکارڈ نہیں ملا۔"
        : "No pending or overdue fees found."
    );
  };

  const handleGenerateWeekly = () => {
    const count = generateWeeklyReports();
    showToast(
      isUr
        ? `${count} ہفتہ وار صحت رپورٹ نوٹیفکیشن تیار کی گئی۔`
        : `Generated ${count} weekly health summary report(s).`
    );
  };

  const getCategoryIcon = (n: ClinicNotification) => {
    if (n.category === "token_confirmed" || n.category === "appointment" || n.category === "queue") {
      return {
        bg: "var(--primary-soft)",
        color: "var(--primary)",
        icon: <CalendarCheck className="h-4.5 w-4.5" />,
      };
    }
    if (n.category === "fee_reminder") {
      return {
        bg: "var(--warning-soft)",
        color: "var(--warning)",
        icon: <Receipt className="h-4.5 w-4.5" />,
      };
    }
    if (n.category === "weekly_report") {
      return {
        bg: "var(--success-soft)",
        color: "var(--success)",
        icon: <FileBarChart2 className="h-4.5 w-4.5" />,
      };
    }
    return {
      bg: "var(--surface-alt)",
      color: "var(--text-muted)",
      icon: <Bell className="h-4.5 w-4.5" />,
    };
  };

  const tabs: Array<{ id: FilterTab; labelEn: string; labelUr: string }> = [
    { id: "all", labelEn: "All", labelUr: "تمام" },
    { id: "token_confirmed", labelEn: "Token Confirmed", labelUr: "ٹوکن کنفرم" },
    { id: "fee_reminder", labelEn: "Fee Reminders", labelUr: "فیس ریمائنڈر" },
    { id: "weekly_report", labelEn: "Weekly Reports", labelUr: "ہفتہ وار رپورٹس" },
  ];

  return (
    <div className="space-y-5 pb-10">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
            {isUr ? "نوٹیفکیشنز اور آٹومیشن" : "Notifications & Automations"}
          </h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {isUr
              ? "ٹوکن تصدیق، فیس ریمائنڈرز، اور ہفتہ وار صحت خلاصے واٹس ایپ کے ذریعے بھیجیں۔"
              : "Track token confirmations, fee reminders, and automated WhatsApp health summaries."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            markAllNotificationsRead();
            showToast(isUr ? "تمام اطلاعات پڑھی ہوئی نشان زد کر دی گئیں۔" : "All notifications marked read.");
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs sm:text-sm font-semibold"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border-strong)",
            color: "var(--text)",
          }}
        >
          <CheckCheck className="h-4 w-4" />
          {t.notifications.markAllRead}
        </button>
      </div>

      {/* Scheduled Automation Jobs Card */}
      <section
        className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="flex items-start gap-3 min-w-0">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
          >
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-[var(--text)]">
              {isUr ? "شیڈولڈ آٹومیشن جابز چلائیں" : "Run Scheduled Automation Jobs"}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5">
              {isUr
                ? "سپابیس ٹرگر اور pg_cron جابز کا پیش نظارہ یہاں دیکھیں اور واٹس ایپ پر بھیجیں۔"
                : "Preview the Supabase trigger & pg_cron jobs right here in-app, then send via WhatsApp."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRunFeeReminders}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors"
            style={{
              backgroundColor: "var(--warning-soft)",
              color: "var(--warning)",
            }}
          >
            <Receipt className="h-4 w-4" />
            {isUr ? "فیس ریمائنڈرز چلائیں" : "Run Fee Reminders"}
          </button>
          <button
            type="button"
            onClick={handleGenerateWeekly}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold theme-btn-primary"
          >
            <FileBarChart2 className="h-4 w-4" />
            {isUr ? "ہفتہ وار رپورٹس بنائیں" : "Generate Weekly Reports"}
          </button>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {tabs.map((tab) => {
          const active = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className="rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
              style={{
                backgroundColor: active ? "var(--primary)" : "var(--surface)",
                color: active ? "var(--primary-fg)" : "var(--text-muted)",
                border: `1px solid ${active ? "transparent" : "var(--border)"}`,
              }}
            >
              {isUr ? tab.labelUr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {/* Notification Cards List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div
            className="rounded-2xl border p-10 text-center text-sm text-[var(--text-muted)]"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          >
            {t.notifications.emptyState}
          </div>
        ) : (
          filtered.map((n) => {
            const cat = getCategoryIcon(n);
            const title = isUr ? n.titleUr : n.titleEn;
            const message = isUr ? n.messageUr : n.messageEn;
            const waUrl = buildWhatsAppUrl(n.patientPhone || clinicSettings.whatsapp, message);
            const dateStr = n.createdAt ? n.createdAt.slice(0, 10) : "";

            return (
              <article
                key={n.id}
                className="rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: !n.isRead ? "var(--primary)" : "var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ backgroundColor: cat.bg, color: cat.color }}
                  >
                    {cat.icon}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display font-bold text-sm sm:text-base text-[var(--text)]">
                        {title}
                      </h3>
                      {!n.isRead && (
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                          style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
                        >
                          {isUr ? "نیا" : "New"}
                        </span>
                      )}
                      {n.whatsappSent && (
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-md"
                          style={{ backgroundColor: "var(--success-soft)", color: "var(--success)" }}
                        >
                          {isUr ? "واٹس ایپ بھیج دیا گیا" : "WhatsApp Sent"}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                      {message}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-subtle)] pt-0.5 font-mono-num">
                      {n.patientName && <span>{n.patientName}</span>}
                      {n.patientPhone && (
                        <>
                          <span>·</span>
                          <span>{n.patientPhone}</span>
                        </>
                      )}
                      {dateStr && (
                        <>
                          <span>·</span>
                          <span>{dateStr}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 md:ms-4">
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => markNotificationWhatsAppSent(n.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold theme-btn-whatsapp whitespace-nowrap"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {isUr ? "واٹس ایپ پر بھیجیں" : "Send on WhatsApp"}
                    </a>
                  )}
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap"
                      style={{
                        backgroundColor: "var(--surface)",
                        borderColor: "var(--border-strong)",
                        color: "var(--text)",
                      }}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {t.notifications.markRead}
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
