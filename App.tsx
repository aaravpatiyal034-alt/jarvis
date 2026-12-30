import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ChatBubble } from '@/components/ChatBubble';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Header } from '@/components/Header';
import { TabBar } from '@/components/TabBar';
import { colors, radii, spacing } from '@/constants/theme';
import { CommandsScreen } from '@/screens/CommandsScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { WorkspaceScreen } from '@/screens/WorkspaceScreen';
import { getAssistantMode, sendMessageToJarvis } from '@/services/ai';
import { speakText, stopSpeaking } from '@/services/speech';
import {
  DEFAULT_SETTINGS,
  loadMessages,
  loadNotes,
  loadSettings,
  loadTasks,
  saveMessages,
  saveNotes,
  saveSettings,
  saveTasks,
} from '@/services/storage';
import type {
  CoreState,
  JarvisSettings,
  Message,
  NoteItem,
  TabName,
  TaskItem,
} from '@/types/chat';

const QUICK_PROMPTS = [
  'battery',
  'device info',
  'time',
  'my tasks',
  'plan my day',
  'help',
];

const WELCOME_MESSAGE: Message = {
  id: 'welcome-jarvis',
  role: 'assistant',
  tag: 'system',
  content:
    "Jarvis online and optimized for your Redmi 9 Power.\n\nTry quick commands below like 'battery', 'device info', 'add task ...', 'note ...', or 'help'. Everything works offline out of the box.",
  createdAt: Date.now(),
};

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function createMessage(
  role: Message['role'],
  content: string,
  tag?: Message['tag']
): Message {
  return {
    id: makeId(role),
    role,
    content,
    tag,
    createdAt: Date.now(),
  };
}

