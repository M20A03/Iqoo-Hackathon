# Phase 2 — Android device stability

Baseline b757da0 passed Android build, browser regression, emulator startup and production npm audit (0 findings). Baseline debug artifact: https://github.com/M20A03/Iqoo-Hackathon/actions/runs/49375558278#artifacts.

## Changes
- RC3 version code 8, version name 5.0.0-rc.3.
- Native recognition timeout (25 seconds), TTS initialization timeout (15 seconds), stale callback guards, and explicit reminder permission cancellation. Face tracking requires calibration before re-arming. Language change clears stale speech transcript.
- Build a separate instrumentation APK and run native bridge tests on disposable API 30/35/36 emulators. Native test fixture checks device status, invalid action rejection, real encrypted note round-trip/activity recreation/deletion and key removal, silent reminder schedule/cancel (no notification delivered), and portrait/landscape recovery. No real emergency calls, microphone capture or sensitive data in automated tests.
- Collect startup times and dumpsys memory snapshots; emulator results are not physical-device measurements.

## Physical-device acceptance checklist
Use only the verified test APK, never rely on it for medical or emergency care. Use a spare device or backup important app data before upgrade. Debug APK update may fail if previous signing key differs; do not uninstall an existing app with valuable data merely to install the test build.
Record model, Android version, build commit, result, steps and screen recording (exclude personal information).
1. Fresh install; launch with network and airplane mode; no automatic sound.
2. Upgrade over existing debug build if signatures match; verify settings, phrases, tasks and contacts persist.
3. Navigate every workspace; Android back, keyboard, portrait/landscape, large text, dark mode.
4. Deny camera and microphone; typed fallback remains usable. Grant them explicitly; cancel immediately; switch pages; confirm hardware indicator turns off.
5. Native recognition: successful phrase, silence timeout, repeated start/stop, language switch and interruption.
6. Read aloud, stop audio, Home/background/return; confirm no residual sound. Open emergency options silently; do not place emergency calls.
7. Face/blink calibration in good/poor light; remove face; verify no accidental trigger, disable camera.
8. Switch scanning and hybrid input; test physical switch if available.
9. Use non-sensitive test note; save, reopen after restart, delete. Test contacts and planner persistence.
10. Schedule a non-critical silent reminder, cancel it, verify no unexpected notification; test permission denial.
11. Optional accessibility service: explicitly enable, test Home/Back only, disable; verify restricted actions fail safely.
12. Record cold/warm launch, memory/CPU/battery via Android Studio Profiler or adb; test 20-minute mixed use and device temperature. Do not invent metrics.

## Release gates
Exact RC3 Android build + browser tests + API matrix must pass. Physical hardware, TalkBack, microphone/camera, real notification delivery, battery and update signing remain manual. No production readiness claim until these gates pass.

## RC4 user-reported phone defects
RC3 native build failed in the Cordova library's Android test duplicate-class task. Scope Gradle assembly to :app tasks. Phone RC2 speech stopping after ~1 s: source review found pending permission cancelled by onPause, offline preference forced, and no diagnostic state; actual device error not yet captured. Preserve pending permission across permission dialog with bounded timeout, defer granted callback until resume, expose real state/error/duration, default to ordinary device speech service with optional offline preference. Add supported system app intents and clear browser fallback feedback; keep working shortcut path. Hands-free repeated listening limited to safe same-workspace commands, no global microphone. RC4 requires physical retest.

RC4 camera and offline fixes: corrected reversed semantic left/right blendshape mapping; added neutral-relative scores, adjustable thresholds/hold/cooldown, visible calibration and optional live scores. Existing explicitly disabled mappings preserved; user can opt into wink/smile scanning (previous/next/select). Blink scanning freezes selection during eye closure and rejects short blinks or tracking loss. Added shared safe action palette, manual alternatives and real offline asset/database/Android speech diagnostics. No individual per-gesture range training or physical accuracy claims; native cross-app control remains Home/Back only. Hardware tests outstanding.

Follow-up: alias parser now checks exact alias before removing trailing 'app'. Explicit foreground voice session remains mounted across safe internal navigation; stops on external launches, read aloud, unsupported commands, camera/switch/assistant workspaces, backgrounding and dialogs. Browser speech callbacks are exercised using a labelled test double; this does not validate native microphone capture. Browser manual blink scanner selection and local database probe tests added.

## 6.0 acceptance
Retest RC4-reported mic and face issues on hardware. Try two-switch and blink AAC journeys, contact confirmation/cancellation, keyboard composition, regional-language switching and offline communication. Record assistance, time and accidental selections; do not infer ability from diagnosis. RC4 rollback remains available.
