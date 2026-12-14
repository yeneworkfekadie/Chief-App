import AsyncStorage from '@react-native-async-storage/async-storage';

const SAVED_RECIPES_KEY = 'chefapp.savedRecipes';

export async function getSavedRecipes() {
  try {
    const raw = await AsyncStorage.getItem(SAVED_RECIPES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function saveRecipe(recipe) {
  const recipes = await getSavedRecipes();
  if (recipes.some((r) => r.id === recipe.id)) {
    return recipes;
  }
  const updated = [recipe, ...recipes];
  await AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(updated));
  return updated;
}

export async function updateRecipe(recipe) {
  const recipes = await getSavedRecipes();
  const updated = recipes.map((r) => (r.id === recipe.id ? recipe : r));
  await AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(updated));
  return updated;
}

export async function removeRecipe(id) {
  const recipes = await getSavedRecipes();
  const updated = recipes.filter((r) => r.id !== id);
  await AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(updated));
  return updated;
}

// ---- Recipe meta (ratings & notes) ----

const RECIPE_META_KEY = 'chefapp.recipeMeta';

export async function getRecipeMeta() {
  try {
    const raw = await AsyncStorage.getItem(RECIPE_META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function setRecipeMeta(id, meta) {
  const all = await getRecipeMeta();
  all[id] = { ...(all[id] || {}), ...meta };
  await AsyncStorage.setItem(RECIPE_META_KEY, JSON.stringify(all));
  return all[id];
}

// ---- Offline recipe cache ----

const RECIPE_CACHE_KEY = 'chefapp.recipeCache';
const CACHE_LIMIT = 100;

export async function getCachedRecipe(id) {
  try {
    const raw = await AsyncStorage.getItem(RECIPE_CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    return cache[id] || null;
  } catch {
    return null;
  }
}

export async function cacheRecipe(recipe) {
  try {
    const raw = await AsyncStorage.getItem(RECIPE_CACHE_KEY);
    const cache = raw ? JSON.parse(raw) : {};
    cache[recipe.id] = recipe;
    const keys = Object.keys(cache);
    if (keys.length > CACHE_LIMIT) {
      keys.slice(0, keys.length - CACHE_LIMIT).forEach((k) => delete cache[k]);
    }
    await AsyncStorage.setItem(RECIPE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // cache is best-effort
  }
}

// ---- Pantry staples ----

const PANTRY_KEY = 'chefapp.pantry';

export async function getPantryItems() {
  try {
    const raw = await AsyncStorage.getItem(PANTRY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function setPantryItems(items) {
  await AsyncStorage.setItem(PANTRY_KEY, JSON.stringify(items));
  return items;
}

// ---- Household size ----

const HOUSEHOLD_KEY = 'chefapp.householdSize';

export async function getHouseholdSize() {
  try {
    const raw = await AsyncStorage.getItem(HOUSEHOLD_KEY);
    return raw ? parseInt(raw, 10) : 4;
  } catch {
    return 4;
  }
}

export async function setHouseholdSize(size) {
  await AsyncStorage.setItem(HOUSEHOLD_KEY, String(size));
  return size;
}

// ---- Units preference ----

const UNITS_KEY = 'chefapp.units';

export async function getUnits() {
  try {
    const raw = await AsyncStorage.getItem(UNITS_KEY);
    return raw === 'metric' ? 'metric' : 'us';
  } catch {
    return 'us';
  }
}

export async function setUnits(units) {
  await AsyncStorage.setItem(UNITS_KEY, units);
  return units;
}

// ---- Cook history ----

const COOKED_KEY = 'chefapp.cooked';
const COOKED_LIMIT = 20;

export async function getCookedHistory() {
  try {
    const raw = await AsyncStorage.getItem(COOKED_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function addCookedRecipe(recipeId) {
  try {
    const history = await getCookedHistory();
    const updated = [
      { id: recipeId, cookedAt: Date.now() },
      ...history.filter((h) => h.id !== recipeId),
    ].slice(0, COOKED_LIMIT);
    await AsyncStorage.setItem(COOKED_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}
