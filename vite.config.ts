import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { BOOKS } from './src/data/books.ts'
import { PEOPLE } from './src/data/people.ts'
import { PLACES } from './src/data/places.ts'

const SITE_URL = 'https://biblenotes.live'

// Writes sitemap.xml at build time from the same lists the pages use, so a new book, person or place
// is listed for search engines without anyone editing the sitemap by hand.
function sitemap(): Plugin {
  return {
    name: 'bible-notes-sitemap',
    apply: 'build',
    generateBundle() {
      const paths = [
        '/',
        '/people',
        '/places',
        '/storyline',
        '/paul',
        '/about',
        ...BOOKS.map((b) => `/book/${b.slug}`),
        ...PEOPLE.map((p) => `/people/${p.slug}`),
        ...PLACES.map((p) => `/places/${p.slug}`),
      ]
      const urls = paths.map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    sitemap(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico', 'icon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        name: 'Bible Notes',
        short_name: 'Bible Notes',
        description:
          "A simple guide to help you read God's Word: all 66 books with context, characters and key passages.",
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#FBF8F2',
        theme_color: '#FBF8F2',
        lang: 'en',
        categories: ['education', 'books'],
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // People/Places pictures are cached as they are viewed, not pre-downloaded on install.
        // The share picture is only for link previews, and no text here needs the latin-ext fonts
        // (a browser still fetches one from the site if a letter ever calls for it).
        globIgnores: ['**/img/**', 'og-image.png', 'fonts/*-latin-ext.woff2'],
        // Every link asks for /paul, not /paul/index.html, so the page is also saved under that address:
        // it opens offline, and always with the script and styles of its own version.
        additionalManifestEntries: [{ url: '/paul', revision: paulPageRevision() }],
        // The Paul study is its own static page: never answer /paul with the app's index.html.
        navigateFallbackDenylist: [/^\/paul/, /^\/sitemap\.xml$/, /^\/robots\.txt$/],
        runtimeCaching: [
          {
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/img/'),
            handler: 'CacheFirst',
            options: {
              cacheName: 'pictures',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
              plugins: [
                {
                  // Only keep real pictures: never cache an error page or a non-image response.
                  cacheWillUpdate: async ({ response }) =>
                    response.status === 200 && (response.headers.get('content-type') ?? '').startsWith('image/')
                      ? response
                      : null,
                },
              ],
            },
          },
          {
            urlPattern: ({ url }) => url.origin === 'https://bible-api.com',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'bible-api-passages',
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
    }),
  ],
  // `vite preview` serves the same security headers as production (vercel.json),
  // so the Content-Security-Policy can be tested locally before deploying.
  preview: { headers: productionHeaders() },
  // Safari before 16.4 ignores (width >= 40rem) media queries; this writes them as (min-width: 40rem).
  build: { cssTarget: ['safari15.4', 'chrome99'] },
})

function paulPageRevision(): string {
  const page = readFileSync(new URL('./public/paul/index.html', import.meta.url))
  return createHash('md5').update(page).digest('hex')
}

function productionHeaders(): Record<string, string> {
  const config = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as {
    headers?: Array<{ headers: Array<{ key: string; value: string }> }>
  }
  return Object.fromEntries((config.headers?.[0]?.headers ?? []).map((h) => [h.key, h.value]))
}
