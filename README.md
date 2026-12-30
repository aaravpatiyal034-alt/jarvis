# Jarvis

A **mobile-only** AI assistant built with **React Native (Expo)** and **TypeScript**, targeting **iOS and Android** exclusively (no web target).

## Features

- Mobile-first dark chat interface designed for portrait phones
- Configured strictly for `ios` and `android` in `app.json`
- Safe area and keyboard-aware layout with subtle haptic feedback
- Quick-prompt chips for fast one-tap mobile interactions
- Clean AI service layer (`src/services/ai.ts`) that runs in **local demo mode** out of the box and connects to a custom backend when configured

## Project Structure

```text
├── App.tsx                     # Main mobile chat screen
├── app.json                    # Expo config (iOS & Android only)
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript configuration
├── .env.example                # Optional backend endpoint config
└── src/
    ├── components/
    │   ├── ChatBubble.tsx      # User & assistant message bubbles
    │   └── Header.tsx          # Jarvis branding & connection status badge
    ├── constants/
    │   └── theme.ts            # Colors, spacing, and border radii
    ├── services/
    │   └── ai.ts               # Local demo responder + backend API hook
    └── types/
        └── chat.ts             # Message & assistant mode types
```

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Run on iOS or Android (with a simulator/emulator or the **Expo Go** mobile app):

   ```bash
   npx expo start --ios
   # or
   npx expo start --android
   ```

3. Run TypeScript checks:

   ```bash
   npm run typecheck
   ```

## Connecting an AI Backend

Jarvis starts in **Local Demo** mode so you can run it immediately without any API keys.

To connect a real AI model (e.g., Gemini):

1. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

2. Set `EXPO_PUBLIC_AI_API_URL` to a backend endpoint that accepts:

   ```json
   {
     "message": "string",
     "history": [{ "role": "user | assistant", "content": "string" }]
   }
   ```

   and returns:

   ```json
   { "reply": "string" }
   ```

> **Security note:** Never put private LLM API keys directly in `EXPO_PUBLIC_*` variables or commit `.env` to GitHub. Always proxy requests through a server.

## Planned Mobile Upgrades

- Push-to-talk voice input & text-to-speech replies
- Persistent on-device conversation history
- Native reminders, notifications, and quick actions
