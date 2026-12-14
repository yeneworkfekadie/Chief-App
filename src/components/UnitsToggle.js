import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SPACING, BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

const OPTIONS = [
  { key: 'us', label: 'US' },
  { key: 'metric', label: 'Metric' },
];

const UnitsToggle = () => {
  const { colors, units, updateUnits } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.wrap}>
      {OPTIONS.map((opt) => {
        const active = units === opt.key;
        return (
          <TouchableOpacity
            key={opt.key}
            style={[styles.option, active && styles.optionActive]}
            onPress={() => updateUnits(opt.key)}
            hitSlop={4}
          >
            <Text style={[styles.optionText, active && styles.optionTextActive]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const createStyles = (colors) => StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 2,
  },
  option: {
    paddingHorizontal: SPACING.sm + 2,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.round,
  },
  optionActive: {
    backgroundColor: colors.primary,
  },
  optionText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  optionTextActive: {
    color: colors.white,
  },
});

export default UnitsToggle;
