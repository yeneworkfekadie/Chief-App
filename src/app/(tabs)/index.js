import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import SearchBar from '../../components/SearchBar';
import IngredientInput from '../../components/IngredientInput';
import IngredientList from '../../components/IngredientList';
import RecipeCard from '../../components/RecipeCard';
import Button from '../../components/Button';
import { useSavedRecipes } from '../../context/SavedContext';
import {
  searchMealsByName,
  searchMealsByIngredient,
  getRandomMeal,
} from '../../services/api';
import ethiopianRecipes from '../../data/ethiopianRecipes';
import { recipeImageSource } from '../../utils/images';
import { SPACING, BORDER_RADIUS, DISH_COLORS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const ETH_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'spicy', label: 'Spicy', test: (r) => r.tags.includes('spicy') },
  {
    key: 'plant',
    label: 'Plant-based',
    test: (r) => /vegan|vegetarian/.test(r.tags),
  },
  { key: 'quick', label: 'Under 45 min', test: (r) => r.readyInMinutes <= 45 },
  { key: 'breakfast', label: 'Breakfast', test: (r) => r.tags.includes('breakfast') },
];

const SEARCH_MODES = [
  { key: 'name', label: 'By Name', icon: 'search' },
  { key: 'ingredient', label: 'By Ingredient', icon: 'basket' },
];

function dayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

export default function HomeScreen() {
  const dailyRecipe = ethiopianRecipes[dayOfYear() % ethiopianRecipes.length];
  const [mode, setMode] = useState('name');
  const [query, setQuery] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const { isSaved, toggleRecipe } = useSavedRecipes();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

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
      <Header title="ChefApp" />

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
              color={mode === m.key ? colors.white : colors.textSecondary}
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
          <Ionicons name="alert-circle-outline" size={20} color={colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : hasSearched && results.length === 0 && !error ? (
        <View style={styles.center}>
          <Ionicons name="restaurant-outline" size={56} color={colors.textLight} />
          <Text style={styles.emptyTitle}>No recipes found</Text>
          <Text style={styles.emptySubtext}>Try a different search</Text>
        </View>
      ) : hasSearched ? (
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
      ) : (
        <>
          <View style={styles.greeting}>
            <Text style={styles.greetingTitle}>Selam! What are we cooking?</Text>
            <Text style={styles.greetingSub}>Explore Ethiopian classics or search thousands of recipes</Text>
          </View>
          <RecipeOfDay
            recipe={dailyRecipe}
            onPress={(recipe) => router.push(`/recipe/${recipe.id}`)}
          />
          <EthiopianRail onPressRecipe={(recipe) => router.push(`/recipe/${recipe.id}`)} />
        </>
      )}
    </SafeAreaView>
  );
}

function EthiopianCard({ recipe, color, onPress, wide }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <TouchableOpacity
      style={[styles.ethCard, wide && styles.ethCardWide]}
      onPress={() => onPress(recipe)}
      activeOpacity={0.85}
    >
      {recipe.image ? (
        <Image source={recipeImageSource(recipe)} style={styles.ethCardBanner} resizeMode="cover" />
      ) : (
        <View style={[styles.ethCardBanner, { backgroundColor: color }]}>
          <Ionicons name="restaurant" size={30} color={colors.white} />
        </View>
      )}
      <View style={styles.ethCardBody}>
        <Text style={styles.ethCardTitle} numberOfLines={2}>
          {recipe.title}
        </Text>
        <View style={styles.ethCardMeta}>
          {recipe.readyInMinutes <= 60 ? (
            <View style={styles.ethMetaItem}>
              <Ionicons name="time-outline" size={12} color={colors.textLight} />
              <Text style={styles.ethMetaText}>{recipe.readyInMinutes} min</Text>
            </View>
          ) : (
            recipe.readyInMinutes < 2880 && (
              <View style={styles.ethMetaItem}>
                <Ionicons name="time-outline" size={12} color={colors.textLight} />
                <Text style={styles.ethMetaText}>
                  {Math.round(recipe.readyInMinutes / 60)}h
                </Text>
              </View>
            )
          )}
          <View style={styles.ethMetaItem}>
            <Ionicons name="pricetag-outline" size={12} color={colors.textLight} />
            <Text style={styles.ethMetaText} numberOfLines={1}>
              {recipe.tags.split(',')[0]}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function RecipeOfDay({ recipe, onPress }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const color = DISH_COLORS[ethiopianRecipes.indexOf(recipe) % DISH_COLORS.length];
  return (
    <View style={styles.dailyWrap}>
      <Text style={styles.dailyTitle}>Recipe of the Day</Text>
      <EthiopianCard recipe={recipe} color={color} onPress={onPress} wide />
    </View>
  );
}

function EthiopianRail({ onPressRecipe }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [filter, setFilter] = useState('all');
  const active = ETH_FILTERS.find((f) => f.key === filter);
  const recipes = active?.test
    ? ethiopianRecipes.filter(active.test)
    : ethiopianRecipes;

  return (
    <View style={styles.ethSection}>
      <View style={styles.ethHeader}>
        <View>
          <Text style={styles.ethTitle}>Ethiopian Classics</Text>
          <Text style={styles.ethSubtitle}>Traditional dishes built into the app</Text>
        </View>
        <Ionicons name="flag" size={22} color={colors.primary} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRail}
      >
        {ETH_FILTERS.map((f) => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterChipText, filter === f.key && styles.filterChipTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {recipes.length === 0 ? (
        <Text style={styles.filterEmpty}>No dishes match this filter</Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.ethRail}
        >
          {recipes.map((recipe) => {
            const colorIndex = ethiopianRecipes.indexOf(recipe) % DISH_COLORS.length;
            return (
              <EthiopianCard
                key={recipe.id}
                recipe={recipe}
                color={DISH_COLORS[colorIndex]}
                onPress={onPressRecipe}
              />
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  modeButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  modeText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  modeTextActive: {
    color: colors.white,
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
    backgroundColor: colors.error + '14',
    borderRadius: 12,
  },
  errorText: {
    flex: 1,
    color: colors.error,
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
    color: colors.text,
    marginTop: SPACING.sm,
  },
  emptySubtext: {
    color: colors.textLight,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: SPACING.sm,
  },
  greeting: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  greetingTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  greetingSub: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  dailyWrap: {
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  dailyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: SPACING.sm,
  },
  ethSection: {
    flex: 1,
    paddingTop: SPACING.sm,
  },
  ethHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  ethTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  ethSubtitle: {
    fontSize: 13,
    color: colors.textLight,
    marginTop: 2,
  },
  filterRail: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
    gap: SPACING.sm,
  },
  filterChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.earth,
    borderColor: colors.earth,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  filterChipTextActive: {
    color: colors.white,
  },
  filterEmpty: {
    paddingHorizontal: SPACING.lg,
    color: colors.textLight,
    fontSize: 13,
  },
  ethRail: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
  },
  ethCard: {
    width: 150,
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: SPACING.sm,
    overflow: 'hidden',
  },
  ethCardWide: {
    width: '100%',
    marginRight: 0,
  },
  ethCardBanner: {
    width: '100%',
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ethCardBody: {
    padding: SPACING.md,
  },
  ethCardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    minHeight: 36,
  },
  ethCardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: SPACING.xs,
  },
  ethMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ethMetaText: {
    fontSize: 11,
    color: colors.textLight,
    textTransform: 'capitalize',
  },
});
