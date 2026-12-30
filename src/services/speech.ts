import * as Speech from 'expo-speech';

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // No-op if speech engine is unavailable.
  }
}

export function speakText(
  text: string,
  options: {
    rate?: number;
    onStart?: () => void;
    onDone?: () => void;
    onError?: () => void;
  } = {}
): void {
  try {
    const cleanText = text.replace(/[•*_`#]/g, '').trim();
    if (!cleanText) {
      options.onDone?.();
      return;
    }

    Speech.stop();
    options.onStart?.();
    Speech.speak(cleanText, {
      language: 'en-US',
      pitch: 0.96,
      rate: options.rate ?? 1.0,
      onDone: () => options.onDone?.(),
      onStopped: () => options.onDone?.(),
      onError: () => options.onError?.(),
    });
  } catch {
    options.onError?.();
  }
}
