import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import SearchBar from '../components/SearchBar';
import IngredientInput from '../components/IngredientInput';
import IngredientList from '../components/IngredientList';
import RecipeCard from '../components/RecipeCard';
import Button from '../components/Button';
import { useSavedRecipes } from '../context/SavedContext';
import {
  searchMealsByName,
  searchMealsByIngredient,
  getRandomMeal,
} from '../services/api';
import { COLORS, SPACING } from '../constants/theme';

const SEARCH_MODES = [
  { key: 'name', label: 'By Name', icon: 'search' },
  { key: 'ingredient', label: 'By Ingredient', icon: 'basket' },
];

export default function HomeScreen() {
  const [mode, setMode] = useState('name');
  const [query, setQuery] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const { isSaved, toggleRecipe } = useSavedRecipes();

  const runSearch = async () => {
    Keyboard.dismiss();
    setError(null);

    if (mode === 'name') {
      if (!query.trim()) return;
      setLoading(true);
      try {
        setResults(await searchMealsByName(query.trim()));
      } catch {
        setError('Could not search recipes. Check your connection and try again.');
      } finally {
        setLoading(false);
        setHasSearched(true);
      }
      return;
    }

    if (ingredients.length === 0) return;
    setLoading(true);
    try {
      const perIngredient = await Promise.all(
        ingredients.map((ing) => searchMealsByIngredient(ing))
      );
      // Keep only meals that use every selected ingredient
      const intersection = perIngredient.reduce((acc, meals, i) => {
        if (i === 0) return meals;
        const ids = new Set(meals.map((m) => m.id));
        return acc.filter((m) => ids.has(m.id));
      }, perIngredient[0] || []);
      setResults(intersection);
    } catch {
      setError('Could not search recipes. Check your connection and try again.');
    } finally {
      setLoading(false);
      setHasSearched(true);
    }
  };

  const handleRandom = async () => {
    setError(null);
    setLoading(true);
    try {
      const meal = await getRandomMeal();
      setResults(meal ? [meal] : []);
      setHasSearched(true);
    } catch {
      setError('Could not load a recipe. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const addIngredient = (ingredient) => {
    setIngredients((prev) =>
      prev.some((i) => i.toLowerCase() === ingredient.toLowerCase())
        ? prev
        : [...prev, ingredient]
    );
  };

  const removeIngredient = (ingredient) => {
    setIngredients((prev) => prev.filter((i) => i !== ingredient));
  };

  const switchMode = (next) => {
    setMode(next);
    setResults([]);
    setHasSearched(false);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="ChefApp"
        rightComponent={
          <TouchableOpacity onPress={() => router.push('/saved')} style={styles.savedButton}>
            <Ionicons name="bookmark-outline" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      <View style={styles.modeRow}>
        {SEARCH_MODES.map((m) => (
          <TouchableOpacity
            key={m.key}
            style={[styles.modeButton, mode === m.key && styles.modeButtonActive]}
            onPress={() => switchMode(m.key)}
          >
            <Ionicons
              name={m.icon}
              size={16}
              color={mode === m.key ? COLORS.white : COLORS.textSecondary}
            />
            <Text style={[styles.modeText, mode === m.key && styles.modeTextActive]}>
              {m.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {mode === 'name' ? (
        <View style={styles.searchWrap}>
          <SearchBar
            placeholder="Search recipes..."
            value={query}
            onChangeText={setQuery}
            onSearch={runSearch}
          />
        </View>
      ) : (
        <View style={styles.searchWrap}>
          <IngredientInput onAddIngredient={addIngredient} />
          <IngredientList ingredients={ingredients} onRemoveIngredient={removeIngredient} />
        </View>
      )}

      <View style={styles.actionsRow}>
        <Button
          title={mode === 'name' ? 'Search' : `Find Recipes (${ingredients.length})`}
          onPress={runSearch}
          disabled={mode === 'name' ? !query.trim() : ingredients.length === 0}
          loading={loading}
          style={styles.searchButton}
        />
        <Button
          title="Surprise Me"
          variant="secondary"
          icon="sparkles"
          onPress={handleRandom}
          disabled={loading}
        />
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={20} color={COLORS.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : hasSearched && results.length === 0 && !error ? (
        <View style={styles.center}>
          <Ionicons name="restaurant-outline" size={56} color={COLORS.textLight} />
          <Text style={styles.emptyTitle}>No recipes found</Text>
          <Text style={styles.emptySubtext}>Try a different search</Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <RecipeCard
              recipe={item}
              isSaved={isSaved(item.id)}
              onSave={(recipe) => toggleRecipe(recipe)}
              onPress={(recipe) => router.push(`/recipe/${recipe.id}`)}
            />
          )}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.resultsCount}>
              {results.length} recipe{results.length === 1 ? '' : 's'}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  savedButton: {
    padding: SPACING.xs,
  },
  modeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
  },
  modeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  modeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  modeText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  modeTextActive: {
    color: COLORS.white,
  },
  searchWrap: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  searchButton: {
    flex: 1,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
  },
  errorText: {
    flex: 1,
    color: COLORS.error,
    fontSize: 14,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.sm,
  },
  emptySubtext: {
    color: COLORS.textLight,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
});
