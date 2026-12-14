import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Button from '../../components/Button';
import { useSavedRecipes } from '../../context/SavedContext';
import { useMealPlan, dateKeyFor } from '../../context/PlanContext';
import { getRecipeById } from '../../services/api';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isSaved, toggleRecipe } = useSavedRecipes();
  const { addMeal } = useMealPlan();
  const [planned, setPlanned] = useState(false);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getRecipeById(id)
      .then((meal) => {
        if (mounted) {
          setRecipe(meal);
          setError(meal ? null : 'Recipe not found.');
        }
      })
      .catch(() => {
        if (mounted) setError('Could not load this recipe. Check your connection.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const saved = recipe ? isSaved(recipe.id) : false;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title={recipe ? recipe.title : 'Recipe'}
        showBack
        onBackPress={() => router.back()}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : error || !recipe ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={56} color={COLORS.textLight} />
          <Text style={styles.errorText}>{error || 'Recipe not found.'}</Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {recipe.image ? (
            <Image source={{ uri: recipe.image }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="restaurant" size={56} color={COLORS.primary} />
              <Text style={styles.placeholderText}>{recipe.area || 'Ethiopian'}</Text>
            </View>
          )}

          <View style={styles.metaRow}>
            {!!recipe.category && (
              <View style={styles.metaChip}>
                <Ionicons name="pricetag-outline" size={14} color={COLORS.primary} />
                <Text style={styles.metaChipText}>{recipe.category}</Text>
              </View>
            )}
            {!!recipe.area && (
              <View style={styles.metaChip}>
                <Ionicons name="location-outline" size={14} color={COLORS.primary} />
                <Text style={styles.metaChipText}>{recipe.area}</Text>
              </View>
            )}
            {!!recipe.servings && (
              <View style={styles.metaChip}>
                <Ionicons name="people-outline" size={14} color={COLORS.primary} />
                <Text style={styles.metaChipText}>{recipe.servings} servings</Text>
              </View>
            )}
            {!!recipe.readyInMinutes && recipe.readyInMinutes < 2880 && (
              <View style={styles.metaChip}>
                <Ionicons name="time-outline" size={14} color={COLORS.primary} />
                <Text style={styles.metaChipText}>
                  {recipe.readyInMinutes >= 60
                    ? `${Math.round(recipe.readyInMinutes / 60)}h`
                    : `${recipe.readyInMinutes} min`}
                </Text>
              </View>
            )}
          </View>

          {!!recipe.tags && (
            <View style={styles.tagsRow}>
              {recipe.tags.split(',').map((tag) => (
                <View key={tag} style={styles.tagChip}>
                  <Text style={styles.tagText}>{tag.trim()}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.actionsWrap}>
            <Button
              title="Start Cooking"
              icon="flame"
              onPress={() => router.push(`/cook/${recipe.id}`)}
            />
            <View style={styles.actionRow}>
              <Button
                title={saved ? 'Saved' : 'Save'}
                icon={saved ? 'bookmark' : 'bookmark-outline'}
                variant="outline"
                onPress={() => toggleRecipe(recipe)}
                style={styles.actionButton}
              />
              <Button
                title={planned ? 'Planned' : 'Plan'}
                icon={planned ? 'checkmark-circle' : 'calendar-outline'}
                variant="outline"
                onPress={async () => {
                  await addMeal(dateKeyFor(new Date()), recipe);
                  setPlanned(true);
                }}
                style={styles.actionButton}
              />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Ingredients</Text>
          <View style={styles.card}>
            {recipe.ingredients.map((ing, index) => (
              <View key={`${ing.name}-${index}`} style={styles.ingredientRow}>
                <View style={styles.bullet} />
                <Text style={styles.ingredientText}>
                  {ing.measure ? `${ing.measure} ` : ''}
                  {ing.name}
                </Text>
              </View>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Instructions</Text>
          <View style={styles.card}>
            <Text style={styles.instructions}>{recipe.instructions}</Text>
          </View>

          {!!recipe.youtube && (
            <View style={styles.actionsWrap}>
              <Button
                title="Watch on YouTube"
                variant="outline"
                icon="logo-youtube"
                onPress={() => Linking.openURL(recipe.youtube)}
              />
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  errorText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  content: {
    paddingBottom: SPACING.xxl,
  },
  image: {
    width: '100%',
    height: 260,
    backgroundColor: COLORS.border,
  },
  placeholderImage: {
    width: '100%',
    height: 260,
    backgroundColor: COLORS.primary + '14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    marginTop: SPACING.sm,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actionsWrap: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  actionButton: {
    flex: 1,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
  },
  tagChip: {
    backgroundColor: COLORS.gold + '26',
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.earth,
    textTransform: 'capitalize',
  },
  metaRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  metaChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: SPACING.lg,
    marginHorizontal: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    padding: SPACING.md,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
    marginRight: SPACING.sm,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  instructions: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.text,
  },
});
