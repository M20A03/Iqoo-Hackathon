# Release readiness

Verdict: BLOCKED for production. Rollback: previously passing RC2 commit 8cb2e65 and artifact workflow 49365895343 (subject to artifact retention). Latest QA changes require clean build, regression, audit, emulator and hardware validation. No production key configured. Security audit must be reviewed, no critical vulnerabilities accepted. Full device and accessibility checks, live deployment verification, and release signing are outstanding.

## Reconstruction update
Website canonicalisation and app dead-code cleanup committed. Corrected app revision 36fa190 passed browser and Android build. Aligned dependency migration candidate 49374588006 passed native build and reported zero production npm audit findings; hash-verified candidate lockfile promotion requires exact main-commit regression and audit. Production remains blocked by hardware tests, complete accessibility/security coverage and authorised signing. Preserve prior debug APK artifact 49374588066 as rollback.

## 6.0 alpha.1 transition
RC4 exact commit 04e337e passed Android, browser and emulator API 30/35/36. 6.0 alpha uses task-oriented home, persistent registered scanner, draft language packs and English grouped keyboard. New exact-commit tests required; no physical or intended-user acceptance. Do not publish as production. External application interaction relies on Android accessibility tools; no new sensitive permission. Rollback artifact 49385177674.

## Alpha.2 implementation gate
All 23 language preferences; 15 draft core packs and eight custom/fallback profiles; basic script composer; ability-based onboarding; measured gesture-range practice and one-movement scanner; explicit Android on-device speech and resource requests; safe dialer confirmation and selected-message display. No new production dependencies or permissions. Exact Android/browser/emulator/website checks required. Physical speech, camera, switch, battery, Play Protect, signing, native-speaker review and disability-user acceptance remain mandatory. No configured cloud model backend or general regional-language assistant.

## Alpha.3
Alpha.2 rollback c6381c5585f2b49c1f13265ec109381865af352d passed Android 49391028421, browser 49391028562, website/audit 49391028517, API 30/35/36 emulator 49391331868. Alpha.3 hardens local storage, registers voice scan actions, custom language packs, speech-aware scan timing and emergency-specific voice choice/confirmation; replaces unvalidated health assistant advice and medicine substitution view with local guide and OCR. No extra sensitive permissions. Exact candidate tests required. Physical device and intended-user acceptance not yet established.

## Native-first continuation
Baseline 28870febbb07f08183c265bf97decb8d6316ce91 passed Android 49417929747, browser 49417929690 and API 30/35/36 emulator 49418246816. Added native share-sheet preview and optional selection haptic feedback with no permission changes. Candidate CI and physical chooser/haptic verification required; production remains blocked by external acceptance gates. Preserve passing baseline artifact.

Baseline c70f93a311fe2b5425dd33c7d339011685a50b05 passed Android 49419617275, browser 49419617280 and emulator 49419957385. New contact picker, speech preference, hardware inventory and AAC/composer changes require exact-commit validation. No claim of full engineering or production completion.

See FINAL-COMPLETION-MATRIX.md for exact scoped feature status, MANUAL-PHONE-ACCEPTANCE.md for owner testing, and the engineering-vs-production distinction in ENGINEERING-LOOP.md. Latest document import increment and AAC changes require current CI validation.


## Alpha.4 Play Protect correction
Owner reported the sensitive-data install block when sharing an APK through WhatsApp. Canonical `sahayak` declared a custom Home/Back accessibility service, consistent with Google's enhanced fraud protection policy. Removed the service, its configuration, native bridge and UI actions entirely; retained foreground scanner, AAC, camera, speech and system accessibility settings. No claim of device-wide control. New versionCode 13, alpha.4. Inspect packaged manifest, run CI and install on the affected phone with Play Protect enabled. Exact reported APK was not supplied for analysis, so installation success must be confirmed. No attempt to bypass security; use official developer appeal if a compliant build remains blocked. Legacy prototypes are not release artifacts.
