import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import { readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

function collectHtml(dir, base = dir) {
  const entries = []
  for (const name of readdirSync(dir)) {
    const full = resolve(dir, name)
    if (statSync(full).isDirectory()) {
      if (name === 'node_modules' || name === 'dist' || name === 'public') continue
      entries.push(...collectHtml(full, base))
    } else if (name.endsWith('.html')) {
      const rel = full.slice(base.length + 1).replace(/\\/g, '/')
      const key = rel.replace(/\.html$/, '').replace(/\//g, '_') || 'main'
      entries.push([key, full])
    }
  }
  return entries
}

const root = fileURLToPath(new URL('.', import.meta.url))
const input = Object.fromEntries(collectHtml(root))

const base = process.env.VITE_BASE || '/'

export default defineConfig({
  root,
  base,
  publicDir: 'public',
  build: {
    rollupOptions: { input },
  },
})
