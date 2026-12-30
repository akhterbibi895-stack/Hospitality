import express, { Request, Response, NextFunction } from "express";
import dotenv from "dotenv";
import crypto from "crypto";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config({ path: ".env.local", override: true });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

app.use(express.json({ limit: "2mb" }));

// Shared Gemini client using server-side environment variable
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

// Supabase public config presence (never leaks service keys)
const SUPABASE_URL = (
  process.env.VITE_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  ""
).trim();
const SUPABASE_PUBLISHABLE_KEY = (
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  ""
).trim();
const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);
const previewMode = process.env.SUPABASE_AUTH_ENABLED !== "true";

// In-memory preview auth store (used strictly when Supabase is not connected)
// Uses scrypt password hashing + random ephemeral signing secret — zero hardcoded credentials.
const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
const ADMIN_PASSCODE_ENV = (process.env.ADMIN_PASSCODE || "").trim();

interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "patient";
  age?: number;
  gender?: string;
  address?: string;
  bloodGroup?: string;
  passwordHash?: string;
  passwordSalt?: string;
}

interface SessionRecord {
  userId: string;
  role: "admin" | "patient";
  expiresAt: number;
}

const usersByEmail = new Map<string, AuthUser>();
const sessions = new Map<string, SessionRecord>();
let claimedAdminHash: string | null = null;
let claimedAdminSalt: string | null = null;
let adminProfile: AuthUser = {
  id: "ADMIN-001",
  name: "Dr. Naveed",
  email: "admin@naveedclinic.local",
  phone: "",
  role: "admin",
};

// Seed one clearly labeled demo patient record for instant preview access (no hardcoded login password)
const demoPatient: AuthUser = {
  id: "NV-10241",
  name: "Ali Raza",
  email: "ali.raza@demo.local",
  phone: "0301 2345678",
  role: "patient",
  age: 28,
  gender: "Male",
  address: "Mohalla Khas, Gunjial",
  bloodGroup: "B+",
};
usersByEmail.set(demoPatient.email, demoPatient);

function hashPassword(password: string, saltHex?: string): { hash: string; salt: string } {
  const salt = saltHex || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, "hex");
  if (candidate.length !== stored.length) return false;
  return crypto.timingSafeEqual(candidate, stored);
}

function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueToken(user: AuthUser): string {
  const raw = crypto.randomBytes(32).toString("hex");
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(raw)
    .digest("hex");
  const token = `${raw}.${sig}`;
  sessions.set(token, {
    userId: user.id,
    role: user.role,
    expiresAt: Date.now() + 1000 * 60 * 60 * 12,
  });
  return token;
}

function sanitizeUser(user: AuthUser) {
  const { passwordHash: _ph, passwordSalt: _ps, ...safe } = user;
  return safe;
}

function findUserById(userId: string): AuthUser | null {
  if (userId === adminProfile.id) return adminProfile;
  for (const user of usersByEmail.values()) {
    if (user.id === userId) return user;
  }
  return null;
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  return header.slice(7).trim();
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (token) sessions.delete(token);
    res.status(401).json({ error: "Session expired" });
    return;
  }
  next();
}

// ---------- Health & Config ----------

app.get("/api/config/status", (_req: Request, res: Response) => {
  const ai = getGeminiClient();
  res.json({
    geminiConfigured: Boolean(ai),
    supabaseConfigured,
    supabaseUrl: supabaseConfigured ? SUPABASE_URL : "",
    supabasePublishableKey: supabaseConfigured ? SUPABASE_PUBLISHABLE_KEY : "",
    adminEnvConfigured: Boolean(ADMIN_PASSCODE_ENV),
    adminClaimed: Boolean(claimedAdminHash),
    previewMode,
  });
});

// ---------- Preview Auth Endpoints (used when Supabase Auth is not enabled) ----------

app.get("/api/auth/status", (_req: Request, res: Response) => {
  res.json({
    previewMode,
    adminEnvConfigured: Boolean(ADMIN_PASSCODE_ENV),
    adminClaimed: Boolean(claimedAdminHash),
  });
});

