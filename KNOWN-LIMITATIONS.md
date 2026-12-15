# Known limitations

Remaining work: dependency security and Capacitor alignment; physical device testing; full WCAG/TalkBack; native biometric gate; real hand/gaze recognition; cross-app read/click; consent-based caregiver sync; validated clinical measurements; comprehensive offline/rotation/stress profiling; signed release credentials; verified Vercel deployment. Existing experimental health content must not guide care. Debug builds are not production distribution. No promised future work or certification.

## 6.0 alpha limitations
Ten draft home and AAC packs, not complete interface localisation. Thirteen scheduled language packs planned. Speech ASR/TTS is device-dependent. No BHASHINI/IndicTrans integration, native-script keyboards, global background control, clinical validation, caregiver remote pairing or per-gesture range calibration. Scanner works only explicitly registered foreground controls. Some setup, data entry, Android dialogs and switching modes require touch or existing Android accessibility. Physical tests and intended-user feedback not measured.

## Alpha.2 additions and outstanding gates
15 draft home/AAC packs, 8 explicit custom/fallback profiles; all 23 support basic script character composition (not full native IMEs). Android resource inventory and download request supported only where API/provider permits; no guarantees of actual recognition or TTS. Range practice is measured model output, not validated clinical accuracy. One facial movement scanning and profiles require initial accessible setup. No full-system cross-app input engine, private cloud AI, secure remote caregiver pairing or production signing. Intended-user and physical measurements remain unperformed.

Alpha.3: voice navigation is foreground registered controls only, not unrestricted cross-app access. Android controls other apps/system dialogs. Emergency selection opens dialer only; no guarantee of response. All 23 profiles can receive personal reviewed language packs, but eight built-in translations remain missing; 15 packs are drafts. No configured general AI/BHASHINI or remote caregiver backend. Older health lab/caregiver/vault demos remain research-only; medicine workspace now OCR only and assistant is a curated offline guide. No physical/user validation or production signing.

Current native-first increments add selected-contact import, rate/pitch and explicit local voice preference, hardware inventory, AAC favourites/categories and basic cursor/undo editing. These are not proof of physical chooser compatibility, real speech output or sensor input. Motion/proximity input, location sharing, private-note authentication, reviewed translations, backend integration and full accessibility validation remain open.


## Alpha.4 Play Protect correction
Owner reported the sensitive-data install block when sharing an APK through WhatsApp. Canonical `sahayak` declared a custom Home/Back accessibility service, consistent with Google's enhanced fraud protection policy. Removed the service, its configuration, native bridge and UI actions entirely; retained foreground scanner, AAC, camera, speech and system accessibility settings. No claim of device-wide control. New versionCode 13, alpha.4. Inspect packaged manifest, run CI and install on the affected phone with Play Protect enabled. Exact reported APK was not supplied for analysis, so installation success must be confirmed. No attempt to bypass security; use official developer appeal if a compliant build remains blocked. Legacy prototypes are not release artifacts.

## Phone acceptance defect — 15 December 2026
Owner screenshot showed the persistent My controls panel covering the viewport. Source confirmed it always expanded even in inactive touch mode. New build collapses setup, retains active pause and navigation, keeps session components mounted across pages, hides irrelevant scan settings and moves dedicated voice actions first. CI and phone retest required.

Mobile root audit: replaced one-slot internal Back with bounded route history, hid closed navigation from focus, constrained shared layout sizing, kept sensor readiness visible when controls are collapsed, enlarged app shortcut targets and guarded launch errors. Added 25-route large-controls regression. Hardware and provider behavior still requires phone testing.
