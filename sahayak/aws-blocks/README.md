# Historical deployment experiment

The static AWS CDK deployment experiment is not required by Android or Vite. Its dependency graph contributed to the failed application audit. Source is preserved, but the active package no longer installs it or exposes deployment/destruction scripts. Any future AWS deployment must use a separately maintained and audited dependency set.
