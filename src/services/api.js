import ethiopianRecipes from '../data/ethiopianRecipes';
import { getSavedRecipes, getCachedRecipe, cacheRecipe } from './storage';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

function normalizeMeal(meal) {
  if (!meal) return null;

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (name && name.trim()) {
      ingredients.push({ name: name.trim(), measure: (measure || '').trim() });
    }
  }

  return {
    id: meal.idMeal,
    title: meal.strMeal,
    image: meal.strMealThumb,
    category: meal.strCategory,
    area: meal.strArea,
    tags: meal.strTags,
    youtube: meal.strYoutube,
    instructions: meal.strInstructions,
    ingredients,
    // Keep raw MealDB fields for components that read them directly
    strMeal: meal.strMeal,
    strMealThumb: meal.strMealThumb,
  };
}

async function fetchJson(path) {
  const response = await fetch(`${BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return response.json();
}

export async function searchMealsByName(query) {
  const data = await fetchJson(`/search.php?s=${encodeURIComponent(query)}`);
  return (data.meals || []).map(normalizeMeal);
}

export async function searchMealsByIngredient(ingredient) {
  const data = await fetchJson(`/filter.php?i=${encodeURIComponent(ingredient)}`);
  return (data.meals || []).map(normalizeMeal);
}

export async function getMealById(id) {
  const data = await fetchJson(`/lookup.php?i=${id}`);
  const meal = data.meals && data.meals[0];
  return meal ? normalizeMeal(meal) : null;
}

export function getLocalRecipe(id) {
  return ethiopianRecipes.find((r) => r.id === id) || null;
}

export async function getRecipeById(id) {
  if (typeof id === 'string' && id.startsWith('eth-')) {
    return getLocalRecipe(id);
  }
  if (typeof id === 'string' && id.startsWith('custom-')) {
    const saved = await getSavedRecipes();
    return saved.find((r) => r.id === id) || null;
  }
  try {
    const meal = await getMealById(id);
    if (meal) cacheRecipe(meal);
    return meal;
  } catch (error) {
    const cached = await getCachedRecipe(id);
    if (cached) return cached;
    throw error;
  }
}

export async function getRandomMeal() {
  const data = await fetchJson('/random.php');
  const meal = data.meals && data.meals[0];
  return meal ? normalizeMeal(meal) : null;
}
