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
