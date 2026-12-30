import React from "react";
import { CalendarPlus, CheckCircle2, Clock, Megaphone, Users } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { computeQueueSnapshot, getTodayISO } from "../utils/clinicLogic";
import { StatusText } from "../components/StatusText";

export const QueuePage: React.FC = () => {
  const {
    t,
    appointments,
    user,
    callNextQueueToken,
    updateAppointmentStatus,
    setBookingModalOpen,
    deviceView,
    showToast,
  } = useClinic();

  const todayISO = getTodayISO();
  const snapshot = computeQueueSnapshot(appointments, todayISO);
  const isAdmin = user?.role === "admin";
  const myActiveToken =
    user?.role === "patient"
      ? snapshot.all.find(
          (a) => a.patientId === user.id && a.status !== "Completed"
        ) || null
      : null;

  const isMobilePreview = deviceView === "mobile";

  const handleCallNext = () => {
    const next = callNextQueueToken(todayISO);
    if (next) {
      showToast(`${t.queue.currentToken}: ${next.tokenNumber}`);
    } else {
      showToast(t.queue.emptyQueue);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{t.queue.title}</h1>
          <p className="text-sm text-[var(--text-muted)] mt-1">{t.queue.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <button
              type="button"
              onClick={handleCallNext}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold theme-btn-primary"
            >
              <Megaphone className="h-4 w-4" />
              {t.queue.callNext}
            </button>
          )}
          <button
            type="button"
            onClick={() => setBookingModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border-strong)",
              color: "var(--text)",
            }}
          >
            <CalendarPlus className="h-4 w-4" style={{ color: "var(--primary)" }} />
            {t.queue.bookNewToken}
          </button>
        </div>
      </div>

      {/* Active Token Hero Banner */}
      <div
        className={`rounded-2xl border p-6 sm:p-8 grid gap-6 items-center ${
          isMobilePreview ? "grid-cols-1" : "grid-cols-1 md:grid-cols-12"
        }`}
        style={{
          backgroundColor: "var(--primary)",
          color: "var(--primary-fg)",
          borderColor: "transparent",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div className={`${isMobilePreview ? "" : "md:col-span-8"} space-y-2`}>
          <div className="text-xs font-semibold opacity-90">{t.queue.currentToken}</div>
          <div className="font-mono-num text-5xl sm:text-6xl font-bold tracking-tight">
            {snapshot.current ? snapshot.current.tokenNumber : "—"}
          </div>
          <div className="text-sm opacity-95">
            {snapshot.current
              ? `${snapshot.current.patientName} · ${snapshot.current.visitType}`
              : t.queue.noActiveToken}
          </div>
          <div className="flex flex-wrap gap-5 pt-3 text-xs opacity-90">
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4" />
              {t.queue.waitingTokens}: <strong className="font-mono-num">{snapshot.waiting.length}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" />
              {t.queue.completedTokens}: <strong className="font-mono-num">{snapshot.completed.length}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {t.queue.estimatedWait}: <strong className="font-mono-num">{snapshot.estWaitMinutes} {t.queue.minutes}</strong>
            </span>
          </div>
        </div>

        {/* Clean minimal token badge visual */}
        <div className={`${isMobilePreview ? "hidden" : "hidden md:flex md:col-span-4 justify-end"}`}>
          <div className="rounded-xl bg-white/95 text-[#0f1f3a] p-4 text-center w-36 shadow-sm">
            <svg
              viewBox="0 0 64 64"
              className="w-20 h-20 mx-auto"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="10" y="10" width="8" height="8" fill="currentColor" />
              <rect x="40" y="4" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="46" y="10" width="8" height="8" fill="currentColor" />
              <rect x="4" y="40" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="4" />
              <rect x="10" y="46" width="8" height="8" fill="currentColor" />
              <rect x="30" y="10" width="6" height="6" fill="currentColor" />
              <rect x="30" y="22" width="6" height="12" fill="currentColor" />
              <rect x="42" y="32" width="8" height="8" fill="currentColor" />
              <rect x="32" y="42" width="8" height="8" fill="currentColor" />
              <rect x="46" y="46" width="12" height="12" fill="currentColor" />
            </svg>
            <div className="font-mono-num text-[10px] font-semibold mt-1 text-slate-600">
              {todayISO}
            </div>
          </div>
        </div>
      </div>

      {/* Patient Personal Token Callout */}
      {myActiveToken && (
        <div
          className="rounded-2xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4"
          style={{
            backgroundColor: "var(--primary-soft)",
            borderColor: "var(--border)",
          }}
        >
          <div>
            <div className="text-xs font-semibold" style={{ color: "var(--primary)" }}>
              {t.queue.yourTokenTitle}
            </div>
            <div className="font-mono-num text-2xl font-bold mt-0.5 text-[var(--text)]">
              {myActiveToken.tokenNumber}
            </div>
            <div className="text-xs text-[var(--text-muted)]">
              {myActiveToken.visitType} · {myActiveToken.preferredTime}
            </div>
          </div>
          <StatusText status={myActiveToken.status} />
        </div>
      )}

      {/* Waiting & Completed Columns */}
      <div
        className={`grid gap-5 ${
          isMobilePreview ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-2"
        }`}
      >
        <section
          className="rounded-2xl border p-5 space-y-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="font-display text-base font-bold">
            {t.queue.waitingTokens} ({snapshot.waiting.length})
          </h2>

          {snapshot.waiting.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-4">{t.queue.emptyQueue}</p>
          ) : (
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {snapshot.waiting.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="font-mono-num text-sm font-bold px-2.5 py-1 rounded-lg shrink-0"
                      style={{ backgroundColor: "var(--surface-alt)", color: "var(--primary)" }}
                    >
                      {item.tokenNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{item.patientName}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {item.visitType} · <span className="font-mono-num">{item.preferredTime}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusText status={item.status} />
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(item.id, "Completed")}
                        className="rounded-lg border px-2.5 py-1 text-xs font-medium"
                        style={{ borderColor: "var(--border-strong)", color: "var(--success)" }}
                      >
                        {t.queue.markCompleted}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section
          className="rounded-2xl border p-5 space-y-3"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
        >
          <h2 className="font-display text-base font-bold">
            {t.queue.completedTokens} ({snapshot.completed.length})
          </h2>

          {snapshot.completed.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)] py-4">{t.dashboard.noRecords}</p>
          ) : (
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {snapshot.completed.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-num text-sm font-bold text-[var(--text-subtle)] shrink-0">
                      {item.tokenNumber}
                    </span>
                    <div className="min-w-0">
                      <div className="font-medium text-sm truncate">{item.patientName}</div>
                      <div className="text-xs text-[var(--text-muted)]">{item.visitType}</div>
                    </div>
                  </div>
                  <StatusText status={item.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
