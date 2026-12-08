import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../theme';

export default function SyntaxLogo({ compact = false }) {
  return (
    <View style={styles.container} accessibilityLabel="Sintaxe">
      <Text style={[styles.mark, compact && styles.compact]}>{'< / >'}</Text>
      {!compact ? <Text style={styles.name}>SINTAXE</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  mark: {
    color: COLORS.primary,
    fontFamily: 'monospace',
    fontSize: 19,
    fontWeight: '800',
    textShadowColor: COLORS.primaryGlow,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  compact: {
    fontSize: 16,
  },
  name: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
});
