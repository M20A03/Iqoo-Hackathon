# User journey test report — 6.0 alpha

Automated regression now exercises a keyboard-emulated two-switch path: start controls, select Communicate, select a phrase without another touch, and check that speech was requested via a browser test double. Added English keyboard composition/clear cancellation and Tamil phrase selection. These are not physical switch, speech output or intended-user tests. Exact CI results must be checked.

Manual acceptance: after setup, complete AAC phrase selection, external app opening in preferred language, contact confirmation/cancellation, compose and speak a message, change scanning speed, and use local phrases in airplane mode. Record task time, attempts, unintended activations, assistance and comfort. Stop at user request. Use non-sensitive sample data and no real emergency calls. All physical and intended-user measures: not measured.
