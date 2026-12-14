import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import { useMealPlan, getWeekDays, dateKeyFor } from '../../context/PlanContext';
import { useSavedRecipes } from '../../context/SavedContext';
import { getRecipeById } from '../../services/api';
import { recipeImageSource } from '../../utils/images';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function PlannerScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { plan, loaded, addMeal, removeMeal } = useMealPlan();
  const { recipes: savedRecipes } = useSavedRecipes();
  const [weekOffset, setWeekOffset] = useState(0);
  const [weekAnchor] = useState(() => new Date());
  const days = useMemo(
    () =>
      getWeekDays(
        new Date(weekAnchor.getTime() + weekOffset * 7 * 24 * 60 * 60 * 1000)
      ),
    [weekAnchor, weekOffset]
  );
  const [selectedDay, setSelectedDay] = useState(() => dateKeyFor(new Date()));
  const [pickerVisible, setPickerVisible] = useState(false);

  const dayMeals = plan[selectedDay] || [];
  const plannedCount = Object.values(plan).reduce((sum, meals) => sum + meals.length, 0);

  const handlePickRecipe = async (recipe) => {
    // Fetch the full recipe so ingredients are available for the shopping list
    const full = await getRecipeById(recipe.id).catch(() => null);
    await addMeal(selectedDay, full || recipe);
    setPickerVisible(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Meal Planner" />

      <View style={styles.weekNav}>
        <TouchableOpacity onPress={() => setWeekOffset((w) => w - 1)} style={styles.weekNavButton} hitSlop={8}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.weekRange}>
          {days[0].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} –{' '}
          {days[6].date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          {weekOffset === 0 ? ' · This week' : ''}
        </Text>
        <TouchableOpacity onPress={() => setWeekOffset((w) => w + 1)} style={styles.weekNavButton} hitSlop={8}>
          <Ionicons name="chevron-forward" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.weekStrip}>
        {days.map((day) => {
          const count = (plan[day.key] || []).length;
          const active = day.key === selectedDay;
          return (
            <TouchableOpacity
              key={day.key}
              style={[styles.dayChip, active && styles.dayChipActive]}
              onPress={() => setSelectedDay(day.key)}
            >
              <Text style={[styles.dayWeekday, active && styles.dayTextActive]}>
                {day.weekday}
              </Text>
              <Text style={[styles.dayNumber, active && styles.dayTextActive]}>
                {day.day}
              </Text>
              {count > 0 && (
                <View style={[styles.dayBadge, active && styles.dayBadgeActive]}>
                  <Text style={styles.dayBadgeText}>{count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.dayHeader}>
        <Text style={styles.dayTitle}>
          {days.find((d) => d.key === selectedDay)?.weekday},{' '}
          {days.find((d) => d.key === selectedDay)?.date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })}
        </Text>
        <Text style={styles.dayCount}>{dayMeals.length} meal{dayMeals.length === 1 ? '' : 's'}</Text>
      </View>

      {!loaded ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : dayMeals.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="calendar-outline" size={56} color={colors.textLight} />
          <Text style={styles.emptyTitle}>Nothing planned</Text>
          <Text style={styles.emptySubtext}>Add a meal to this day</Text>
        </View>
      ) : (
        <FlatList
          data={dayMeals}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.mealRow}
              onPress={() => router.push(`/recipe/${item.id}`)}
              activeOpacity={0.8}
            >
              <Image source={recipeImageSource(item)} style={styles.mealThumb} resizeMode="cover" />
              <View style={styles.mealInfo}>
                <Text style={styles.mealTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                {!!item.area && <Text style={styles.mealMeta}>{item.area}</Text>}
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeMeal(selectedDay, item.id)}
                hitSlop={8}
              >
                <Ionicons name="close-circle" size={24} color={colors.textLight} />
              </TouchableOpacity>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      <TouchableOpacity style={styles.addButton} onPress={() => setPickerVisible(true)}>
        <Ionicons name="add" size={24} color={colors.white} />
        <Text style={styles.addButtonText}>Add Meal</Text>
      </TouchableOpacity>

      {plannedCount > 0 && (
        <Text style={styles.weekSummary}>
          {plannedCount} meal{plannedCount === 1 ? '' : 's'} planned this week
        </Text>
      )}

      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add to {selectedDay}</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}>
                <Ionicons name="close" size={26} color={colors.text} />
              </TouchableOpacity>
            </View>
            {savedRecipes.length === 0 ? (
              <View style={styles.modalEmpty}>
                <Ionicons name="bookmark-outline" size={40} color={colors.textLight} />
                <Text style={styles.emptySubtext}>
                  No saved recipes yet. Save recipes from Discover first.
                </Text>
              </View>
            ) : (
              <FlatList
                data={savedRecipes}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.pickerRow}
                    onPress={() => handlePickRecipe(item)}
                  >
                    <Image source={recipeImageSource(item)} style={styles.mealThumb} resizeMode="cover" />
                    <Text style={styles.pickerTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                    <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
                  </TouchableOpacity>
                )}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </Modal>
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
  weekNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    marginTop: SPACING.sm,
  },
  weekNavButton: {
    padding: SPACING.xs,
  },
  weekRange: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  weekStrip: {
    flexGrow: 0,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
  },
  dayChip: {
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    marginRight: SPACING.sm,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minWidth: 56,
  },
  dayChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayWeekday: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
  },
  dayNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    marginTop: 2,
  },
  dayTextActive: {
    color: colors.white,
  },
  dayBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  dayBadgeActive: {
    backgroundColor: colors.white,
  },
  dayBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
  },
  dayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.md,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  dayCount: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: 120,
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  mealThumb: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: colors.border,
  },
  mealInfo: {
    flex: 1,
    marginLeft: SPACING.sm,
  },
  mealTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  mealMeta: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 2,
  },
  removeButton: {
    padding: SPACING.xs,
  },
  addButton: {
    position: 'absolute',
    bottom: SPACING.lg,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    backgroundColor: colors.primary,
    borderRadius: BORDER_RADIUS.round,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.xl,
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: { elevation: 4 },
    }),
  },
  addButtonText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  weekSummary: {
    position: 'absolute',
    bottom: SPACING.sm,
    alignSelf: 'center',
    fontSize: 12,
    color: colors.textLight,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: '70%',
    paddingBottom: SPACING.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  modalEmpty: {
    alignItems: 'center',
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  pickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  pickerTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    marginLeft: SPACING.sm,
  },
});
