# PulseEdge OS — Sahayak

A multimodal Android accessibility research project originally developed for the iQOO Hackathon. Current development: **5.0 release candidate 2**, not a certified medical device or stable production release.

## What it does
- Dedicated responsive workspaces for typed/voice commands, calibrated face gestures, intentional blink and switch scanning.
- Native Android dialer and speech bridge, with browser fallbacks. Native capabilities require physical-device validation.
- Communication board, editable reading desk and local daily planner (no notifications).
- Saved accessibility preferences, optional command history and light/dark/high-contrast workspace shell.
- RC2: limited opt-in Android Home/Back navigation, real battery and volume status, Keystore-encrypted note, silent single reminder, trusted contacts, offline centre (device verification pending).
- Original medical and iQOO research modules retained as educational demonstrations.

## Build and verification
- App source: `sahayak/`. Website: `website/` (single source of truth; root npm scripts delegate to it).
- From sahayak: `npm ci`, `npm run build`.
- Android: Node 22, JDK 21, Android SDK 36, Gradle wrapper. Run `PULSEEDGE_NATIVE_BUILD=1 npm run build`, `npx cap sync android`, then `cd android && bash gradlew assembleDebug`.
- [Android workflow](https://github.com/M20A03/Iqoo-Hackathon/actions/workflows/pulseedge-android.yml)
- [Browser regression workflow](https://github.com/M20A03/Iqoo-Hackathon/actions/workflows/pulseedge-web-smoke.yml)
- [Engineering status and limitations](V5-ENGINEERING.md)

A successful Android workflow produces a **debug** APK and checksum. No production signing key is configured. Do not treat an older APK or a pending build as a verified release. The old variants (`sahayak-physical`, `neuroassist`) are separate historical experiments, not the supported release target. Legacy APK copies have been removed from the active tree; use verified CI artifacts. See [cleanup report](CODEBASE-CLEANUP-REPORT.md).

## Architecture
```mermaid
flowchart TD
 A[React workspace] --> B[Local command router]
 A --> C[Lazy feature modules]
 B --> D[Capacitor bridge]
 D --> E[Android speech and dialer]
 C --> F[MediaPipe vision and OCR]
 A --> G[IndexedDB preferences and local tasks]
 A --> H[Optional Firebase account/community]
```

## Privacy and limitations
Camera and microphone require user action. Emergency options do not automatically place calls. Speech recognition and OCR may require device services or network access. IndexedDB is local persistence, not encrypted medical storage. The RC2 AccessibilityService provides only user-requested Home/Back, not cross-app screen reading or clicking. The reminder is approximate and not restored after reboot. No clinical validation, cross-device caregiver sync, biometric vault lock or signed production release is claimed. See the engineering report for unfinished phases.
