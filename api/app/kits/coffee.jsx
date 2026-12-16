function App({ data, save, pricing, quote }) {
  const { menu, cart } = data
  const sum = menu.reduce((v, [_, price], i) => v + price * (cart[i] || 0), 0)
  const count = Object.values(cart).reduce((a, b) => a + b, 0)
  const [receipt, setReceipt] = useState(null)
  const discount = sum >= pricing.minimum ? Math.min(sum, pricing.reduction) : 0
  function adjust(i, delta) {
    save({ cart: { ...cart, [i]: Math.max(0, (cart[i] || 0) + delta) } })
    setReceipt(null)
  }
  async function check() {
    const bill = await quote(menu.map(([_, price], i) => price * (cart[i] || 0)))
    setReceipt(bill.due)
  }
  return (
    <main className="shell">
      <div className="label">BEAN & BLOOM　/　COFFEE BAR</div>
      <h1>林间咖啡</h1>
      <p className="sub">
        {pricing.reduction
          ? '今日特惠 · 满 ' + pricing.minimum + ' 元减 ' + pricing.reduction + ' 元，每单一次'
          : '选一杯喜欢的，慢慢享用。'}
      </p>
      <section className="menu">
        {menu.map(([name, price], i) => (
          <article key={name} className="block apart">
            <div className={'cup cup' + i}>
              <i />
            </div>
            <section>
              <h2>{name}</h2>
              <strong>¥{price}</strong>
            </section>
            {cart[i] > 0 ? (
              <div className="row adjust">
                <button aria-label={'减少' + name} onClick={() => adjust(i, -1)}>
                  −
                </button>
                {cart[i]}
                <button aria-label={'增加' + name} className="primary" onClick={() => adjust(i, 1)}>
                  +
                </button>
              </div>
            ) : (
              <button className="primary" aria-label={'加入' + name} onClick={() => adjust(i, 1)}>
                +
              </button>
            )}
          </article>
        ))}
      </section>
      <div className="bill block">
        <div className="apart">
          <h2>购物车 · {count} 杯</h2>
          <button
            disabled={!count}
            onClick={() => {
              save({ cart: {} })
              setReceipt(null)
            }}
          >
            清空
          </button>
        </div>
        <div className="apart billline">
          <span>小计</span>¥{sum}
        </div>
        {discount > 0 && (
          <div className="apart off">
            <span>满减优惠</span>−¥{discount}
          </div>
        )}
        <footer className="apart">
          <h2>合计　¥{sum - discount}</h2>
          <button disabled={!sum} onClick={check} className="primary">
            核对账单
          </button>
        </footer>
        {receipt !== null && <p role="status">已核对，应付 ¥{receipt}。本页仅演示点单。</p>}
      </div>
    </main>
  )
}
