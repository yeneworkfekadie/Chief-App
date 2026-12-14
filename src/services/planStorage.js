import AsyncStorage from '@react-native-async-storage/async-storage';

const MEAL_PLAN_KEY = 'chefapp.mealPlan';
const CHECKED_ITEMS_KEY = 'chefapp.shoppingChecked';

export async function getMealPlan() {
  try {
    const raw = await AsyncStorage.getItem(MEAL_PLAN_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function writeMealPlan(plan) {
  await AsyncStorage.setItem(MEAL_PLAN_KEY, JSON.stringify(plan));
  return plan;
}

export async function addMealToDay(plan, dateKey, recipe) {
  const dayMeals = plan[dateKey] || [];
  if (dayMeals.some((m) => m.id === recipe.id)) {
    return plan;
  }
  return writeMealPlan({
    ...plan,
    [dateKey]: [...dayMeals, recipe],
  });
}

export async function removeMealFromDay(plan, dateKey, recipeId) {
  const dayMeals = (plan[dateKey] || []).filter((m) => m.id !== recipeId);
  const updated = { ...plan };
  if (dayMeals.length === 0) {
    delete updated[dateKey];
  } else {
    updated[dateKey] = dayMeals;
  }
  return writeMealPlan(updated);
}

export async function getCheckedItems() {
  try {
    const raw = await AsyncStorage.getItem(CHECKED_ITEMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function setCheckedItems(items) {
  await AsyncStorage.setItem(CHECKED_ITEMS_KEY, JSON.stringify(items));
  return items;
}
