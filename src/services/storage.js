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

export async function removeRecipe(id) {
  const recipes = await getSavedRecipes();
  const updated = recipes.filter((r) => r.id !== id);
  await AsyncStorage.setItem(SAVED_RECIPES_KEY, JSON.stringify(updated));
  return updated;
}
