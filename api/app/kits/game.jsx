function App({ data, save }) {
  const [left, set] = useState(0),
    [x, move] = useState(50),
    [score, add] = useState(0)
  const [star, drop] = useState({ x: 50, y: 0 })
  const xpos = useRef(50)
  function slide(n) {
    move((xpos.current = Math.max(9, Math.min(91, n))))
  }
  useEffect(() => {
    function key(e) {
      if (['ArrowRight', 'ArrowLeft'].includes(e.key)) {
        slide(xpos.current + (e.key === 'ArrowRight' ? 6 : -6))
        e.preventDefault()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (left <= 0) {
      if (score > data.best) save({ best: score })
      return
    }
    const h = setTimeout(() => {
      const y = star.y + 1.1 + (600 - left) * 0.002
      if (y >= 85) {
        if (Math.abs(star.x - xpos.current) < 12) add(v => v + 1)
        drop({ x: 9 + Math.random() * 82, y: 0 })
      } else drop({ ...star, y })
      set(t => t - 1)
    }, 33)
    return () => clearTimeout(h)
  }, [left])
  return (
    <main className="shell">
      <div className="apart">
        <h2>接住星星</h2>
        <b>最高分 {data.best}</b>
      </div>
      <div
        className="sky"
        onPointerMove={e => {
          const r = e.currentTarget.getBoundingClientRect()
          slide(((e.clientX - r.left) / r.width) * 100)
        }}
      >
        {left ? (
          <>
            <div className="apart">
              <b>剩余 {Math.ceil(left / 30)} 秒</b>
              <b>得分 {score}</b>
            </div>
            <span style={{ left: star.x + '%', top: star.y + '%' }}>★</span>
          </>
        ) : (
          <section>
            <h1>{score ? '得分 ' + score : '星光收集站'}</h1>
            <p>移动鼠标、手指或按方向键</p>
            <button
              onClick={() => {
                add(0)
                drop({ x: 50, y: 0 })
                set(600)
              }}
            >
              开始游戏
            </button>
          </section>
        )}
        <div className="basket" style={{ left: x + '%' }} />
      </div>
    </main>
  )
}
