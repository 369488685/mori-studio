function App({ data, save }) {
  const [length, choose] = useState(25),
    [left, tick] = useState(1500),
    [on, start] = useState(false)
  function reset(m) {
    choose(m)
    tick(m * 60)
    start(false)
  }
  useEffect(() => {
    if (!on) return
    if (!left) {
      start(false)
      save({ sessions: data.sessions + 1 })
      return
    }
    const id = setTimeout(() => tick(n => n - 1), 1000)
    return () => clearTimeout(id)
  }, [left, on])
  return (
    <main className="shell">
      <div className="label">BREATHE　 ·　 FOCUS</div>
      <h1>林间专注</h1>
      <div className="row">
        {[5, 15, 25, 45].map(v => (
          <button key={v} className={v === length ? 'primary' : ''} onClick={() => reset(v)}>
            {v} 分钟
          </button>
        ))}
      </div>
      <div
        className="dial"
        style={{
          background: 'conic-gradient(var(--ac) ' + (left / (length * 60)) * 360 + 'deg,var(--line) 0deg)',
        }}
      >
        <div>
          <small>{on ? '专注中' : !left ? '完成啦' : '准备好了吗'}</small>
          <b>
            {String(Math.floor(left / 60)).padStart(2, '0')}:{String(left % 60).padStart(2, '0')}
          </b>
        </div>
      </div>
      <div className="row">
        <button
          className="primary"
          onClick={() => {
            if (!left) reset(length)
            start(!on)
          }}
        >
          {on ? '暂停' : '开始'}
        </button>
        <button onClick={() => reset(length)}>重置</button>
      </div>
      <small>累计完成 {data.sessions} 次专注</small>
    </main>
  )
}
