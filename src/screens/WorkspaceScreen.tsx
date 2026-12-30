import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { colors, radii, spacing } from '@/constants/theme';
import type { NoteItem, TaskItem } from '@/types/chat';

interface WorkspaceScreenProps {
  tasks: TaskItem[];
  notes: NoteItem[];
  onAddTask: (text: string) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddNote: (text: string) => void;
  onDeleteNote: (id: string) => void;
}

export function WorkspaceScreen({
  tasks,
  notes,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddNote,
  onDeleteNote,
}: WorkspaceScreenProps) {
  const [mode, setMode] = useState<'tasks' | 'notes'>('tasks');
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (mode === 'tasks') onAddTask(clean);
    else onAddNote(clean);
    setDraft('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.switcher}>
        <Pressable
          style={[styles.switchBtn, mode === 'tasks' && styles.switchActive]}
          onPress={() => setMode('tasks')}
        >
          <Text
            style={[
              styles.switchText,
              mode === 'tasks' && styles.switchTextActive,
            ]}
          >
            Tasks ({tasks.filter((t) => !t.done).length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.switchBtn, mode === 'notes' && styles.switchActive]}
          onPress={() => setMode('notes')}
        >
          <Text
            style={[
              styles.switchText,
              mode === 'notes' && styles.switchTextActive,
            ]}
          >
            Notes ({notes.length})
          </Text>
        </Pressable>
      </View>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={
            mode === 'tasks' ? 'Add a new task...' : 'Save a quick note...'
          }
          placeholderTextColor={colors.textMuted}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={handleAdd}
          returnKeyType="done"
        />
        <Pressable
          style={[styles.addBtn, !draft.trim() && styles.addBtnDisabled]}
          onPress={handleAdd}
          disabled={!draft.trim()}
        >
          <Text style={styles.addBtnText}>Add</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
      >
        {mode === 'tasks' ? (
          tasks.length === 0 ? (
            <Text style={styles.emptyText}>
              No tasks yet. Add one here or tell Jarvis "add task ..." in Chat.
            </Text>
          ) : (
            tasks.map((task) => (
              <View key={task.id} style={styles.itemCard}>
                <Pressable
                  style={styles.itemMain}
                  onPress={() => onToggleTask(task.id)}
                >
                  <View style={[styles.check, task.done && styles.checkDone]}>
                    {task.done ? <Text style={styles.checkMark}>✓</Text> : null}
                  </View>
                  <Text
                    style={[styles.itemText, task.done && styles.itemTextDone]}
                  >
                    {task.text}
                  </Text>
                </Pressable>
                <Pressable
                  style={styles.deleteBtn}
                  onPress={() => onDeleteTask(task.id)}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              </View>
            ))
          )
        ) : notes.length === 0 ? (
          <Text style={styles.emptyText}>
            No notes yet. Save one here or tell Jarvis "note ..." in Chat.
          </Text>
        ) : (
          notes.map((note) => (
            <View key={note.id} style={styles.itemCard}>
              <View style={styles.itemMain}>
                <Text style={styles.itemText}>{note.text}</Text>
              </View>
              <Pressable
                style={styles.deleteBtn}
                onPress={() => onDeleteNote(note.id)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  switcher: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  switchBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  switchActive: {
    backgroundColor: colors.accentSoft,
  },
  switchText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  switchTextActive: {
    color: colors.accentBright,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  input: {
    flex: 1,
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    fontSize: 14,
  },
  addBtn: {
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnDisabled: {
    opacity: 0.45,
  },
  addBtnText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '700',
  },
  list: {
    paddingBottom: spacing.xxl,
    gap: spacing.sm,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: spacing.xl,
    lineHeight: 20,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  itemMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkDone: {
    backgroundColor: colors.accent,
  },
  checkMark: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
  itemText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 20,
  },
  itemTextDone: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  deleteBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.sm,
    backgroundColor: colors.dangerSoft,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '600',
  },
});
