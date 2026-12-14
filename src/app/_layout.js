import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SavedRecipesProvider } from '../context/SavedContext';
import { PlanProvider } from '../context/PlanContext';
import { ThemeProvider } from '../context/ThemeContext';
import ErrorBoundary from '../components/ErrorBoundary';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <SavedRecipesProvider>
          <PlanProvider>
            <ErrorBoundary>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="recipe/[id]" />
                <Stack.Screen name="recipe/new" />
                <Stack.Screen name="recipe/print" />
                <Stack.Screen name="cook/[id]" />
              </Stack>
            </ErrorBoundary>
          </PlanProvider>
        </SavedRecipesProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
