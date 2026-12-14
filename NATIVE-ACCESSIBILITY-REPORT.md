# Native accessibility — 6.0 alpha

No new manifest permission or background recording. Existing native service remains restricted to explicit global Home/Back, with window-content retrieval disabled. Native app launcher retained. The new persistent foreground scanner only activates registered PulseEdge buttons; Android Voice Access/Switch Access/TalkBack must handle external apps and system dialogs. Play Protect compatibility and physical input devices remain unverified. Never disable Play Protect to install.

Alpha.2 retains current permission scope and explicit Home/Back service only. Guidance for Android Voice Access/Switch Access/TalkBack provided. Native speech resource queries use Android APIs and do not start recognition. No global cross-app gestures, no automatic calling or recording. Distribution approval and release signing not completed.

## Native-first continuation
Android ACTION_SEND with createChooser shares only reviewed message text from AAC or the composer, after explicit confirmation; no target or recipient is auto-selected and no sending result is asserted. Browser shows an honest unavailable state. Existing Android accessibility handles the share sheet. Selection haptics are optional, persisted, use View.performHapticFeedback and respect OS settings. No additional dependencies or permissions. Invalid/unconfirmed share requests covered by instrumentation, preview and cancellation by browser regression; actual chooser and tactile feedback require phone validation.

## Contact and speech controls
Selected-phone ACTION_PICK reads only the returned contact URI using its temporary grant. No READ_CONTACTS permission, no bulk import. The selected number populates an editable draft; saving requires a separate Add contact action. Contact removal requires confirmation. Hardware capability inventory reads sensor availability, camera/mic/Bluetooth features and API 29+ thermal status, without starting sensors. Speech output has persisted speed/pitch and explicit local-only preference; Android selects an installed non-network voice or rejects, with no silent network fallback. Browser local voice support is likewise conditional. No physical evidence yet.
