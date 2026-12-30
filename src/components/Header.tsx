import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';
import type { AssistantMode } from '@/types/chat';

interface HeaderProps {
  mode: AssistantMode;
}

export function Header({ mode }: HeaderProps) {
  const isRemote = mode === 'remote';

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <View style={styles.coreRing}>
          <View style={styles.coreDot} />
        </View>
        <View>
          <Text style={styles.title}>JARVIS</Text>
          <Text style={styles.subtitle}>Mobile AI Assistant</Text>
        </View>
      </View>

      <View style={styles.badge}>
        <View
          style={[
            styles.statusDot,
            { backgroundColor: isRemote ? colors.online : colors.local },
          ]}
        />
        <Text style={styles.badgeText}>{isRemote ? 'Connected' : 'Local Demo'}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    backgroundColor: colors.background,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  coreRing: {
    width: 34,
    height: 34,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  coreDot: {
    width: 10,
    height: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: radii.pill,
  },
  badgeText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
});
