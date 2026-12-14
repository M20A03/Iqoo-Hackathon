# PulseEdge OS v3

Guest workspace, accessible typed commands, microphone stop, adaptive switch timing, local preferences and optional minimal command history. Camera modules use the locally bundled model introduced in v2. The health modules are educational prototypes, not a validated medical device or encrypted health record system. No cross-device prescriptions are transmitted.

## Build
From `sahayak`: `npm ci`, `npm run build`, `npx cap sync android`, then `cd android && ./gradlew assembleDebug` (Windows: `gradlew.bat assembleDebug`). Install JDK 17 and Android SDK 36, and use Node 22. Check all build output before distribution. Debug APK location: `android/app/build/outputs/apk/debug/app-debug.apk`. The website still serves v1 until a tested, signed release replaces it.

## Device checklist
Offline guest startup; typed commands; speech permission denial, start/stop; keyboard switch scanning and adjustable dwell; local settings after reload; supported launcher and fallback; camera calibration and release; emergency options; synthetic health labels. No clinical or hardware certification is claimed.
