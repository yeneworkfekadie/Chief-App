import React, { useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import { useMealPlan, getWeekDays } from '../../context/PlanContext';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

function ingredientKey(name) {
  return name.trim().toLowerCase();
}

export default function ShoppingScreen() {
  const { plan, loaded, checkedItems, toggleChecked } = useMealPlan();
  const days = useMemo(() => getWeekDays(), []);

  const { items, plannedCount } = useMemo(() => {
    const merged = new Map();
    let count = 0;
    days.forEach((day) => {
      (plan[day.key] || []).forEach((recipe) => {
        count += 1;
        recipe.ingredients.forEach((ing) => {
          const key = ingredientKey(ing.name);
          if (!merged.has(key)) {
            merged.set(key, { key, name: ing.name, measures: new Set() });
          }
          if (ing.measure) merged.get(key).measures.add(ing.measure);
        });
      });
    });
    const items = [...merged.values()].map((item) => ({
      ...item,
      measures: [...item.measures],
    }));
    items.sort((a, b) => a.name.localeCompare(b.name));
    return { items, plannedCount: count };
  }, [plan, days]);

  const checkedCount = items.filter((i) => checkedItems.includes(i.key)).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Shopping List" />

      {!loaded ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="cart-outline" size={56} color={COLORS.textLight} />
          <Text style={styles.emptyTitle}>Your list is empty</Text>
          <Text style={styles.emptySubtext}>
            Plan some meals and their ingredients will appear here
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.summaryBar}>
            <Text style={styles.summaryText}>
              {items.length} ingredients from {plannedCount} planned meal
              {plannedCount === 1 ? '' : 's'}
            </Text>
            <Text style={styles.summaryChecked}>{checkedCount} checked</Text>
          </View>
          <FlatList
            data={items}
            keyExtractor={(item) => item.key}
            renderItem={({ item }) => {
              const checked = checkedItems.includes(item.key);
              return (
                <TouchableOpacity
                  style={styles.itemRow}
                  onPress={() => toggleChecked(item.key)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
                    {checked && <Ionicons name="checkmark" size={16} color={COLORS.white} />}
                  </View>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.itemName, checked && styles.itemNameChecked]}>
                      {item.name}
                    </Text>
                    {item.measures.length > 0 && (
                      <Text style={styles.itemMeasures} numberOfLines={1}>
                        {item.measures.join(' / ')}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              );
            }}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </>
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
    textAlign: 'center',
  },
  summaryBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  summaryText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  summaryChecked: {
    fontSize: 13,
    color: COLORS.success,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: COLORS.success,
    borderColor: COLORS.success,
  },
  itemInfo: {
    flex: 1,
    marginLeft: SPACING.md,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  itemNameChecked: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  itemMeasures: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
});
