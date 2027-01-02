import React, { useState } from "react";
import { Calendar, History, Loader2, Phone, Send, Sparkles, Stethoscope } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { ClinicLogo } from "../components/ClinicLogo";
import { buildPhoneUrl } from "../utils/clinicLogic";
import type { SymptomCheckResult } from "../types/clinic";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text?: string;
  result?: SymptomCheckResult;
  error?: string;
  timestamp: string;
}

const QUICK_CHIPS = [
  "Mujhe 3 din se bukhar aur khansi hai",
  "Sar dard aur thakan mehsoos ho rahi hai",
  "Pait mein jalan aur acidity hai",
  "Mera BP 150/95 aya hai, kya karun?",
];

export const AiCheckPage: React.FC = () => {
  const {
    language,
    clinicSettings,
    setBookingModalOpen,
    setActivePage,
    savedAiChecks,
    saveAiCheck,
  } = useClinic();
  const isUr = language === "ur";

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const nowTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: isUr
        ? `السلام علیکم! میں نوید کلینک گنجیال کا اے آئی ہیلتھ اسسٹنٹ ہوں۔ اپنی علامات اردو یا انگریزی میں لکھیں — میں ممکنہ رہنمائی دوں گا۔ ${clinicSettings.doctorNameUr} سے چیک اپ کروائیں۔`
        : `Assalam-o-Alaikum! Main Naveed Clinic Gunjial ka AI Health Assistant hoon. Apni alamat (symptoms) Urdu ya English mein likhein — main possible wajah aur munasib doctor ki rehnumai dunga. Doctor Naveed se checkup karwayen.`,
      timestamp: nowTime,
    },
  ]);

  const phoneUrl = buildPhoneUrl(clinicSettings.phone);

  const runAnalysis = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (trimmed.length < 4 || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    setStep(2);

    try {
      const res = await fetch("/api/ai/symptom-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symptoms: trimmed, language }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: "assistant",
            error: data.error || "Unable to analyze symptoms right now.",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);
        setStep(1);
        return;
      }

      const result = data.result as SymptomCheckResult;
      saveAiCheck({ symptoms: trimmed, language, result });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          result,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setStep(3);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          error: isUr
            ? "نیٹ ورک خرابی۔ براہ کرم دوبارہ کوشش کریں یا کلینک پر کال کریں۔"
            : "Connection error. Please try again or call the clinic directly.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Chat AI Health Assistant Panel (Screenshots 287–288) */}
      <div
        className="lg:col-span-8 rounded-2xl border overflow-hidden flex flex-col"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        {/* Header Bar */}
        <div
          className="px-5 py-4 border-b flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-3">
            <ClinicLogo size="sm" />
            <div>
              <h1 className="font-display font-bold text-lg text-[var(--text)]">
                {isUr ? "اے آئی ہیلتھ اسسٹنٹ" : "AI Health Assistant"}
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? "اے آئی عمل: علامات → تجزیہ → محفوظ نتیجہ"
                  : "Real AI Flow: Input → AI Processing → Result Saved"}
              </p>
            </div>
          </div>

          <a
            href="tel:1122"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold whitespace-nowrap"
            style={{
              backgroundColor: "var(--danger-soft)",
              borderColor: "color-mix(in srgb, var(--danger) 30%, transparent)",
              color: "var(--danger)",
            }}
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Emergency 1122</span>
          </a>
        </div>

        {/* Step Indicator Row */}
        <div
          className="px-5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
        >
          <div className="flex flex-wrap items-center gap-2 font-medium">
            <span style={{ color: step >= 1 ? "var(--primary)" : "var(--text-subtle)" }} className={step === 1 ? "font-bold" : ""}>
              1. User Input
            </span>
            <span className="text-[var(--text-subtle)]">→</span>
            <span style={{ color: step >= 2 ? "var(--primary)" : "var(--text-subtle)" }} className={step === 2 ? "font-bold" : ""}>
              2. AI Processing
            </span>
            <span className="text-[var(--text-subtle)]">→</span>
            <span style={{ color: step === 3 ? "var(--primary)" : "var(--text-subtle)" }} className={step === 3 ? "font-bold" : ""}>
              3. Saved Result
            </span>
          </div>
          <a
            href={phoneUrl || "#location"}
            onClick={(e) => {
              if (!phoneUrl) {
                e.preventDefault();
                setActivePage("location");
              }
            }}
            className="font-mono-num font-bold"
            style={{ color: "var(--primary)" }}
          >
            {clinicSettings.phone}
          </a>
        </div>

        {/* Messages Scroll Area */}
        <div className="p-5 space-y-4 max-h-[420px] overflow-y-auto thin-scroll">
          {messages.map((msg) => {
            if (msg.role === "user") {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div
                    className="max-w-[85%] rounded-2xl rounded-ee-sm px-4 py-3 text-sm text-white"
                    style={{ backgroundColor: "var(--primary)" }}
                  >
                    <p>{msg.text}</p>
                    <div className="text-[10px] text-blue-100 mt-1 text-end font-mono-num">
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            }

            if (msg.error) {
              return (
                <div
                  key={msg.id}
                  className="rounded-xl border p-4 text-xs sm:text-sm space-y-2"
                  style={{ backgroundColor: "var(--danger-soft)", borderColor: "var(--danger)", color: "var(--danger)" }}
                >
                  <p className="font-semibold">{msg.error}</p>
                </div>
              );
            }

            if (msg.result) {
              const r = msg.result;
              const isEmergency = r.careLevel === "urgent_emergency";
              return (
                <div
                  key={msg.id}
                  className="rounded-2xl border p-5 space-y-3 max-w-[95%]"
                  style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
                >
                  <div
                    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: isEmergency ? "var(--danger-soft)" : "var(--primary-soft)",
                      color: isEmergency ? "var(--danger)" : "var(--primary)",
                    }}
                  >
                    <Stethoscope className="h-3.5 w-3.5" />
                    <span>{r.careLevelTitle}</span>
                  </div>
                  <p className="text-sm text-[var(--text)] leading-relaxed">{r.summary}</p>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[var(--text)]">General Care (No Medicine Advice)</div>
                    <ul className="list-disc ps-5 text-xs sm:text-sm text-[var(--text-muted)] space-y-1">
                      {r.generalGuidance.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  </div>
                  {r.warningSigns.length > 0 && (
                    <div className="space-y-1">
                      <div className="text-xs font-bold" style={{ color: "var(--danger)" }}>
                        Emergency Warning Signs
                      </div>
                      <ul className="list-disc ps-5 text-xs text-[var(--text-muted)] space-y-1">
                        {r.warningSigns.map((w, i) => (
                          <li key={i}>{w}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div
                    className="rounded-lg border px-3 py-2 text-xs font-medium"
                    style={{ backgroundColor: "var(--warning-soft)", borderColor: "color-mix(in srgb, var(--warning) 35%, transparent)", color: "var(--warning)" }}
                  >
                    <strong>Zaroori Note:</strong> Ye sirf initial guidance hai, medical diagnosis nahi hai. {r.whenToVisitClinic}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold theme-btn-primary"
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        <span>{isUr ? "اپائنٹمنٹ بک کریں" : "Book Appointment"}</span>
                      </button>
                      <a
                        href={phoneUrl || "#location"}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold"
                        style={{ borderColor: "var(--border)", color: "var(--text)" }}
                      >
                        {isUr ? "کلینک کو کال کریں" : "Call Clinic"}
                      </a>
                    </div>
                    <span className="text-[11px] font-mono-num text-[var(--text-subtle)]">{msg.timestamp}</span>
                  </div>
                </div>
              );
            }

            // Welcome structured bubble (matching Screenshots 287–288)
            return (
              <div
                key={msg.id}
                className="rounded-2xl border p-5 space-y-3 max-w-[92%]"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
              >
                <p className="text-sm text-[var(--text)] leading-relaxed">{msg.text}</p>
                <div className="text-xs sm:text-sm text-[var(--text)] flex items-start gap-2">
                  <Stethoscope className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
                  <span>
                    <strong>Doctor to see:</strong> {clinicSettings.doctorQualification} —{" "}
                    {clinicSettings.doctorName} — <em>Doctor Naveed se checkup karwayen.</em>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[var(--text)]">General Care (No Medicine Advice)</div>
                  <ul className="list-disc ps-5 text-xs text-[var(--text-muted)] space-y-1">
                    <li>Medicine ya dose ka mashwara AI nahi deta — dawa sirf {clinicSettings.doctorName} checkup ke baad denge.</li>
                    <li>Emergency (seene mein dard, saans lene mein shadeed takleef, behoshi) mein foran hospital jayen ya 1122 par call karein.</li>
                  </ul>
                </div>
                <div
                  className="rounded-lg border px-3 py-2 text-xs font-medium"
                  style={{ backgroundColor: "var(--warning-soft)", borderColor: "color-mix(in srgb, var(--warning) 35%, transparent)", color: "var(--warning)" }}
                >
                  <strong>Zaroori Note:</strong> Ye sirf initial guidance hai, medical diagnosis nahi hai (This is not a diagnosis).
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setBookingModalOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold theme-btn-primary"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>{isUr ? "اپائنٹمنٹ بک کریں" : "Book Appointment"}</span>
                    </button>
                    <a
                      href={phoneUrl || "#location"}
                      className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-semibold"
                      style={{ borderColor: "var(--border)", color: "var(--text)" }}
                    >
                      {isUr ? "کلینک کال کریں" : "Call Clinic"}
                    </a>
                  </div>
                  <span className="text-[11px] font-mono-num text-[var(--text-subtle)]">{msg.timestamp}</span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium" style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)", color: "var(--primary)" }}>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{isUr ? "اے آئی تجزیہ کر رہا ہے..." : "Analyzing symptoms with AI..."}</span>
            </div>
          )}
        </div>

        {/* Quick Chips + Input Bar */}
        <div className="border-t p-4 space-y-3" style={{ borderColor: "var(--border)" }}>
          <div className="flex flex-wrap gap-2">
            {QUICK_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => runAnalysis(chip)}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--primary)] transition-colors"
                style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runAnalysis(input);
            }}
            className="flex items-center gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isUr ? "اپنی علامات لکھیں (اردو یا انگریزی)..." : "Apni alamat likhein (Urdu ya English)..."}
              aria-label="Describe symptoms"
              className="flex-1 rounded-lg border px-3.5 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
            <button
              type="submit"
              disabled={loading || input.trim().length < 4}
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap theme-btn-primary disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span>{isUr ? "تجزیہ کریں" : "Analyze"}</span>
            </button>
          </form>

          <p className="text-center text-[11px] text-[var(--text-subtle)]">
            {isUr
              ? "اے آئی کی رہنمائی عمومی معلومات کے لیے ہے، تشخیص نہیں۔ ایمرجنسی میں 1122 پر کال کریں۔"
              : "AI guidance general information ke liye hai, diagnosis nahi. Emergency mein 1122 par call karein."}
          </p>
        </div>
      </div>

      {/* Right Saved AI Results Panel */}
      <div
        className="lg:col-span-4 rounded-2xl border p-5 space-y-4"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border)",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <History className="h-5 w-5" style={{ color: "var(--primary)" }} />
            <div>
              <h2 className="font-display font-bold text-base text-[var(--text)]">
                {isUr ? "محفوظ اے آئی نتائج" : "Saved AI Results"}
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                {isUr ? "سسٹم ہسٹری میں خودکار محفوظ" : "Auto-saved in system history"}
              </p>
            </div>
          </div>
          <span
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-md px-2 text-xs font-bold font-mono-num"
            style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
          >
            {savedAiChecks.length}
          </span>
        </div>

        {savedAiChecks.length === 0 ? (
          <div className="py-10 text-center space-y-2">
            <Sparkles className="h-7 w-7 mx-auto text-[var(--primary)] opacity-50" />
            <div className="text-sm font-bold text-[var(--text)]">
              {isUr ? "ابھی کوئی محفوظ نتیجہ نہیں" : "No saved AI results yet"}
            </div>
            <p className="text-xs text-[var(--text-muted)] max-w-[240px] mx-auto">
              {isUr
                ? "اپنی پہلی رہنمائی محفوظ کرنے کے لیے علامات لکھیں۔"
                : "Enter symptoms to run the AI flow and save your first result here."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {savedAiChecks.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border p-3.5 space-y-1 text-xs"
                style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
              >
                <div className="font-bold text-[var(--text)]">{item.result.careLevelTitle}</div>
                <div className="text-[var(--text-muted)] line-clamp-2">{item.symptoms}</div>
                <div className="text-[10px] font-mono-num text-[var(--text-subtle)]">
                  {item.createdAt.slice(0, 10)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
