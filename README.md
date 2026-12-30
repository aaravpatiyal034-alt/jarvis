# Jarvis (Mobile-Only AI Assistant for Redmi 9 Power)

A lightweight, **mobile-only** Jarvis AI assistant built with **React Native (Expo SDK 52)** and **TypeScript**, tuned for **Android / Redmi 9 Power** (portrait 6.53" FHD+, Snapdragon 662, 6000mAh battery) with zero web target.

## Features

- **Animated Jarvis Arc Core** — Smooth native-driver (`useNativeDriver: true`) core indicator with `Idle`, `Processing`, and `Speaking` states plus a **Battery Saver (Low Motion)** toggle.
- **Voice Replies (TTS)** — Built-in speech synthesis (`expo-speech`) with per-message **Speak** button, **Stop Voice** header control, auto-speak toggle, and speech speed control (`0.85x`, `1.0x`, `1.15x`).
- **Live Device Telemetry** — Real battery percentage, charging status, power saver check (`expo-battery`), and phone diagnostics (`expo-device`).
- **4-Tab Mobile HUD**:
  - **Chat** — Persistent chat history (`AsyncStorage`), quick-command chips, copy-to-clipboard, and keyboard-safe MIUI composer (`softwareKeyboardLayoutMode: "resize"`).
  - **Actions** — One-tap device telemetry card and quick action grid.
  - **Tasks** — Persistent to-do tasks and quick notes (also controllable from Chat).
  - **Settings** — Voice settings, Low Motion mode, Android Settings shortcut, optional AI backend URL, and clear chat history.
- **Built-in Offline Commands** — Works immediately with no API key:
  - `battery` — Live battery & charging report
  - `device info` / `redmi` — Model, Android OS & RAM
  - `time` / `date` — Current local clock & date
  - `add task <text>` / `my tasks` / `done <number>` — Persistent task manager
  - `note <text>` / `my notes` — Persistent quick notes
  - `open settings` — Launches Android system settings
  - `open phone` / `call <number>` / `sms <number>` — Native dialer & SMS
  - `open maps <place>` / `search <query>` — Launches Maps / browser search
  - `read clipboard` — Reads copied text
  - `calc <expression>` — Safe arithmetic evaluator (no `eval()`)
  - `flip coin` / `roll dice` / `plan my day` / `help`
- **Crash-Safe Recovery** — Wrapped in a React `ErrorBoundary` recovery screen.

## Running on Redmi 9 Power

1. Install **Expo Go** from the Google Play Store on your Redmi 9 Power.
2. On your computer (same Wi-Fi network):

   ```bash
   npm install
   npx expo start --android
   ```

   *(If Wi-Fi blocks local discovery, run `npx expo start --tunnel`.)*
3. Scan the QR code in **Expo Go** to launch Jarvis directly on your phone.

### MIUI / Redmi 9 Power Tips

- In **Settings → Apps → Manage apps → Expo Go (or Jarvis) → Battery saver**, choose **No restrictions** so MIUI doesn't close Jarvis aggressively.
- Keep **Battery Saver UI (Low Motion)** available in the Jarvis **Settings** tab whenever you want minimal animation overhead.

## Checks

```bash
npm run typecheck
npx expo export --platform android
```

## Optional AI Backend Connection

Jarvis runs in **Local Core** mode out of the box. To connect a cloud LLM (e.g., Gemini), set your server proxy URL either:
- Directly in the **Settings** tab inside the app, or
- Via `EXPO_PUBLIC_AI_API_URL` in `.env` (copy from `.env.example`).

Your backend endpoint should accept:

```json
{
  "message": "string",
  "history": [{ "role": "user | assistant", "content": "string" }]
}
```

and return:

```json
{ "reply": "string" }
```

> **Security note:** Never put private API keys in `EXPO_PUBLIC_*` variables or commit `.env`.
