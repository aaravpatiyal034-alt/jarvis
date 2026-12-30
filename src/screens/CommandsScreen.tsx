import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';
import {
  getBatterySummary,
  getDeviceSummary,
  type BatterySummary,
} from '@/services/device';

interface CommandsScreenProps {
  onRunCommand: (command: string) => void;
}

const QUICK_ACTIONS = [
  { label: 'Battery Report', desc: 'Live level & charging status', cmd: 'battery' },
  { label: 'Device Diagnostics', desc: 'Model, Android OS & RAM', cmd: 'device info' },
  { label: 'Current Time', desc: 'Local clock & date', cmd: 'time' },
  { label: 'Read Clipboard', desc: 'Inspect copied text', cmd: 'read clipboard' },
  { label: 'Open Settings', desc: 'Android system settings', cmd: 'open settings' },
  { label: 'Open Phone Dialer', desc: 'Launch native dialer', cmd: 'open phone' },
  { label: 'Plan My Day', desc: 'Quick mobile focus protocol', cmd: 'plan my day' },
  { label: 'Flip a Coin', desc: 'Instant heads or tails', cmd: 'flip coin' },
  { label: 'Roll a Dice', desc: 'Random 1-6 roll', cmd: 'roll dice' },
  { label: 'All Commands', desc: 'Full Jarvis command list', cmd: 'help' },
];

export function CommandsScreen({ onRunCommand }: CommandsScreenProps) {
  const [battery, setBattery] = useState<BatterySummary | null>(null);
  const device = getDeviceSummary();

  useEffect(() => {
    let active = true;
    getBatterySummary().then((summary) => {
      if (active) setBattery(summary);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.statusCard}>
        <Text style={styles.cardEyebrow}>DEVICE TELEMETRY</Text>
        <Text style={styles.deviceTitle}>
          {device.manufacturer} {device.model}
        </Text>
        <Text style={styles.deviceMeta}>
          {device.osName} {device.osVersion} • RAM {device.memoryGb}
        </Text>
        <View style={styles.statRow}>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>BATTERY</Text>
            <Text style={styles.statValue}>
              {battery?.percent !== null && battery?.percent !== undefined
                ? `${battery.percent}%`
                : '—'}
            </Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statLabel}>POWER</Text>
            <Text style={styles.statValue}>
              {battery?.stateLabel ?? 'Checking...'}
            </Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionTitle}>One-Tap Commands</Text>
      <View style={styles.grid}>
        {QUICK_ACTIONS.map((item) => (
          <Pressable
            key={item.cmd}
            style={({ pressed }) => [
              styles.actionCard,
              pressed && styles.actionCardPressed,
            ]}
            onPress={() => onRunCommand(item.cmd)}
          >
            <Text style={styles.actionLabel}>{item.label}</Text>
            <Text style={styles.actionDesc}>{item.desc}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  statusCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  cardEyebrow: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  deviceTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  deviceMeta: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
    marginBottom: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.surfaceElevated,
    borderRadius: radii.sm,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statLabel: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionCard: {
    width: '47.5%',
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  actionCardPressed: {
    opacity: 0.75,
    borderColor: colors.accent,
  },
  actionLabel: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
  },
  actionDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 16,
  },
});