app.post("/api/auth/setup-admin", (req: Request, res: Response) => {
  if (ADMIN_PASSCODE_ENV) {
    res.status(403).json({ error: "Admin passcode is managed via server environment variables." });
    return;
  }
  if (claimedAdminHash) {
    res.status(409).json({ error: "Admin password has already been claimed. Please sign in." });
    return;
  }
  const name = String(req.body?.name || "Dr. Naveed").trim().slice(0, 80);
  const email = String(req.body?.email || "admin@naveedclinic.local").trim().toLowerCase().slice(0, 120);
  const password = String(req.body?.password || "");
  if (password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters long." });
    return;
  }
  const { hash, salt } = hashPassword(password);
  claimedAdminHash = hash;
  claimedAdminSalt = salt;
  adminProfile = {
    ...adminProfile,
    name: name || "Dr. Naveed",
    email: email || "admin@naveedclinic.local",
  };
  const token = issueToken(adminProfile);
  res.status(201).json({ token, user: sanitizeUser(adminProfile) });
});

app.post("/api/auth/signup", (req: Request, res: Response) => {
  const name = String(req.body?.name || "").trim().slice(0, 100);
  const email = String(req.body?.email || "").trim().toLowerCase().slice(0, 120);
  const phone = String(req.body?.phone || "").trim().slice(0, 30);
  const password = String(req.body?.password || "");
  const ageRaw = Number(req.body?.age);
  const age = Number.isFinite(ageRaw) && ageRaw > 0 && ageRaw < 130 ? ageRaw : undefined;
  const gender = String(req.body?.gender || "").trim().slice(0, 30);
  const address = String(req.body?.address || "").trim().slice(0, 250);
  const bloodGroup = String(req.body?.bloodGroup || "").trim().slice(0, 10);

  if (!name || !email || !email.includes("@")) {
    res.status(400).json({ error: "Please enter a valid name and email address." });
    return;
  }
  if (!phone || phone.length < 7) {
    res.status(400).json({ error: "Please enter a valid phone number." });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "Password must be at least 6 characters." });
    return;
  }
  if (usersByEmail.has(email)) {
    res.status(409).json({ error: "An account with this email already exists." });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const patientId = `NC-${Math.floor(2100 + Math.random() * 7800)}`;
  const user: AuthUser = {
    id: patientId,
    name,
    email,
    phone,
    role: "patient",
    age,
    gender: gender || undefined,
    address: address || undefined,
    bloodGroup: bloodGroup || undefined,
    passwordHash: hash,
    passwordSalt: salt,
  };
  usersByEmail.set(email, user);
  const token = issueToken(user);
  res.status(201).json({ token, user: sanitizeUser(user) });
});

app.post("/api/auth/login", (req: Request, res: Response) => {
  const role = req.body?.role === "admin" ? "admin" : "patient";
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");

  if (role === "admin") {
    if (!password) {
      res.status(400).json({ error: "Please enter the admin password." });
      return;
    }
    if (ADMIN_PASSCODE_ENV) {
      if (!safeEqualString(password, ADMIN_PASSCODE_ENV)) {
        res.status(401).json({ error: "Invalid admin credentials." });
        return;
      }
      const token = issueToken(adminProfile);
      res.json({ token, user: sanitizeUser(adminProfile) });
      return;
    }
    if (!claimedAdminHash || !claimedAdminSalt) {
      res.status(409).json({
        error: "Admin password not configured yet. Please complete first-time admin setup.",
        needsSetup: true,
      });
      return;
    }
    if (!verifyPassword(password, claimedAdminSalt, claimedAdminHash)) {
      res.status(401).json({ error: "Invalid admin credentials." });
      return;
    }
    const token = issueToken(adminProfile);
    res.json({ token, user: sanitizeUser(adminProfile) });
    return;
  }

  // Patient login
  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }
  const user = usersByEmail.get(email);
  if (!user || !user.passwordHash || !user.passwordSalt) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }
  if (!verifyPassword(password, user.passwordSalt, user.passwordHash)) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }
  const token = issueToken(user);
  res.json({ token, user: sanitizeUser(user) });
});

