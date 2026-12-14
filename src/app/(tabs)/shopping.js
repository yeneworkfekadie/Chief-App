import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  TextInput,
  FlatList,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import { useMealPlan, getWeekDays } from '../../context/PlanContext';
import { scaleMeasure, ingredientSection, sectionLabel } from '../../utils/scale';
import { COLORS, SPACING, BORDER_RADIUS } from '../../constants/theme';

const PANTRY_SUGGESTIONS = [
  'Salt', 'Sugar', 'Cooking oil', 'Water', 'Flour', 'Black pepper',
  'Berbere', 'Niter kibbeh', 'Honey', 'Vinegar',
];

function ingredientKey(name) {
  return name.trim().toLowerCase();
}

export default function ShoppingScreen() {
  const {
    plan,
    loaded,
    checkedItems,
    toggleChecked,
    pantryItems,
    togglePantryItem,
    householdSize,
    updateHouseholdSize,
  } = useMealPlan();
  const days = useMemo(() => getWeekDays(), []);
  const [pantryModalVisible, setPantryModalVisible] = useState(false);
  const [customPantryItem, setCustomPantryItem] = useState('');

  const isPantryItem = (name) =>
    pantryItems.some((p) => p.toLowerCase() === ingredientKey(name));

  const sections = useMemo(() => {
    const merged = new Map();
    let count = 0;
    days.forEach((day) => {
      (plan[day.key] || []).forEach((recipe) => {
        count += 1;
        const factor = householdSize / (recipe.servings || 4);
        (recipe.ingredients || []).forEach((ing) => {
          if (isPantryItem(ing.name)) return;
          const key = ingredientKey(ing.name);
          if (!merged.has(key)) {
            merged.set(key, {
              key,
              name: ing.name,
              measures: new Set(),
              section: ingredientSection(ing.name),
            });
          }
          const scaled = scaleMeasure(ing.measure, factor);
          if (scaled) merged.get(key).measures.add(scaled);
        });
      });
    });

    const items = [...merged.values()].map((item) => ({
      ...item,
      measures: [...item.measures],
    }));
    items.sort((a, b) => a.name.localeCompare(b.name));

    const grouped = new Map();
    items.forEach((item) => {
      if (!grouped.has(item.section)) grouped.set(item.section, []);
      grouped.get(item.section).push(item);
    });

    return [...grouped.entries()].map(([key, data]) => ({
      key,
      title: sectionLabel(key),
      data,
    }));
  }, [plan, days, householdSize, pantryItems]);

  const totalItems = sections.reduce((sum, s) => sum + s.data.length, 0);
  const checkedCount = sections
    .flatMap((s) => s.data)
    .filter((i) => checkedItems.includes(i.key)).length;

  const addCustomPantryItem = () => {
    const name = customPantryItem.trim();
    if (name) {
      togglePantryItem(name);
      setCustomPantryItem('');
      Keyboard.dismiss();
    }
  };

  const renderItem = ({ item }) => {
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
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title="Shopping List" />

      <View style={styles.controlsRow}>
        <View style={styles.householdControl}>
          <Text style={styles.householdLabel}>For</Text>
          <TouchableOpacity
            onPress={() => updateHouseholdSize(householdSize - 1)}
            style={styles.stepperButton}
            disabled={householdSize <= 1}
          >
            <Ionicons name="remove" size={16} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.householdValue}>{householdSize}</Text>
          <TouchableOpacity
            onPress={() => updateHouseholdSize(householdSize + 1)}
            style={styles.stepperButton}
          >
            <Ionicons name="add" size={16} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.householdLabel}>people</Text>
        </View>
        <TouchableOpacity
          style={styles.pantryButton}
          onPress={() => setPantryModalVisible(true)}
        >
          <Ionicons name="basket-outline" size={16} color={COLORS.textSecondary} />
          <Text style={styles.pantryButtonText}>Pantry ({pantryItems.length})</Text>
        </TouchableOpacity>
      </View>

      {!loaded ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : totalItems === 0 ? (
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
              {totalItems} ingredients · scaled for {householdSize}
            </Text>
            <Text style={styles.summaryChecked}>{checkedCount} checked</Text>
          </View>
          <SectionList
            sections={sections}
            keyExtractor={(item) => item.key}
            renderItem={renderItem}
            renderSectionHeader={({ section }) => (
              <Text style={styles.sectionHeader}>{section.title}</Text>
            )}
            stickySectionHeadersEnabled={false}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}

      <Modal
        visible={pantryModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPantryModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pantry Staples</Text>
              <TouchableOpacity onPress={() => setPantryModalVisible(false)} hitSlop={8}>
                <Ionicons name="close" size={26} color={COLORS.text} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSubtext}>
              Ingredients you always have — they're hidden from the shopping list.
            </Text>
            <View style={styles.pantryInputRow}>
              <TextInput
                style={styles.pantryInput}
                value={customPantryItem}
                onChangeText={setCustomPantryItem}
                placeholder="Add staple, e.g. honey"
                placeholderTextColor={COLORS.textLight}
                onSubmitEditing={addCustomPantryItem}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.pantryAddButton} onPress={addCustomPantryItem}>
                <Ionicons name="add" size={22} color={COLORS.white} />
              </TouchableOpacity>
            </View>
            <FlatList
              data={PANTRY_SUGGESTIONS.filter(
                (s) => !pantryItems.some((p) => p.toLowerCase() === s.toLowerCase())
              )}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pantryRow} onPress={() => togglePantryItem(item)}>
                  <Ionicons name="add-circle-outline" size={20} color={COLORS.textLight} />
                  <Text style={styles.pantryRowText}>{item}</Text>
                </TouchableOpacity>
              )}
              ListHeaderComponent={
                pantryItems.length > 0 ? (
                  <View>
                    {pantryItems.map((item) => (
                      <TouchableOpacity
                        key={item}
                        style={styles.pantryRow}
                        onPress={() => togglePantryItem(item)}
                      >
                        <Ionicons name="checkmark-circle" size={20} color={COLORS.secondary} />
                        <Text style={[styles.pantryRowText, styles.pantryRowActive]}>{item}</Text>
                      </TouchableOpacity>
                    ))}
                    <Text style={styles.pantryDivider}>Suggestions</Text>
                  </View>
                ) : null
              }
              showsVerticalScrollIndicator={false}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
  },
  householdControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
  },
  householdLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  householdValue: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    minWidth: 16,
    textAlign: 'center',
  },
  stepperButton: {
    padding: 2,
  },
  pantryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
  },
  pantryButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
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
    paddingVertical: SPACING.xs,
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
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: SPACING.md,
    marginBottom: SPACING.xs,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: BORDER_RADIUS.xl,
    borderTopRightRadius: BORDER_RADIUS.xl,
    maxHeight: '75%',
    paddingBottom: SPACING.xl,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  modalSubtext: {
    fontSize: 13,
    color: COLORS.textLight,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  pantryInputRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  pantryInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: 14,
    color: COLORS.text,
  },
  pantryAddButton: {
    width: 40,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pantryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
  },
  pantryRowText: {
    fontSize: 15,
    color: COLORS.text,
  },
  pantryRowActive: {
    color: COLORS.textSecondary,
  },
  pantryDivider: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textLight,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xs,
  },
});
