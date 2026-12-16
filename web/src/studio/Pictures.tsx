import { useState, useRef } from 'react'
import { Check, ImagePlus, Images, Trash2 } from 'lucide-react'
import { describe, notify } from '../state'
import { send, pathFor } from '../api'
import type { Full } from '../types'
import { Modal, IconButton } from '../ui/shared'

async function optimize(file: File) {
  if (file.size > 15 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))
    throw Error('请选 15 MB 内的 PNG、JPEG 或 WebP 图片。')
  const url = URL.createObjectURL(file)
  try {
    const input = new Image()
    input.src = url
    await input.decode()
    const canvas = document.createElement('canvas')
    for (const width of [1600, 1280, 1000, 720, 500]) {
      const ratio = Math.min(1, width / Math.max(input.naturalWidth, input.naturalHeight))
      canvas.width = Math.max(1, Math.round(input.naturalWidth * ratio))
      canvas.height = Math.max(1, Math.round(input.naturalHeight * ratio))
      canvas.getContext('2d')!.drawImage(input, 0, 0, canvas.width, canvas.height)
      const data = canvas.toDataURL('image/webp', 0.86)
      if (data.length < 520000) return data
    }
    throw Error('图片处理后仍然太大，试试较小的图片。')
  } finally {
    URL.revokeObjectURL(url)
  }
}
export function Pictures({
  project,
  close,
  done,
}: {
  project: Full
  close: () => void
  done: () => Promise<unknown>
}) {
  const { jsx, images = {} } = project.payload
  const [files, keep] = useState(images)
  const [name, rename] = useState('')
  const [busy, lock] = useState(false)
  const slots = [...jsx.matchAll(/<MoriImage\b[^>]*?\bname=\s*['"]([\w\u4e00-\u9fff-]{1,32})['"]/g)].map(
    m => m[1],
  )
  for (const match of jsx.matchAll(/@mori-images +([^\n]+)/g))
    slots.push(
      ...match[1]
        .split(/[,，]/)
        .map(k => k.trim())
        .filter(Boolean),
    )
  const progress = useRef(new Map<string, File>())
  const [count, setCount] = useState(0)
  const recent = useRef(files)
  const all = Array.from(new Set([...slots, ...Object.keys(files)]))
  const bytes = Object.values(files).reduce((n, v) => n + v.length, 0)
  const changed = JSON.stringify(images) !== JSON.stringify(files)
  async function attach(key: string, file?: File) {
    if (!file || busy) return
    if (!/^[\w\u4e00-\u9fff-]{1,32}$/.test(key))
      return notify('请给图片取名，用汉字、字母、数字、横线或下划线。')
    const running = progress.current
    running.set(key, file)
    setCount(running.size)
    try {
      const data = await optimize(file)
      if (running.get(key) !== file) return
      const next = { ...recent.current, [key]: data }
      if (Object.keys(next).length > 12) return notify('最多可以放 12 张图片。')
      if (Object.values(next).reduce((n, v) => n + v.length, 0) > 2000000)
        return notify('素材空间不足，请移除一张图片。')
      recent.current = next
      keep(next)
      if (key === name.trim()) rename('')
    } catch (e) {
      notify(describe(e))
    } finally {
      if (running.get(key) === file) running.delete(key)
      setCount(running.size)
    }
  }
  const input = (key: string, disabled = false) => (
    <input
      aria-label={'上传图片 ' + key}
      type="file"
      disabled={disabled || busy}
      accept="image/jpeg,image/png,image/webp"
      onChange={e => {
        void attach(key, e.target.files?.[0])
        e.target.value = ''
      }}
    />
  )
  async function save() {
    if (busy || count || !changed) return
    lock(true)
    try {
      await send(pathFor(project.id) + '/images', { base: project.current, images: files })
      await done()
      notify('图片素材已保存为新版本')
    } catch (e) {
      notify(describe(e))
    } finally {
      lock(false)
    }
  }
  return (
    <Modal
      title="图片素材"
      close={() => {
        if (!busy && !count && (!changed || confirm('要放弃这次图片修改吗？'))) close()
      }}
      cls="pictures-sheet"
    >
      <p className="hint">
        替换已有图片，可以直接在预览里看到效果。新增的素材可以在下一轮对话中按名称引用，比如「把展厅放到首页顶部」。模型只收到素材名，导出与分享会包含这一版的图片。
      </p>
      <div className="picture-list">
        {all.map(key => (
          <div key={key}>
            {files[key] ? (
              <img src={files[key]} alt={key} />
            ) : (
              <i>
                <Images size={22} />
              </i>
            )}
            <span>
              <strong>{key}</strong>
              <small>{slots.includes(key) ? '页面图片' : '自定义素材'}</small>
            </span>
            <label className="secondary">
              {progress.current.has(key) ? '处理中…' : files[key] ? '换图' : '选择图片'}
              {input(key)}
            </label>
            {files[key] && (
              <IconButton
                label={'移除图片 ' + key}
                disabled={busy}
                onClick={() => {
                  const copy = { ...files }
                  delete copy[key]
                  recent.current = copy
                  keep(copy)
                }}
              >
                <Trash2 size={16} />
              </IconButton>
            )}
          </div>
        ))}
      </div>
      <div className="picture-add">
        <input
          className="input"
          maxLength={32}
          value={name}
          aria-label="素材名称"
          placeholder="新素材名，如 展厅"
          onChange={e => rename(e.target.value)}
        />
        <label className="secondary" aria-disabled={!name.trim() || !!files[name.trim()]}>
          <ImagePlus size={16} />
          添加图片{input(name.trim(), !name.trim() || !!files[name.trim()])}
        </label>
      </div>
      <p className="hint">
        支持 PNG、JPEG、WebP。已用 {Math.ceil(bytes / 20000)}% · {Object.keys(files).length} / 12 张
      </p>
      <div className="modal-buttons">
        <button className="primary" disabled={busy || count > 0 || !changed} onClick={save}>
          <Check size={16} />
          保存图片
        </button>
      </div>
    </Modal>
  )
}
