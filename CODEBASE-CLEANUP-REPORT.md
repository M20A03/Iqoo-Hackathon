# Codebase cleanup report

Baseline: d9509aff434c0e921ff4e8f9faf2bd67bec47d13. Previous Android validation [49369945162](https://github.com/M20A03/Iqoo-Hackathon/actions/runs/49369945162), browser [49369945126](https://github.com/M20A03/Iqoo-Hackathon/actions/runs/49369945126), emulator [49370529786](https://github.com/M20A03/Iqoo-Hackathon/actions/runs/49370529786). Keep these artifacts as rollback, subject to retention.

## Website architecture
The root Vercel config already built website/. Its current generated route tree contained only /, and its landing route imported only the router and Lucide icons. Converted to one React entry point without unused router, query, Radix, motion and legacy section dependencies. The root scripts delegate to website. Removed old marketing metadata claiming unverified clinical capability. Both deployment root configurations preserved. No live Vercel deployment verified.

## Measured cleanup
| Metric | Before | After | Change |
|---|---:|---:|---:|
| Website direct dependency declarations (incl. dev) | 28 | 11 | -17 |
| Website lock package entries | 227 | 160 | -67 |
| Tracked files removed in this commit | 84 | 0 | 84 removed |
| Removed tracked blob bytes | 24528669 | 0 | Removed from active tree, not history |

The lockfile was pruned by dependency reachability with original resolved versions/integrity retained; clean npm ci/build is required. APK, bundle and startup measurements pending. Historical native variants, training data, models and caregiver prototype retained because their unique research value/deployment status has not been fully established. No source history rewritten.

## File removal inventory
- `index.html` — redundant root website / generated build metadata
- `public/Sahayak-Release-v1.0.apk` — historical APK; verified builds now distributed through CI
- `public/favicon.png` — redundant root website / generated build metadata
- `public/manifest.json` — redundant root website / generated build metadata
- `public/pwa-192x192.png` — redundant root website / generated build metadata
- `public/pwa-512x512.png` — redundant root website / generated build metadata
- `public/sahayak-logo.png` — redundant root website / generated build metadata
- `sahayak-physical/Sahayak-Release-v1.0.apk` — historical APK; verified builds now distributed through CI
- `sahayak/Sahayak-Release-v1.0.apk` — historical APK; verified builds now distributed through CI
- `src/assets/elderly-man-using-app.jpg` — redundant root website / generated build metadata
- `src/assets/sahayak-app-screenshot-1.jpg` — redundant root website / generated build metadata
- `src/assets/sahayak-extension-before-after.jpg` — redundant root website / generated build metadata
- `src/assets/sahayak-logo-official.png` — redundant root website / generated build metadata
- `src/assets/sahayak-logo.png.asset.json` — redundant root website / generated build metadata
- `src/components/Illustrations.tsx` — redundant root website / generated build metadata
- `src/components/ImageWithSkeleton.tsx` — redundant root website / generated build metadata
- `src/components/InteractiveGrid.tsx` — redundant root website / generated build metadata
- `src/components/PageSkeleton.tsx` — redundant root website / generated build metadata
- `src/components/Reveal.tsx` — redundant root website / generated build metadata
- `src/components/sections/AppSection.tsx` — redundant root website / generated build metadata
- `src/components/sections/CaregiverHudSection.tsx` — redundant root website / generated build metadata
- `src/components/sections/Footer.tsx` — redundant root website / generated build metadata
- `src/components/sections/Hero.tsx` — redundant root website / generated build metadata
- `src/components/sections/HowItWorks.tsx` — redundant root website / generated build metadata
- `src/components/sections/InteractiveSimulator.tsx` — redundant root website / generated build metadata
- `src/components/sections/IqooCommunitySection.tsx` — redundant root website / generated build metadata
- `src/components/sections/Navbar.tsx` — redundant root website / generated build metadata
- `src/components/sections/OriginOSShowcase.tsx` — redundant root website / generated build metadata
- `src/components/sections/Problem.tsx` — redundant root website / generated build metadata
- `src/components/sections/WhoItsFor.tsx` — redundant root website / generated build metadata
- `src/components/ui/skeleton.tsx` — redundant root website / generated build metadata
- `src/hooks/use-mobile.tsx` — redundant root website / generated build metadata
- `src/lib/utils.ts` — redundant root website / generated build metadata
- `src/main.tsx` — redundant root website / generated build metadata
- `src/routeTree.gen.ts` — redundant root website / generated build metadata
- `src/router.tsx` — redundant root website / generated build metadata
- `src/routes/README.md` — redundant root website / generated build metadata
- `src/routes/__root.tsx` — redundant root website / generated build metadata
- `src/routes/index.tsx` — redundant root website / generated build metadata
- `src/styles.css` — redundant root website / generated build metadata
- `src/utils/indianDrugsDatabase.ts` — redundant root website / generated build metadata
- `src/utils/languageDict.ts` — redundant root website / generated build metadata
- `src/vite-env.d.ts` — redundant root website / generated build metadata
- `tsconfig.json` — redundant root website / generated build metadata
- `tsconfig.node.json` — redundant root website / generated build metadata
- `tsconfig.tsbuildinfo` — redundant root website / generated build metadata
- `vite.config.ts` — redundant root website / generated build metadata
- `website/public/Sahayak-Release-v1.0.apk` — historical APK; verified builds now distributed through CI
- `website/public/favicon.png` — unused old website module or asset outside the current landing-page graph
- `website/public/manifest.json` — unused old website module or asset outside the current landing-page graph
- `website/public/pwa-192x192.png` — unused old website module or asset outside the current landing-page graph
- `website/public/pwa-512x512.png` — unused old website module or asset outside the current landing-page graph
- `website/src/assets/elderly-man-using-app.jpg` — unused old website module or asset outside the current landing-page graph
- `website/src/assets/sahayak-app-screenshot-1.jpg` — unused old website module or asset outside the current landing-page graph
- `website/src/assets/sahayak-extension-before-after.jpg` — unused old website module or asset outside the current landing-page graph
- `website/src/assets/sahayak-logo-official.png` — unused old website module or asset outside the current landing-page graph
- `website/src/assets/sahayak-logo.png.asset.json` — unused old website module or asset outside the current landing-page graph
- `website/src/components/Illustrations.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/ImageWithSkeleton.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/InteractiveGrid.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/PageSkeleton.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/Reveal.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/AppSection.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/CaregiverHudSection.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/Footer.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/Hero.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/HowItWorks.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/InteractiveSimulator.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/IqooCommunitySection.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/Navbar.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/OriginOSShowcase.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/Problem.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/sections/WhoItsFor.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/components/ui/skeleton.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/hooks/use-mobile.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/lib/utils.ts` — unused old website module or asset outside the current landing-page graph
- `website/src/routeTree.gen.ts` — unused old website module or asset outside the current landing-page graph
- `website/src/router.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/routes/README.md` — unused old website module or asset outside the current landing-page graph
- `website/src/routes/__root.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/routes/index.tsx` — unused old website module or asset outside the current landing-page graph
- `website/src/utils/indianDrugsDatabase.ts` — unused old website module or asset outside the current landing-page graph
- `website/src/utils/languageDict.ts` — unused old website module or asset outside the current landing-page graph
- `website/tsconfig.tsbuildinfo` — generated TypeScript cache

## Remaining release gates
Security audit, exact-commit application and website builds, emulator, physical device tests and authorised release signing. Production verdict remains blocked.

## Android app cleanup
Reviewed import statements and dynamic imports across all 48 active app TypeScript/TSX modules, plus entry point, Vite configuration and package scripts. Removed unreferenced UI/mock modules, replaced the old ModeSelector component with its type declaration, and removed legacy AWS source/config after its deployment commands and dependencies were retired. Kept actual MediaPipe Tasks Vision, native Capacitor bridge, Firebase account, IndexedDB and Tesseract OCR. The parser no longer uses a general NLP library for a fallback that could not execute anything, and no longer stores an unnecessary second copy of command transcripts in hook state. Anchored commands avoid accidental actions from negated or embedded text. Added parser unit tests; all changes require exact-commit CI.

- Direct app declarations: 37 → 28 (including dev).
- App lock package entries: 751 → 707.
- Dependencies removed: @google/generative-ai, @mediapipe/camera_utils, @mediapipe/face_mesh, @paddleocr/paddleocr-js, compromise, idb-keyval, spotify-web-api-js, tsx, esbuild (esbuild may remain transitive).
- Removed source/config files: 12; 22233 tracked bytes.
- `sahayak/aws-blocks/README.md` — retired AWS deployment experiment
- `sahayak/aws-blocks/index.cdk.ts` — retired AWS deployment experiment
- `sahayak/aws-blocks/index.ts` — retired AWS deployment experiment
- `sahayak/cdk.json` — retired AWS deployment experiment
- `sahayak/src/components/AccessibilityServiceDemo.tsx` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/components/FeatureDiscoveryTour.tsx` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/components/InstallButton.tsx` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/components/Logo.tsx` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/components/ModeSelector.tsx` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/hooks/useLocalAI.ts` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/utils/accessibility.ts` — unreachable UI/mock/utility or replaced hook/type
- `sahayak/src/utils/config.ts` — unreachable UI/mock/utility or replaced hook/type

No measured app bundle or APK improvement until CI completes. Legacy native research projects remain recoverable and unchanged apart from obsolete APKs.

## Follow-up compatibility and resource fixes
The first parser refactor failed TypeScript ES2020 compilation at Object.hasOwn (Android and browser runs 49373999665/49373999689); replaced with compatible own-property checks, including app route/launcher lookup. Added native volume command dispatch. Consolidated duplicate OCR logic into a bounded image-processing worker with cancellation/termination and guarded callbacks. Cancellation during worker initialization is acted on when initialization completes; no claim of instant network cancellation. Latest CI required.

The prior non-force dependency candidate artifact (49369945137) contains npm-generated dependency files: production audit 0 critical, 4 high Firebase-related, 0 moderate. This is a candidate only, not the current committed lockfile. Added an explicit migration candidate to test Firebase and aligned Capacitor upgrades before merging.

## Measured reconstruction results
Git tree comparison from d9509af to 36fa190 (before dependency promotion): 468 → 378 tracked files (90 net fewer), 38,046,735 → 13,314,913 tracked blob bytes (65.0% reduction), app TS/TSX/CSS files 49 → 43, website TS/TSX/CSS files across both copies 56 → 4, historical APK bytes 20,379,727 → 0. These are tracked tree metrics, not .git disk size. Website CI compressed JS 94.95 → 50.44 kB (46.9% less), compressed CSS 11.90 → 3.13 kB (73.7% less). Source build logs: 49365895611 and 49373595274. The corrected app passed browser 49374587975 and Android 49374588066; new APK ZIP 20,173,885 bytes. No physical device battery/RAM/FPS measurements.

## Verified dependency candidate promotion
The isolated candidate run 49374588006 completed successfully: Capacitor Android/core/CLI 8.7.1, app-launcher 8.0.1, Firebase 13.5.0; clean install, parser tests, TypeScript/Vite, Capacitor sync and native debug compilation passed. Its npm production audit JSON reports zero findings across all severities. The exact candidate package.json and package-lock.json are promoted byte-for-byte; SHA-256 checked from artifact 16800623471 and Git blob SHA confirmed in transfer run 49375345645. Temporary transfer workflow removed. No automatic force upgrade or history rewrite. Exact main-commit regression, audit and emulator validation still required. Development dependency findings and native Gradle advisories are separate gates.
