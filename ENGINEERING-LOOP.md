# PulseEdge engineering loop — release gate

Adapted from the user's four-part loop for the PulseEdge Android/React/Capacitor application. The original Event Pictures game-specific requirements (tiles, faculty answers, A2A game services, flip animation) do not apply to this app. Keep the existing AGENTS.md constraints when applicable; do not introduce unrelated infrastructure.

## 1. Context
Read AGENTS.md, this file, KNOWN-LIMITATIONS.md and RELEASE-READINESS.md. Fetch the actual main head, inspect relevant files, and read failed workflow logs and available test evidence. Preserve local user data, existing working app shortcuts, minimum permissions and the last passing artifact.

## 2. Execution protocol
Prioritise a reproducible failure or a concrete missing user journey. Implement small, single-purpose modules. Add regression coverage before calling a fix complete. Commit to main using a fresh expected head, never force-push or overwrite concurrent edits. No fabricated integrations, medical advice, secret exposure, background sensor capture, or bypass of Android security. Do not provision paid services or change production credentials without approval.

## 3. Built-in critic
Record concrete defects and evidence in each iteration. Review correctness and edge cases, accessibility (including low mobility, screen readers and alternative inputs), privacy/security, offline and lifecycle behavior, and visual craft at small and large widths. Use the user's 9/10 threshold only as a documented review rubric, not an invented test score; any critical defect fails the gate regardless of score. Fix identified defects and rerun tests. Do not replace a failing test with a weaker assertion to obtain green CI.

## 4. Exit condition
Require exact-main commit Android compilation, signature/checksum, browser end-to-end and parser regression, Android API 30/35/36 instrumentation, website builds and production dependency audit. Where a workflow is triggered only by relevant path changes, verify matching unchanged input or explicitly run it for the candidate. Verify actual APK artifact identity. Record separate real-device and intended-user acceptance results, reviewed translations for all 22 scheduled Indian languages plus English, documented AI/backend capability, device-wide scope and release signing/distribution evidence. No claim of full completion while any required gate is missing; no claim of clinical validation. Report external blockers truthfully. Do not label debug APK as production.

## Baseline
At inspection, main `99075665088141f6fd7b8a52a33f97312febb78b` passed Android run 49416728681 and browser run 49416728588. Emulator run 49417068554 was still running. Earlier Alpha 3 website/audit run 49416167636 passed, not an exact-head verification. Physical acceptance, remaining reviewed translations, AI integration, device-wide access and signing are not established.


## Native-first upgrade (user-requested)
Prefer Android's existing device services and hardware, not extra AI/cloud dependencies or duplicate implementations. Maximise useful independence, not permissions or sensor count. Audit native availability by API level, hardware, OEM (including iQOO/Funtouch OS), user settings and permission state; show unavailable/fallback honestly.
- P0: Android Voice Access, Switch Access, TalkBack, accessibility shortcuts, large text/contrast and registered actions. Use existing system services instead of unrestricted screen scraping. Keep foreground-only capture, explicit consent and accessible cancellation. Any expansion of AccessibilityService must pass a separate permission/privacy/Play policy review.
- P0: Native SpeechRecognizer, installed/on-device language resources and TextToSpeech. Prefer local deterministic commands and stored AAC; preserve multilingual capability gates and explicit offline/cloud distinctions.
- P1: Native camera and lifecycle-managed analysis; evaluate CameraX against existing working vision pipeline before replacing it. Use local inference and avoid storing frames. Consider native OCR only if device support, language coverage and performance justify it.
- P1: Native app intents, dialer and user-selected contacts/document/photo pickers; system share sheet with preview and explicit confirmation. Never automatically send, call, purchase, or acquire broad storage/contact access.
- P1: Android Settings intents for connectivity, display, accessibility, sound, keyboard, language and battery. Use public APIs, not silent privileged toggles. Native battery/charging/power-save status, media volume, optional OS-respecting haptic cues, physical keyboard/adaptive switch input.
- P2: Assess accelerometer/gyroscope, proximity and other sensors only for a demonstrated accessible input journey. Provide calibration and false-trigger protection; do not infer disabilities or medical conditions. Optional biometric/device credential protection with alternative access and recovery; no compulsory fingerprint. Consider user-authorised notifications, local alarms and reminders, safe location sharing and offline export using native services. No notification reading, background location, broad device discovery or additional sensitive permissions without clear necessity and review.
- P2: Profile actual startup, CPU, memory, battery and thermal impact; adapt camera frame rate and stop sensors when unused. Preserve midrange/low-end device compatibility. No new dependencies unless measured benefit warrants them.
For every native feature: document platform API, required permissions, supported versions, fallback, task it enables, accessible confirmation where needed, regression coverage, and what remains physical-device-only. Verify no new sensitive permission unless separately justified. Retain existing four-part loop and completion-only notification requirement; all pre-existing release gates still apply.
