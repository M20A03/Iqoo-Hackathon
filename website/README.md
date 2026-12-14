# PulseEdge product website

Single canonical website source. From this directory: `npm ci && npm run build`. From repository root: `npm run build`. Root Vercel configuration targets `website/dist`; a Vercel project rooted at `website` uses its local configuration. No duplicate landing page or bundled legacy APK is maintained. Downloads point to verified GitHub Actions artifacts. Artifact retention is limited.
