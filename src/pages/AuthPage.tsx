import React, { useState, useEffect } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Stethoscope,
  User,
  UserPlus,
  Users,
} from "lucide-react";
import { useClinic } from "../context/ClinicContext";
import { ClinicLogo } from "../components/ClinicLogo";
import { DEFAULT_DOCTOR_PHOTO_URL } from "../data/seedData";
import { sanitizeUrl } from "../utils/clinicLogic";
import { getSupabaseClient } from "../lib/supabase";

export const AuthPage: React.FC = () => {
  const {
    language,
    authMode,
    setAuthMode,
    user,
    setAuthSession,
    loginDemoPatient,
    loginDemoAdmin,
    logout,
    serverConfig,
    refreshServerConfig,
    refreshAppointments,
    setActivePage,
    clinicSettings,
    showToast,
  } = useClinic();

  const isUr = language === "ur";

  const [loginRole, setLoginRole] = useState<"patient" | "admin">(
    authMode === "admin-login" ? "admin" : "patient"
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [address, setAddress] = useState("");
  const [cnic, setCnic] = useState("");
  const [dob, setDob] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  useEffect(() => {
    setErrorMsg(null);
    setInfoMsg(null);
    if (authMode === "admin-login") setLoginRole("admin");
    if (authMode === "patient-login") setLoginRole("patient");
  }, [authMode]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const supabase = getSupabaseClient(
        serverConfig.supabaseUrl,
        serverConfig.supabasePublishableKey
      );
      if (supabase) {
        const cleanEmail = email.trim();
        if (!cleanEmail) {
          setErrorMsg(
            isUr
              ? "براہ کرم اپنا Supabase ای میل درج کریں۔"
              : "Please enter your Supabase email address."
          );
          return;
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data.session || !data.user) {
          setErrorMsg(error?.message || "Supabase sign in failed.");
          return;
        }

        const { data: profile, error: profileError } = await supabase
          .from("profiles")
          .select("id, full_name, email, phone, role, age, gender, address, blood_group")
          .eq("id", data.user.id)
          .maybeSingle();

        if (profileError) {
          const missingProfiles =
            profileError.code === "PGRST205" ||
            profileError.code === "42P01" ||
            profileError.message.toLowerCase().includes("could not find the table");
          if (loginRole === "admin") {
            await supabase.auth.signOut();
            setErrorMsg(
              missingProfiles
                ? isUr
                  ? "Supabase میں public.profiles ٹیبل موجود نہیں ہے۔ ایڈمن رسائی کے لیے پہلے supabase/schema.sql کا profiles اور is_admin() حصہ چلائیں۔"
                  : "Table public.profiles was not found in Supabase. Run the profiles + is_admin() SQL in Supabase SQL Editor and set role = 'admin' for this account."
                : `Could not verify admin role: ${profileError.message}`
            );
            return;
          }
        }

        const verifiedRole: "admin" | "patient" =
          profile && profile.role === "admin" ? "admin" : "patient";

        if (loginRole === "admin" && verifiedRole !== "admin") {
          await supabase.auth.signOut();
          setErrorMsg(
            isUr
              ? "یہ اکاؤنٹ ایڈمن نہیں ہے۔ public.profiles میں اس صارف کا role = 'admin' سیٹ کریں۔"
              : "This account does not have role = 'admin' in public.profiles. Promote it in Supabase first."
          );
          return;
        }

        const meta = data.user.user_metadata || {};
        const nextUser = {
          id: data.user.id,
          name: String(
            profile?.full_name || meta.full_name || cleanEmail.split("@")[0] || "Clinic User"
          ),
          email: String(profile?.email || data.user.email || cleanEmail),
          phone: String(profile?.phone || meta.phone || ""),
          role: verifiedRole,
          age: typeof profile?.age === "number" ? profile.age : undefined,
          gender: profile?.gender ? String(profile.gender) : undefined,
          address: profile?.address ? String(profile.address) : undefined,
          bloodGroup: profile?.blood_group ? String(profile.blood_group) : undefined,
        };
        setAuthSession(data.session.access_token, nextUser);
        await refreshAppointments();
        showToast(
          isUr
            ? `${nextUser.name} کے طور پر Supabase میں سائن ان ہو گیا`
            : `Signed in to Supabase as ${nextUser.name}`
        );
        setActivePage("dashboard");
        return;
      }

      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: loginRole, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Sign in failed.");
        return;
      }
      setAuthSession(data.token, data.user);
      showToast(
        isUr ? `${data.user.name} کے طور پر لاگ ان ہو گیا` : `Signed in as ${data.user.name}`
      );
      setActivePage("dashboard");
    } catch {
      setErrorMsg("Unable to reach authentication server.");
    } finally {
      setLoading(false);
    }
  };

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/setup-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name || clinicSettings.doctorName,
          email: email || "admin@naveedclinic.pk",
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Admin setup failed.");
        setLoading(false);
        return;
      }
      await refreshServerConfig();
      setAuthSession(data.token, data.user);
      showToast(isUr ? "ایڈمن اکاؤنٹ سیٹ ہو گیا" : "Admin password configured.");
      setActivePage("dashboard");
    } catch {
      setErrorMsg("Connection error.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!name.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg(
        isUr
          ? "براہ کرم نام، موبائل نمبر اور پتہ درج کریں۔"
          : "Please fill in full name, mobile number, and address."
      );
      return;
    }
    const finalEmail =
      email.trim() || `${phone.replace(/[^\d]/g, "") || "patient"}@patient.naveedclinic.local`;
    setLoading(true);
    try {
      const supabase = getSupabaseClient(
        serverConfig.supabaseUrl,
        serverConfig.supabasePublishableKey
      );
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: finalEmail,
          password: password || "Patient@123",
          options: {
            data: {
              full_name: name.trim(),
              phone: phone.trim(),
              age: age ? Number(age) : undefined,
              gender,
              address: address.trim(),
              blood_group: bloodGroup,
            },
          },
        });
        if (error) {
          setErrorMsg(error.message);
          return;
        }
        if (data.session && data.user) {
          await supabase.from("profiles").upsert({
            id: data.user.id,
            full_name: name.trim(),
            email: finalEmail,
            phone: phone.trim(),
            role: "patient",
            age: age ? Number(age) : null,
            gender: gender || null,
            address: address.trim(),
            blood_group: bloodGroup || null,
          });
          setAuthSession(data.session.access_token, {
            id: data.user.id,
            name: name.trim(),
            email: finalEmail,
            phone: phone.trim(),
            role: "patient",
            age: age ? Number(age) : undefined,
            gender,
            address: address.trim(),
            bloodGroup,
            cnic,
            dob,
          });
          showToast(
            isUr ? "مریض اکاؤنٹ بن گیا!" : `Patient account created for ${name.trim()}!`
          );
          setActivePage("dashboard");
          return;
        }
        setAuthMode("patient-login");
        setInfoMsg(
          isUr
            ? "اکاؤنٹ بن گیا ہے۔ اگر ای میل تصدیق آن ہے تو ای میل چیک کر کے لاگ ان کریں۔"
            : "Account created! Please verify your email (if enabled in Supabase) and sign in."
        );
        return;
      }

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: finalEmail,
          phone: phone.trim(),
          password: password || "Patient@123",
          age: age ? Number(age) : undefined,
          gender,
          address: address.trim(),
          bloodGroup,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to create account.");
        return;
      }
      setAuthSession(data.token, { ...data.user, cnic, dob });
      showToast(
        isUr ? "مریض اکاؤنٹ بن گیا!" : `Patient account created for ${data.user.name}!`
      );
      setActivePage("dashboard");
    } catch {
      setErrorMsg("Connection error.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const supabase = getSupabaseClient(
        serverConfig.supabaseUrl,
        serverConfig.supabasePublishableKey
      );
      if (supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
        if (error) {
          setErrorMsg(error.message);
        } else {
          setInfoMsg(
            isUr
              ? "پاس ورڈ ری سیٹ لنک آپ کے ای میل پر بھیج دیا گیا ہے۔"
              : "Password reset link sent to your email address."
          );
        }
        return;
      }

      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Request failed.");
      } else {
        setInfoMsg(data.message);
      }
    } catch {
      setErrorMsg("Connection error.");
    } finally {
      setLoading(false);
    }
  };

  // Logged-in Profile Screen
  if (user && authMode === "profile") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div
          className="rounded-2xl border p-6 sm:p-8 space-y-6"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)", boxShadow: "var(--shadow-sm)" }}
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="h-14 w-14 rounded-2xl flex items-center justify-center text-white font-display font-bold text-xl"
                style={{ backgroundColor: "var(--primary)" }}
              >
                {user.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[var(--text)]">{user.name}</h1>
                <p className="text-sm text-[var(--text-muted)]">
                  ID: <span className="font-mono-num font-semibold" style={{ color: "var(--primary)" }}>{user.id}</span> ·{" "}
                  {user.role === "admin"
                    ? isUr
                      ? "ڈاکٹر نوید (اے ایم ڈاکٹر)"
                      : `${clinicSettings.doctorName} (${clinicSettings.doctorQualification})`
                    : isUr
                    ? "مریض"
                    : "Patient"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold hover:bg-[var(--danger-soft)]"
              style={{ borderColor: "var(--border)", color: "var(--danger)" }}
            >
              <LogOut className="h-4 w-4" />
              <span>{isUr ? "لاگ آؤٹ" : "Logout"}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl p-3.5 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
              <div className="text-xs text-[var(--text-muted)]">{isUr ? "ای میل" : "Email"}</div>
              <div className="font-medium text-[var(--text)] mt-0.5">{user.email}</div>
            </div>
            <div className="rounded-xl p-3.5 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
              <div className="text-xs text-[var(--text-muted)]">{isUr ? "فون" : "Phone"}</div>
              <div className="font-medium font-mono-num text-[var(--text)] mt-0.5">{user.phone || clinicSettings.phone}</div>
            </div>
            {user.address && (
              <div className="sm:col-span-2 rounded-xl p-3.5 border" style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}>
                <div className="text-xs text-[var(--text-muted)]">{isUr ? "پتہ" : "Address"}</div>
                <div className="font-medium text-[var(--text)] mt-0.5">{user.address}</div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActivePage("dashboard")}
              className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold theme-btn-primary"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>{isUr ? "ڈیش بورڈ کھولیں" : "Open Dashboard"}</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage("settings")}
              className="rounded-lg border px-4 py-2.5 text-sm font-semibold"
              style={{ borderColor: "var(--border)", color: "var(--text)" }}
            >
              {isUr ? "سیٹنگز" : "Settings"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // NEW PATIENT SIGNUP — Matching attached Blue-Sidebar Registration Mockup
  if (authMode === "signup") {
    return (
      <div className="min-h-[calc(100vh-140px)] flex flex-col lg:flex-row">
        {/* Left Blue Clinic Sidebar */}
        <aside
          className="lg:w-[270px] shrink-0 p-6 text-white flex flex-col justify-between gap-6"
          style={{
            background: "linear-gradient(180deg, #0b3c96 0%, #145fe0 65%, #0f4fc2 100%)",
          }}
        >
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-white p-0.5 overflow-hidden shrink-0">
                <ClinicLogo size="sm" />
              </div>
              <div className="leading-tight">
                <div className="font-display font-bold text-base tracking-tight">NAVEED CLINIC</div>
                <div className="text-[11px] tracking-[0.2em] text-blue-100">GUNJIAL</div>
              </div>
            </div>

            <nav className="space-y-1.5 text-sm">
              {[
                { label: isUr ? "ڈیش بورڈ" : "Dashboard", icon: <LayoutDashboard className="h-4 w-4" />, page: "dashboard" as const },
                { label: isUr ? "نیا مریض سائن اپ" : "New Patient Signup", icon: <UserPlus className="h-4 w-4" />, active: true },
                { label: isUr ? "اپائنٹمنٹس" : "Appointments", icon: <Calendar className="h-4 w-4" />, page: "queue" as const },
                { label: isUr ? "مریض ریکارڈ" : "Patients", icon: <Users className="h-4 w-4" />, page: "visit-history" as const },
                { label: isUr ? "ڈاکٹر پروفائل" : "Doctor Profile", icon: <Stethoscope className="h-4 w-4" />, page: "home" as const },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => item.page && setActivePage(item.page)}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 font-medium transition-colors text-start ${
                    item.active
                      ? "bg-white text-[#0b3c96] shadow-sm font-semibold"
                      : "text-blue-50/90 hover:bg-white/10"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="rounded-xl bg-white/12 backdrop-blur-sm p-4 space-y-2.5 text-xs">
            <div className="font-semibold text-sm">{isUr ? "مدد چاہیے؟" : "Need Help?"}</div>
            <p className="text-blue-100/90 leading-relaxed">
              {isUr
                ? "رجسٹریشن میں مدد کے لیے براہ راست ڈاکٹر نوید سے رابطہ کریں۔"
                : `For registration support, contact ${clinicSettings.doctorName} directly.`}
            </p>
            <div className="rounded-lg bg-white text-[#0b3c96] font-mono-num font-bold px-3 py-2 inline-flex items-center gap-2">
              <Phone className="h-3.5 w-3.5" />
              <span>{clinicSettings.phone}</span>
            </div>
            <div className="text-[11px] text-blue-100/80 pt-1">
              {clinicSettings.address} · {clinicSettings.timings}
            </div>
          </div>
        </aside>

        {/* Right Form Panel */}
        <div className="flex-1 p-4 sm:p-8 lg:p-10 flex items-start justify-center">
          <div className="w-full max-w-3xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--text-muted)]">
                  {isUr ? "ہوم › سائن اپ › مریض رجسٹریشن" : "Home › Signup › Registration"}
                </p>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)] mt-1">
                  {isUr ? "نیا مریض سائن اپ" : "New Patient Signup"}
                </h1>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {isUr
                    ? "نوید کلینک گنجیال کے لیے نیا مریض اکاؤنٹ بنائیں۔"
                    : "Create a new patient record for Naveed Clinic Gunjial. Please fill in the details below."}
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium shrink-0">
                <span className="inline-flex items-center gap-1 text-[var(--success)]">
                  <CheckCircle2 className="h-4 w-4" />
                  1. {isUr ? "کلینک" : "Clinic"}
                </span>
                <span className="text-[var(--border-strong)]">—</span>
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-semibold"
                  style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
                >
                  2. {isUr ? "تفصیلات" : "Details"}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleSignup}
              className="rounded-2xl border p-5 sm:p-7 space-y-5"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div className="flex items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-3">
                  <div
                    className="h-10 w-10 rounded-full flex items-center justify-center text-white"
                    style={{ backgroundColor: "var(--primary)" }}
                  >
                    <User className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-base text-[var(--text)]">
                      {isUr ? "مریض کی معلومات" : "Patient Information"}
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      {isUr ? "ستارے (*) والے خانے لازمی ہیں" : "All fields marked * are required"}
                    </p>
                  </div>
                </div>
                <span
                  className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold rounded-lg px-2.5 py-1"
                  style={{ backgroundColor: "var(--primary-soft)", color: "var(--primary)" }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{isUr ? "محفوظ اور نجی" : "Secure & Private"}</span>
                </span>
              </div>

              {errorMsg && (
                <div className="rounded-lg border p-3 text-xs font-medium" style={{ backgroundColor: "var(--danger-soft)", borderColor: "var(--danger)", color: "var(--danger)" }}>
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "پورا نام *" : "Full Name *"}</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Muhammad Ahmed"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "عمر *" : "Age *"}</span>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 28"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)] font-mono-num"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "موبائل نمبر *" : "Mobile Number *"}</span>
                  <div className="flex">
                    <span
                      className="inline-flex items-center px-3 rounded-s-lg border border-e-0 text-xs font-mono-num text-[var(--text-muted)]"
                      style={{ backgroundColor: "var(--surface-alt)", borderColor: "var(--border)" }}
                    >
                      +92
                    </span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="301 6773765"
                      className="w-full rounded-e-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)] font-mono-num"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </div>
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "جنس" : "Gender"}</span>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  >
                    <option value="">{isUr ? "جنس منتخب کریں" : "Select Gender"}</option>
                    <option value="Male">{isUr ? "مرد" : "Male"}</option>
                    <option value="Female">{isUr ? "خاتون" : "Female"}</option>
                  </select>
                </label>

                <label className="sm:col-span-2 block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "مکمل پتہ *" : "Complete Address *"}</span>
                  <textarea
                    rows={2}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Street, Mohalla, Village / Town, Tehsil"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "ای میل (لاگ ان کے لیے)" : "Email Address (for Login)"}</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "پاس ورڈ *" : "Password *"}</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "شناختی کارڈ (اختیاری)" : "CNIC (Optional)"}</span>
                  <input
                    type="text"
                    value={cnic}
                    onChange={(e) => setCnic(e.target.value)}
                    placeholder="38201-XXXXXXX-X"
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)] font-mono-num"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "تاریخ پیدائش (اختیاری)" : "Date of Birth (Optional)"}</span>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)] sm:col-span-2">
                  <span>{isUr ? "بلڈ گروپ (اختیاری)" : "Blood Group (Optional)"}</span>
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full rounded-lg border px-3 py-2.5 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  >
                    <option value="">{isUr ? "منتخب کریں" : "Select Blood Group"}</option>
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t" style={{ borderColor: "var(--border)" }}>
                <button
                  type="button"
                  onClick={() => setActivePage("home")}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-4 py-2.5 text-sm font-semibold"
                  style={{ borderColor: "var(--border)", color: "var(--text)" }}
                >
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                  <span>{isUr ? "واپس" : "Back"}</span>
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <span className="text-xs text-[var(--text-muted)] text-center">
                    {isUr ? "پہلے سے اکاؤنٹ ہے؟ " : "Already registered? "}
                    <button
                      type="button"
                      onClick={() => setAuthMode("patient-login")}
                      className="font-semibold hover:underline"
                      style={{ color: "var(--primary)" }}
                    >
                      {isUr ? "لاگ ان کریں" : "Login here"}
                    </button>
                  </span>
                  <button
                    type="submit"
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold theme-btn-primary disabled:opacity-60"
                  >
                    <span>{loading ? "..." : isUr ? "اکاؤنٹ بنائیں" : "Continue"}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // When Supabase is configured, always show the real Email + Password login form for Admins.
  const needsAdminSetup =
    !serverConfig.supabaseConfigured &&
    loginRole === "admin" &&
    !serverConfig.adminEnvConfigured &&
    !serverConfig.adminClaimed;

  return (
    <div
      className="min-h-[calc(100vh-140px)] px-4 sm:px-6 py-10 sm:py-14 flex items-center justify-center"
      style={{
        background: "linear-gradient(135deg, var(--surface-alt) 0%, var(--bg) 55%, var(--primary-soft) 100%)",
      }}
    >
      <div className="mx-auto w-full max-w-[1100px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Informational Healthcare Panel */}
        <div className="lg:col-span-6 space-y-6">
          <div
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold border"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              color: "var(--primary)",
            }}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{isUr ? "گنجیال میں قابل اعتماد صحت سہولیات" : "Trusted Healthcare in Gunjial"}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-[var(--text)] leading-[1.12]">
            {isUr ? (
              <>نوید کلینک گنجیال میں خوش آمدید</>
            ) : (
              <>
                Welcome to <br />
                <span style={{ color: "var(--primary)" }}>Naveed Clinic Gunjial</span>
              </>
            )}
          </h1>

          <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-md leading-relaxed">
            {isUr
              ? "اپنی اپائنٹمنٹس، لیب رپورٹس، نسخہ جات اور ٹوکن کی تفصیلات دیکھنے کے لیے لاگ ان کریں۔"
              : "Your health, our priority. Login to access appointments, reports, prescriptions and more."}
          </p>

          <div className="relative rounded-2xl overflow-hidden border shadow-md max-w-md" style={{ borderColor: "var(--border)" }}>
            <img
              src={sanitizeUrl(clinicSettings.doctorPhotoUrl, true) || DEFAULT_DOCTOR_PHOTO_URL}
              alt={clinicSettings.doctorName}
              referrerPolicy="no-referrer"
              className="w-full aspect-[16/10] object-cover object-[75%_18%]"
            />
            <div className="absolute bottom-3 start-3 end-3 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-4 py-3 flex items-center gap-3">
              <div
                className="h-9 w-9 rounded-full flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: "var(--primary)" }}
              >
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div>
                <div className="font-display font-bold text-sm text-[var(--text)]">
                  {isUr ? "ہمدردانہ طبی دیکھ بھال" : "Compassionate Care"}
                </div>
                <div className="text-xs text-[var(--text-muted)]">
                  {isUr ? "آپ اور آپ کے خاندان کے لیے" : "For You & Your Family"}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-md pt-1 text-xs">
            <div className="flex items-start gap-2">
              <Calendar className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
              <div>
                <div className="font-bold text-[var(--text)]">{isUr ? "آسان بکنگ" : "Easy Appointments"}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{isUr ? "فوری ٹوکن" : "Manage visits"}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
              <div>
                <div className="font-bold text-[var(--text)]">{isUr ? "ڈیجیٹل رپورٹس" : "Digital Reports"}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{isUr ? "ہر وقت دستیاب" : "Access anytime"}</div>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Lock className="h-4 w-4 shrink-0 mt-0.5" style={{ color: "var(--primary)" }} />
              <div>
                <div className="font-bold text-[var(--text)]">{isUr ? "محفوظ ڈیٹا" : "Secure & Private"}</div>
                <div className="text-[11px] text-[var(--text-muted)]">{isUr ? "مکمل حفاظت" : "Data protected"}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right White Login Card */}
        <div className="lg:col-span-6 flex justify-center lg:justify-end">
          <div
            className="w-full max-w-[440px] rounded-2xl border p-6 sm:p-8 space-y-5"
            style={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--border)",
              boxShadow: "var(--shadow-md)",
            }}
          >
            <div className="flex flex-col items-center text-center gap-2">
              <ClinicLogo size="md" />
              <div className="font-display font-bold text-lg text-[var(--text)]">
                {isUr ? clinicSettings.clinicNameUr : clinicSettings.clinicName}
              </div>
              <h2 className="font-display font-bold text-xl text-[var(--text)] pt-1">
                {authMode === "forgot"
                  ? isUr
                    ? "پاس ورڈ ری سیٹ کریں"
                    : "Reset Password"
                  : isUr
                  ? "خوش آمدید"
                  : "Welcome Back"}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {authMode === "forgot"
                  ? isUr
                    ? "اپنا ای میل ایڈریس درج کریں۔"
                    : "Enter your registered email to request a reset."
                  : isUr
                  ? "جاری رکھنے کے لیے اپنے اکاؤنٹ میں لاگ ان کریں"
                  : "Please login to your account to continue"}
              </p>
            </div>

            {authMode !== "forgot" && (
              <div
                className="grid grid-cols-2 p-1 rounded-xl gap-1"
                style={{ backgroundColor: "var(--surface-alt)" }}
              >
                <button
                  type="button"
                  onClick={() => setLoginRole("admin")}
                  className="inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: loginRole === "admin" ? "var(--primary)" : "transparent",
                    color: loginRole === "admin" ? "var(--primary-fg)" : "var(--text-muted)",
                  }}
                >
                  <Stethoscope className="h-3.5 w-3.5" />
                  <span>{isUr ? "ڈاکٹر نوید (ایڈمن)" : `${clinicSettings.doctorName} (Admin)`}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLoginRole("patient")}
                  className="inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition-colors"
                  style={{
                    backgroundColor: loginRole === "patient" ? "var(--primary)" : "transparent",
                    color: loginRole === "patient" ? "var(--primary-fg)" : "var(--text-muted)",
                  }}
                >
                  <User className="h-3.5 w-3.5" />
                  <span>{isUr ? "مریض" : "Patient"}</span>
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-lg border p-3 text-xs font-medium" style={{ backgroundColor: "var(--danger-soft)", borderColor: "var(--danger)", color: "var(--danger)" }}>
                {errorMsg}
              </div>
            )}
            {infoMsg && (
              <div className="rounded-lg border p-3 text-xs font-medium" style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)", color: "var(--primary)" }}>
                {infoMsg}
              </div>
            )}

            {authMode === "forgot" ? (
              <form onSubmit={handleForgot} className="space-y-4">
                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "ای میل ایڈریس" : "Email Address"}</span>
                  <div className="relative">
                    <Mail className="h-4 w-4 absolute top-3 start-3 text-[var(--text-subtle)]" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter your email"
                      className="w-full rounded-lg border ps-9 pe-3 py-2.5 text-sm font-normal text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </div>
                </label>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-lg py-2.5 text-sm font-semibold theme-btn-primary"
                >
                  {loading ? "..." : isUr ? "ری سیٹ لنک بھیجیں" : "Request Password Reset"}
                </button>
                <button
                  type="button"
                  onClick={() => setAuthMode("patient-login")}
                  className="w-full text-center text-xs font-semibold hover:underline"
                  style={{ color: "var(--primary)" }}
                >
                  {isUr ? "لاگ ان پر واپس جائیں" : "Back to Login"}
                </button>
              </form>
            ) : needsAdminSetup ? (
              <form onSubmit={handleSetupAdmin} className="space-y-3.5">
                <div className="rounded-lg border p-3 text-xs" style={{ backgroundColor: "var(--primary-soft)", borderColor: "var(--border)", color: "var(--primary)" }}>
                  <div className="font-semibold inline-flex items-center gap-1.5">
                    <KeyRound className="h-3.5 w-3.5" />
                    {isUr ? "پہلی بار ایڈمن سیٹ اپ" : "First-Time Admin Setup"}
                  </div>
                  <p className="mt-1 text-[var(--text-muted)]">
                    {isUr
                      ? "اس پری ویو ورک اسپیس کے لیے اپنا ایڈمن پاس ورڈ مقرر کریں۔"
                      : "Set your administrator password for this workspace, or use Quick Demo Access below."}
                  </p>
                </div>
                <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "ای میل" : "Admin Email"}</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@naveedclinic.pk"
                    className="w-full rounded-lg border px-3 py-2 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>
                <label className="block space-y-1 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "نیا پاس ورڈ" : "Choose Admin Password"}</span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-lg border px-3 py-2 text-sm font-normal text-[var(--text)]"
                    style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                  />
                </label>
                <button type="submit" disabled={loading} className="w-full rounded-lg py-2.5 text-sm font-semibold theme-btn-primary">
                  {loading ? "..." : isUr ? "ایڈمن رسائی فعال کریں" : "Claim Admin Access"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "ای میل ایڈریس" : "Email Address"}</span>
                  <div className="relative">
                    <Mail className="h-4 w-4 absolute top-3 start-3 text-[var(--text-subtle)]" />
                    <input
                      type="email"
                      required={loginRole === "patient"}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={loginRole === "admin" ? "admin@naveedclinic.pk" : "Enter your email"}
                      className="w-full rounded-lg border ps-9 pe-3 py-2.5 text-sm font-normal text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                  </div>
                </label>

                <label className="block space-y-1.5 text-xs font-semibold text-[var(--text)]">
                  <span>{isUr ? "پاس ورڈ" : "Password"}</span>
                  <div className="relative">
                    <Lock className="h-4 w-4 absolute top-3 start-3 text-[var(--text-subtle)]" />
                    <input
                      type={showPass ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border ps-9 pe-10 py-2.5 text-sm font-normal text-[var(--text)]"
                      style={{ backgroundColor: "var(--surface)", borderColor: "var(--border)" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((p) => !p)}
                      aria-label={showPass ? "Hide password" : "Show password"}
                      className="absolute top-2.5 end-2.5 p-1 text-[var(--text-subtle)] hover:text-[var(--text)]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </label>

                <div className="flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 text-[var(--text-muted)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded border-[var(--border)] accent-[var(--primary)]"
                    />
                    <span>{isUr ? "یاد رکھیں" : "Remember me"}</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setAuthMode("forgot")}
                    className="font-semibold hover:underline"
                    style={{ color: "var(--primary)" }}
                  >
                    {isUr ? "پاس ورڈ بھول گئے؟" : "Forgot Password?"}
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold theme-btn-primary disabled:opacity-60"
                >
                  <span>{loading ? "..." : isUr ? "لاگ ان کریں" : "Login"}</span>
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </button>
              </form>
            )}

            {/* Switch to Sign Up */}
            <div className="text-center text-xs text-[var(--text-muted)]">
              {isUr ? "اکاؤنٹ نہیں ہے؟ " : "Don't have an account? "}
              <button
                type="button"
                onClick={() => setAuthMode("signup")}
                className="font-semibold hover:underline"
                style={{ color: "var(--primary)" }}
              >
                {isUr ? "یہاں رجسٹر کریں" : "Register Here"}
              </button>
            </div>

            {/* Quick Demo Access */}
            {serverConfig.previewMode && (
              <div className="border-t pt-4 space-y-2.5" style={{ borderColor: "var(--border)" }}>
                <div className="text-center text-[11px] font-medium text-[var(--text-subtle)]">
                  {isUr ? "فوری ڈیمو رسائی" : "Quick Demo Access"}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={loginDemoPatient}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-[var(--primary-soft)] transition-colors"
                    style={{
                      backgroundColor: "var(--surface-alt)",
                      borderColor: "var(--border)",
                      color: "var(--primary)",
                    }}
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>{isUr ? "یوزر ڈیش بورڈ" : "User Dashboard"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={loginDemoAdmin}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-[var(--primary-soft)] transition-colors"
                    style={{
                      backgroundColor: "var(--surface-alt)",
                      borderColor: "var(--border)",
                      color: "var(--primary)",
                    }}
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    <span>{isUr ? "ایڈمن ڈیش بورڈ" : "Admin Dashboard"}</span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-center gap-4 pt-1 text-[11px] text-[var(--text-subtle)]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                Gunjial
              </span>
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Phone className="h-3.5 w-3.5" />
                {clinicSettings.phone}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
