# Voice Presenter — AI Voice-Driven Presentation System

Voice Presenter is an intelligent, voice-driven presentation desktop application. The system captures the presenter's voice, matches spoken content dynamically against prepared slide scripts and anchor keywords, and automatically advances the audience view when confidence is high.

---

## Key Features

1. **Audience & Presenter Split Screen:**
   - **Audience View (`/audience`):** Clean, professional, borderless, fullscreen-capable view with smooth slide transitions and zero control interface.
   - **Presenter HUD (`/presenter`):** Glassmorphism, floating, translucent, compact, draggable, and always-on-top HUD displaying live transcript, next slide preview, and real-time confidence scores.
2. **Local Offline Speech Recognition:**
   - Powered by **Vosk WebWorker & WebAssembly** (`vosk-browser`) utilizing a 40MB offline English acoustic model.
   - Automatically falls back to local offline speech recognition if Web Speech API throws a `"network"` error (which is standard inside Electron as Chromium lacks built-in Google Speech API credentials).
   - Real-time transcription is processed 100% locally on your machine—**zero internet connectivity required** and **zero API keys required**.
3. **Hybrid Matching Engine:**
   - Combines **Fuzzy Script Overlap** (Jaccard similarity on tokens and bigrams), **Hard Anchor Phrases Matching** (with extra weights for key phrases), **Sequence Proximity Bonus** (to naturally favor adjacent slides), and **Temporal Stability checks** to prevent accidental/rapid slide jumps.
4. **BroadcastChannel Synchronization:**
   - Synchronizes current slide, transcript text, confidence values, recognition status, and playback state securely between windows with loop-prevention guards.
5. **Secure Electron Wrapper:**
   - Configured securely with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
   - Native OS-level content-capture protection requested via `win.setContentProtection(true)` to shield the HUD from standard screen-recording applications.

---

## Setup & Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Run in Browser Development Mode
```bash
npm run dev
```
Open your browser to:
- Presenter HUD: [http://localhost:3000/presenter](http://localhost:3000/presenter)
- Audience View: [http://localhost:3000/audience](http://localhost:3000/audience)

### 3. Run in Electron Development Mode
```bash
npm run electron:dev
```
This command compiles the Electron processes, starts the Next.js development server, and opens both the translucent HUD and fullscreen audience views locally.

### 4. Run Tests
```bash
npm run test
```

---

## Production Build & Desktop Packaging

To prepare the application for a public production release:

### 1. Build and Export the Next.js App
Exports the application statically to the `out/` directory with `trailingSlash` routing:
```bash
npm run build
```

### 2. Compile Electron TypeScript Files
```bash
npm run electron:compile
```

### 3. Build & Package Installers for Distribution

To bundle and package installer files into the `dist-packaged/` folder:

#### Package for macOS DMG
```bash
npm run package:mac
```
Generates a macOS `.dmg` installer in `dist-packaged/`. Automatically configures `NSMicrophoneUsageDescription` in `Info.plist` for secure macOS microphone permissions.

#### Package for Windows Installer
```bash
npm run package:win
```
Generates a Windows `.exe` installer (using NSIS) in `dist-packaged/`.

#### Package for Both Platforms
```bash
npm run package:all
```

---

## Folder Architecture

```text
app/                     # Next.js App Router (audience, presenter views)
components/              # UI components (HUD panels, slides, transitions)
electron/                # Electron main, preload, and window configurations
hooks/                   # React hooks (speech recognition, sync, controller)
lib/                     # Library logic (hybrid matching, score rules, speech, config)
public/                  # Public assets (sample presentation, offline model)
tests/                   # Unit test suites (vitest)
```

---

## Speech Recognition & Fallback Details

### The "network" Error Cause
Standard browsers like Google Chrome have hardcoded Google Speech API keys to access cloud-based speech-to-text servers. However, Chromium inside standard Electron builds does not include these Google API keys. When invoking the native Web Speech API (`webkitSpeechRecognition`) inside Electron, it attempts to contact Google's speech recognition servers, which reject the request, throwing a `"network"` error.

### How Our Fallback Works
Our custom `useSpeechRecognition` hook:
1. **Auto-Detects Environment:** In a standard browser (like Chrome), it defaults to Web Speech API to provide instant voice matching without model download. In Electron, it immediately defaults to the local offline **Vosk engine** (`vosk-browser`).
2. **Auto-Migration:** If Web Speech API starts but encounters a `"network"` error, it seamlessly unbinds the old listeners and migrates the presenter to the local **Vosk engine** dynamically.
3. **No Freeze WASM:** The Vosk model is downloaded once and loaded directly into a Web Worker WebAssembly thread, preventing any CPU-heavy speech-matching tasks from freezing or stuttering the React user interface.

---

## Capture Protection Limitations

The HUD window calls Electron's native `win.setContentProtection(true)`.
- **macOS/Windows:** This uses OS-level window flags (such as `NSWindowSharingNone` or `WDA_MONITOR`) to make the HUD window appear blank/black in screen sharing apps and screenshots.
- **Limitations:** This is a request to the operating system's native capture protection APIs. It does not provide absolute invisibility from low-level hardware capture cards, custom kernel-level screen-recording hooks, or certain video conferencing applications that bypass OS content protection flags.
