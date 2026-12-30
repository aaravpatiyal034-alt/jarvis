import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';
import { openAndroidSettings } from '@/services/device';
import type { JarvisSettings } from '@/types/chat';

interface SettingsScreenProps {
  settings: JarvisSettings;
  onUpdateSettings: (next: JarvisSettings) => void;
  onClearChat: () => void;
  onTestVoice: () => void;
}

const SPEECH_RATES = [0.85, 1.0, 1.15];

export function SettingsScreen({
  settings,
  onUpdateSettings,
  onClearChat,
  onTestVoice,
}: SettingsScreenProps) {
  const [urlDraft, setUrlDraft] = useState(settings.backendUrl);
  const [savedFlag, setSavedFlag] = useState(false);

  const handleSaveUrl = () => {
    const trimmed = urlDraft.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      Alert.alert(
        'Invalid URL',
        'Please enter a full http:// or https:// backend URL, or leave it blank for Local Core mode.'
      );
      return;
    }
    onUpdateSettings({ ...settings, backendUrl: trimmed });
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 1500);
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.sectionTitle}>Voice & Speech</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>Auto-speak Jarvis replies</Text>
            <Text style={styles.desc}>Read new responses aloud automatically</Text>
          </View>
          <Switch
            value={settings.autoSpeak}
            onValueChange={(val) =>
              onUpdateSettings({ ...settings, autoSpeak: val })
            }
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.textPrimary}
          />
        </View>

        <View style={styles.divider} />

        <Text style={styles.label}>Speech speed</Text>
        <View style={styles.rateRow}>
          {SPEECH_RATES.map((rate) => {
            const active = settings.speechRate === rate;
            return (
              <Pressable
                key={rate}
                style={[styles.rateChip, active && styles.rateChipActive]}
                onPress={() =>
                  onUpdateSettings({ ...settings, speechRate: rate })
                }
              >
                <Text
                  style={[styles.rateText, active && styles.rateTextActive]}
                >
                  {rate}x
                </Text>
              </Pressable>
            );
          })}
          <Pressable style={styles.testBtn} onPress={onTestVoice}>
            <Text style={styles.testBtnText}>Test Voice</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Redmi 9 Power Performance</Text>
      <View style={styles.card}>
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Text style={styles.label}>Battery Saver UI (Low Motion)</Text>
            <Text style={styles.desc}>
              Reduces core ring animations for extra battery life
            </Text>
          </View>
          <Switch
            value={settings.lowMotion}
            onValueChange={(val) =>
              onUpdateSettings({ ...settings, lowMotion: val })
            }
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor={colors.textPrimary}
          />
        </View>
        <View style={styles.divider} />
        <Pressable
          style={styles.secondaryBtn}
          onPress={() => openAndroidSettings()}
        >
          <Text style={styles.secondaryBtnText}>
            Open Android Settings (MIUI Battery / Autostart)
          </Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>AI Backend Connection (Optional)</Text>
      <View style={styles.card}>
        <Text style={styles.desc}>
          Leave empty to run in fast offline Local Core mode. Add your server
          proxy URL (POST JSON {'{ message, history }'} → {'{ reply }'}) for
          cloud LLM chat.
        </Text>
        <TextInput
          style={styles.input}
          placeholder="https://your-server.example.com/chat"
          placeholderTextColor={colors.textMuted}
          value={urlDraft}
          onChangeText={setUrlDraft}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        <Pressable style={styles.primaryBtn} onPress={handleSaveUrl}>
          <Text style={styles.primaryBtnText}>
            {savedFlag ? 'Saved' : 'Save Backend URL'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Data</Text>
      <View style={styles.card}>
        <Pressable style={styles.dangerBtn} onPress={onClearChat}>
          <Text style={styles.dangerBtnText}>Clear Chat History</Text>
        </Pressable>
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
  sectionTitle: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.3,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  rowText: {
    flex: 1,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  desc: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  rateChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rateChipActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  rateText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  rateTextActive: {
    color: colors.accentBright,
  },
  testBtn: {
    marginLeft: 'auto',
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
  },
  testBtnText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '700',
  },
  input: {
    height: 44,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    fontSize: 13,
  },
  primaryBtn: {
    height: 42,
    borderRadius: radii.sm,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtn: {
    paddingVertical: 10,
    paddingHorizontal: spacing.md,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  dangerBtn: {
    paddingVertical: 10,
    borderRadius: radii.sm,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: 'center',
  },
  dangerBtnText: {
    color: colors.danger,
    fontSize: 14,
    fontWeight: '700',
  },
});