function JarvisApp() {
  const [activeTab, setActiveTab] = useState<TabName>('chat');
  const [hydrated, setHydrated] = useState(false);

  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [settings, setSettings] = useState<JarvisSettings>(DEFAULT_SETTINGS);

  const [input, setInput] = useState('');
  const [coreState, setCoreState] = useState<CoreState>('idle');

  const listRef = useRef<FlatList<Message>>(null);
  const mode = getAssistantMode(settings.backendUrl);

  // Hydrate persisted mobile state on startup.
  useEffect(() => {
    let active = true;
    Promise.all([
      loadMessages([WELCOME_MESSAGE]),
      loadTasks(),
      loadNotes(),
      loadSettings(),
    ]).then(([savedMessages, savedTasks, savedNotes, savedSettings]) => {
      if (!active) return;
      setMessages(savedMessages);
      setTasks(savedTasks);
      setNotes(savedNotes);
      setSettings(savedSettings);
      setHydrated(true);
    });
    return () => {
      active = false;
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (hydrated) saveMessages(messages);
  }, [hydrated, messages]);

  useEffect(() => {
    if (hydrated) saveTasks(tasks);
  }, [hydrated, tasks]);

  useEffect(() => {
    if (hydrated) saveNotes(notes);
  }, [hydrated, notes]);

  useEffect(() => {
    if (hydrated) saveSettings(settings);
  }, [hydrated, settings]);

  const handleSpeak = (text: string) => {
    speakText(text, {
      rate: settings.speechRate,
      onStart: () => setCoreState('speaking'),
      onDone: () => setCoreState('idle'),
      onError: () => setCoreState('idle'),
    });
  };

  const handleStopSpeaking = () => {
    stopSpeaking();
    setCoreState('idle');
  };

  const addTask = (text: string) => {
    const newTask: TaskItem = {
      id: makeId('task'),
      text,
      done: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const completeTaskByIndex = (oneBasedIndex: number): TaskItem | null => {
    const target = tasks[oneBasedIndex - 1];
    if (!target) return null;
    setTasks((prev) =>
      prev.map((task) =>
        task.id === target.id ? { ...task, done: true } : task
      )
    );
    return target;
  };

  const addNote = (text: string) => {
    const newNote: NoteItem = {
      id: makeId('note'),
      text,
      createdAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || coreState === 'thinking') return;

    stopSpeaking();
    setActiveTab('chat');

    const userMessage = createMessage('user', text);
    const nextHistory = [...messages, userMessage];

    setInput('');
    setMessages(nextHistory);
    setCoreState('thinking');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

    try {
      const reply = await sendMessageToJarvis(
        nextHistory,
        text,
        settings.backendUrl,
        {
          tasks,
          notes,
          onAddTask: addTask,
          onCompleteTaskByIndex: completeTaskByIndex,
          onAddNote: addNote,
        }
      );

      setMessages((prev) => [...prev, createMessage('assistant', reply.text, reply.tag)]);
      if (settings.autoSpeak) {
        handleSpeak(reply.text);
      } else {
        setCoreState('idle');
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong.';
      setMessages((prev) => [
        ...prev,
        createMessage('assistant', `System alert: ${message}`, 'error'),
      ]);
      setCoreState('idle');
    }
  };

  const handleClearChat = () => {
    Alert.alert(
      'Clear Chat History',
      'Remove all saved Jarvis messages on this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            stopSpeaking();
            setCoreState('idle');
            setMessages([
              createMessage(
                'assistant',
                'Chat history cleared. All mobile systems remain ready.',
                'system'
              ),
            ]);
          },
        },
      ]
    );
  };

  const pendingTaskCount = tasks.filter((t) => !t.done).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar style="light" />
      <Header
        mode={mode}
        coreState={coreState}
        lowMotion={settings.lowMotion}
        onStopSpeaking={handleStopSpeaking}
      />

      <View style={styles.flex}>
        {activeTab === 'chat' ? (
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={0}
          >
            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <ChatBubble message={item} onSpeak={handleSpeak} />
              )}
              contentContainerStyle={styles.listContent}
              onContentSizeChange={() =>
                listRef.current?.scrollToEnd({ animated: !settings.lowMotion })
              }
              keyboardShouldPersistTaps="handled"
              initialNumToRender={12}
              maxToRenderPerBatch={10}
              windowSize={7}
              ListFooterComponent={
                coreState === 'thinking' ? (
                  <View style={styles.thinkingRow}>
                    <ActivityIndicator size="small" color={colors.accent} />
                    <Text style={styles.thinkingText}>Jarvis is processing...</Text>
                  </View>
                ) : null
              }
            />

            <View style={styles.quickPromptsContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickPromptsScroll}
                keyboardShouldPersistTaps="handled"
              >
                {QUICK_PROMPTS.map((prompt) => (
                  <Pressable
                    key={prompt}
                    style={({ pressed }) => [
                      styles.chip,
                      pressed && styles.chipPressed,
                    ]}
                    onPress={() => handleSend(prompt)}
                    disabled={coreState === 'thinking'}
                  >
                    <Text style={styles.chipText}>{prompt}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.composer}>
              <TextInput
                style={styles.input}
                placeholder="Ask Jarvis or type a command..."
                placeholderTextColor={colors.textMuted}
                value={input}
                onChangeText={setInput}
                onSubmitEditing={() => handleSend()}
                returnKeyType="send"
                multiline
                maxLength={1000}
                editable={coreState !== 'thinking'}
              />
              <Pressable
                style={({ pressed }) => [
                  styles.sendButton,
                  (!input.trim() || coreState === 'thinking') &&
                    styles.sendButtonDisabled,
                  pressed && styles.sendButtonPressed,
                ]}
                onPress={() => handleSend()}
                disabled={!input.trim() || coreState === 'thinking'}
                accessibilityRole="button"
                accessibilityLabel="Send message"
              >
                <Text style={styles.sendButtonText}>Send</Text>
              </Pressable>
            </View>
          </KeyboardAvoidingView>
        ) : activeTab === 'commands' ? (
          <CommandsScreen onRunCommand={handleSend} />
        ) : activeTab === 'workspace' ? (
          <WorkspaceScreen
            tasks={tasks}
            notes={notes}
            onAddTask={addTask}
            onToggleTask={toggleTask}
            onDeleteTask={deleteTask}
            onAddNote={addNote}
            onDeleteNote={deleteNote}
          />
        ) : (
          <SettingsScreen
            settings={settings}
            onUpdateSettings={setSettings}
            onClearChat={handleClearChat}
            onTestVoice={() =>
              handleSpeak('Jarvis voice module active. Ready on your Redmi 9 Power.')
            }
          />
        )}
      </View>

      <TabBar
        activeTab={activeTab}
        pendingTaskCount={pendingTaskCount}
        onSelect={setActiveTab}
      />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <JarvisApp />
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  listContent: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  thinkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  thinkingText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  quickPromptsContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingVertical: spacing.sm,
    backgroundColor: colors.background,
  },
  quickPromptsScroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipPressed: {
    opacity: 0.75,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    backgroundColor: colors.background,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 112,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    color: colors.textPrimary,
    fontSize: 15,
  },
  sendButton: {
    height: 44,
    paddingHorizontal: spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  sendButtonPressed: {
    opacity: 0.85,
  },
  sendButtonText: {
    color: colors.background,
    fontSize: 15,
    fontWeight: '700',
  },
});
