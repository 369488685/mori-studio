import Papa from 'papaparse'
import type { Artifact, Doc, RecordData, Task } from '../types'
import { catalog, verifyApp } from './catalog'

export type Attachment = Doc & { text: string }
const types: [string, RegExp][] = [
  ['data', /看板|图表|数据分析|仪表盘|销售数据|可视化|csv|dashboard/i],
  ['coffee', /咖啡|点单|订单|餐厅|奶茶|coffee|菜单|甜品|烘焙|外卖|购物车|披萨|餐饮|饮品/i],
  ['ledger', /账本|记账|账单|消费|预算|支出|财务|花费|收支|expense|收入/i],
  ['game', /接住星星|接星星|接星游戏|接落下的星星|catch\s+(?:falling\s+)?stars/i],
  ['timer', /专注|计时|番茄|倒数|timer|钟表|pomodoro/i],
  ['portfolio', /摄影|作品|个人|博客|官网|介绍|网站|portfolio|主页|网页|画廊/i],
  ['tasks', /任务|待办|打卡|计划|目标|清单|todo|备忘|安排|读书/i],
]
export function choose(task: Task) {
  const key = task.template
  if (key && Object.hasOwn(catalog.templates, key)) return key
  const selected = types.find(([, re]) => re.test(task.prompt))?.[0]
  if (!selected)
    throw Error(
      '浏览器版支持咖啡点单、任务、账本、计时、作品集、接星星游戏和数据看板。其他需求可在自托管版接入模型后生成。',
    )
  return selected
}
export async function read(form: FormData): Promise<Attachment> {
  const file = form.get('file')
  if (!(file instanceof File) || file.size > 3000000 || !/\.(txt|md|csv|json)$/i.test(file.name))
    throw Error('请选择 3 MB 内的 TXT、Markdown、CSV 或 JSON。')
  const text = (await file.text()).trim().slice(0, 60000)
  if (!text || text.includes('\x00')) throw Error('请检查文件内容，使用 UTF-8 文本。')
  return { id: crypto.randomUUID().replaceAll('-', ''), name: file.name.slice(-150), size: text.length, text }
}

