import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SavedRecipesProvider } from '../context/SavedContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <SavedRecipesProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="saved" />
          <Stack.Screen name="recipe/[id]" />
        </Stack>
      </SavedRecipesProvider>
    </SafeAreaProvider>
  );
}
