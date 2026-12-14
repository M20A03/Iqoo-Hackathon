# PulseEdge OS 5.0 RC1 — engineering status

## Verified baseline
At commit 0ca628f, browser regression passed on desktop and mobile; Android SDK setup, web build and Capacitor sync passed. Gradle dependency resolution failed due to HTTP 429 from Maven Central. See run 49360505219 and 49360505055. The release candidate has its own new CI runs; baseline results do not prove RC1 works.

## Priority issue tracker
| Priority | Issue | Status |
|---|---|---|
| P0 | Android dependency download rate limits | Gradle cache + bounded transient retries; rerun needed |
| P0 | Signed, tested release APK | Blocked by build/device verification and signing credentials |
| P1 | Native voice availability / denial / lifecycle | Native bridge implemented; device tests needed |
| P1 | Capacitor CLI 8 vs core/android 6 | Known mismatch; existing sync passed; align and regenerate lock in validated migration |
| P1 | Old website claims and download | Main landing replaced with accurate research/build information; deployment not verified |
| P1 | Full AccessibilityService | Not implemented; needs separately consented service design and native tests |
| P2 | Legacy health and iQOO pages | Educational, not validated; further interface and content audit needed |
| P2 | Local storage encryption, caregiver access rules | Not implemented |
| P2 | Hand tracking, gaze cursor, custom gesture mapping | Not implemented |
| P2 | Notification scheduling and OCR expansion | Not implemented |
| P2 | Dependency vulnerability audit and benchmarks | Not completed |

## Subsequent CI findings
The rate-limit retry baseline reached Java compilation and failed on `invalid source release: 21`; CI now uses JDK 21. The first v5 browser and Android web compile jobs failed on a planner JSX typo; the typo has been corrected and both pipelines require a fresh pass.

## Scope of RC1
Native permission-based speech recognition and text-to-speech, existing dialer bridge, Android accessibility settings shortcut, stop audio integration, command shortcuts, editable text reading desk, custom local phrase board, local task planner, theme preferences for workspace shell, lazy loading nine heavy pages, and expanded browser tests. No full-device interaction or clinical claims. Existing lockfile retained; no blanket dependency upgrades.

## Privacy
IndexedDB persists preferences, phrases, planner items and opt-in command types. Local storage is not encrypted by this app. Do not store sensitive personal or clinical information in the prototype. Speech services can use network access even if offline is preferred; OCR may fetch model assets. Firebase account/community features are optional and not audited as a secure clinical backend. The emergency dialer requires explicit user action; no automatic calls or location transmission.

## Acceptance checklist
1. Browser CI passes on RC1, including create/remove phrase and planner tasks, reading input, theme persistence, navigation and silent SOS.
2. Android CI succeeds, verifies APK signature and generates checksum.
3. Physically test camera allow/deny, native speech allow/deny/cancel, TTS stop, background/foreground, screen rotation, app launches and dialer without placing emergency test calls.
4. Complete full accessibility and security audit, benchmark on supported iQOO devices, then use authorised production signing.
5. Publish the verified release and authentic screenshots only after these gates.

## Website
Both website source copies use the same landing page. The link opens the Android build workflow; a pending or failed workflow is not a download. Deployment is not verified.

## RC2 progress
RC1 commit 16effaa passed browser smoke tests and Android debug APK assembly, signature check and artifact upload (run 49363492209). RC2 implements limited opt-in Android Home/Back AccessibilityService (no window content), measured battery/API/volume, explicit media volume controls, Android Keystore AES-GCM single-note storage, trusted contact CRUD/dialer, an approximate single silent Android notification, and an offline capability page. Browser tests cover the new routes and contact CRUD; native testing remains required. No biometric gate, arbitrary cross-app clicks, other-app screen reading, precise alarm, reboot restoration or secure caregiver sync is claimed. RC1 remains the known passing APK until RC2 passes separately.

## Additional RC2 accessibility work
Saved gesture mappings restrict recognition to safe in-app actions, winks/smile disabled by default, adjustable head threshold, truthful gesture feedback, shared speech language, English image OCR in Reading Desk, and expanded browser persistence tests. OCR language assets may require network. Website links to the previously successful RC1 artifact; source build and deployment must be verified independently.

## Cloud privacy and release gates
Community publishing is opt-in at build time via VITE_ENABLE_COMMUNITY=true, and disabled by default pending server-side verification. Removed fake forum fallback, public email/display-name author fields and swallowed write errors. `sahayak/firestore.rules.candidate` is a proposed deny-by-default rule set, not deployed; test with Firebase Emulator and review other collections before activation. The first npm production audit exited nonzero; advisory details must be reviewed before release. No audited cloud sync or public community security guarantee is claimed.

## QA baseline and remediation
At 8cb2e65: Android build, browser smoke, emulator startup, both website builds passed; npm production audit reported 50 findings (4 critical, 39 high, 7 moderate). QA patches remove unused AWS deployment dependency roots from active app, eliminate unmeasured eye tracking performance claims and arbitrary focused-click commands, repair empty dialer, improve modal focus, history errors, contact serialization and OCR stale response protection. Exact new CI results required; see QA-MASTER-REPORT.md.
