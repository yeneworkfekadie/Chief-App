// Convert a measurement string between 'us' and 'metric' systems.
// Handles volume (cup/tbsp/tsp/fl oz/pint/quart/gallon <-> ml)
// and weight (oz/lb <-> g/kg). Unrecognized units pass through unchanged.

const VOLUME_TO_ML = {
  'tsp': 5,
  'teaspoon': 5,
  'teaspoons': 5,
  'tbsp': 15,
  'tablespoon': 15,
  'tablespoons': 15,
  'cup': 240,
  'cups': 240,
  'fl oz': 30,
  'fluid ounce': 30,
  'fluid ounces': 30,
  'pint': 475,
  'pints': 475,
  'quart': 950,
  'quarts': 950,
  'gallon': 3785,
  'gallons': 3785,
};

const WEIGHT_TO_G = {
  'oz': 28,
  'ounce': 28,
  'ounces': 28,
  'lb': 454,
  'lbs': 454,
  'pound': 454,
  'pounds': 454,
};

function roundNice(value, isMetric) {
  if (value >= 100) return String(Math.round(value / 5) * 5);
  if (value >= 10) return String(Math.round(value));
  const rounded = Math.round(value * 10) / 10;
  return String(rounded);
}

function mlToUs(ml) {
  if (ml >= 3000) return `${roundNice(ml / 3785, false)} gallon`;
  if (ml >= 800) return `${roundNice(ml / 950, false)} quart`;
  if (ml >= 350) return `${roundNice(ml / 475, false)} pint`;
  if (ml >= 180) return `${roundNice(ml / 240, false)} cup`;
  if (ml >= 45) return `${roundNice(ml / 15, false)} tbsp`;
  if (ml >= 8) return `${roundNice(ml / 5, false)} tsp`;
  return `${roundNice(ml, false)} ml`;
}

export function convertMeasure(measure, system) {
  if (!measure || system === 'us') return measure || '';

  const text = measure.trim();
  const match = text.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (!match) return text;

  const value = parseFloat(match[1]);
  const rest = match[2].trim();
  const unit = rest.toLowerCase();

  if (VOLUME_TO_ML[unit] !== undefined) {
    const ml = value * VOLUME_TO_ML[unit];
    return `${roundNice(ml, true)} ml`;
  }

  if (WEIGHT_TO_G[unit] !== undefined) {
    const g = value * WEIGHT_TO_G[unit];
    if (g >= 1000) return `${roundNice(g / 1000, true)} kg`;
    return `${roundNice(g, true)} g`;
  }

  if (unit === 'ml') {
    return mlToUs(value);
  }

  if (unit === 'g' || unit === 'gram' || unit === 'grams') {
    return `${roundNice(value / 28, false)} oz`;
  }

  if (unit === 'kg' || unit === 'kilogram' || unit === 'kilograms') {
    return `${roundNice(value, false)} kg`;
  }

  return text;
}

// Convert all ingredient measures for a recipe to the target system.
export function convertIngredients(ingredients, system) {
  if (!ingredients || system === 'us') return ingredients;
  return ingredients.map((ing) => ({
    ...ing,
    measure: convertMeasure(ing.measure, system),
  }));
}
