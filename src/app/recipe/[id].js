import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  Share,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import Button from '../../components/Button';
import { useSavedRecipes } from '../../context/SavedContext';
import { useMealPlan, dateKeyFor } from '../../context/PlanContext';
import { getRecipeById } from '../../services/api';
import { getRecipeMeta, setRecipeMeta } from '../../services/storage';
import { recipeImageSource } from '../../utils/images';
import { convertMeasure } from '../../utils/units';
import UnitsToggle from '../../components/UnitsToggle';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function RecipeDetailScreen() {
  const { colors, units } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isSaved, toggleRecipe, removeSavedRecipe } = useSavedRecipes();
  const { addMeal } = useMealPlan();
  const [planned, setPlanned] = useState(false);
  const [rating, setRating] = useState(0);
  const [note, setNote] = useState('');
  const [noteText, setNoteText] = useState('');
  const [prevId, setPrevId] = useState(id);

  if (prevId !== id) {
    setPrevId(id);
    setRecipe(null);
    setLoading(true);
    setError(null);
    setRating(0);
    setNote('');
    setNoteText('');
  }

  useEffect(() => {
    let mounted = true;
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
    getRecipeMeta().then((meta) => {
      const m = meta[id];
      if (m && mounted) {
        setRating(m.rating || 0);
        setNote(m.note || '');
        setNoteText(m.note || '');
      }
    });
    return () => {
      mounted = false;
    };
  }, [id]);

  const saved = recipe ? isSaved(recipe.id) : false;

  const handleRate = async (value) => {
    setRating(value);
    await setRecipeMeta(recipe.id, { rating: value });
  };

  const handleNoteSave = async () => {
    setNote(noteText);
    await setRecipeMeta(recipe.id, { note: noteText });
  };

  const handleShare = async () => {
    const ingredients = (recipe.ingredients || [])
      .map((i) => `• ${i.measure ? i.measure + ' ' : ''}${i.name}`)
      .join('\n');
    try {
      await Share.share({
        message: `${recipe.title}\n\nIngredients:\n${ingredients}\n\n${recipe.instructions}`,
      });
    } catch {
      // user cancelled or share unavailable
    }
  };

  const handleDelete = () => {
    const doDelete = async () => {
      await removeSavedRecipe(recipe.id);
      router.back();
    };
    if (Platform.OS === 'web') {
      if (window.confirm('Delete this recipe?')) doDelete();
    } else {
      Alert.alert('Delete recipe?', 'This cannot be undone.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete },
      ]);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header
        title={recipe ? recipe.title : 'Recipe'}
        showBack
        onBackPress={() => router.back()}
        rightComponent={
          recipe ? (
            <>
              {Platform.OS === 'web' && (
                <TouchableOpacity
                  onPress={() => router.push(`/recipe/print?id=${recipe.id}`)}
                  style={styles.shareButton}
                  hitSlop={8}
                >
                  <Ionicons name="print-outline" size={22} color={colors.text} />
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={handleShare} style={styles.shareButton} hitSlop={8}>
                <Ionicons name="share-social-outline" size={22} color={colors.text} />
              </TouchableOpacity>
            </>
          ) : null
        }
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : error || !recipe ? (
        <View style={styles.center}>
          <Ionicons name="alert-circle-outline" size={56} color={colors.textLight} />
          <Text style={styles.errorText}>{error || 'Recipe not found.'}</Text>
          <Button title="Go Back" variant="outline" onPress={() => router.back()} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {recipe.image ? (
            <Image source={recipeImageSource(recipe)} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholderImage}>
              <Ionicons name="restaurant" size={56} color={colors.primary} />
              <Text style={styles.placeholderText}>{recipe.area || 'Ethiopian'}</Text>
            </View>
          )}

          <View style={styles.metaRow}>
            {!!recipe.category && (
              <View style={styles.metaChip}>
                <Ionicons name="pricetag-outline" size={14} color={colors.primary} />
                <Text style={styles.metaChipText}>{recipe.category}</Text>
              </View>
            )}
            {!!recipe.area && (
              <View style={styles.metaChip}>
                <Ionicons name="location-outline" size={14} color={colors.primary} />
                <Text style={styles.metaChipText}>{recipe.area}</Text>
              </View>
            )}
            {!!recipe.servings && (
              <View style={styles.metaChip}>
                <Ionicons name="people-outline" size={14} color={colors.primary} />
                <Text style={styles.metaChipText}>{recipe.servings} servings</Text>
              </View>
            )}
            {!!recipe.readyInMinutes && recipe.readyInMinutes < 2880 && (
              <View style={styles.metaChip}>
                <Ionicons name="time-outline" size={14} color={colors.primary} />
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

          <View style={styles.myNotesCard}>
            <Text style={styles.myNotesTitle}>Your rating</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((star) => (
                <TouchableOpacity key={star} onPress={() => handleRate(star)} hitSlop={6}>
                  <Ionicons
                    name={star <= rating ? 'star' : 'star-outline'}
                    size={28}
                    color={star <= rating ? colors.gold : colors.border}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.myNotesTitle}>Personal notes</Text>
            <TextInput
              style={styles.noteInput}
              value={noteText}
              onChangeText={setNoteText}
              onBlur={handleNoteSave}
              placeholder="e.g. less berbere for the kids, add more ginger..."
              placeholderTextColor={colors.textLight}
              multiline
            />
            {!!note && noteText !== note && (
              <TouchableOpacity onPress={handleNoteSave} style={styles.noteSave}>
                <Text style={styles.noteSaveText}>Save note</Text>
              </TouchableOpacity>
            )}
          </View>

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
            {!!recipe.isCustom && (
              <View style={styles.actionRow}>
                <Button
                  title="Edit"
                  icon="create-outline"
                  variant="outline"
                  onPress={() => router.push(`/recipe/new?edit=${recipe.id}`)}
                  style={styles.actionButton}
                />
                <Button
                  title="Delete"
                  icon="trash-outline"
                  variant="outline"
                  onPress={handleDelete}
                  style={styles.actionButton}
                />
              </View>
            )}
          </View>

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Ingredients</Text>
            <UnitsToggle />
          </View>
          <View style={styles.card}>
            {recipe.ingredients.map((ing, index) => (
              <View key={`${ing.name}-${index}`} style={styles.ingredientRow}>
                <View style={styles.bullet} />
                <Text style={styles.ingredientText}>
                  {ing.measure ? `${convertMeasure(ing.measure, units)} ` : ''}
                  {ing.name}
                </Text>
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, styles.sectionStandalone]}>Instructions</Text>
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

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  errorText: {
    color: colors.textSecondary,
    textAlign: 'center',
  },
  content: {
    paddingBottom: SPACING.xxl,
  },
  image: {
    width: '100%',
    height: 260,
    backgroundColor: colors.border,
  },
  placeholderImage: {
    width: '100%',
    height: 260,
    backgroundColor: colors.primary + '14',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    marginTop: SPACING.sm,
    fontSize: 18,
    fontWeight: '700',
    color: colors.primary,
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
  shareButton: {
    padding: SPACING.xs,
  },
  myNotesCard: {
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.md,
    padding: SPACING.md,
  },
  myNotesTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.xs,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: SPACING.md,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 14,
    color: colors.text,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  noteSave: {
    alignSelf: 'flex-end',
    marginTop: SPACING.xs,
  },
  noteSaveText: {
    color: colors.secondary,
    fontWeight: '700',
    fontSize: 13,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
  },
  tagChip: {
    backgroundColor: colors.gold + '26',
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.earth,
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
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: BORDER_RADIUS.round,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  metaChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SPACING.lg,
    marginHorizontal: SPACING.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  sectionStandalone: {
    marginTop: SPACING.lg,
    marginHorizontal: SPACING.lg,
  },
  card: {
    backgroundColor: colors.surface,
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
    backgroundColor: colors.primary,
    marginRight: SPACING.sm,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  instructions: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.text,
  },
});
