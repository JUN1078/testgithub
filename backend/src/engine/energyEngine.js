import { classifyLoad } from "../utils/validation.js";

function modeAdjustment(mode, loadClass) {
  switch (mode) {
    case "fat_loss":
      return -300;
    case "muscle_gain":
      return 250;
    case "endurance":
      return loadClass === "high" ? 250 : 120;
    case "race_prep":
      return loadClass === "high" ? 320 : 140;
    case "maintenance":
    default:
      return 0;
  }
}

function recoveryAdjustment({ recoveryStatus, restingHr, baselineRestingHr, consecutiveHardDays }) {
  let modifier = 0;
  if (recoveryStatus === "low") modifier += 120;
  if (baselineRestingHr && restingHr && restingHr >= baselineRestingHr + 6) modifier += 80;
  if (consecutiveHardDays >= 2) modifier += 150;
  if (recoveryStatus === "good") modifier -= 40;
  return modifier;
}

function neatAdjustment(loadClass) {
  if (loadClass === "high") return 420;
  if (loadClass === "moderate") return 320;
  return 240;
}

export function computeDailyNeeds({
  user,
  inbody,
  corosEntries,
  intakeCalories,
  baselineRestingHr = 55,
  consecutiveHardDays = 0
}) {
  const bmr = inbody?.bmr || 1500;
  const leanMassKg = inbody?.leanMassKg || Math.round((user?.weightKg || 70) * 0.78);
  const totalActiveCalories = corosEntries.reduce((sum, e) => sum + (e.activeCalories || 0), 0);
  const totalTrainingLoad = corosEntries.reduce((sum, e) => sum + (e.trainingLoad || 0), 0);
  const latestCoros = corosEntries[corosEntries.length - 1] || {};
  const loadClass = classifyLoad(totalActiveCalories, totalTrainingLoad);

  const neat = neatAdjustment(loadClass);
  const recoveryMod = recoveryAdjustment({
    recoveryStatus: latestCoros.recoveryStatus,
    restingHr: latestCoros.restingHr,
    baselineRestingHr,
    consecutiveHardDays
  });
  const modeMod = modeAdjustment(user?.mode || "maintenance", loadClass);

  const targetCalories = Math.round(bmr + totalActiveCalories + neat + recoveryMod + modeMod);
  const delta = intakeCalories - targetCalories;

  const proteinMin = Math.round(1.6 * leanMassKg);
  const proteinMax = Math.round(2.2 * leanMassKg);
  const proteinTarget = Math.round((proteinMin + proteinMax) / 2);
  const carbsPerKg = loadClass === "high" ? 6 : loadClass === "moderate" ? 4.5 : 3.2;
  const carbsTarget = Math.round((user?.weightKg || 70) * carbsPerKg);
  const proteinCalories = proteinTarget * 4;
  const carbCalories = carbsTarget * 4;
  const fatTarget = Math.max(40, Math.round((targetCalories - proteinCalories - carbCalories) / 9));

  const fuelingScore = Math.max(0, Math.round(100 - (Math.abs(delta) / Math.max(1, targetCalories)) * 100));

  const coaching = buildCoaching({ targetCalories, delta, loadClass, latestCoros, proteinMin, proteinMax });

  return {
    targetCalories,
    intakeCalories,
    delta,
    loadClass,
    components: {
      bmr,
      activeCalories: totalActiveCalories,
      neat,
      recoveryModifier: recoveryMod,
      modeModifier: modeMod
    },
    macroTargets: {
      proteinMin,
      proteinMax,
      proteinTarget,
      carbsTarget,
      fatTarget
    },
    fuelingScore,
    coaching
  };
}

function buildCoaching({ targetCalories, delta, loadClass, latestCoros, proteinMin, proteinMax }) {
  const messages = [];
  messages.push(`Today your target intake is ${targetCalories} kcal based on BMR, activity, and recovery context.`);

  if (loadClass === "high") {
    messages.push("High training load detected. Prioritize carbohydrate intake for recovery.");
  }

  if (latestCoros.recoveryStatus === "low") {
    messages.push("Recovery is low. Consider increasing evening carbs by about 10%.");
  }

  if (delta < -350) {
    messages.push("Current deficit appears aggressive for training demands. Increase intake to reduce under-fueling risk.");
  } else if (delta > 350) {
    messages.push("Current intake exceeds target materially. Review portions if fat-loss or maintenance is the goal.");
  }

  messages.push(`Protein guidance: ${proteinMin}-${proteinMax} g/day from lean-mass-based targeting.`);
  return messages;
}

