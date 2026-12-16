import type { Artifact, RecordData } from '../types'
export function embed(v: unknown) {
  return JSON.stringify(v).replace(/</g, '\\u003c')
}
const script = (s: string) => s.replace(/<\/script/gi, '<\\/script')
export function frameDocument(
  frame: string,
  payload: Artifact,
  data: RecordData,
  test?: Artifact['checks'][number],
) {
  const { css, js, pricing } = payload
  return (
    "<!doctype html><html lang=\"zh-CN\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none';\"><style>body{margin:0;font:15px system-ui,sans-serif}*{box-sizing:border-box}button{cursor:pointer}" +
    css +
    '</style><style>.mori-picker *{cursor:crosshair!important}[data-mori-focus]{outline:2px solid #795af4!important;outline-offset:2px!important;box-shadow:inset 0 0 0 500px #7151ed19!important}</style></head><body><div id="app"></div><script type="application/json" id="config">' +
    embed({ pricing, data, test, images: payload.images || {} }) +
    '</script><script>' +
    script(frame) +
    '</script><script>' +
    script(js) +
    '</script><script>window.startMori()</script></body></html>'
  )
}
function offline() {
  const output = document.getElementById('preview') as HTMLIFrameElement
  const conf = JSON.parse(document.getElementById('doc')!.textContent!)
  const online = conf.server && location.protocol.startsWith('http')
  let revision = 0
  const key = 'mori-' + conf.id
  const call = async (path: string, method = 'GET', body?: unknown) => {
    const response = await fetch('/api/' + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    if (!response.ok) throw Error('数据更新失败，请重新载入')
    return response.json()
  }
  const connect = async () => {
    let data = conf.initial
    try {
      if (online) {
        const response = await call('data')
        data = response.data
        revision = response.revision
      } else data = { ...data, ...JSON.parse(localStorage.getItem(key) || '{}') }
    } catch {
      document.title = '暂时无法访问存储'
    }
    let queue = Promise.resolve()
    window.addEventListener('message', e => {
      if (e.source !== output.contentWindow || !e.data?.mori) return
      const msg = e.data
      if (msg.kind === 'save') {
        queue = queue
          .then(async () => {
            if (online) revision = (await call('data', 'PUT', { revision, data: msg.data })).revision
            else localStorage.setItem(key, JSON.stringify(msg.data))
          })
          .catch(() => {
            document.title = '数据未保存，请刷新页面'
          })
      } else if (msg.kind === 'quote') {
        const total = msg.amounts.reduce((a: number, b: number) => a + b, 0)
        const discount = total >= conf.pricing.minimum ? Math.min(total, conf.pricing.reduction) : 0
        const reply = (result: unknown) =>
          output.contentWindow?.postMessage({ mori: true, kind: 'receipt', id: msg.id, result }, '*')
        if (online) call('quote', 'POST', { amounts: msg.amounts }).then(reply)
        else reply({ total, discount, due: total - discount })
      }
    })
    output.srcdoc = conf.prefix + JSON.stringify(data).replace(/</g, '\\u003c') + conf.suffix
  }
  connect()
}
export function portable(frame: string, art: Artifact, id: string, title: string, server = false) {
  const template = frameDocument(frame, art, {})
  const pos = template.indexOf('"data":{}', template.indexOf('id="config">'))
  if (pos < 0) throw new Error('无法嵌入初始数据')
  const prefix = template.slice(0, pos + 7),
    suffix = template.slice(pos + 9)
  return (
    '<!DOCTYPE html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' +
    title.replace(/[<&]/g, '') +
    '</title><style>body{margin:0}iframe{display:block;border:0;width:100vw;height:100dvh}</style><iframe id="preview" title="应用预览" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer"></iframe><script type="application/json" id="doc">' +
    embed({ id, server, initial: art.initial, pricing: art.pricing, prefix, suffix }) +
    '</script><script>(' +
    offline.toString() +
    ')()</script></html>'
  )
}
