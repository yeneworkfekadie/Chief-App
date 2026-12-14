import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Platform,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getRecipeById } from '../../services/api';
import { recipeImageSource } from '../../utils/images';

// Print-friendly recipe view — always light, designed for window.print() on web.
export default function PrintRecipeScreen() {
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecipeById(id)
      .then(setRecipe)
      .finally(() => setLoading(false));
  }, [id]);

  const handlePrint = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.print) {
      window.print();
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1C1917" />
      </View>
    );
  }

  if (!recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Recipe not found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.page}>
      {Platform.OS === 'web' && (
        <View style={styles.toolbar}>
          <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
            <Ionicons name="print" size={18} color="#FFFFFF" />
            <Text style={styles.printButtonText}>Print</Text>
          </TouchableOpacity>
        </View>
      )}
      <ScrollView contentContainerStyle={styles.content}>
        {recipeImageSource(recipe) ? (
          <Image source={recipeImageSource(recipe)} style={styles.image} resizeMode="cover" />
        ) : null}
        <Text style={styles.title}>{recipe.title}</Text>
        <View style={styles.metaRow}>
          {!!recipe.category && <Text style={styles.meta}>{recipe.category}</Text>}
          {!!recipe.area && <Text style={styles.meta}> · {recipe.area}</Text>}
          {!!recipe.servings && <Text style={styles.meta}> · Serves {recipe.servings}</Text>}
          {!!recipe.readyInMinutes && recipe.readyInMinutes < 2880 && (
            <Text style={styles.meta}>
              {' '}· {recipe.readyInMinutes >= 60
                ? `${Math.round(recipe.readyInMinutes / 60)}h`
                : `${recipe.readyInMinutes} min`}
            </Text>
          )}
        </View>

        <Text style={styles.sectionTitle}>Ingredients</Text>
        {recipe.ingredients.map((ing, i) => (
          <Text key={`${ing.name}-${i}`} style={styles.ingredient}>
            • {ing.measure ? `${ing.measure} ` : ''}{ing.name}
          </Text>
        ))}

        <Text style={styles.sectionTitle}>Instructions</Text>
        <Text style={styles.instructions}>{recipe.instructions}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: '#57534E',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 16,
  },
  printButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#1C1917',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  printButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },
  content: {
    padding: 24,
    paddingTop: 0,
    maxWidth: 720,
    width: '100%',
    alignSelf: 'center',
  },
  image: {
    width: '100%',
    height: 280,
    borderRadius: 12,
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1C1917',
  },
  metaRow: {
    marginTop: 4,
    marginBottom: 8,
  },
  meta: {
    fontSize: 14,
    color: '#57534E',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1C1917',
    marginTop: 24,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ingredient: {
    fontSize: 15,
    color: '#1C1917',
    lineHeight: 24,
  },
  instructions: {
    fontSize: 15,
    color: '#1C1917',
    lineHeight: 24,
    whiteSpace: 'pre-wrap',
  },
});
