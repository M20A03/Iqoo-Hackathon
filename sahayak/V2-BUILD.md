# PulseEdge OS v2 source

Build from this directory: `npm ci`, `npm run build`, `npx cap sync android`, `cd android`, `./gradlew assembleDebug` (Windows: `gradlew.bat assembleDebug`). Use a compatible JDK and Android SDK. Device testing and release signing are required before distribution. The previously published APK is v1, not this build.

Test guest startup offline, camera permission refusal, switching camera modes, neutral pose calibration, sustained blink, gesture release, microphone cleanup, optional Firebase login, OCR unknown medicine warning and the emergency dialer. Medical scenarios and QR previews are synthetic; do not use as a medical device. Native cross-app accessibility is not connected by the Capacitor demo.
