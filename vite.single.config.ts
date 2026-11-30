// Single-file Quest preview (npm run build:preview-single): the artifact sandbox blocks module
// scripts, so the app is built as one classic IIFE with its CSS and fonts inlined, then
// tools/quest/inline-single.mjs folds app.js, style.css and the scene pictures into one
// dist-single/quest-preview.html. window.__QUEST_PREVIEW opens the Quest (Maths only; the other
// classrooms show "Coming soon").
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

function listFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? listFiles(p) : [p] })
}

export default defineConfig({
  base: './',
  plugins: [
    react(),
    {
      name: 'quest-preview-flag',
      transformIndexHtml: (html: string) => ({
        html: html.replace(/<title>[^<]*<\/title>/, '<title>Alef Classroom Quest</title>').replace(/Loading Toki's Quest…/, 'Alef Classroom Quest'),
        tags: [{ tag: 'script', children: 'window.__QUEST_PREVIEW=true;', injectTo: 'head-prepend' }],
      }),
    },
  ],
  build: {
    target: 'es2018',
    outDir: 'dist-single',
    copyPublicDir: false,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: '[name][extname]' } },
  },
  define: {
    __TEACHER_CAMPUS_ART__: JSON.stringify(existsSync('public/art/campus.jpg')),
    __TEACHER_ART__: JSON.stringify(listFiles('public/teacher').map((f) => f.slice('public/'.length))),
  },
})
