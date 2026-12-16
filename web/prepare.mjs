import { build } from 'esbuild'
import fs from 'node:fs/promises'
const common = {
  bundle: true,
  platform: 'browser',
  target: 'es2020',
  format: 'iife',
  minify: true,
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'inline',
}
await build({ ...common, entryPoints: ['src/studio/frame.jsx'], outfile: 'src/generated/frame.txt' })
if (await fs.stat('src/world/player.tsx').catch(() => false)) {
  await build({
    ...common,
    entryPoints: ['src/world/player.tsx'],
    loader: { '.css': 'empty' },
    outfile: 'src/generated/player.txt',
  })
}
await build({
  entryPoints: ['src/studio/portable.ts'],
  outfile: 'src/generated/portable.txt',
  format: 'esm',
  platform: 'neutral',
  target: 'es2020',
  charset: 'utf8',
})
