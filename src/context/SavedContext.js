import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  getSavedRecipes,
  saveRecipe as persistRecipe,
  updateRecipe as persistUpdate,
  removeRecipe as deleteRecipe,
} from '../services/storage';

const SavedRecipesContext = createContext(null);

export function SavedRecipesProvider({ children }) {
  const [recipes, setRecipes] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getSavedRecipes().then((saved) => {
      setRecipes(saved);
      setLoaded(true);
    });
  }, []);

  const savedIds = useMemo(() => new Set(recipes.map((r) => r.id)), [recipes]);

  const isSaved = useCallback((id) => savedIds.has(id), [savedIds]);

  const toggleRecipe = useCallback(async (recipe) => {
    if (savedIds.has(recipe.id)) {
      const updated = await deleteRecipe(recipe.id);
      setRecipes(updated);
      return false;
    }
    const updated = await persistRecipe(recipe);
    setRecipes(updated);
    return true;
  }, [savedIds]);

  const upsertRecipe = useCallback(async (recipe) => {
    const updated = savedIds.has(recipe.id)
      ? await persistUpdate(recipe)
      : await persistRecipe(recipe);
    setRecipes(updated);
    return updated;
  }, [savedIds]);

  const removeSavedRecipe = useCallback(async (id) => {
    const updated = await deleteRecipe(id);
    setRecipes(updated);
    return updated;
  }, []);

  const value = useMemo(
    () => ({ recipes, loaded, isSaved, toggleRecipe, upsertRecipe, removeSavedRecipe }),
    [recipes, loaded, isSaved, toggleRecipe, upsertRecipe, removeSavedRecipe]
  );

  return (
    <SavedRecipesContext.Provider value={value}>
      {children}
    </SavedRecipesContext.Provider>
  );
}

export function useSavedRecipes() {
  const context = useContext(SavedRecipesContext);
  if (!context) {
    throw new Error('useSavedRecipes must be used within SavedRecipesProvider');
  }
  return context;
}
