# User journey test report — 6.0 alpha

Automated regression now exercises a keyboard-emulated two-switch path: start controls, select Communicate, select a phrase without another touch, and check that speech was requested via a browser test double. Added English keyboard composition/clear cancellation and Tamil phrase selection. These are not physical switch, speech output or intended-user tests. Exact CI results must be checked.

Manual acceptance: after setup, complete AAC phrase selection, external app opening in preferred language, contact confirmation/cancellation, compose and speak a message, change scanning speed, and use local phrases in airplane mode. Record task time, attempts, unintended activations, assistance and comfort. Stop at user request. Use non-sensitive sample data and no real emergency calls. All physical and intended-user measures: not measured.

Alpha.2 regression scope: native speech resource query settles without microphone permission change; voice/typed dialer cancellation never opens real dialer; language packs and script coverage unit checks; measured calibration math tests. Actual camera recognition, physical speech, Android external app actions, one-switch hardware, native-script spelling and fatigue not measured. Use supervised consent-based task completion protocol after engineering checks.

Additional candidate tests cover contact removal cancellation/confirmation, Unicode composer cursor and undo, speech preference bounds, and import preview/cancellation. Hardware availability inventory does not activate sensors. Native contact/document selection and installed voice behavior require physical verification.

## Mobile first-viewport regression
Added compact panel and actual bottom-navigation tests plus first-viewport assertions for home, voice and settings, keeping the existing switch and typed voice-scan journey coverage. Phone retest pending.

Mobile root regression covers all 25 sidebar routes with large controls, verifies rendered workspace content, no horizontal document overflow, closed drawer visibility, first-viewport content on portrait phones, and existing core task interactions. Added custom phrase remove cancellation/confirmation. Tests must actually pass on candidate before certification.
