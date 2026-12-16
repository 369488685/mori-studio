import type { Artifact } from '../types'
export type Selection = {
  hint: string
  tag: string
  text: string
  selector: string
  color: string
  bg: string
  size: number
  radius: number
}
export type Style = Pick<Selection, 'color' | 'bg' | 'size' | 'radius' | 'text'>
export type VisualDraft = { selector: string; initial: string; text?: string; css: string }
export type Range = { start: number; end: number }
const hex = (s: unknown) => typeof s === 'string' && /^#[a-f0-9]{6}$/i.test(s)
const clamp = (n: unknown, lo: number, hi: number) =>
  typeof n === 'number' && Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : lo
export function selection(s: Selection): Selection | undefined {
  if (
    typeof s.selector !== 'string' ||
    s.selector.length > 600 ||
    !/^#app(?:>[a-z][a-z\d-]{0,45}:nth-of-type\([1-9]\d{0,5}\)){1,15}$/.test(s.selector)
  )
    return
  if (typeof s.tag !== 'string' || !/^[a-z][a-z\d-]{0,45}$/.test(s.tag)) return
  return {
    hint: String(s.hint || s.tag).slice(0, 146),
    tag: s.tag,
    text: typeof s.text === 'string' ? s.text.slice(0, 140) : '',
    selector: s.selector,
    color: hex(s.color) ? s.color : '#222222',
    bg: hex(s.bg) ? s.bg : '#ffffff',
    size: clamp(s.size, 9, 160),
    radius: clamp(s.radius, 0, 100),
  }
}
// Only edit a unique literal, never a computed child or every occurrence of a word.
export async function findText(jsx: string, node: Selection): Promise<Range | undefined> {
  if (!node.text) return
  const { parse } = await import('@babel/parser')
  const ast = parse(jsx, { sourceType: 'module', plugins: ['jsx'] })
  const matches: Range[] = []
  const visit = (v: any) => {
    if (!v || typeof v !== 'object') return
    if (v.type === 'JSXElement' && v.openingElement.name.name === node.tag && v.children.length === 1) {
      const child = v.children[0]
      const literal =
        child.type === 'JSXText'
          ? child.value
          : child.type === 'JSXExpressionContainer' && child.expression.type === 'StringLiteral'
            ? child.expression.value
            : undefined
      if (literal?.trim() === node.text) matches.push({ start: child.start, end: child.end })
    }
    for (const k in v) if (k !== 'loc' && k !== 'extra') visit(v[k])
  }
  visit(ast.program)
  if (matches.length === 1) return matches[0]
}
export function mockup(node: Selection, d: Style): VisualDraft {
  const declarations = [
    d.color !== node.color && hex(d.color) && 'color:' + d.color,
    d.bg !== node.bg && hex(d.bg) && 'background-color:' + d.bg,
    d.size !== node.size && 'font-size:' + clamp(d.size, 9, 160) + 'px',
    d.radius !== node.radius && 'border-radius:' + clamp(d.radius, 0, 100) + 'px',
  ].filter(Boolean)
  const css = declarations.length ? node.selector + '{' + declarations.join('!important;') + '!important}' : ''
  return { selector: node.selector, initial: node.text, text: d.text !== node.text ? d.text : undefined, css }
}
export function patchCode(p: Artifact, draft: VisualDraft, found?: Range): Artifact {
  const text = draft.text?.trim()
  const jsx =
    text && found
      ? p.jsx.slice(0, found.start) + '{' + JSON.stringify(text) + '}' + p.jsx.slice(found.end)
      : p.jsx
  const css = draft.css ? p.css + '\n/* Mori · 局部样式 */\n' + draft.css : p.css
  const checks = p.checks.map(c =>
    text && found
      ? {
          ...c,
          click: c.click === draft.initial ? text : c.click,
          expect: c.expect === draft.initial ? text : c.expect,
        }
      : c,
  )
  return { ...p, css, jsx, checks }
}
