const e=`// Included with exported projects. Only compile App.jsx, never execute it on the server.
import { readFile, writeFile } from 'node:fs/promises'
import { build, transform } from 'esbuild'
import { portable } from './portable.mjs'
const read = name => readFile(new URL(name, import.meta.url), 'utf8')
const config = JSON.parse(await read('app.json'))
const css = await read('style.css')
if (/<\\/style|@import\\b/i.test(css)) throw Error('请移除 HTML 或远程样式依赖')
const jsx = (await read('App.jsx'))
  .replace(/export\\s+default\\s+(?=function\\s+App|class\\s+App)/, '')
  .replace(/export\\s+default\\s+App\\s*;?\\s*$/, '')
const compiled = await transform(jsx + '\\nwindow.MoriEntry=App;', {
  format: 'iife',
  loader: 'jsx',
  target: 'es2020',
  charset: 'utf8',
})
const { outputFiles } = await build({
  entryPoints: ['frame.jsx'],
  bundle: true,
  write: false,
  format: 'iife',
  platform: 'browser',
  minify: true,
  legalComments: 'inline',
  target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' },
})
const html = portable(
  outputFiles[0].text,
  { ...config, images: JSON.parse(await read('images.json')), css, js: compiled.code },
  'standalone-' + config.name,
  config.name,
  true,
)
await writeFile('index.html', html, 'utf8')
process.stdout.write('已生成 index.html\\n')
`;export{e as default};
