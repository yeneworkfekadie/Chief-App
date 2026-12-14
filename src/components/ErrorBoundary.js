import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SPACING, BORDER_RADIUS } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

class Boundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Unhandled render error:', error, info);
  }

  render() {
    const { error } = this.state;
    const { colors, children } = this.props;

    if (!error) return children;

    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Ionicons name="warning-outline" size={56} color={colors.textLight} />
        <Text style={[styles.title, { color: colors.text }]}>Something went wrong</Text>
        <Text style={[styles.message, { color: colors.textSecondary }]} numberOfLines={3}>
          {error?.message || 'An unexpected error occurred.'}
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={() => this.setState({ error: null })}
        >
          <Text style={[styles.buttonText, { color: colors.white }]}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

export default function ErrorBoundary({ children }) {
  const { colors } = useTheme();
  return (
    <Boundary colors={colors}>
      {children}
    </Boundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  message: {
    fontSize: 14,
    textAlign: 'center',
  },
  button: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.round,
  },
  buttonText: {
    fontWeight: '700',
    fontSize: 15,
  },
});
