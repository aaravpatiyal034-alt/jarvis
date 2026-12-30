import * as Clipboard from 'expo-clipboard';

import {
  getBatterySummary,
  getDeviceSummary,
  openAndroidSettings,
  openSafeUrl,
} from '@/services/device';
import { evaluateExpression } from '@/services/math';
import type { Message, NoteItem, TaskItem } from '@/types/chat';

export interface CommandContext {
  tasks: TaskItem[];
  notes: NoteItem[];
  onAddTask: (text: string) => void;
  onCompleteTaskByIndex: (oneBasedIndex: number) => TaskItem | null;
  onAddNote: (text: string) => void;
}

export interface CommandResult {
  handled: boolean;
  reply?: string;
  tag?: Message['tag'];
}

export async function tryRunLocalCommand(
  rawText: string,
  ctx: CommandContext
): Promise<CommandResult> {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  // Greetings
  if (/^(hi|hello|hey|yo|jarvis|good (morning|afternoon|evening))\b[!.?]*$/.test(lower)) {
    return {
      handled: true,
      tag: 'system',
      reply:
        "At your service. All mobile subsystems are online. Ask for battery status, device info, tasks, notes, quick math, or say 'help' for commands.",
    };
  }

  // Help
  if (lower === 'help' || lower.includes('what can you do') || lower === 'commands') {
    return {
      handled: true,
      tag: 'system',
      reply:
        'Available Jarvis mobile commands:\n' +
        '• battery — Check live battery level & charging\n' +
        '• device info — Inspect phone model, OS & RAM\n' +
        '• time / date — Current local time & date\n' +
        '• add task <text> — Create a persistent task\n' +
        '• my tasks — View your task list\n' +
        '• done <number> — Complete a task by number\n' +
        '• note <text> — Save a quick note\n' +
        '• my notes — View saved notes\n' +
        '• open settings — Open Android system settings\n' +
        '• open phone / call <number> — Open dialer\n' +
        '• open maps <place> — Launch maps search\n' +
        '• search <query> — Web search on device\n' +
        '• calc <expression> — Quick safe calculator\n' +
        '• read clipboard — Show copied text\n' +
        '• flip coin / roll dice — Quick utilities',
    };
  }

  // Battery status
  if (
    lower.includes('battery') ||
    lower.includes('charge level') ||
    lower.includes('power status')
  ) {
    const battery = await getBatterySummary();
    const levelText = battery.percent !== null ? `${battery.percent}%` : 'Unavailable';
    const saverText =
      battery.lowPower === null ? 'Unknown' : battery.lowPower ? 'Enabled' : 'Off';
    const tip =
      battery.percent !== null && battery.percent <= 20
        ? '\nTip: Battery is low. Consider enabling Power Saver or plugging in.'
        : battery.percent !== null && battery.percent >= 80
          ? '\nPower reserves look strong.'
          : '';

    return {
      handled: true,
      tag: 'device',
      reply: `Battery Report\n• Level: ${levelText}\n• Status: ${battery.stateLabel}\n• Battery Saver: ${saverText}${tip}`,
    };
  }

  // Device / Redmi info
  if (
    lower.includes('device info') ||
    lower.includes('system status') ||
    lower.includes('phone info') ||
    lower.includes('my phone') ||
    lower.includes('redmi')
  ) {
    const info = getDeviceSummary();
    return {
      handled: true,
      tag: 'device',
      reply:
        `Device Diagnostics\n` +
        `• Device: ${info.manufacturer} ${info.model}\n` +
        `• OS: ${info.osName} ${info.osVersion}\n` +
        `• RAM: ${info.memoryGb}\n` +
        `• Environment: ${info.isPhysicalDevice ? 'Physical phone' : 'Emulator'}\n` +
        `• Profile: Mobile-only portrait UI`,
    };
  }

  // Time & Date
  if (/\b(time|date|today|day is it)\b/.test(lower)) {
    const now = new Date();
    return {
      handled: true,
      tag: 'system',
      reply: `Current local time: ${now.toLocaleTimeString()}\nDate: ${now.toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}`,
    };
  }

  // Add task / reminder
  const taskMatch = text.match(/^(?:add task|remind me to|remind me|todo|new task)\s+(.+)$/i);
  if (taskMatch && taskMatch[1].trim()) {
    const itemText = taskMatch[1].trim();
    ctx.onAddTask(itemText);
    return {
      handled: true,
      tag: 'task',
      reply: `Task saved: "${itemText}"\nYou can manage it anytime in the Workspace tab.`,
    };
  }

  // Complete task by index
  const doneMatch = text.match(/^(?:done|complete|finish)\s+(?:task\s+)?#?(\d+)$/i);
  if (doneMatch) {
    const num = Number(doneMatch[1]);
    const completed = ctx.onCompleteTaskByIndex(num);
    if (!completed) {
      return {
        handled: true,
        tag: 'task',
        reply: `I couldn't find task #${num}. Type "my tasks" to see the current numbering.`,
      };
    }
    return {
      handled: true,
      tag: 'task',
      reply: `Marked task #${num} complete: "${completed.text}"`,
    };
  }

  // List tasks
  if (/(?:my|show|list)\s+(?:tasks|todos|reminders)/.test(lower) || lower === 'tasks') {
    if (ctx.tasks.length === 0) {
      return {
        handled: true,
        tag: 'task',
        reply: 'No tasks saved yet. Try: "add task charge phone tonight".',
      };
    }
    const lines = ctx.tasks.map(
      (t, idx) => `${idx + 1}. ${t.done ? '[x]' : '[ ]'} ${t.text}`
    );
    return {
      handled: true,
      tag: 'task',
      reply: `Your Tasks (${ctx.tasks.filter((t) => !t.done).length} pending)\n${lines.join('\n')}`,
    };
  }

  // Save quick note
  const noteMatch = text.match(/^(?:note|save note|remember that|remember)\s+(.+)$/i);
  if (noteMatch && noteMatch[1].trim()) {
    const noteText = noteMatch[1].trim();
    ctx.onAddNote(noteText);
    return {
      handled: true,
      tag: 'note',
      reply: `Note stored: "${noteText}"`,
    };
  }

  // List notes
  if (/(?:my|show|list)\s+notes/.test(lower) || lower === 'notes') {
    if (ctx.notes.length === 0) {
      return {
        handled: true,
        tag: 'note',
        reply: 'No notes saved yet. Try: "note buy USB-C cable".',
      };
    }
    const lines = ctx.notes.slice(0, 15).map((n, idx) => `${idx + 1}. ${n.text}`);
    return {
      handled: true,
      tag: 'note',
      reply: `Saved Notes (${ctx.notes.length})\n${lines.join('\n')}`,
    };
  }

  // Open Android settings
  if (lower === 'open settings' || lower === 'settings' || lower.includes('system settings')) {
    const ok = await openAndroidSettings();
    return {
      handled: true,
      tag: 'action',
      reply: ok
        ? 'Opening device settings now.'
        : 'Unable to open system settings on this device.',
    };
  }

  // Call / Phone dialer
  const callMatch = text.match(/^(?:call|dial)\s+([+\d\s()-]{3,20})$/i);
  if (callMatch) {
    const sanitized = callMatch[1].replace(/[^\d+]/g, '');
    const ok = await openSafeUrl(`tel:${sanitized}`);
    return {
      handled: true,
      tag: 'action',
      reply: ok
        ? `Opening phone dialer for ${sanitized}.`
        : 'Unable to launch the phone dialer.',
    };
  }

  if (lower === 'open phone' || lower === 'open dialer' || lower === 'phone') {
    const ok = await openSafeUrl('tel:');
    return {
      handled: true,
      tag: 'action',
      reply: ok ? 'Opening the phone dialer.' : 'Unable to launch the phone dialer.',
    };
  }

  // SMS
  const smsMatch = text.match(/^(?:sms|text)\s+([+\d\s()-]{3,20})$/i);
  if (smsMatch) {
    const sanitized = smsMatch[1].replace(/[^\d+]/g, '');
    const ok = await openSafeUrl(`sms:${sanitized}`);
    return {
      handled: true,
      tag: 'action',
      reply: ok ? `Opening messages for ${sanitized}.` : 'Unable to open SMS app.',
    };
  }

  // Maps
  const mapsMatch = text.match(/^(?:open maps|maps|navigate to|directions to)\s+(.+)$/i);
  if (mapsMatch && mapsMatch[1].trim()) {
    const query = encodeURIComponent(mapsMatch[1].trim());
    const ok = await openSafeUrl(`https://www.google.com/maps/search/?api=1&query=${query}`);
    return {
      handled: true,
      tag: 'action',
      reply: ok
        ? `Launching maps for "${mapsMatch[1].trim()}".`
        : 'Unable to launch maps.',
    };
  }

  // Web search
  const searchMatch = text.match(/^(?:search|google)\s+(.+)$/i);
  if (searchMatch && searchMatch[1].trim()) {
    const query = encodeURIComponent(searchMatch[1].trim());
    const ok = await openSafeUrl(`https://www.google.com/search?q=${query}`);
    return {
      handled: true,
      tag: 'action',
      reply: ok
        ? `Opening search results for "${searchMatch[1].trim()}".`
        : 'Unable to open the browser.',
    };
  }

  // Clipboard read
  if (lower.includes('read clipboard') || lower === 'clipboard') {
    try {
      const clip = await Clipboard.getStringAsync();
      return {
        handled: true,
        tag: 'device',
        reply: clip
          ? `Clipboard content:\n"${clip.slice(0, 500)}"`
          : 'Your clipboard is currently empty.',
      };
    } catch {
      return {
        handled: true,
        tag: 'error',
        reply: 'Clipboard access is unavailable right now.',
      };
    }
  }

  // Safe calculator
  const calcMatch = text.match(/^(?:calc|calculate|what is)\s+([0-9+\-*/().%\s×÷]+)\??$/i);
  const directMath = /^[0-9+\-*/().%\s×÷]+$/.test(text) && /[+\-*/×÷%]/.test(text);
  const mathExpr = calcMatch ? calcMatch[1] : directMath ? text : null;
  if (mathExpr) {
    const value = evaluateExpression(mathExpr);
    if (value !== null) {
      return {
        handled: true,
        tag: 'system',
        reply: `${mathExpr.trim()} = ${value}`,
      };
    }
  }

  // Utilities
  if (lower.includes('flip') && lower.includes('coin')) {
    return {
      handled: true,
      tag: 'system',
      reply: `Coin flip result: ${Math.random() < 0.5 ? 'Heads' : 'Tails'}.`,
    };
  }

  if (lower.includes('roll') && lower.includes('dice')) {
    const roll = Math.floor(Math.random() * 6) + 1;
    return {
      handled: true,
      tag: 'system',
      reply: `Dice roll result: ${roll}.`,
    };
  }

  // Daily focus plan
  if (lower.includes('plan my day') || lower.includes('daily plan')) {
    return {
      handled: true,
      tag: 'system',
      reply:
        "Mobile Focus Protocol:\n" +
        '1. Pick one primary objective for the next 60 minutes.\n' +
        '2. Silence non-urgent notifications.\n' +
        '3. Check battery & clear quick messages during a 10-minute break.',
    };
  }

  return { handled: false };
}
