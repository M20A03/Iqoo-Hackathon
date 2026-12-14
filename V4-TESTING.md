# PulseEdge v4 verification

The Android build pipeline installs the Android SDK command-line tools before invoking sdkmanager. The APK is a debug artifact, not a signed production release. Download it from a successful Android validation run. The website links to build runs rather than silently offering the old APK.

Browser smoke tests exercise desktop and mobile page navigation, typed commands, switch scan start/stop, silent diagnostics and SOS dismissal. Physical-device tests still needed: Android dialer launch (do not place test emergency calls), camera allow/deny and release, recognition availability, back navigation, and installation. No medical validation or native cross-app accessibility certification is claimed.
