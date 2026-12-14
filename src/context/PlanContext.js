import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getMealPlan,
  addMealToDay,
  removeMealFromDay,
  getCheckedItems,
  setCheckedItems,
} from '../services/planStorage';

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
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([getMealPlan(), getCheckedItems()]).then(([mealPlan, checked]) => {
      setPlan(mealPlan);
      setChecked(checked);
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

  const value = useMemo(
    () => ({ plan, loaded, addMeal, removeMeal, checkedItems, toggleChecked }),
    [plan, loaded, addMeal, removeMeal, checkedItems, toggleChecked]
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
