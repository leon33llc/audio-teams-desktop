# Audio Teams Desktop

Record and send voice messages and screen recordings in Microsoft Teams Desktop — a feature Microsoft hasn't built in.

## The Problem

Microsoft Teams desktop app doesn't support recording and sending voice messages or quick screen captures directly from chat. You have to use workarounds or the mobile app.

## The Solution

A lightweight, always-on-top floating window that lets you:

- **Record audio** from your microphone (voice messages)
- **Record your screen** with system audio + microphone
- **Drag & drop** the recording directly into any Teams chat

Files are saved as `.webm` and ready to share instantly.

## Download

> **Windows 10/11 only** (macOS support planned)

**[Download Latest Installer (.exe)](https://github.com/leon33llc/audio-teams-desktop/releases/latest)**

1. Download `Audio.Teams.Desktop.Setup.1.0.0.exe`
2. Run the installer
3. The app launches automatically and stays on top of other windows

No sign-up. No account. No internet required after install.

## Features

| Feature | Description |
|---------|-------------|
| Voice Messages | Record audio with real-time waveform and timer |
| Screen Recording | Capture any screen with multi-monitor support |
| Audio Mixing | Record system audio + microphone simultaneously |
| Drag & Drop | Drag the file directly into a Teams chat |
| Always-on-Top | Floating window that stays above all other apps |
| Recording Indicator | Red bar on top of the recorded screen |
| Compact UI | Small 220x220 window that doesn't get in the way |

## How It Works

```
1. Choose: Audio or Screen Recording
2. Record: Click the red button to start
3. Preview: Listen/watch your recording
4. Share: Drag the file card into Teams chat
```

## Build from Source

```bash
# Clone the repo
git clone https://github.com/leon33llc/audio-teams-desktop.git
cd audio-teams-desktop

# Install dependencies
npm install

# Run in development
npm run dev

# Build installer
npm run dist
```

**Requirements:** Node.js 18+, npm

## Tech Stack

- **Electron 31** — Desktop framework
- **React 18** — UI
- **TypeScript** — Type safety
- **TailwindCSS** — Styling
- **Web Audio API** — Audio mixing
- **MediaRecorder API** — Recording
- **WebM (VP9/Opus)** — Output format

## License

MIT
