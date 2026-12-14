import { defineConfig } from 'vite'
import { cpSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  build: {
    chunkSizeWarningLimit: 15000, // suppress warnings for large WASM/ML bundles
  },
  plugins: [
    { name: 'bundle-local-vision-assets', buildStart() { const target=resolve('public/vision/wasm'); mkdirSync(target,{recursive:true}); cpSync(resolve('node_modules/@mediapipe/tasks-vision/wasm'),target,{recursive:true}); } },
    react(),
    VitePWA({
      disable: process.env.PULSEEDGE_NATIVE_BUILD === '1',
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg', 'icons/*.png'],
      workbox: {
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 100 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,json,task}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/storage\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-storage-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          }
        ]
      },
      manifest: {
        name: 'PulseEdge OS — Sahayak',
        short_name: 'Sahayak',
        description: 'Hands-free, voice-first accessibility assistant for physical disabilities.',
        theme_color: '#133d42',
        background_color: '#f3f5f7',
        display: 'standalone',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
})
