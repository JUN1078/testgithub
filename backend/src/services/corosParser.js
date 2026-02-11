import { clamp, toNumber } from "../utils/validation.js";

function readMetric(text, label, fallback = 0) {
  const pattern = new RegExp(`${label}\\s*[:=-]?\\s*(\\d+(\\.\\d+)?)`, "i");
  const match = text.match(pattern);
  return match ? toNumber(match[1], fallback) : fallback;
}

export function parseCorosText(rawText) {
  const text = rawText || "";
  const activeCalories = clamp(readMetric(text, "Active Calories", 0), 100, 5000);
  const trainingLoad = clamp(readMetric(text, "Training Load", 0), 0, 300);
  const avgHr = clamp(readMetric(text, "Avg HR", 0), 30, 220);
  const maxHr = clamp(readMetric(text, "Max HR", 0), 30, 230);
  const restingHr = clamp(readMetric(text, "Resting HR", 0), 30, 120);
  const sleepHours = clamp(readMetric(text, "Sleep", 0), 0, 14);

  let recoveryStatus = "unknown";
  if (/recovery\s*[:=-]?\s*(good|high|excellent)/i.test(text)) recoveryStatus = "good";
  if (/recovery\s*[:=-]?\s*(low|poor)/i.test(text)) recoveryStatus = "low";

  const confidence = activeCalories > 0 ? 0.88 : 0.4;

  return {
    activeCalories,
    trainingLoad,
    avgHr,
    maxHr,
    restingHr,
    sleepHours,
    recoveryStatus,
    confidence
  };
}

