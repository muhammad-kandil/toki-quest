import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'
import type { Plugin } from 'vite'
import { existsSync, readdirSync } from 'node:fs'

// GitHub Pages sends no CORS headers; a `crossorigin` script tag is then
// blocked by strict webviews (Telegram iOS) => blank page. Strip it.
function stripCrossorigin(): Plugin {
  return {
    name: 'strip-crossorigin',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(/ crossorigin(="[^"]*")?/g, '')
      },
    },
  }
}

// `vite build --mode questpreview` (npm run build:preview): a static Quest preview
// that runs from any folder/URL (relative base) and opens the Quest by default.
function questPreviewFlag(): Plugin {
  return {
    name: 'quest-preview-flag',
    transformIndexHtml: (html) => ({
      html: html.replace(/<title>[^<]*<\/title>/, '<title>Alef Classroom Quest</title>'),
      tags: [{ tag: 'script', children: 'window.__QUEST_PREVIEW=true;', injectTo: 'head-prepend' }],
    }),
  }
}

// base must match the GitHub repo name exactly: served from
// https://muhammad-kandil.github.io/toki-quest/
export default defineConfig(({ mode }) => ({
  base: mode === 'questpreview' ? './' : '/toki-quest/',
  plugins: [
    ...(mode === 'questpreview' ? [questPreviewFlag()] : []),
    react(),
    // Transpile + polyfill for older iOS Safari / Telegram's iOS webview,
    // which blank-screened on modern JS syntax (??= etc.) shipped by deps.
    legacy({
      targets: ['defaults', 'ios >= 12', 'safari >= 12'],
    }),
    stripCrossorigin(),
  ],
  build: {
    target: 'es2015',
  },
  // Teacher game: use the painted campus only if it exists (else an SVG fallback, no 404).
  // Mission art present under public/teacher/ (missing pictures fall back, never 404).
  define: {
    __TEACHER_CAMPUS_ART__: JSON.stringify(existsSync('public/art/campus.jpg')),
    __TEACHER_ART__: JSON.stringify(listFiles('public/teacher').map((f) => f.slice('public/'.length))),
  },
}))

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? listFiles(`${dir}/${d.name}`) : [`${dir}/${d.name}`],
  )
}