app.post("/api/auth/demo-patient", (_req: Request, res: Response) => {
  if (!previewMode) {
    res.status(403).json({ error: "Demo preview login is disabled when Supabase Auth is enabled." });
    return;
  }
  const token = issueToken(demoPatient);
  res.json({ token, user: sanitizeUser(demoPatient) });
});

app.post("/api/auth/demo-admin", (_req: Request, res: Response) => {
  if (!previewMode || ADMIN_PASSCODE_ENV) {
    res.status(403).json({
      error: "Demo admin preview login is disabled when Supabase Auth or ADMIN_PASSCODE is configured.",
    });
    return;
  }
  const previewAdmin: AuthUser = {
    ...adminProfile,
    email: "admin@naveedclinic.pk",
    phone: "0301 6773765",
  };
  const token = issueToken(previewAdmin);
  res.json({ token, user: sanitizeUser(previewAdmin) });
});

app.post("/api/auth/forgot-password", (req: Request, res: Response) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    res.status(400).json({ error: "Please provide a valid email address." });
    return;
  }
  res.json({
    ok: true,
    previewMode: !supabaseConfigured,
    message: supabaseConfigured
      ? "Use Supabase email reset flow on the client to receive a password reset link."
      : "In preview mode, email delivery is not connected. Connect Supabase Auth for live password reset emails, or register a new preview account.",
  });
});

app.get("/api/auth/me", requireAuth, (req: Request, res: Response) => {
  const token = extractBearer(req)!;
  const session = sessions.get(token);
  const user = session ? findUserById(session.userId) : null;
  if (!user) {
    res.status(401).json({ error: "User not found" });
    return;
  }
  res.json({ user: sanitizeUser(user) });
});

