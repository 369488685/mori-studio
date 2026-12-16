function App({ data, save }) {
  const [title, setTitle] = useState('')
  const [mode, setMode] = useState('全部')
  const { tasks } = data
  const done = tasks.filter(t => t.done).length
  function add(e) {
    e.preventDefault()
    if (!title.trim()) return
    save({ tasks: [{ id: Date.now(), text: title.trim(), done: false }, ...tasks] })
    setTitle('')
    setMode('全部')
  }
  return (
    <main className="shell">
      <p className="label">GOOD DAYS　 /　 TO DO</p>
      <h1>计划小站</h1>
      <p className="sub">
        今天已完成 {done} / {tasks.length} 项
      </p>
      <div className="track">
        <div style={{ width: (tasks.length ? (done / tasks.length) * 100 : 0) + '%' }} />
      </div>
      <form onSubmit={add} className="row">
        <input
          maxLength="100"
          placeholder="接下来想完成什么？"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <button disabled={!title.trim()} className="primary">
          ＋ 添加
        </button>
      </form>
      <nav className="row">
        {['全部', '待完成', '已完成'].map(s => (
          <button key={s} onClick={() => setMode(s)} className={mode === s ? 'primary' : ''}>
            {s}
          </button>
        ))}
      </nav>
      <div className="block">
        {tasks
          .filter(t => mode === '全部' || t.done === (mode === '已完成'))
          .map(t => (
            <div key={t.id} className="apart item">
              <label className={t.done ? 'done row' : 'row'}>
                <input
                  type="checkbox"
                  checked={t.done}
                  onChange={() =>
                    save({ tasks: tasks.map(v => (v.id === t.id ? { ...v, done: !v.done } : v)) })
                  }
                />
                {t.text}
              </label>
              <button
                aria-label={'移除' + t.text}
                onClick={() => save({ tasks: tasks.filter(v => v.id !== t.id) })}
              >
                ×
              </button>
            </div>
          ))}
        <p>这里还没有任务</p>
      </div>
    </main>
  )
}
