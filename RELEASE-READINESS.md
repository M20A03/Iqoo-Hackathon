# Release readiness

Verdict: BLOCKED for production. Rollback: previously passing RC2 commit 8cb2e65 and artifact workflow 49365895343 (subject to artifact retention). Latest QA changes require clean build, regression, audit, emulator and hardware validation. No production key configured. Security audit must be reviewed, no critical vulnerabilities accepted. Full device and accessibility checks, live deployment verification, and release signing are outstanding.

## Reconstruction update
Website canonicalisation and app dead-code cleanup committed. Corrected app revision 36fa190 passed browser and Android build. Aligned dependency migration candidate 49374588006 passed native build and reported zero production npm audit findings; hash-verified candidate lockfile promotion requires exact main-commit regression and audit. Production remains blocked by hardware tests, complete accessibility/security coverage and authorised signing. Preserve prior debug APK artifact 49374588066 as rollback.

## 6.0 alpha.1 transition
RC4 exact commit 04e337e passed Android, browser and emulator API 30/35/36. 6.0 alpha uses task-oriented home, persistent registered scanner, draft language packs and English grouped keyboard. New exact-commit tests required; no physical or intended-user acceptance. Do not publish as production. External application interaction relies on Android accessibility tools; no new sensitive permission. Rollback artifact 49385177674.

## Alpha.2 implementation gate
All 23 language preferences; 15 draft core packs and eight custom/fallback profiles; basic script composer; ability-based onboarding; measured gesture-range practice and one-movement scanner; explicit Android on-device speech and resource requests; safe dialer confirmation and selected-message display. No new production dependencies or permissions. Exact Android/browser/emulator/website checks required. Physical speech, camera, switch, battery, Play Protect, signing, native-speaker review and disability-user acceptance remain mandatory. No configured cloud model backend or general regional-language assistant.
