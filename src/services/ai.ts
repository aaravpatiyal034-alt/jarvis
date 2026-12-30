import type { AssistantMode, Message } from '@/types/chat';

const AI_API_URL = process.env.EXPO_PUBLIC_AI_API_URL?.trim() || '';

export function getAssistantMode(): AssistantMode {
  return AI_API_URL.length > 0 ? 'remote' : 'local';
}

function buildLocalReply(prompt: string): string {
  const lower = prompt.toLowerCase();

  if (lower.includes('hello') || lower.includes('hi') || lower.includes('hey')) {
    return "Hey! I'm Jarvis, running in mobile-only mode. Ask me to draft a message, plan your day, or summarize quick notes.";
  }

  if (lower.includes('time') || lower.includes('date')) {
    return `It is currently ${new Date().toLocaleString()}.`;
  }

  if (lower.includes('plan') || lower.includes('day') || lower.includes('schedule')) {
    return "Here's a quick focus template for your phone:\n1. Pick your top 1 priority for the next 60 minutes.\n2. Clear quick messages in a 10-minute batch.\n3. Take a short break away from the screen.";
  }

  if (lower.includes('idea') || lower.includes('feature')) {
    return 'Next great mobile-only upgrades for Jarvis:\n• Push-to-talk voice input\n• On-device reminders & quick actions\n• Secure backend proxy for your favorite LLM';
  }

  return `Got it: "${prompt}"\n\nI'm currently in local demo mode on your device. Set EXPO_PUBLIC_AI_API_URL in .env to connect Jarvis to your AI backend.`;
}

export async function sendMessageToJarvis(
  history: Message[],
  userText: string
): Promise<string> {
  if (AI_API_URL.length === 0) {
    await new Promise((resolve) => setTimeout(resolve, 350));
    return buildLocalReply(userText);
  }

  const response = await fetch(AI_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: userText,
      history: history.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  if (!response.ok) {
    throw new Error(`Jarvis backend returned ${response.status}`);
  }

  const data = (await response.json()) as { reply?: string };
  if (!data.reply) {
    throw new Error('Jarvis backend response is missing a "reply" field.');
  }

  return data.reply;
}
