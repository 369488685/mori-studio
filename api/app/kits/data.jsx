function App({ data, save }) {
  const { columns, rows, metrics, source, truncated } = data
  const [query, search] = useState('')
  const [sort, order] = useState(false)
  const [selected, focus] = useState(null)
  const dims = columns.map((_, i) => i).filter(i => !metrics.includes(i))
  const { metric = metrics[0], dimension = dims[0], chart = '柱形', agg = '合计' } = data
  const visible = rows.filter(row => row.join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const buckets = new Map()
  for (const row of visible) {
    const name = String(row[dimension] || '未填写')
    if (!buckets.has(name)) buckets.set(name, [])
    if (row[metric] != null) buckets.get(name).push(row[metric])
  }
  const sum = arr => arr.reduce((s, n) => s + n, 0)
  const values = visible.map(r => r[metric]).filter(n => n != null)
  const groups = Array.from(buckets, ([k, v]) => [k, agg === '合计' ? sum(v) : sum(v) / (v.length || 1)])
  if (sort) groups.sort((a, b) => b[1] - a[1])
  const shown = groups.slice(0, 25)
  const max = Math.max(1, ...shown.map(g => Math.abs(g[1])))
  const fmt = n => n.toLocaleString('zh-CN', { maximumFractionDigits: 2 })
  const rowsShown = selected ? visible.filter(r => String(r[dimension] || '未填写') === selected) : visible
  function change(patch) {
    save(patch)
    focus(null)
  }
  return (
    <main className="shell">
      <div className="label">MORI　 /　 DATA STUDIO</div>
      <h1>经营看板</h1>
      <p className="sub">
        {source}　·　已读取 {rows.length} 行 {columns.length} 列{truncated ? '　·　仅展示前段数据' : ''}
      </p>
      <div className="toolbar">
        <input
          aria-label="搜索数据"
          placeholder="筛选任意关键词"
          value={query}
          onChange={e => {
            search(e.target.value)
            focus(null)
          }}
        />
        <label>
          按
          <select
            aria-label="分组字段"
            value={dimension}
            onChange={e => change({ dimension: +e.target.value })}
          >
            {dims.map(i => (
              <option key={i} value={i}>
                {columns[i]}
              </option>
            ))}
          </select>
        </label>
        <label>
          查看
          <select aria-label="指标字段" value={metric} onChange={e => change({ metric: +e.target.value })}>
            {metrics.map(i => (
              <option key={i} value={i}>
                {columns[i]}
              </option>
            ))}
          </select>
        </label>
        <select aria-label="汇总方式" value={agg} onChange={e => change({ agg: e.target.value })}>
          <option>合计</option>
          <option>平均值</option>
        </select>
      </div>
      <section className="kpis">
        {[
          ['匹配行数', visible.length],
          [columns[metric] + '合计', sum(values)],
          ['每行平均', sum(values) / (values.length || 1)],
        ].map(([k, n]) => (
          <div className="block" key={k}>
            <small>{k}</small>
            <h2>{fmt(n)}</h2>
          </div>
        ))}
      </section>
      <section className="block">
        <div className="apart titlebar">
          <h2>
            {columns[metric]} · 按{columns[dimension]}
            {agg}
          </h2>
          <div className="row">
            <button className={sort ? 'primary' : ''} onClick={() => order(!sort)}>
              降序
            </button>
            <button className="primary" onClick={() => change({ chart: chart === '柱形' ? '排行' : '柱形' })}>
              {chart === '柱形' ? '切换排行' : '切换柱形'}
            </button>
          </div>
        </div>
        <div className="overflow">
          <div
            className={'bars ' + (chart === '排行' ? 'ranking' : '')}
            style={{ minWidth: chart === '柱形' ? shown.length * 66 : 0 }}
          >
            {shown.map(([k, v]) => (
              <button
                key={k}
                title={'查看' + k}
                className={selected === k ? 'chosen' : ''}
                onClick={() => focus(selected === k ? null : k)}
              >
                <strong>{fmt(v)}</strong>
                <i
                  style={{
                    [chart === '柱形' ? 'height' : 'width']: Math.max(2, (100 * Math.abs(v)) / max) + '%',
                    background: v < 0 ? '#e78c74' : undefined,
                  }}
                />
                <span>{k}</span>
              </button>
            ))}
          </div>
        </div>
        {!shown.length && <p>没有匹配的行</p>}
        <small>{groups.length > 25 ? '图表最多显示 25 组。' : ''}点图表查看对应明细，再点一次取消。</small>
      </section>
      <section className="block records">
        <div className="apart">
          <h2>明细 {selected || ''}</h2>
          {selected && (
            <button className="primary" onClick={() => focus(null)}>
              显示全部
            </button>
          )}
        </div>
        <div className="overflow">
          <table>
            <thead>
              <tr>
                {columns.map((c, i) => (
                  <th key={i}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rowsShown.map((row, i) => (
                <tr key={i}>
                  {row.map((v, j) => (
                    <td key={j}>{v ?? '—'}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  )
}
