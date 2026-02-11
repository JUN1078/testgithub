import test from "node:test";
import assert from "node:assert/strict";
import { computeDailyNeeds } from "../src/engine/energyEngine.js";

test("computeDailyNeeds returns sensible targets", () => {
  const result = computeDailyNeeds({
    user: { mode: "maintenance", weightKg: 70 },
    inbody: { bmr: 1500, leanMassKg: 55 },
    corosEntries: [{ activeCalories: 800, trainingLoad: 140, recoveryStatus: "low", restingHr: 61 }],
    intakeCalories: 2100,
    baselineRestingHr: 55,
    consecutiveHardDays: 2
  });

  assert.ok(result.targetCalories > 2000);
  assert.equal(result.loadClass, "high");
  assert.ok(result.macroTargets.proteinMin > 0);
  assert.ok(result.coaching.length >= 2);
});

