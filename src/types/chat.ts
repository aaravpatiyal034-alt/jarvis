export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
  tag?: 'system' | 'device' | 'task' | 'note' | 'action' | 'error';
}

export interface TaskItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
}

export interface NoteItem {
  id: string;
  text: string;
  createdAt: number;
}

export interface JarvisSettings {
  autoSpeak: boolean;
  speechRate: number;
  lowMotion: boolean;
  backendUrl: string;
}

export type AssistantMode = 'local' | 'remote';

export type CoreState = 'idle' | 'thinking' | 'speaking';

export type TabName = 'chat' | 'commands' | 'workspace' | 'settings';
