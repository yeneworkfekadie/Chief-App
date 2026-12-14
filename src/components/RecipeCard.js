import React, { useMemo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FONTS, SPACING, BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { recipeImageSource } from '../utils/images';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - SPACING.lg * 2;

const RecipeCard = ({ recipe, onPress, onSave, isSaved }) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <TouchableOpacity style={styles.container} onPress={() => onPress(recipe)} activeOpacity={0.8}>
      {recipe.image || recipe.strMealThumb ? (
        <Image
          source={recipeImageSource(recipe)}
          style={styles.image}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholder}>
          <Ionicons name="restaurant" size={48} color={colors.primary} />
          <Text style={styles.placeholderText}>{recipe.area || 'Local'}</Text>
        </View>
      )}
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {recipe.title || recipe.strMeal}
          </Text>
          <View style={styles.metaContainer}>
            {!!recipe.readyInMinutes && (
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={14} color={colors.white} />
                <Text style={styles.metaText}>
                  {recipe.readyInMinutes >= 60
                    ? `${Math.round(recipe.readyInMinutes / 60)}h`
                    : `${recipe.readyInMinutes} min`}
                </Text>
              </View>
            )}
            {!!recipe.servings && (
              <View style={styles.metaItem}>
                <Ionicons name="people-outline" size={14} color={colors.white} />
                <Text style={styles.metaText}>{recipe.servings} servings</Text>
              </View>
            )}
          </View>
        </View>
        <TouchableOpacity
          style={styles.saveButton}
          onPress={(e) => {
            e.stopPropagation();
            onSave(recipe);
          }}
        >
          <Ionicons
            name={isSaved ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={isSaved ? colors.primary : colors.white}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const createStyles = (colors) => StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 200,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    marginBottom: SPACING.md,
    alignSelf: 'center',
    backgroundColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary + '14',
  },
  placeholderText: {
    marginTop: SPACING.xs,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: colors.primary,
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: colors.white,
    marginBottom: SPACING.xs,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  metaText: {
    fontSize: FONTS.sizes.xs,
    color: colors.white,
    marginLeft: SPACING.xs,
  },
  saveButton: {
    padding: SPACING.sm,
  },
});

export default RecipeCard;
