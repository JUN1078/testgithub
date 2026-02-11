export async function reasoningSummary(context) {
  const {
    targetCalories,
    activeCalories,
    bmr,
    loadClass,
    recoveryStatus
  } = context;

  const recoveryPhrase = recoveryStatus && recoveryStatus !== "unknown"
    ? `Recovery status is ${recoveryStatus}.`
    : "Recovery status is unavailable.";

  return `You burned about ${activeCalories} active kcal today. With BMR ${bmr} kcal and ${loadClass} load, target intake is ${targetCalories} kcal. ${recoveryPhrase}`;
}

