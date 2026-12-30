import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ArcCore } from '@/components/ArcCore';
import { colors, radii, spacing } from '@/constants/theme';
import type { AssistantMode, CoreState } from '@/types/chat';

interface HeaderProps {
  mode: AssistantMode;
  coreState: CoreState;
  lowMotion: boolean;
  onStopSpeaking: () => void;
}

export function Header({
  mode,
  coreState,
  lowMotion,
  onStopSpeaking,
}: HeaderProps) {
  const isRemote = mode === 'remote';
  const statusText =
    coreState === 'thinking'
      ? 'Processing...'
      : coreState === 'speaking'
        ? 'Speaking'
        : isRemote
          ? 'AI Linked'
          : 'Local Core';

  const dotColor =
    coreState === 'thinking'
      ? colors.local
      : coreState === 'speaking'
        ? colors.online
        : isRemote
          ? colors.online
          : colors.accent;

  return (
    <View style={styles.container}>
      <View style={styles.brandRow}>
        <ArcCore state={coreState} size={36} lowMotion={lowMotion} />
        <View>
          <Text style={styles.title}>JARVIS</Text>
          <Text style={styles.subtitle}>Redmi 9 Power • Mobile Core</Text>
        </View>
      </View>

      {coreState === 'speaking' ? (
        <Pressable style={styles.stopButton} onPress={onStopSpeaking}>
          <Text style={styles.stopButtonText}>Stop Voice</Text>
        </Pressable>
      ) : (
        <View style={styles.badge}>
          <View style={[styles.statusDot, { backgroundColor: dotColor }]} />
          <Text style={styles.badgeText}>{statusText}</Text>
        </View>
      )}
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
  title: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 2,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 11,
    letterSpacing: 0.3,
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
  stopButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  stopButtonText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '700',
  },
});
