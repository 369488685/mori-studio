// @mori-images 夕阳之下,山间的雾,浮光,湖畔来信
function App({ data, save }) {
  const [active, select] = useState('全部'),
    [item, open] = useState(null)
  const items = [
    ['夕阳之下', '山脉', '#f8a070', '#614256'],
    ['山间的雾', '山脉', '#dedfc2', '#56684e'],
    ['浮光', '海洋', '#b8defb', '#457cb2'],
    ['湖畔来信', '海洋', '#e0c8fa', '#7074a7'],
  ]
  return (
    <main className="shell">
      <div className="apart">
        <div className="label">ATELIER　/　LANDSCAPES</div>
        <small>♡ {data.likes.length} 件收藏</small>
      </div>
      <h1>山野影集</h1>
      <p className="sub">把路上遇到的光，留在纸上。</p>
      <div className="row">
        {['全部', '山脉', '海洋', '收藏'].map(s => (
          <button key={s} className={active === s ? 'primary' : ''} onClick={() => select(s)}>
            {s}
          </button>
        ))}
      </div>
      <section>
        {items
          .filter(i => active === '全部' || active === i[1] || (active === '收藏' && data.likes.includes(i[0])))
          .map(i => (
            <article key={i[0]}>
              <button
                className="scene"
                onClick={() => open(item === i[0] ? null : i[0])}
                style={{ background: i[2], color: i[3] }}
                aria-label={'查看' + i[0]}
              >
                <MoriImage name={i[0]} alt={i[0]}>
                  <i />
                  <b />
                  <em />
                </MoriImage>
              </button>
              <div className="apart">
                <strong>{i[0]}</strong>
                <button
                  onClick={() =>
                    save({
                      likes: data.likes.includes(i[0])
                        ? data.likes.filter(x => x !== i[0])
                        : [...data.likes, i[0]],
                    })
                  }
                >
                  {data.likes.includes(i[0]) ? '♥ 已收藏' : '♡ 收藏'}
                </button>
              </div>
            </article>
          ))}
        <p>点击喜欢的作品下方的爱心，创建你的收藏。</p>
      </section>
      {item && (
        <div className="overlay">
          <button onClick={() => open(null)}>返回作品集</button>
          <h2>{item}</h2>
          {items
            .filter(a => a[0] === item)
            .map(i => (
              <div key={item} className="scene" style={{ background: i[2], color: i[3] }}>
                <MoriImage name={i[0]} alt={i[0]}>
                  <i />
                  <b />
                  <em />
                </MoriImage>
              </div>
            ))}
        </div>
      )}
    </main>
  )
}
