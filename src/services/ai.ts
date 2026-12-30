import { tryRunLocalCommand, type CommandContext } from '@/services/commands';
import type { AssistantMode, Message } from '@/types/chat';

const ENV_AI_API_URL = process.env.EXPO_PUBLIC_AI_API_URL?.trim() || '';

export function resolveBackendUrl(customUrl: string): string {
  return customUrl.trim() || ENV_AI_API_URL;
}

export function getAssistantMode(customUrl: string): AssistantMode {
  return resolveBackendUrl(customUrl).length > 0 ? 'remote' : 'local';
}

export interface JarvisReply {
  text: string;
  tag?: Message['tag'];
}

export async function sendMessageToJarvis(
  history: Message[],
  userText: string,
  customBackendUrl: string,
  commandContext: CommandContext
): Promise<JarvisReply> {
  // Always handle instant mobile/device commands locally first for zero-latency Redmi 9 Power responsiveness.
  const local = await tryRunLocalCommand(userText, commandContext);
  if (local.handled && local.reply) {
    return { text: local.reply, tag: local.tag };
  }

  const endpoint = resolveBackendUrl(customBackendUrl);
  if (!endpoint) {
    await new Promise((resolve) => setTimeout(resolve, 220));
    return {
      text:
        `Understood: "${userText}"\n\n` +
        'I am running in offline Local Core mode right now. ' +
        'Type "help" for built-in phone commands, or add your AI backend URL in the Settings tab for full open-ended AI chat.',
      tag: 'system',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message: userText,
        history: history.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend returned HTTP ${response.status}`);
    }

    const data = (await response.json()) as { reply?: string };
    if (!data.reply || typeof data.reply !== 'string') {
      throw new Error('Backend JSON response is missing a string "reply" field.');
    }

    return { text: data.reply };
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('AI backend request timed out after 15 seconds.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
