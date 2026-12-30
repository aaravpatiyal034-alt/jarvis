import AsyncStorage from '@react-native-async-storage/async-storage';

import type { JarvisSettings, Message, NoteItem, TaskItem } from '@/types/chat';

const KEYS = {
  messages: '@jarvis/messages_v1',
  tasks: '@jarvis/tasks_v1',
  notes: '@jarvis/notes_v1',
  settings: '@jarvis/settings_v1',
} as const;

export const DEFAULT_SETTINGS: JarvisSettings = {
  autoSpeak: false,
  speechRate: 1.0,
  lowMotion: false,
  backendUrl: '',
};

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore transient storage errors to keep the mobile UI responsive.
  }
}

export async function loadMessages(fallback: Message[]): Promise<Message[]> {
  const data = await readJson<Message[]>(KEYS.messages, fallback);
  return Array.isArray(data) && data.length > 0 ? data : fallback;
}

export async function saveMessages(messages: Message[]): Promise<void> {
  // Keep the latest 100 messages so storage and rendering stay fast on Redmi 9 Power.
  await writeJson(KEYS.messages, messages.slice(-100));
}

export async function loadTasks(): Promise<TaskItem[]> {
  const data = await readJson<TaskItem[]>(KEYS.tasks, []);
  return Array.isArray(data) ? data : [];
}

export async function saveTasks(tasks: TaskItem[]): Promise<void> {
  await writeJson(KEYS.tasks, tasks);
}

export async function loadNotes(): Promise<NoteItem[]> {
  const data = await readJson<NoteItem[]>(KEYS.notes, []);
  return Array.isArray(data) ? data : [];
}

export async function saveNotes(notes: NoteItem[]): Promise<void> {
  await writeJson(KEYS.notes, notes);
}

export async function loadSettings(): Promise<JarvisSettings> {
  const data = await readJson<Partial<JarvisSettings>>(KEYS.settings, {});
  return {
    ...DEFAULT_SETTINGS,
    ...data,
  };
}

export async function saveSettings(settings: JarvisSettings): Promise<void> {
  await writeJson(KEYS.settings, settings);
}
