# QA defect inventory

All source-review fixes require exact-commit verification. Baseline failures and source observations are distinguished; no physical reproduction claimed.

| ID | Priority | File / symptom | Fix / evidence |
|---|---|---|---|
| QA-01 | P0 release gate | npm audit 50 findings | Remove unused AWS roots, prune reachable lock graph; rerun audit; remaining findings open |
| QA-02 | P1 | deepLinks.ts focused-click denylist can trigger unintended actions | Disable arbitrary activation; browser regression |
| QA-03 | P1 | Phone shortcut empty argument returns guidance rather than opening dialer | Empty ACTION_DIAL Android path; device verification needed |
| QA-04 | P1 | EyeTracking claims 60 FPS NPU without measurement; tracking loss can count as release | Replace with calibrated blink-only UI, invalidate blink on tracking loss |
| QA-05 | P1 | Emergency modal keyboard focus can escape | Focus trap and restoration, browser Tab regression |
| QA-06 | P1 | SavedItems unhandled storage errors / blank history | Explicit empty/error states and deletion confirmation |
| QA-07 | P1 | OCR result can arrive after navigation | Generation guard; no stale result or sensitive error log |
| QA-08 | P2 | Switch scanning continues when hidden | Stop on visibility change |
| QA-09 | P2 | Contact data malformed or overlapping writes | Validate loaded records, serialize form actions |
| QA-10 | P1 | Community map writes still available despite disabled community | Disable publishing and gate reads |
| QA-11 | P2 | Fuzzy parser can match single letters; oversized commands | Exact/suffix matching, 1000-character bound |
| QA-12 | P2 | LocalAI fabricated execution logs | Parser-only result; actual execution feedback from dispatcher |
| QA-13 | P2 | Launcher examples imply unimplemented actions | Supported command examples |
| QA-14 | P2 | CI does not verify checksum after download or restart/background recovery | Extend emulator and checksum gates |

P0: 1; P1: 7; P2: 6. This is a tracked subset, not an exhaustive defect count. Source patches are not verified fixes until relevant tests pass.
