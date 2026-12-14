import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS, DARK_COLORS } from '../constants/theme';
import { getUnits, setUnits } from '../services/storage';

const THEME_KEY = 'chefapp.theme';
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState('system'); // 'light' | 'dark' | 'system'
  const [units, setUnitsState] = useState('us');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_KEY),
      getUnits(),
    ])
      .then(([savedTheme, savedUnits]) => {
        if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'system') {
          setModeState(savedTheme);
        }
        setUnitsState(savedUnits);
      })
      .finally(() => setLoaded(true));
  }, []);

  const setMode = useCallback(async (next) => {
    setModeState(next);
    await AsyncStorage.setItem(THEME_KEY, next);
  }, []);

  const updateUnits = useCallback(async (next) => {
    setUnitsState(next);
    await setUnits(next);
  }, []);

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark';

  const toggle = useCallback(() => {
    setMode(isDark ? 'light' : 'dark');
  }, [isDark, setMode]);

  const colors = isDark ? DARK_COLORS : COLORS;

  const value = useMemo(
    () => ({ mode, setMode, toggle, isDark, colors, units, updateUnits, loaded }),
    [mode, setMode, toggle, isDark, colors, units, updateUnits, loaded]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
