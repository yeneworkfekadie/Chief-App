import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Header from '../../components/Header';
import RecipeCard from '../../components/RecipeCard';
import { useSavedRecipes } from '../../context/SavedContext';
import { COLORS, SPACING } from '../../constants/theme';

export default function SavedScreen() {
  const { recipes, loaded, isSaved, toggleRecipe } = useSavedRecipes();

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
            <Ionicons name="add-circle" size={26} color={COLORS.primary} />
          </TouchableOpacity>
        }
      />

      {!loaded ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : recipes.length === 0 ? (
        <View style={styles.center}>
          <Ionicons name="bookmark-outline" size={56} color={COLORS.textLight} />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  addButton: {
    padding: SPACING.xs,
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
  browseButton: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  browseText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
});
