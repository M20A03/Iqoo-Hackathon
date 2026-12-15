# Manual phone acceptance — PulseEdge (use only after candidate CI passes)

Record APK version, exact commit, SHA-256, phone model, Android/Funtouch OS version, configured input, selected language, speech provider and installed voice resources. Use consenting adults and non-sensitive sample data. Do not disable Play Protect. Never test by making real emergency calls.

| Journey | Steps | Pass criteria |
|---|---|---|
| A AAC | Set up one preferred input; navigate Communicate, choose water phrase, hear or display it, return home. | No touch after initial setup where supported; no unwanted selection. |
| B speech | Activate speech in preferred supported language; say Open WhatsApp, then open another installed app. | Transcript and launch feedback accurate; no claim external app is fully controlled. |
| C face | Calibrate a comfortable movement, practice, enable one-movement scan; select a phrase. | Only deliberate action triggers; tracking loss cancels; no discomfort. |
| D switch | Use physical adaptive switch, select groups, edit cursor and undo, save phrase. | Message matches intent; cancellation and rest work. |
| E contact | Pick one Android phone number; review and save; open dialer and cancel before calling. | No broad contacts permission, no auto-call, selected contact correct. |
| F offline | Airplane mode; check resources, display local phrases, select strict offline ASR/TTS if available. | Core local controls work; absent speech voice/model explicitly reported. |
| G recovery | Rotate, background and resume; interrupt microphone/camera; deny permissions. | No hidden capture or unintended action; clear alternative input instructions. |
| H device | Read battery, charging and power save, refresh hardware; adjust volume, open a settings page, test optional vibration. | Accurate values, no silent privileged settings changes. |
| I language | Switch selected language, type and speak a known exact command, display a native-script phrase. | Correct script; unreviewed/fallback content visibly labelled; native speaker checks. |
| J sharing | Compose harmless sample, preview, cancel, then reopen chooser; exit without sending. | Exact text and no automatic recipient or send. |
| K reading | Import small UTF-8 .txt from local storage, cancel once; import again and use text, then speak. Try explicit paste. | No broad storage permission; no automatic speech/replacement before confirmation. |
| L security | Create test note, hide, reopen, delete after confirmation. | Correct encrypted data lifecycle; no claim of separate biometric lock. |

Record time, touches, assistance required, attempts, accidental selections, comfort, fatigue, errors and pass/fail for each. Leave unavailable measurements blank. Do not classify a classmate's successful demonstration as disability-user acceptance. Production requires independent intended-user and native-speaker evaluation.


## Alpha.4 Play Protect correction
Owner reported the sensitive-data install block when sharing an APK through WhatsApp. Canonical `sahayak` declared a custom Home/Back accessibility service, consistent with Google's enhanced fraud protection policy. Removed the service, its configuration, native bridge and UI actions entirely; retained foreground scanner, AAC, camera, speech and system accessibility settings. No claim of device-wide control. New versionCode 13, alpha.4. Inspect packaged manifest, run CI and install on the affected phone with Play Protect enabled. Exact reported APK was not supplied for analysis, so installation success must be confirmed. No attempt to bypass security; use official developer appeal if a compliant build remains blocked. Legacy prototypes are not release artifacts.
