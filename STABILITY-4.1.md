# PulseEdge OS 4.1 stability candidate

## Verified baseline
The preceding v4 web application compiled in both CI jobs. Android setup failed on the retired SDK `tools` package; browser setup failed because Playwright 1.56.1 does not support Ubuntu 26.04. The new jobs pin Ubuntu 24.04 and explicitly request Android platform 36, build-tools 36.0.0 and platform-tools. Node 22, Java 17, the existing Gradle wrapper and npm lockfile are retained. No claim of successful new build until CI reports success.

## Runtime changes
Navigation invalidates stale commands; opening a modal or backgrounding the app disables camera/breath input and cancels speech. Voice recognition is aborted when hidden. Native assets are bundled without PWA service-worker registration. OCR images are scaled before recognition. Android artifact is a debug build with signature verification and SHA-256 checksum, not a production-signed release.

## Acceptance gates
1. Android validation completes and uploads verified APK + checksum.
2. Browser smoke tests pass at 390 and 1440 px, including preferences persistence and no unexpected speech.
3. Install and test on actual iQOO/Android hardware (camera permission, speech fallback, dialer without placing emergency test calls, back navigation, screen rotation, offline use).
4. Release signing and website publication only after device validation. Clinical features remain educational prototypes.