export function search(docs: Attachment[], input: string) {
  const query = input.toLowerCase().trim()
  const pairs = query.match(/[\p{Script=Han}]{2}|[\da-z]+/gu) || []
  return docs
    .flatMap(doc =>
      doc.text.split(/\n/).map((text, i) => {
        const line = text.toLowerCase()
        return {
          name: doc.name,
          place: '第 ' + (i + 1) + ' 行',
          text: text.slice(0, 400),
          score: line.includes(query) ? 1000 : pairs.filter(p => line.includes(p)).length,
        }
      }),
    )
    .filter(r => r.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
}

function table(doc: Attachment) {
  let matrix: unknown[][]
  if (/\.json$/i.test(doc.name)) {
    const rows = JSON.parse(doc.text)
    if (!Array.isArray(rows) || !rows.length || rows.some(r => !r || typeof r !== 'object' || Array.isArray(r)))
      throw Error('请导入由多行记录组成的 JSON 数组。')
    const headers = Object.keys(rows[0]).slice(0, 12)
    matrix = [headers, ...rows.slice(0, 501).map(row => headers.map(k => row[k]))]
  } else {
    const parsed = Papa.parse<string[]>(doc.text, { skipEmptyLines: 'greedy', preview: 502 })
    if (parsed.errors.length) throw Error('CSV 解析失败，请检查表头和引号。')
    matrix = parsed.data
  }
  const columns = (matrix[0] || []).slice(0, 12).map(
    (k, i) =>
      String(k ?? '')
        .trim()
        .slice(0, 28) || '列 ' + (i + 1),
  )
  const rows: (number | string | null)[][] = matrix.slice(1, 501).map(row =>
    columns.map((_, i) =>
      String(row[i] ?? '')
        .trim()
        .slice(0, 72),
    ),
  )
  const metrics: number[] = []
  const numeric = (s: unknown) =>
    String(s)
      .replaceAll(',', '')
      .replace(/^[¥￥]/, '')
  columns.forEach((name, i) => {
    const vals = rows.map(row => numeric(row[i])).filter(Boolean)
    if (
      !/编号|年份|日期|电话|手机|序号|ID/i.test(name) &&
      vals.length &&
      vals.every(v => /^[+-]?(?:\d{1,14}\.?\d*|\.\d+)$/.test(v))
    ) {
      metrics.push(i)
      for (const row of rows) row[i] = row[i] ? Number(numeric(row[i])) : null
    }
  })
  if (metrics.length === columns.length) metrics.shift()
  if (!metrics.length || !rows.length || columns.length < 2)
    throw Error('表格需要一行表头，至少一列分组、一列数值。')
  while (rows.length && JSON.stringify(rows).length > 106000) rows.length = Math.floor(rows.length * 0.85)
  return { columns, rows, metrics, source: doc.name, truncated: matrix.length > rows.length + 1 }
}

export async function compile(code: Artifact): Promise<Artifact> {
  verifyApp(code)
  if (
    /\bimport\s*[\w{(*'"]|<\s*(?:iframe|script|object|embed)\b|dangerouslySetInnerHTML/.test(code.jsx) ||
    /<\s*\/\s*style|@import\b/i.test(code.css)
  )
    throw Error('请使用内置 React 功能，移除外部导入和嵌套脚本。')
  const src = code.jsx
    .replace(/export\s+default\s+(?=function\s+App|class\s+App)/, '')
    .replace(/export\s+default\s+App\s*;?\s*$/, '')
  if (!/\b(?:(?:function|class)\s+App\b|(?:const|let)\s+App\s*=)/.test(src))
    throw Error('请提供一个名为 App 的 React 组件。')
  const { transform } = await import('sucrase')
  const js = transform(src, { transforms: ['jsx'], production: true, jsxRuntime: 'classic' }).code
  return { ...code, js: '(()=>{\n' + js + '\nwindow.MoriEntry=App\n})()' }
}

export async function build(kind: string, task: Task, docs: Attachment[], memory: string, previous?: Artifact) {
  const a = structuredClone(previous || catalog.templates[kind])
  const prompt = [...(task.approved || []), task.prompt, previous ? '' : memory].join('\n')
  const changes: string[] = []
  if (!previous && kind === 'data') {
    const data = docs.filter(d => /\.(csv|json)$/i.test(d.name)).at(-1)
    if (data) {
      a.initial = table(data)
      changes.push('导入 ' + (a.initial.rows as unknown[]).length + ' 行数据')
    }
  }
  if (!previous && kind === 'tasks' && docs.length) {
    const rows = docs[0].text
      .split(/\n/)
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 30)
    a.initial.tasks = rows.map((text, i) => ({ id: i, text: text.slice(0, 120), done: false }))
    a.checks = a.checks.slice(0, 1)
    changes.push('导入 ' + rows.length + ' 条任务')
  }
  if (kind === 'coffee' && a.jsx.includes('pricing.minimum')) {
    const deal = [prompt, ...docs.map(d => d.text.slice(0, 700))]
      .join('\n')
      .match(/满\s*(\d{1,5})\s*元?\s*减\s*(\d{1,5})/)
    if (deal) {
      a.pricing = { minimum: Number(deal[1]), reduction: Number(deal[2]) }
      changes.push('满 ' + deal[1] + ' 元减 ' + deal[2] + ' 元')
    }
    if (/取消满减|取消优惠|关掉满减|移除满减/.test(prompt)) {
      a.pricing = { minimum: 0, reduction: 0 }
      changes.push('移除满减')
    }
  }
  const colors: Record<string, string> = {
    蓝: '#2766bc',
    紫: '#7352cf',
    绿: '#21765c',
    橙: '#e66331',
    粉: '#cc4c86',
    红: '#c64739',
    黄: '#a6720b',
  }
  const color =
    prompt.match(/(?:主题色|强调色|主色|改成)[为用选是改成设为：: ]*([蓝紫绿橙粉红黄])/)?.[1] ||
    prompt.match(/([蓝紫绿橙粉红黄])色/)?.[1]
  if (color) {
    const value = colors[color]
    a.css += a.css.includes('--ac')
      ? '\n:root{--ac:' + value + '}.primary{background-color:var(--ac)}'
      : '\n#app h1{color:' + value + '!important}#app button{border-color:' + value + '!important}'
    changes.push('强调色改为' + color + '色')
  }
  if (/暗色|深色|夜间|黑色/.test(prompt)) {
    a.css +=
      '\n:root{color-scheme:dark;--text:#eae7f8;--paper:#181a27;--panel:#29293c;--line:#464657;--muted:#b2aec4}input,select{color:var(--text)}'
    changes.push('切换到深色背景')
  } else if (/浅色|白色|日间/.test(prompt)) {
    a.css +=
      '\n:root{color-scheme:light;--text:#232736;--paper:#f7f8fa;--panel:white;--line:#e7e8ec;--muted:#767682}'
    changes.push('切换到浅色背景')
  }
  const title = prompt
    .match(/(?:标题|店名|名字|名称)[改叫为成是取作：: ]+[「“]?([^，。！；\n」”]{1,22})/)?.[1]
    .trim()
  if (title) {
    const renamed = a.jsx.replace(
      /(<h[12]>)(?:[^<{]*|\{".*?"\})(<\/h[12]>)/,
      (_, open, close) => open + '{' + JSON.stringify(title) + '}' + close,
    )
    if (renamed !== a.jsx) {
      a.jsx = renamed
      for (const check of a.checks) if (check.expect === a.name) check.expect = title
      a.name = title
      changes.push('标题改为「' + title + '」')
    }
  }
  const audience = prompt.match(/面向「([^」\n]{1,35})」/)?.[1]
  if (!previous && audience) {
    a.jsx = a.jsx.replace(
      '<main className="shell">',
      m => m + '<p>{' + JSON.stringify('为' + audience + '而做') + '}</p>',
    )
    changes.push('注明目标用户')
  }
  if (previous && !changes.length)
    throw Error(
      '试试「标题改为星光」「主色改成紫色」或直接在预览里选中元素修改。自由改版需要在自托管版接入模型。',
    )
  if (changes.length) a.summary = changes.join('，') + '。'
  return compile(a)
}

function routes(data: RecordData) {
  return Object.entries(data)
    .filter(
      ([k, v]) =>
        /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(k) &&
        Array.isArray(v) &&
        v.every(x => x && typeof x === 'object' && !Array.isArray(x)),
    )
    .map(
      ([k]) =>
        '\n@app.get("/api/records/' +
        k +
        '")\ndef list_' +
        k +
        '():\n    return records(DATA_FILE, CONFIG, "' +
        k +
        '")\n' +
        '\n@app.post("/api/records/' +
        k +
        '")\ndef add_' +
        k +
        '(body: RowChange):\n    return records(DATA_FILE, CONFIG, "' +
        k +
        '", body=body)\n' +
        '\n@app.put("/api/records/' +
        k +
        '/{index}")\ndef replace_' +
        k +
        '(index: int, body: RowChange):\n    return records(DATA_FILE, CONFIG, "' +
        k +
        '", index=index, body=body)\n' +
        '\n@app.delete("/api/records/' +
        k +
        '/{index}")\ndef remove_' +
        k +
        '(index: int, revision: int):\n    return records(DATA_FILE, CONFIG, "' +
        k +
        '", index=index, remove=revision)\n',
    )
    .join('')
}
export function sources(art: Artifact): Record<string, string> {
  const { name, pricing, initial, constraints, checks } = art
  return {
    'App.jsx': art.jsx,
    'style.css': art.css,
    'app.json': JSON.stringify({ name, pricing, initial, constraints, checks }, null, 2),
    'main.py': catalog.runtime.main + routes(initial),
    'store.py': catalog.runtime.store,
  }
}
