# Performance report

Baseline Android API 35 emulator am start TotalTime 1827 ms, WaitTime 1839 ms (49366255191). Startup measurement reflects one emulator launch, not hardware latency or UI readiness. RC2 artifact size approximately 20.4 MB ZIP (includes APK/checksum). No measured frame rate, CPU, RAM, battery consumption, OCR latency, or cold/warm hardware results available. Removed unmeasured 60 FPS/NPU eye claims. Emulator restart/background checks added; physical profiling pending.

Native-first increments introduce no production dependencies; hardware/thermal inventory reads platform values without subscribing to sensors. Actual APK, startup, CPU, memory, energy and thermal benchmark measurements for the new candidate are not yet available. Do not extrapolate older metrics.
