import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useKeepAwake } from 'expo-keep-awake';
import Button from '../../components/Button';
import { getRecipeById } from '../../services/api';
import { parseSteps } from '../../utils/recipeSteps';
import { addCookedRecipe } from '../../services/storage';
import { recipeImageSource } from '../../utils/images';
import { convertMeasure } from '../../utils/units';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function CookScreen() {
  const { colors, units } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [checkedIngredients, setCheckedIngredients] = useState(() => new Set());
  const [timerEnd, setTimerEnd] = useState(null);
  const [timerRemaining, setTimerRemaining] = useState(0);

  useKeepAwake('cooking-mode');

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
        if (mounted) setError('Could not load this recipe.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const steps = useMemo(() => parseSteps(recipe?.instructions), [recipe]);
  const currentStep = steps[stepIndex];
  const progress = steps.length > 0 ? (stepIndex + 1) / steps.length : 0;
  const isLastStep = stepIndex === steps.length - 1;

  const stepDuration = useMemo(() => {
    const match = currentStep?.match(/(\d+)\s*(minutes?|mins?|hours?|hrs?)/i);
    if (!match) return null;
    const value = parseInt(match[1], 10);
    return /hour|hr/i.test(match[2]) ? value * 3600 : value * 60;
  }, [currentStep]);

  useEffect(() => {
    if (!timerEnd) return;
    const tick = () => {
      const remaining = Math.max(0, Math.round((timerEnd - Date.now()) / 1000));
      setTimerRemaining(remaining);
      if (remaining <= 0) {
        setTimerEnd(null);
        Alert.alert('Timer done', 'Your step timer has finished.');
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [timerEnd]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const toggleIngredient = (index) => {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeButton} hitSlop={8}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.titleWrap}>
          <Text style={styles.title} numberOfLines={1}>
            {recipe ? recipe.title : 'Cooking'}
          </Text>
          {steps.length > 0 && (
            <Text style={styles.stepCounter}>
              Step {stepIndex + 1} of {steps.length}
            </Text>
          )}
        </View>
        <View style={styles.closeButton} />
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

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
        <>
          <ScrollView contentContainerStyle={styles.stepContent} showsVerticalScrollIndicator={false}>
            {showIngredients && recipe.ingredients.length > 0 && (
              <View style={styles.ingredientsPanel}>
                <Text style={styles.ingredientsTitle}>Ingredients</Text>
                {recipe.ingredients.map((ing, index) => {
                  const checked = checkedIngredients.has(index);
                  return (
                    <TouchableOpacity
                      key={`${ing.name}-${index}`}
                      style={styles.ingredientRow}
                      onPress={() => toggleIngredient(index)}
                      activeOpacity={0.7}
                    >
                      <View style={[styles.checkBox, checked && styles.checkBoxChecked]}>
                        {checked && <Ionicons name="checkmark" size={14} color={colors.white} />}
                      </View>
                      <Text style={[styles.ingredientText, checked && styles.ingredientChecked]}>
                        {ing.measure ? `${convertMeasure(ing.measure, units)} ` : ''}
                        {ing.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <View style={styles.stepCard}>
              <Text style={styles.stepLabel}>Step {stepIndex + 1}</Text>
              <Text style={styles.stepText}>{currentStep}</Text>
            </View>

            {!!stepDuration && (
              <View style={styles.timerRow}>
                {timerEnd ? (
                  <View style={styles.timerActive}>
                    <Ionicons name="timer" size={20} color={colors.secondary} />
                    <Text style={styles.timerText}>{formatTime(timerRemaining)}</Text>
                    <TouchableOpacity onPress={() => setTimerEnd(null)} hitSlop={8}>
                      <Text style={styles.timerCancel}>Cancel</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Button
                    title={`Start ${Math.round(stepDuration / 60)} min timer`}
                    variant="outline"
                    icon="timer-outline"
                    onPress={() => setTimerEnd(Date.now() + stepDuration * 1000)}
                  />
                )}
              </View>
            )}

            {!!recipe.image && stepIndex === 0 && (
              <Image source={recipeImageSource(recipe)} style={styles.thumb} resizeMode="cover" />
            )}
          </ScrollView>

          <View style={styles.footer}>
            <Button
              title="Ingredients"
              variant="outline"
              icon={showIngredients ? 'chevron-up' : 'chevron-down'}
              iconPosition="right"
              onPress={() => setShowIngredients((v) => !v)}
              style={styles.ingredientsButton}
            />
            <View style={styles.navRow}>
              <Button
                title="Previous"
                variant="outline"
                onPress={() => setStepIndex((i) => Math.max(0, i - 1))}
                disabled={stepIndex === 0}
                style={styles.navButton}
              />
              {isLastStep ? (
                <Button
                  title="Finish"
                  icon="checkmark-circle"
                  onPress={async () => {
                    if (recipe) await addCookedRecipe(recipe.id);
                    router.back();
                  }}
                  style={styles.navButton}
                />
              ) : (
                <Button
                  title="Next"
                  icon="arrow-forward"
                  iconPosition="right"
                  onPress={() => setStepIndex((i) => Math.min(steps.length - 1, i + 1))}
                  style={styles.navButton}
                />
              )}
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
  },
  closeButton: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  stepCounter: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 1,
  },
  progressTrack: {
    height: 4,
    backgroundColor: colors.border,
    marginHorizontal: SPACING.lg,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 2,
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
  stepContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.md,
  },
  stepCard: {
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: { elevation: 3 },
    }),
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  stepText: {
    fontSize: 20,
    lineHeight: 30,
    color: colors.text,
  },
  timerRow: {
    marginTop: SPACING.md,
    alignItems: 'center',
  },
  timerActive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: colors.secondary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  timerText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.secondary,
    fontVariant: ['tabular-nums'],
  },
  timerCancel: {
    color: colors.textLight,
    fontWeight: '600',
    marginLeft: SPACING.sm,
  },
  thumb: {
    width: '100%',
    height: 160,
    borderRadius: BORDER_RADIUS.lg,
    marginTop: SPACING.md,
    backgroundColor: colors.border,
  },
  ingredientsPanel: {
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  ingredientsTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: SPACING.sm,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  checkBoxChecked: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  ingredientText: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
  },
  ingredientChecked: {
    textDecorationLine: 'line-through',
    color: colors.textLight,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  ingredientsButton: {
    marginBottom: SPACING.sm,
  },
  navRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  navButton: {
    flex: 1,
  },
});
