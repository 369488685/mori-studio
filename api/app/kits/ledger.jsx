function App({ data, save }) {
  const { entries } = data
  const [label, set] = useState(''),
    [amount, money] = useState(''),
    [cat, choose] = useState('餐饮'),
    [filter, show] = useState('全部')
  const cats = ['餐饮', '交通', '娱乐', '购物', '其他', '收入']
  const total = list => list.reduce((a, b) => a + b.amount, 0)
  function record(e) {
    e.preventDefault()
    if (amount > 0 && label.trim()) {
      save({
        entries: [
          { key: Date.now(), label, cat, amount: (cat === '收入' ? 1 : -1) * Number(amount) },
          ...entries,
        ],
      })
      money('')
      set('')
      show('全部')
    }
  }
  return (
    <main className="shell">
      <div className="label">DAILY FINANCE</div>
      <h1>日常账本</h1>
      <div className="hero block">
        <small>本月结余</small>
        <h1>¥ {total(entries).toFixed(2)}</h1>
        <p>
          收入 ¥{total(entries.filter(e => e.amount > 0)).toFixed(2)}　 支出 ¥
          {Math.abs(total(entries.filter(e => e.amount < 0))).toFixed(2)}
        </p>
        <div className="chart">
          {cats.slice(0, -1).map(c => (
            <div
              title={c}
              key={c}
              style={{
                height:
                  12 +
                  (70 * Math.abs(total(entries.filter(e => e.cat === c)))) /
                    (1 + Math.abs(total(entries.filter(e => e.amount < 0)))) +
                  'px',
              }}
            />
          ))}
        </div>
      </div>
      <form onSubmit={record}>
        <input value={label} onChange={e => set(e.target.value)} maxLength={30} placeholder="摘要" required />
        <input
          value={amount}
          type="number"
          step=".01"
          min=".01"
          max="9999999"
          onChange={e => money(e.target.value)}
          placeholder="金额"
          required
        />
        <select aria-label="分类" onChange={e => choose(e.target.value)} value={cat}>
          {cats.map(c => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className="primary">记一笔</button>
      </form>
      <section className="block">
        <div className="apart">
          <h2>最近记录</h2>
          <select aria-label="筛选" onChange={e => show(e.target.value)} value={filter}>
            {['全部', ...cats].map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        {entries
          .filter(e => filter === '全部' || e.cat === filter)
          .map(e => (
            <div key={e.key} className="apart item">
              <div>
                <strong>{e.label}</strong>　<small>{e.cat}</small>
              </div>
              <div className="row">
                <b>
                  {e.amount > 0 ? '+' : ''}
                  {e.amount.toFixed(2)}
                </b>
                <button
                  aria-label={'删除' + e.label}
                  onClick={() => save({ entries: entries.filter(x => x.key !== e.key) })}
                >
                  ×
                </button>
              </div>
            </div>
          ))}
      </section>
    </main>
  )
}
