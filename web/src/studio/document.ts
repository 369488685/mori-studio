import type { Artifact, RecordData, Full } from '../types'
import frame from '../generated/frame.txt?raw'
import { download } from '../state'
import { frameDocument, portable } from './portable'

export function buildFrame(payload: Artifact, data: RecordData, test?: Artifact['checks'][number]) {
  return frameDocument(frame, payload, data, test)
}
export function htmlApp(p: Full, server = false) {
  return portable(frame, p.payload, p.id, p.title, server)
}
export async function exportZip(p: Full) {
  const [{ zipSync, strToU8 }, { default: bridge }, { default: renderer }, { default: build }] =
    await Promise.all([
      import('fflate'),
      import('./frame.jsx?raw'),
      import('../generated/portable.txt?raw'),
      import('./rebuild.mjs?raw'),
    ])
  const packageJSON = {
    name: 'mori-project',
    version: '1.0.0',
    private: true,
    type: 'module',
    scripts: { build: 'node build.mjs' },
    dependencies: { react: '19.2.5', 'react-dom': '19.2.5' },
    devDependencies: { esbuild: '0.25.12' },
  }
  const readme = [
    '# ' + p.title,
    '',
    '## 直接体验',
    '',
    '双击 index.html 即可离线运行。业务数据保存在此浏览器中。本包只带初始数据，可能包含由上传资料生成的内容。',
    '',
    '## 独立的 FastAPI 服务',
    '',
    '请在当前目录使用 Python 3.11 或更高版本。',
    '',
    '    python -m venv .venv',
    '    source .venv/bin/activate',
    '    python -m pip install -r requirements.txt',
    '    python -m uvicorn main:app --host 127.0.0.1 --port 8000',
    '',
    '访问 http://127.0.0.1:8000/ 使用独立的 data.sqlite3 存储，或打开 /docs 查看此应用实际可调用的接口。仅供单机演示，未启用身份认证。',
    '',
    '## 修改前端',
    '',
    'App.jsx 中的 App 组件使用 data、save、pricing 和 quote。style.css 保存样式。app.json 保存初始值、定价、字段约束与验收用例。images.json 保存本版本的图片，MoriImage 组件按名称引用。Node 20.19+ 可重新编译，无需运行 Mori。',
    '',
    '    npm install',
    '    npm run build',
    '',
    'frame.jsx 负责挂载组件与消息传递，portable.mjs 组装独立页面。应用组件在浏览器的隔离预览中执行。修改 app.json 后请重建前端并重启 FastAPI，已有持久化数据会优先于初始值。',
    '',
    '## 数据接口',
    '',
    'GET /api/data 返回 data 和 revision。PUT /api/data 写入完整数据并校验 revision。POST /api/quote 根据 amounts 数组计算优惠。含对象列表的应用还生成专用的记录接口，请查看 main.py。变更集合名称时也要同步修改对应路由。',
    '',
  ].join('\n')
  const files = {
    ...p.files,
    'images.json': JSON.stringify(p.payload.images || {}),
    'requirements.txt': 'fastapi>=0.120,<1\nuvicorn>=0.34,<1\npydantic>=2.9,<3\n',
    'index.html': htmlApp(p, true),
    'README.md': readme,
    'package.json': JSON.stringify(packageJSON, null, 2),
    'frame.jsx': bridge,
    'portable.mjs': renderer,
    'build.mjs': build,
    '.gitignore': '.venv/\n__pycache__/\nnode_modules/\n*.sqlite3\n.env\n',
  }
  const zipped = zipSync(
    Object.fromEntries(Object.entries(files).map(([name, value]) => [name, strToU8(value)])),
  )
  download(p.title + '.zip', new Blob([new Uint8Array(zipped)], { type: 'application/zip' }))
}
