import { clamp, toNumber } from "../utils/validation.js";

function readMetric(text, label, fallback = 0) {
  const pattern = new RegExp(`${label}\\s*[:=-]?\\s*(\\d+(\\.\\d+)?)`, "i");
  const match = text.match(pattern);
  return match ? toNumber(match[1], fallback) : fallback;
}

export function parseInbodyText(rawText) {
  const text = rawText || "";
  const bmr = clamp(readMetric(text, "BMR", 0), 900, 3500);
  const weightKg = clamp(readMetric(text, "Weight", 70), 30, 250);
  const smm = clamp(readMetric(text, "SMM", 0), 10, 80);
  const pbf = clamp(readMetric(text, "PBF", 0), 3, 60);
  const leanMassKg =
    clamp(readMetric(text, "Lean Mass", 0), 0, 200) || Math.round(weightKg * (1 - pbf / 100));

  const confidence = bmr > 0 ? 0.9 : 0.45;
  return {
    bmr,
    weightKg,
    smm,
    pbf,
    leanMassKg,
    confidence
  };
}

