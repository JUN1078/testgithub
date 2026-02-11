export function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function classifyLoad(activeCalories, trainingLoad) {
  const score = Number(activeCalories || 0) + Number(trainingLoad || 0) * 5;
  if (score >= 1200) return "high";
  if (score >= 650) return "moderate";
  return "easy";
}

