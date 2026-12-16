const e=`// This code is bundled once. The generated component runs in an opaque-origin iframe.
import React, { useState, useRef, useCallback, useEffect, useMemo, Fragment, useReducer } from 'react'
import { createRoot } from 'react-dom/client'
Object.assign(window, { React, useState, useRef, useCallback, useEffect, useMemo, Fragment, useReducer })
const tell = (kind, body = {}) => parent.postMessage({ mori: true, kind, ...body }, '*')
const failed = error =>
  tell('problem', { message: String(error?.message || error || '页面运行失败').slice(0, 400) })
window.addEventListener('error', e => failed(e.error || e.message))
window.addEventListener('unhandledrejection', e => failed(e.reason))
const config = JSON.parse(document.getElementById('config').textContent)
let inspect = false,
  hover = null
// The parent never reads inside the opaque preview. Only send a bounded DOM description.
function descriptor(node) {
  const chain = []
  let el = node
  const app = document.getElementById('app')
  while (el && el !== app && chain.length < 15) {
    const tag = el.tagName.toLowerCase()
    let n = 1
    for (let p = el.previousElementSibling; p; p = p.previousElementSibling) if (p.tagName === el.tagName) n++
    chain.unshift('>' + tag + ':nth-of-type(' + n + ')')
    el = el.parentElement
  }
  const style = getComputedStyle(node)
  const rgb = s => {
    const nums = s.match(/\\d+/g)
    return nums && nums.length >= 3 && s !== 'rgba(0, 0, 0, 0)'
      ? '#' +
          nums
            .slice(0, 3)
            .map(n => Number(n).toString(16).padStart(2, '0'))
            .join('')
      : '#ffffff'
  }
  const txt = node.childNodes.length === 1 && node.firstChild.nodeType === 3 ? node.textContent.trim() : ''
  return {
    selector: el === app ? '#app' + chain.join('') : '',
    tag: node.tagName.toLowerCase(),
    text: txt.length <= 140 ? txt : '',
    color: rgb(style.color),
    bg: rgb(style.backgroundColor),
    size: Math.round(parseFloat(style.fontSize)),
    radius: Math.round(parseFloat(style.borderTopLeftRadius)) || 0,
  }
}
let shown = null
const visual = document.createElement('style')
document.head.append(visual)
function previewChange(draft) {
  if (shown && shown.el.textContent === shown.temp) shown.el.textContent = shown.old
  shown = null
  visual.textContent = ''
  if (!draft) return
  visual.textContent = draft.css
  if (draft.text != null) {
    const el = document.querySelector(draft.selector)
    if (
      el &&
      el.childNodes.length === 1 &&
      el.firstChild.nodeType === 3 &&
      el.textContent.trim() === draft.initial
    ) {
      shown = { el, temp: draft.text, old: el.textContent }
      el.textContent = draft.text
    }
  }
}
let calls = 0
const waits = new Map()
const quote = amounts => {
  if (config.test) {
    const total = amounts.reduce((a, b) => a + b, 0)
    const discount = total >= config.pricing.minimum ? Math.min(config.pricing.reduction, total) : 0
    return Promise.resolve({ total, discount, due: total - discount })
  }
  return new Promise((resolve, reject) => {
    const id = ++calls
    waits.set(id, { resolve, reject })
    setTimeout(() => {
      if (waits.delete(id)) reject(Error('账单请求超时'))
    }, 8000)
    tell('quote', { amounts, id })
  })
}
function unmark() {
  if (hover) hover.removeAttribute('data-mori-focus')
  hover = null
}
window.addEventListener('message', event => {
  if (event.source !== parent || !event.data?.mori) return
  const { kind, on, id, result, error } = event.data
  if (kind === 'mockup') previewChange(event.data.draft)
  if (kind === 'inspect') {
    inspect = !!on
    document.documentElement.classList.toggle('mori-picker', inspect)
    unmark()
  }
  if (kind === 'receipt' && waits.has(id)) {
    if (error) waits.get(id).reject(Error(error))
    else waits.get(id).resolve(result)
    waits.delete(id)
  }
})
document.addEventListener(
  'pointerover',
  e => {
    if (!inspect || !e.target.tagName) return
    unmark()
    hover = e.target.closest('button,a,label') || e.target
    hover.setAttribute('data-mori-focus', 'yes')
  },
  true,
)
// React needs the submit event even in an opaque frame. The host never navigates on submit.
document.addEventListener('submit', e => e.preventDefault())
document.addEventListener(
  'click',
  e => {
    if (!inspect) {
      const a = e.target.closest('a')
      if (a && !a.getAttribute('href')?.startsWith('#')) {
        e.preventDefault()
        tell('blocked')
      }
      return
    }
    e.preventDefault()
    e.stopImmediatePropagation()
    const n = hover || e.target
    const hint = [
      n.tagName.toLowerCase(),
      n.id ? '#' + n.id : '',
      n.getAttribute('class') || '',
      (
        n.innerText ||
        n.getAttribute('aria-label') ||
        n.getAttribute('alt') ||
        n.getAttribute('placeholder') ||
        ''
      )
        .trim()
        .slice(0, 80),
    ]
      .filter(Boolean)
      .join(' ')
      .slice(0, 146)
    tell('element', { hint, ...descriptor(n) })
    inspect = false
    unmark()
    document.documentElement.classList.remove('mori-picker')
  },
  true,
)
function MoriImage({ name, alt = '', children, style, ...props }) {
  const src = Object.hasOwn(config.images || {}, name) && config.images[name]
  if (!src) return children || null
  return (
    <img
      {...props}
      alt={alt}
      src={src}
      style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover', ...style }}
    />
  )
}
window.MoriImage = MoriImage
const pause = ms => new Promise(done => setTimeout(done, ms))
const clean = value =>
  String(value || '')
    .replace(/\\s+/g, '')
    .trim()
const present = label => clean(document.body.innerText).includes(clean(label))
const isVisibleControl = el =>
  el.getClientRects().length > 0 &&
  !el.disabled &&
  el.getAttribute('aria-disabled') !== 'true' &&
  getComputedStyle(el).visibility !== 'hidden'
function control(action, label) {
  const search =
    action === 'click'
      ? 'button,a,[role=button],label,input[type=checkbox],input[type=radio],input[type=submit]'
      : action === 'select'
        ? 'select'
        : 'input:not([type=file]):not([type=hidden]):not([type=password]),textarea'
  return Array.from(document.querySelectorAll(search)).find(el => {
    if (!isVisibleControl(el)) return false
    const captions = [
      el.getAttribute('aria-label'),
      el.placeholder,
      el.name,
      el.title,
      ...Array.from(el.labels || [], l => l.innerText),
    ]
    if (action === 'click') captions.push(el.innerText, el.type === 'submit' ? el.value : null)
    return captions.some(v => clean(v) === clean(label))
  })
}
async function pollResult(test) {
  for (let i = 0; i < 15; i++) {
    const result = test()
    if (result) return result
    await pause(68)
  }
}
async function runCheck(test) {
  await pause(140)
  const actions = test.actions?.length
    ? test.actions
    : test.click
      ? [{ action: 'click', label: test.click }]
      : []
  const fail = (i, why) => tell('check', { ok: false, why: '第 ' + (i + 1) + ' 步 · ' + why })
  for (const [i, { action, label, value }] of actions.entries()) {
    if (action === 'see' || action === 'absent') {
      if (!(await pollResult(() => present(label) === (action === 'see'))))
        return fail(i, (action === 'see' ? '未显示' : '仍然显示') + '「' + label + '」')
      continue
    }
    const field = await pollResult(() => control(action, label))
    if (!field) return fail(i, '未找到可操作的「' + label + '」')
    if (action === 'click') field.click()
    else if (action === 'select') {
      const option = Array.from(field.options).find(
        o => !o.disabled && (o.value === value || clean(o.text) === clean(value)),
      )
      if (!option) return fail(i, '「' + label + '」缺少选项「' + value + '」')
      field.value = option.value
      field.dispatchEvent(new Event('change', { bubbles: true }))
    } else {
      const setter = Object.getOwnPropertyDescriptor(
        field instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype,
        'value',
      ).set
      setter.call(field, value)
      field.dispatchEvent(new Event('input', { bubbles: true }))
      field.dispatchEvent(new Event('change', { bubbles: true }))
    }
    await pause(100)
  }
  await pause(165)
  if (!(await pollResult(() => present(test.expect))))
    return fail(actions.length, '未显示「' + test.expect + '」')
  if (test.mobile && document.documentElement.scrollWidth > window.innerWidth + 2)
    return fail(actions.length, '手机页面超出屏幕宽度')
  tell('check', { ok: true })
}
function Host() {
  const [data, set] = useState(config.data)
  const cur = useRef(data)
  const save = useCallback(patch => {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch))
      throw Error('请通过 save({字段: 值}) 保存更改。')
    const next = { ...cur.current, ...patch }
    cur.current = next
    set(next)
    if (!config.test) tell('save', { data: next })
  }, [])
  useEffect(() => {
    if (!document.getElementById('app')?.childElementCount && !document.body.innerText.trim())
      throw Error('首屏没有内容')
    tell('ready')
    if (config.test) runCheck(config.test).catch(failed)
  }, [])
  const App = window.MoriEntry
  return <App data={data} save={save} pricing={config.pricing} quote={quote} />
}
window.startMori = () => createRoot(document.getElementById('app')).render(<Host />)
`;export{e as default};
