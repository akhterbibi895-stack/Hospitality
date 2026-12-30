import React, { useMemo, useRef, useState } from "react";
import { Camera, MapPin, MessageSquarePlus, Star, User } from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { computeReviewSummary, sanitizeUrl } from "../utils/clinicLogic";

function getInitials(name: string): string {
  return (name || "P")
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export const ReviewsPage: React.FC = () => {
  const { language, reviews, submitReview, showToast } = useClinic();
  const isUr = language === "ur";

  const [name, setName] = useState("");
  const [area, setArea] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const approved = useMemo(() => reviews.filter((r) => r.status === "Approved"), [reviews]);
  const summary = useMemo(() => computeReviewSummary(approved), [approved]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast(isUr ? "براہ کرم صرف تصویر منتخب کریں۔" : "Please select a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      const safe = sanitizeUrl(dataUrl, true);
      if (safe) setAvatarUrl(safe);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || comment.trim().length < 5) {
      showToast(
        isUr
          ? "براہ کرم اپنا نام اور مختصر ریویو لکھیں۔"
          : "Please enter your name and review comment."
      );
      return;
    }
    submitReview({
      patientName: name,
      area: area || "Gunjial",
      avatarUrl: avatarUrl || undefined,
      rating,
      comment,
    });
    setName("");
    setArea("");
    setAvatarUrl("");
    setRating(5);
    setComment("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    showToast(isUr ? "آپ کا ریویو شائع ہو گیا!" : "Thank you! Your review has been posted.");
  };

  return (
    <div className="space-y-6">
      {/* Top 2-Column Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Rating Summary Card */}
        <div
          className="lg:col-span-5 rounded-2xl border p-6 sm:p-7 flex flex-col justify-between gap-6"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
              {isUr ? "مریضوں کے تاثرات اور ریویوز" : "Patient Testimonials & Reviews"}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1.5">
              {isUr
                ? "نوید کلینک گنجیال کے مریضوں کے تاثرات (نمونہ ریویوز پر Demo درج ہے)۔"
                : "Real feedback from families treated by Dr. Naveed at Naveed Clinic Gunjial."}
            </p>
          </div>

          <div
            className="border-t pt-5 grid grid-cols-12 gap-4 items-center"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="col-span-5 space-y-1">
              <div
                className="font-display font-bold text-4xl sm:text-5xl font-mono-num"
                style={{ color: "var(--primary)" }}
              >
                {summary.average.toFixed(1)}
              </div>
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.round(summary.average)
                        ? "fill-amber-400 text-amber-400"
                        : "text-[var(--border-strong)]"
                    }`}
                  />
                ))}
              </div>
              <div className="text-xs text-[var(--text-muted)]">
                {isUr
                  ? `${summary.total} مریضوں کی آراء`
                  : `Based on ${summary.total} patient reviews`}
              </div>
            </div>

            <div className="col-span-7 space-y-2 text-xs">
              {[5, 4, 3, 2, 1].map((stars) => {
                const count = summary.counts[stars] || 0;
                const pct = summary.total > 0 ? Math.round((count / summary.total) * 100) : 0;
                return (
                  <div key={stars} className="flex items-center gap-2">
                    <span className="w-6 text-[var(--text-muted)] font-mono-num font-semibold">
                      {stars}★
                    </span>
                    <div
                      className="flex-1 h-2 rounded-full overflow-hidden"
                      style={{ backgroundColor: "var(--surface-alt)" }}
                    >
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: "var(--primary)" }}
                      />
                    </div>
                    <span className="w-4 text-end font-mono-num text-[var(--text-muted)]">
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Share Your Experience Form with optional DP upload */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl border p-6 sm:p-7 space-y-4"
          style={{
            backgroundColor: "var(--surface)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          <h2 className="font-display font-bold text-lg inline-flex items-center gap-2 text-[var(--text)]">
            <MessageSquarePlus className="h-5 w-5" style={{ color: "var(--primary)" }} />
            <span>{isUr ? "اپنا تجربہ شیئر کریں" : "Share Your Experience"}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isUr ? "آپ کا نام" : "Your Name"}
              aria-label={isUr ? "آپ کا نام" : "Your Name"}
              className="rounded-lg border px-3.5 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder={isUr ? "محلہ / گاؤں" : "Area / Village (e.g. Mohalla Khas, Gunjial)"}
              aria-label={isUr ? "علاقہ" : "Area"}
              className="rounded-lg border px-3.5 py-2.5 text-sm text-[var(--text)]"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-[var(--text)]">
                {isUr ? "اسٹار ریٹنگ:" : "Star Rating:"}
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    aria-label={`${s} star`}
                    className="p-0.5 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`h-5 w-5 ${
                        s <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-[var(--border-strong)]"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                className="h-9 w-9 rounded-full overflow-hidden border flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border-strong)" }}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Preview"
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <User className="h-4 w-4 text-[var(--text-subtle)]" />
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold hover:bg-[var(--surface-alt)]"
                style={{ borderColor: "var(--border-strong)", color: "var(--text)" }}
              >
                <Camera className="h-3.5 w-3.5" style={{ color: "var(--primary)" }} />
                <span>{isUr ? "اپنی تصویر (DP)" : "Add Photo (DP)"}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={isUr ? "اپنا تبصرہ لکھیں..." : "Your Review"}
            aria-label={isUr ? "تبصرہ" : "Your Review"}
            className="w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--text)]"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
          />

          <button
            type="submit"
            className="rounded-lg px-5 py-2.5 text-sm font-semibold theme-btn-primary"
          >
            {isUr ? "ریویو شائع کریں" : "Post Review"}
          </button>
        </form>
      </div>

      {/* 3-Column Review Cards Grid with Reviewer DPs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {approved.map((rev) => {
          const safeAvatar = rev.avatarUrl ? sanitizeUrl(rev.avatarUrl, true) : "";
          return (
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
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5 text-amber-400"
                    aria-label={`${rev.rating} stars`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-[var(--border-strong)]"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-mono-num text-[var(--text-subtle)]">{rev.date}</span>
                </div>
                <p className="text-sm text-[var(--text)] leading-relaxed">“{rev.comment}”</p>
              </div>

              <div
                className="border-t pt-3.5 flex items-center justify-between gap-3"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="h-11 w-11 rounded-full overflow-hidden border shrink-0 flex items-center justify-center font-display font-bold text-xs"
                    style={{
                      backgroundColor: "var(--primary-soft)",
                      borderColor: "var(--border-strong)",
                      color: "var(--primary)",
                    }}
                  >
                    {safeAvatar ? (
                      <img
                        src={safeAvatar}
                        alt={rev.patientName}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <span>{getInitials(rev.patientName)}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-sm text-[var(--text)] truncate">
                      {rev.patientName}
                    </div>
                    <div className="text-xs text-[var(--text-muted)] inline-flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--primary)" }} />
                      <span className="truncate">{rev.area || "Gunjial"}</span>
                    </div>
                  </div>
                </div>
                {rev.isDemo && (
                  <span className="text-[11px] font-medium text-[var(--text-subtle)] shrink-0">
                    Demo
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
