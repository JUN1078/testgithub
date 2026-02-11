import express from "express";
import cors from "cors";
import multer from "multer";
import { config } from "./config.js";
import {
  addCorosRecord,
  addFoodLog,
  db,
  getCorosForDate,
  getFoodLogsForDate,
  getLastDaysCoros,
  getLatestInbody,
  getUser,
  upsertInbody
} from "./store.js";
import { parseFoodInput } from "./services/foodParser.js";
import { parseInbodyText } from "./services/inbodyParser.js";
import { parseCorosText } from "./services/corosParser.js";
import { computeDailyNeeds } from "./engine/energyEngine.js";
import { reasoningSummary } from "./services/aiClient.js";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json({ limit: "5mb" }));

app.get("/health", (req, res) => {
  res.json({ ok: true, service: "fuelai-backend" });
});

app.post("/auth/login", (req, res) => {
  const { email } = req.body || {};
  const user = db.users.find((u) => !email || u.email === email) || db.users[0];
  res.json({
    token: "demo-token",
    user
  });
});

app.post("/food/log", (req, res) => {
  const { userId = "demo-user", inputType = "text", text = "", calories, macros } = req.body || {};
  const parsed = parseFoodInput({ inputType, text });

  const record = addFoodLog(userId, {
    inputType,
    rawText: text,
    calories: Number.isFinite(Number(calories)) ? Number(calories) : parsed.calories,
    macros: macros || parsed.macros,
    confidence: parsed.confidence,
    notes: parsed.notes
  });

  res.status(201).json({ record });
});

app.post("/inbody/upload", upload.single("file"), (req, res) => {
  const userId = req.body?.userId || "demo-user";
  const rawText = req.body?.rawText || "";
  const parsed = parseInbodyText(rawText);

  const record = upsertInbody(userId, {
    source: req.file ? "upload" : "manual",
    filename: req.file?.originalname || null,
    ...parsed
  });

  res.status(201).json({ record });
});

app.post("/coros/upload", upload.single("file"), (req, res) => {
  const userId = req.body?.userId || "demo-user";
  const rawText = req.body?.rawText || "";
  const parsed = parseCorosText(rawText);

  const record = addCorosRecord(userId, {
    source: req.file ? "screenshot" : "manual",
    filename: req.file?.originalname || null,
    ...parsed
  });

  res.status(201).json({ record });
});

app.get("/daily/needs", async (req, res) => {
  const userId = req.query.userId || "demo-user";
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  const user = getUser(userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  const inbody = getLatestInbody(userId);
  const coros = getCorosForDate(userId, date);
  const intakeLogs = getFoodLogsForDate(userId, date);
  const intakeCalories = intakeLogs.reduce((sum, l) => sum + (l.calories || 0), 0);
  const recentCoros = getLastDaysCoros(userId, 3);
  const consecutiveHardDays = recentCoros.filter((c) => c.trainingLoad >= 120).length;

  const computed = computeDailyNeeds({
    user,
    inbody,
    corosEntries: coros,
    intakeCalories,
    consecutiveHardDays
  });

  const aiSummary = await reasoningSummary({
    targetCalories: computed.targetCalories,
    activeCalories: computed.components.activeCalories,
    bmr: computed.components.bmr,
    loadClass: computed.loadClass,
    recoveryStatus: coros[coros.length - 1]?.recoveryStatus
  });

  res.json({
    date,
    userId,
    ...computed,
    aiSummary
  });
});

app.get("/weekly/summary", (req, res) => {
  const userId = req.query.userId || "demo-user";
  const days = [...Array(7)].map((_, idx) => {
    const d = new Date(Date.now() - idx * 24 * 60 * 60 * 1000);
    const date = d.toISOString().slice(0, 10);
    const intake = getFoodLogsForDate(userId, date).reduce((sum, r) => sum + (r.calories || 0), 0);
    const burn = getCorosForDate(userId, date).reduce((sum, r) => sum + (r.activeCalories || 0), 0);
    return { date, intakeCalories: intake, activeCalories: burn };
  });

  res.json({
    userId,
    days: days.reverse()
  });
});

app.listen(config.port, () => {
  console.log(`FuelAI backend listening on http://localhost:${config.port}`);
});

