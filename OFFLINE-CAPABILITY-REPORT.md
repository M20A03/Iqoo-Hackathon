# Offline capabilities — 6.0 alpha

Core phrase packs, canonical intent dictionaries, foreground scanning and local preferences are bundled. Existing Offline Centre probes database, model/WASM assets and Android speech capabilities. ASR/TTS language-specific offline availability remains device-dependent. OCR resources may require internet; no new language model downloads or optional translation provider implemented. Airplane-mode hardware tests pending.

Alpha.2: Android 12+ strict on-device recognizer only when explicitly chosen and available; API 33+ provider language inventory and model download request, no false download-completion claim. TTS voice inventory available after engine initialisation; engine still device-dependent. 15 bundled draft phrase packs, eight fallback profiles, all 23 script composer profiles. Airplane mode and physical speech tests outstanding.

Plain text document and clipboard import operate through Android system facilities without broad storage permission. Local files can be read without network; remote document providers may require connectivity. Local-only speech output selects a provider-reported non-network voice or fails without automatic network fallback. Native provider and airplane-mode testing pending.