app.post("/api/auth/logout", (req: Request, res: Response) => {
  const token = extractBearer(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// ---------- Gemini AI Symptom Check Endpoint ----------

const DISCLAIMER_EN =
  "AI guidance is for general information and cannot replace a qualified doctor.";
const DISCLAIMER_UR =
  "اے آئی کی رہنمائی عمومی معلومات کے لیے ہے اور مستند ڈاکٹر کا متبادل نہیں ہے۔";

app.post("/api/ai/symptom-check", async (req: Request, res: Response) => {
  const symptoms = String(req.body?.symptoms || "").trim();
  const language = req.body?.language === "ur" ? "ur" : "en";
  const age = req.body?.age ? String(req.body.age).trim().slice(0, 10) : "";
  const duration = req.body?.duration ? String(req.body.duration).trim().slice(0, 80) : "";

  if (symptoms.length < 4) {
    res.status(400).json({
      error:
        language === "ur"
          ? "براہ کرم اپنی علامات کی مختصر تفصیل لکھیں۔"
          : "Please enter a brief description of your symptoms.",
    });
    return;
  }

  if (symptoms.length > 2000) {
    res.status(400).json({
      error:
        language === "ur"
          ? "علامات کی تفصیل 2000 حروف سے کم ہونی چاہیے۔"
          : "Symptom description must be under 2,000 characters.",
    });
    return;
  }

  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        language === "ur"
          ? "اے آئی سروس فی الحال دستیاب نہیں ہے۔ براہ کرم سرور پر GEMINI_API_KEY ترتیب دیں یا براہ راست کلینک سے رابطہ کریں۔"
          : "The AI Symptom Check service is currently unavailable because GEMINI_API_KEY is not configured. Please contact the clinic directly.",
      code: "AI_UNAVAILABLE",
      disclaimerEn: DISCLAIMER_EN,
      disclaimerUr: DISCLAIMER_UR,
    });
    return;
  }

  const systemInstruction = `You are ClinicMate AI, a careful general health information assistant for Naveed Clinic Gunjial.
Respond strictly in ${language === "ur" ? "clear, natural Urdu (with proper Urdu script)" : "clear, simple English"}.
MANDATORY SAFETY RULES:
1. NEVER provide a definitive medical diagnosis.
2. NEVER prescribe medicines, dosages, or specific drug names.
3. Offer calm, general health guidance and self-care comfort tips (hydration, rest, monitoring temperature/symptoms, etc.).
4. Recommend the appropriate level of care:
   - "self_care" (mild, monitor at home and consult clinic if worsening)
   - "clinic_visit" (schedule an appointment at Naveed Clinic Gunjial soon)
   - "urgent_emergency" (seek immediate emergency hospital care right away — use whenever chest pain, difficulty breathing, severe bleeding, sudden weakness/confusion, stroke signs, severe allergic reaction, high persistent fever with stiff neck, or infant distress is mentioned).
5. Always list specific warning signs that require immediate medical attention.`;

  const userPrompt = [
    `Patient language: ${language === "ur" ? "Urdu" : "English"}`,
    age ? `Age: ${age}` : "",
    duration ? `Duration: ${duration}` : "",
    `Reported symptoms: ${symptoms}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: userPrompt,
      system_instruction: systemInstruction,
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            careLevel: {
              type: "string",
              enum: ["self_care", "clinic_visit", "urgent_emergency"],
              description: "Suggested level of medical care.",
            },
            careLevelTitle: {
              type: "string",
              description: "Short headline describing recommended care level.",
            },
            summary: {
              type: "string",
              description: "Calm overview of general health guidance without diagnosing.",
            },
            generalGuidance: {
              type: "array",
              items: { type: "string" },
              description: "3 to 5 safe general care and monitoring tips (no medicine prescriptions).",
            },
            warningSigns: {
              type: "array",
              items: { type: "string" },
              description: "Warning signs requiring immediate emergency medical attention.",
            },
            whenToVisitClinic: {
              type: "string",
              description: "Guidance on when to book an appointment at Naveed Clinic Gunjial.",
            },
          },
          required: [
            "careLevel",
            "careLevelTitle",
            "summary",
            "generalGuidance",
            "warningSigns",
            "whenToVisitClinic",
          ],
        },
      },
    });

    const rawText = interaction.output_text?.trim() || "";
    if (!rawText) {
      throw new Error("Empty response from AI model.");
    }
    const parsed = JSON.parse(rawText);
    res.json({
      result: parsed,
      disclaimerEn: DISCLAIMER_EN,
      disclaimerUr: DISCLAIMER_UR,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown AI error";
    console.error("Symptom check error:", message);
    const isQuota = message.includes("429") || message.includes("RESOURCE_EXHAUSTED");
    const isAuth = message.includes("401") || message.includes("403") || message.includes("API_KEY_INVALID");
    res.status(isQuota ? 429 : isAuth ? 503 : 502).json({
      error:
        language === "ur"
          ? isQuota
            ? "اے آئی کوٹہ عارضی طور پر ختم ہو گیا ہے۔ براہ کرم تھوڑی دیر بعد کوشش کریں۔"
            : "اے آئی رہنمائی حاصل کرتے وقت خرابی آئی۔ براہ کرم دوبارہ کوشش کریں یا کلینک سے رابطہ کریں۔"
          : isQuota
          ? "AI request quota is temporarily reached. Please try again shortly."
          : "Unable to generate AI guidance right now. Please try again or contact the clinic directly.",
      code: isQuota ? "QUOTA_EXCEEDED" : isAuth ? "AUTH_ERROR" : "AI_ERROR",
      disclaimerEn: DISCLAIMER_EN,
      disclaimerUr: DISCLAIMER_UR,
    });
  }
});

// Unknown API route handler
app.all("/api/*", (_req: Request, res: Response) => {
  res.status(404).json({ error: "API endpoint not found" });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Naveed Clinic Gunjial server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
