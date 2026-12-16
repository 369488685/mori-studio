import { useState } from 'react'
import { Check, Paintbrush, Play, Sparkles } from 'lucide-react'
import type { Thing } from '../engine'
import { Modal } from '../../ui/shared'
import { notify } from '../../state'
import { endings, finaleName, keys, objective, sourceName, type Scene } from './model'
import type { Change } from './Inspector'
import { planPlot } from './plot'
import { picture } from './Stage'
import { Theater } from './Theater'
import './plot.css'

type Props = { scene: Scene; actors: Thing[]; update: Change; draw: (name: string) => void }

export function PlotCard({ scene, actors, update, draw }: Props) {
  const [keep, setKeep] = useState(false)
  const [preview, show] = useState<{ draft: Scene; ending: boolean }>()
  const [reread, readAgain] = useState(false)
  const settled = scene.staged && !reread
  const plan = settled
    ? {
        scene,
        changed: false,
        allowKeep: false,
        issue: '',
        missing: '',
        partner: scene.objects.find(o => o.id === scene.meet || o.id === scene.finale?.friend),
        notes: [objective(scene, actors), finaleName(scene, actors)].filter(Boolean),
      }
    : planPlot(scene, actors, { keep })
  const draft = plan.scene
  const pal = plan.partner
  const ready = plan.changed && !plan.issue && !plan.missing
  const close = () => show(undefined)
  function apply() {
    if (update({ ...(preview?.draft || draft), staged: true }, '按剧情布置舞台')) {
      readAgain(false)
      close()
      notify('舞台布置好啦！可以试玩，也能撤销。')
    }
  }
  const active = scene.meet || scene.finale
  const text = plan.notes.length ? plan.notes.join(' · ') : '写下相遇、地点或动作，就能在这里排练。'
  const cast = scene.objects.filter(o => o.role === 'friend')
  return (
    <>
      <section className={'plot-card' + (ready ? ' plot-ready' : '')} aria-label="剧情编排">
        <div className="read-plot" aria-live="polite">
          {pal ? (
            <img alt="" src={picture(pal.source, actors)} />
          ) : active && !ready ? (
            <Check size={19} />
          ) : (
            <Sparkles size={19} />
          )}
          <div>
            <b>
              {plan.issue
                ? '还需调整'
                : plan.missing
                  ? '来画这位新伙伴吧'
                  : ready
                    ? '可以这样演'
                    : active || plan.notes.length
                      ? '已经在舞台上'
                      : '这些话会作为旁白'}
            </b>
            <p>
              {plan.issue ||
                (plan.missing
                  ? '还没有「' + plan.missing + '」的造型。'
                  : plan.notes.length
                    ? text
                    : '试试「在海边遇到小白兔」和「手拉手回家」。')}
            </p>
          </div>
        </div>
        {plan.missing && (
          <button className="draw-missing" onClick={() => draw(plan.missing!)}>
            <Paintbrush size={15} />
            画出{plan.missing}
          </button>
        )}
        {plan.allowKeep && (
          <label className="plot-keep">
            <input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} />
            保留原玩法 · {objective(scene, actors)}
          </label>
        )}
        {!plan.issue && (ready || draft.finale || active) && (
          <div className="plot-actions">
            {ready && (
              <button className="do-plot" onClick={apply}>
                <Sparkles size={15} />
                按剧情布置舞台
              </button>
            )}
            {ready && (
              <button onClick={() => show({ draft, ending: false })}>
                <Play size={14} />
                预演
              </button>
            )}
            {!ready && draft.finale && (
              <button onClick={() => show({ draft, ending: true })}>
                <Play size={14} />
                看结尾动画
              </button>
            )}
          </div>
        )}
        {ready && <small>文字已作旁白。点「按剧情布置舞台」让它动起来。</small>}
        {settled && (
          <button className="read-again" onClick={() => readAgain(true)}>
            重新读一遍剧情
          </button>
        )}
        {!settled && (ready || plan.issue || plan.missing) && (
          <button
            className="read-again"
            onClick={() => {
              readAgain(false)
              update({ staged: true }, '保留舞台，只改旁白')
            }}
          >
            只改旁白，保留舞台
          </button>
        )}
        {!ready && (
          <details className="manual-finale">
            <summary>自己安排结尾动作</summary>
            <select
              aria-label="结尾动作"
              value={scene.finale?.action || ''}
              onChange={e => {
                const action = e.target.value as keyof typeof endings
                update(
                  {
                    staged: true,
                    finale: action
                      ? { ...scene.finale, action, friend: scene.finale?.friend ?? scene.meet ?? null }
                      : null,
                  },
                  '调整结尾动作',
                )
              }}
            >
              <option value="">只显示旁白</option>
              {keys(endings).map(k => (
                <option key={k} value={k}>
                  {endings[k]}
                </option>
              ))}
            </select>
            {scene.finale && (
              <select
                aria-label="结尾伙伴"
                value={scene.finale.friend || ''}
                onChange={e =>
                  update(
                    { staged: true, finale: { ...scene.finale!, friend: e.target.value || null } },
                    '换一位结尾伙伴',
                  )
                }
              >
                <option value="">主角自己演</option>
                {cast.map((o, i) => (
                  <option key={o.id} value={o.id}>
                    和{sourceName(o.source, actors)}一起 · {i + 1}
                  </option>
                ))}
              </select>
            )}
          </details>
        )}
      </section>
      {preview && (
        <Modal cls="plot-preview" title={preview.ending ? '看结尾动画' : '剧情预演 · 尚未应用'} close={close}>
          <Theater
            embedded
            title={preview.draft.title}
            actors={actors}
            story={{ scenes: [preview.draft] }}
            previewEnding={preview.ending}
          />
          <div className="modal-buttons">
            <button className="secondary" onClick={close}>
              回去修改
            </button>
            {ready && (
              <button className="primary" onClick={apply}>
                <Check size={16} />
                应用到这一幕
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
