import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

const IngredientItem = ({ ingredient, onRemove, styles, colors }) => (
  <View style={styles.ingredientItem}>
    <View style={styles.ingredientContent}>
      <View style={styles.bullet} />
      <Text style={styles.ingredientText}>{ingredient}</Text>
    </View>
    <TouchableOpacity onPress={() => onRemove(ingredient)} style={styles.removeButton}>
      <Ionicons name="close-circle" size={22} color={colors.textLight} />
    </TouchableOpacity>
  </View>
);

const IngredientList = ({ ingredients, onRemoveIngredient }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (ingredients.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="basket-outline" size={48} color={colors.textLight} />
        <Text style={styles.emptyText}>No ingredients added yet</Text>
        <Text style={styles.emptySubtext}>Add ingredients to find recipes!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your Ingredients ({ingredients.length})</Text>
      <FlatList
        data={ingredients}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <IngredientItem
            ingredient={item}
            onRemove={onRemoveIngredient}
            styles={styles}
            colors={colors}
          />
        )}
        scrollEnabled={false}
      />
    </View>
  );
};

const createStyles = (colors) => StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: colors.text,
    marginBottom: SPACING.sm,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ingredientContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginRight: SPACING.sm,
  },
  ingredientText: {
    fontSize: FONTS.sizes.md,
    color: colors.text,
    flex: 1,
  },
  removeButton: {
    padding: SPACING.xs,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: colors.textSecondary,
    marginTop: SPACING.md,
    fontWeight: '500',
  },
  emptySubtext: {
    fontSize: FONTS.sizes.sm,
    color: colors.textLight,
    marginTop: SPACING.xs,
  },
});

export default IngredientList;
