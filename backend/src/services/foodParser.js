import { clamp, toNumber } from "../utils/validation.js";

const commonFoods = [
  { key: "rice", calories: 205, protein: 4, carbs: 45, fat: 0.4 },
  { key: "chicken breast", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { key: "banana", calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { key: "egg", calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { key: "oats", calories: 150, protein: 5, carbs: 27, fat: 3 },
  { key: "salmon", calories: 208, protein: 20, carbs: 0, fat: 13 }
];

function parseQuantity(text) {
  const match = text.match(/(\d+(\.\d+)?)\s?(x|serving|servings|cup|cups|plate|plates)?/i);
  return match ? clamp(toNumber(match[1], 1), 0.25, 8) : 1;
}

export function parseFoodInput({ inputType, text }) {
  if (!text) {
    return {
      calories: 0,
      macros: { protein: 0, carbs: 0, fat: 0 },
      confidence: 0.2,
      notes: "No parsable input text provided."
    };
  }

  const lower = text.toLowerCase();
  const quantity = parseQuantity(lower);
  const matched = commonFoods.filter((f) => lower.includes(f.key));

  if (!matched.length) {
    const base = inputType === "photo" ? 450 : inputType === "voice" ? 520 : 500;
    return {
      calories: base,
      macros: { protein: 20, carbs: 60, fat: 15 },
      confidence: 0.45,
      notes: "Estimated using generic meal profile."
    };
  }

  const totals = matched.reduce(
    (acc, item) => {
      acc.calories += item.calories;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fat += item.fat;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return {
    calories: Math.round(totals.calories * quantity),
    macros: {
      protein: Math.round(totals.protein * quantity),
      carbs: Math.round(totals.carbs * quantity),
      fat: Math.round(totals.fat * quantity)
    },
    confidence: 0.78,
    notes: "Estimated from recognized food items."
  };
}

