import * as Clipboard from 'expo-clipboard';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';
import type { Message } from '@/types/chat';

interface ChatBubbleProps {
  message: Message;
  onSpeak?: (text: string) => void;
}

const TAG_LABELS: Record<NonNullable<Message['tag']>, string> = {
  system: 'SYSTEM',
  device: 'DEVICE',
  task: 'TASK',
  note: 'NOTE',
  action: 'ACTION',
  error: 'ALERT',
};

export function ChatBubble({ message, onSpeak }: ChatBubbleProps) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Ignore copy failure gracefully.
    }
  };

  return (
    <View style={[styles.row, isUser ? styles.userRow : styles.assistantRow]}>
      <View
        style={[
          styles.bubble,
          isUser ? styles.userBubble : styles.assistantBubble,
          message.tag === 'error' && styles.errorBubble,
        ]}
      >
        {!isUser && message.tag ? (
          <Text
            style={[
              styles.tag,
              message.tag === 'error' && styles.errorTag,
            ]}
          >
            {TAG_LABELS[message.tag]}
          </Text>
        ) : null}

        <Text style={[styles.text, isUser && styles.userText]}>
          {message.content}
        </Text>

        {!isUser ? (
          <View style={styles.actions}>
            {onSpeak ? (
              <Pressable
                style={styles.actionButton}
                onPress={() => onSpeak(message.content)}
              >
                <Text style={styles.actionText}>Speak</Text>
              </Pressable>
            ) : null}
            <Pressable style={styles.actionButton} onPress={handleCopy}>
              <Text style={styles.actionText}>{copied ? 'Copied' : 'Copy'}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: 'row',
  },
  userRow: {
    justifyContent: 'flex-end',
  },
  assistantRow: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '86%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
  },
  userBubble: {
    backgroundColor: colors.userBubble,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: colors.assistantBubble,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  errorBubble: {
    borderColor: colors.danger,
  },
  tag: {
    color: colors.accent,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 4,
  },
  errorTag: {
    color: colors.danger,
  },
  text: {
    color: colors.textPrimary,
    fontSize: 15,
    lineHeight: 22,
  },
  userText: {
    color: '#FFFFFF',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  actionButton: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actionText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
});
