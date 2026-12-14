// Scale a measurement string by a factor, e.g. scaleMeasure("2 cups", 1.5) -> "3 cups"
export function scaleMeasure(measure, factor) {
  if (!measure || factor === 1) return measure || '';
  const text = measure.trim();

  // Mixed number like "1 1/2 cups"
  const mixed = text.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)\s*(.*)$/);
  if (mixed) {
    const value =
      (parseInt(mixed[1], 10) + parseInt(mixed[2], 10) / parseInt(mixed[3], 10)) *
      factor;
    return `${formatNumber(value)} ${mixed[4]}`.trim();
  }

  // Fraction like "1/2 cup"
  const frac = text.match(/^(\d+)\s*\/\s*(\d+)\s*(.*)$/);
  if (frac) {
    const value = (parseInt(frac[1], 10) / parseInt(frac[2], 10)) * factor;
    return `${formatNumber(value)} ${frac[3]}`.trim();
  }

  const num = text.match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
  if (!num) return text; // "to taste", "a pinch" etc. stay as-is

  const scaled = parseFloat(num[1]) * factor;
  return `${formatNumber(scaled)} ${num[2]}`.trim();
}

function formatNumber(value) {
  if (value >= 10) return String(Math.round(value));
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

const SECTIONS = [
  {
    key: 'spices',
    label: 'Spices & Seasonings',
    keywords: ['berbere', 'mitmita', 'kibbeh', 'turmeric', 'cumin', 'cinnamon', 'cardamom', 'clove', 'paprika', 'curry', 'chili', 'pepper', 'spice', 'salt', 'pepper'],
  },
  {
    key: 'produce',
    label: 'Vegetables & Fruit',
    keywords: ['onion', 'garlic', 'ginger', 'carrot', 'potato', 'tomato', 'bean', 'pepper', 'greens', 'collard', 'cilantro', 'lemon', 'mushroom', 'cabbage', 'spinach', 'lettuce', 'scallion', 'shallot', 'chive', 'herb', 'parsley', 'celery'],
  },
  {
    key: 'protein',
    label: 'Meat, Eggs & Legumes',
    keywords: ['chicken', 'beef', 'lamb', 'goat', 'fish', 'shrimp', 'prawn', 'lentil', 'fava', 'egg', 'meat', 'turkey', 'sausage', 'bacon'],
  },
  {
    key: 'dairy',
    label: 'Dairy & Oils',
    keywords: ['butter', 'milk', 'cheese', 'yogurt', 'cream', 'oil', 'ghee'],
  },
  {
    key: 'grains',
    label: 'Grains & Flours',
    keywords: ['flour', 'wheat', 'rice', 'teff', 'pasta', 'grain', 'oat', 'semolina', 'bread', 'injera', 'noodle', 'corn', 'barley', 'quinoa'],
  },
  {
    key: 'other',
    label: 'Other',
    keywords: [],
  },
];

export function ingredientSection(name) {
  const lower = name.toLowerCase();
  for (const section of SECTIONS) {
    if (section.keywords.some((k) => lower.includes(k))) {
      return section.key;
    }
  }
  return 'other';
}

export function sectionLabel(key) {
  return SECTIONS.find((s) => s.key === key)?.label || 'Other';
}
