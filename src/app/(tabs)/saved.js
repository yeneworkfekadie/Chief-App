import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import RecipeCard from '../../components/RecipeCard';
import { useSavedRecipes } from '../../context/SavedContext';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { getCookedHistory } from '../../services/storage';
import { getRecipeById } from '../../services/api';
import { recipeImageSource } from '../../utils/images';

export default function SavedScreen() {
  const { recipes, loaded, isSaved, toggleRecipe } = useSavedRecipes();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [historyRecipes, setHistoryRecipes] = useState([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getCookedHistory().then(async (history) => {
        const resolved = await Promise.all(
          history.slice(0, 10).map((h) => getRecipeById(h.id).catch(() => null))
        );
        if (active) setHistoryRecipes(resolved.filter(Boolean));
      });
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title="Saved Recipes"
        rightComponent={
          <TouchableOpacity
            onPress={() => router.push('/recipe/new')}
            style={styles.addButton}
            hitSlop={8}
          >
            <Ionicons name="add-circle" size={26} color={colors.primary} />
          </TouchableOpacity>
        }
      />

      {historyRecipes.length > 0 && (
        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Recently Cooked</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.historyRail}
          >
            {historyRecipes.map((recipe) => (
              <TouchableOpacity
                key={recipe.id}
                style={styles.historyCard}
                onPress={() => router.push(`/recipe/${recipe.id}`)}
                activeOpacity={0.85}
              >
                {recipeImageSource(recipe) ? (
                  <Image
                    source={recipeImageSource(recipe)}
                    style={styles.historyImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={[styles.historyImage, styles.historyPlaceholder]}>
                    <Ionicons name="restaurant" size={24} color={colors.primary} />
                  </View>
                )}
                <Text style={styles.historyName} numberOfLines={2}>
                  {recipe.title}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {!loaded ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : recipes.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="bookmark-outline" size={56} color={colors.textLight} />
          <Text style={styles.emptyTitle}>No saved recipes yet</Text>
          <Text style={styles.emptySubtext}>
            Tap the bookmark icon on any recipe to save it here
          </Text>
          <TouchableOpacity onPress={() => router.push('/')} style={styles.browseButton}>
            <Text style={styles.browseText}>Browse Recipes</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={recipes}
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
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  addButton: {
    padding: SPACING.xs,
  },
  historySection: {
    paddingTop: SPACING.sm,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    paddingHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  historyRail: {
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  historyCard: {
    width: 120,
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  historyImage: {
    width: '100%',
    height: 90,
  },
  historyPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '14',
  },
  historyName: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    padding: SPACING.sm,
    minHeight: 44,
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
    textAlign: 'center',
  },
  browseButton: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 999,
    backgroundColor: colors.primary,
  },
  browseText: {
    color: colors.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
});
