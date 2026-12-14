import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getMealPlan,
  addMealToDay,
  removeMealFromDay,
  getCheckedItems,
  setCheckedItems,
} from '../services/planStorage';
import {
  getPantryItems,
  setPantryItems,
  getHouseholdSize,
  setHouseholdSize,
} from '../services/storage';

const PlanContext = createContext(null);

const DAY_MS = 24 * 60 * 60 * 1000;

export function dateKeyFor(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekDays(start = new Date()) {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(start.getTime() + i * DAY_MS);
    return {
      key: dateKeyFor(date),
      date,
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
      day: date.getDate(),
      isToday: i === 0,
    };
  });
}

export function PlanProvider({ children }) {
  const [plan, setPlan] = useState({});
  const [checkedItems, setChecked] = useState([]);
  const [pantryItems, setPantry] = useState([]);
  const [householdSize, setHousehold] = useState(4);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      getMealPlan(),
      getCheckedItems(),
      getPantryItems(),
      getHouseholdSize(),
    ]).then(([mealPlan, checked, pantry, household]) => {
      setPlan(mealPlan);
      setChecked(checked);
      setPantry(pantry);
      setHousehold(household);
      setLoaded(true);
    });
  }, []);

  const addMeal = useCallback(async (dateKey, recipe) => {
    const updated = await addMealToDay(plan, dateKey, recipe);
    setPlan(updated);
    return updated;
  }, [plan]);

  const removeMeal = useCallback(async (dateKey, recipeId) => {
    const updated = await removeMealFromDay(plan, dateKey, recipeId);
    setPlan(updated);
    return updated;
  }, [plan]);

  const toggleChecked = useCallback(async (itemKey) => {
    const updated = checkedItems.includes(itemKey)
      ? checkedItems.filter((k) => k !== itemKey)
      : [...checkedItems, itemKey];
    setChecked(updated);
    await setCheckedItems(updated);
    return updated;
  }, [checkedItems]);

  const togglePantryItem = useCallback(async (itemName) => {
    const key = itemName.trim().toLowerCase();
    const exists = pantryItems.some((p) => p.toLowerCase() === key);
    const updated = exists
      ? pantryItems.filter((p) => p.toLowerCase() !== key)
      : [...pantryItems, itemName.trim()];
    setPantry(updated);
    await setPantryItems(updated);
    return updated;
  }, [pantryItems]);

  const updateHouseholdSize = useCallback(async (size) => {
    const clamped = Math.min(20, Math.max(1, size));
    setHousehold(clamped);
    await setHouseholdSize(clamped);
    return clamped;
  }, []);

  const value = useMemo(
    () => ({
      plan,
      loaded,
      addMeal,
      removeMeal,
      checkedItems,
      toggleChecked,
      pantryItems,
      togglePantryItem,
      householdSize,
      updateHouseholdSize,
    }),
    [
      plan,
      loaded,
      addMeal,
      removeMeal,
      checkedItems,
      toggleChecked,
      pantryItems,
      togglePantryItem,
      householdSize,
      updateHouseholdSize,
    ]
  );

  return <PlanContext.Provider value={value}>{children}</PlanContext.Provider>;
}

export function useMealPlan() {
  const context = useContext(PlanContext);
  if (!context) {
    throw new Error('useMealPlan must be used within PlanProvider');
  }
  return context;
}
