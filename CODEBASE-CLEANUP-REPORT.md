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
