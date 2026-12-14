import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import Header from '../../components/Header';
import Button from '../../components/Button';
import { useSavedRecipes } from '../../context/SavedContext';
import { getRecipeById } from '../../services/api';
import { SPACING, BORDER_RADIUS } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function RecipeFormScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { edit } = useLocalSearchParams();
  const { upsertRecipe } = useSavedRecipes();
  const isEditing = Boolean(edit);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [servings, setServings] = useState('');
  const [minutes, setMinutes] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [instructions, setInstructions] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!edit) return;
    getRecipeById(edit).then((recipe) => {
      if (!recipe) return;
      setTitle(recipe.title || '');
      setCategory(recipe.category || '');
      setServings(recipe.servings ? String(recipe.servings) : '');
      setMinutes(recipe.readyInMinutes ? String(recipe.readyInMinutes) : '');
      setImageUrl(recipe.image || '');
      setIngredients(
        (recipe.ingredients || []).map((i) => i.name).join('\n')
      );
      setInstructions(recipe.instructions || '');
    });
  }, [edit]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Missing title', 'Please give your recipe a name.');
      return;
    }
    if (!instructions.trim()) {
      Alert.alert('Missing instructions', 'Please add cooking instructions.');
      return;
    }

    setSaving(true);
    const recipe = {
      id: edit || `custom-${Date.now()}`,
      isCustom: true,
      title: title.trim(),
      image: imageUrl.trim() || null,
      category: category.trim() || 'Custom',
      area: 'Ethiopia',
      tags: 'custom',
      servings: parseInt(servings, 10) || null,
      readyInMinutes: parseInt(minutes, 10) || null,
      ingredients: ingredients
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((name) => ({ name, measure: '' })),
      instructions: instructions.trim(),
    };

    await upsertRecipe(recipe);
    setSaving(false);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header title={isEditing ? 'Edit Recipe' : 'New Recipe'} showBack onBackPress={() => router.back()} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Field label="Recipe name *">
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="e.g. Mom's Tibs"
              placeholderTextColor={colors.textLight}
            />
          </Field>

          <View style={styles.row}>
            <Field label="Category" style={styles.half}>
              <TextInput
                style={styles.input}
                value={category}
                onChangeText={setCategory}
                placeholder="e.g. Ethiopian"
                placeholderTextColor={colors.textLight}
              />
            </Field>
            <Field label="Servings" style={styles.half}>
              <TextInput
                style={styles.input}
                value={servings}
                onChangeText={setServings}
                placeholder="4"
                placeholderTextColor={colors.textLight}
                keyboardType="number-pad"
              />
            </Field>
          </View>

          <View style={styles.row}>
            <Field label="Cook time (minutes)" style={styles.half}>
              <TextInput
                style={styles.input}
                value={minutes}
                onChangeText={setMinutes}
                placeholder="30"
                placeholderTextColor={colors.textLight}
                keyboardType="number-pad"
              />
            </Field>
            <Field label="Image URL (optional)" style={styles.half}>
              <TextInput
                style={styles.input}
                value={imageUrl}
                onChangeText={setImageUrl}
                placeholder="https://..."
                placeholderTextColor={colors.textLight}
                autoCapitalize="none"
                keyboardType="url"
              />
            </Field>
          </View>

          <Field label="Ingredients — one per line">
            <TextInput
              style={[styles.input, styles.textArea]}
              value={ingredients}
              onChangeText={setIngredients}
              placeholder={'2 cups teff flour\n1 tsp salt\nWater as needed'}
              placeholderTextColor={colors.textLight}
              multiline
            />
          </Field>

          <Field label="Instructions *">
            <TextInput
              style={[styles.input, styles.textAreaLarge]}
              value={instructions}
              onChangeText={setInstructions}
              placeholder="Step-by-step instructions..."
              placeholderTextColor={colors.textLight}
              multiline
            />
          </Field>

          <Button
            title={isEditing ? 'Save Changes' : 'Create Recipe'}
            icon="checkmark-circle"
            onPress={handleSave}
            loading={saving}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Field({ label, children, style }) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xxl,
  },
  field: {
    marginBottom: SPACING.md,
  },
  half: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    fontSize: 15,
    color: colors.text,
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  textAreaLarge: {
    minHeight: 180,
    textAlignVertical: 'top',
  },
});
