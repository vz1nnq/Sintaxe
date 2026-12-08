import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../theme';

const TABS = [
  { key: 'inicio', label: 'Início', icon: '⌂' },
  { key: 'cursos', label: 'Cursos', icon: '</>' },
  { key: 'tutor', label: 'Tutor IA', icon: '✦' },
  { key: 'perfil', label: 'Perfil', icon: '●' },
];

export default function BottomNavBar({ activeTab, onSelectTab }) {
  return (
    <View style={styles.container}>
      <View style={styles.pill}>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.item}
              onPress={() => onSelectTab(tab.key)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
            >
              <Text style={[styles.icon, isActive && styles.activeText]}>{tab.icon}</Text>
              <Text style={[styles.label, isActive && styles.activeText]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.homeIndicator} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'transparent',
    paddingTop: 7,
    paddingBottom: 4,
    paddingHorizontal: 17,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 28,
    paddingHorizontal: 5,
    paddingVertical: 7,
    shadowColor: '#000000',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  item: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  icon: {
    color: '#94A3B8',
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 21,
  },
  label: {
    color: '#94A3B8',
    fontSize: 10,
    fontWeight: '600',
  },
  activeText: {
    color: COLORS.primary,
  },
  homeIndicator: {
    width: 105,
    height: 4,
    borderRadius: 3,
    alignSelf: 'center',
    backgroundColor: '#94A3B8',
    marginTop: 9,
  },
});
