import { lazy, Suspense, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles.css'
import { useStore, canLeave } from './state'
import { Home, Guide } from './home/Home'
import { Wait } from './ui/shared'
const Studio = lazy(() => import('./studio/Studio'))
const Viewer = lazy(() => import('./ui/Viewer'))
const Universe = lazy(() => import('./world/story/Universe'))
const World = lazy(() => import('./world/World'))
function App() {
  const [path, navigate] = useState(location.hash)
  const { refresh, notice, showHelp, ready } = useStore()
  useEffect(() => {
    let current = location.hash
    const route = () => {
      if (location.hash === current) return
      if (!canLeave()) {
        history.replaceState(null, '', current || '#/')
        return
      }
      current = location.hash
      navigate(current)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', route)
    refresh()
    return () => window.removeEventListener('hashchange', route)
  }, [])
  const [section, id] = path.replace(/^#\/?/, '').split('/')
  const valid = id && /^[a-f0-9]{32}$/.test(id)
  return (
    <>
      <Suspense fallback={<Wait />}>
        {section === 'view' && id && /^[a-f0-9]{48}$/.test(id) ? (
          ready ? (
            <Viewer key={id} token={id} />
          ) : (
            <Wait />
          )
        ) : section === 'universe' ? (
          <Universe />
        ) : valid && (section === 'app' || section === 'world') ? (
          !ready ? (
            <Wait />
          ) : section === 'app' ? (
            <Studio key={id} id={id} />
          ) : (
            <World key={id} id={id} />
          )
        ) : (
          <Home section={['library', 'projects'].includes(section) ? section : ''} key={section} />
        )}
      </Suspense>
      {showHelp && <Guide />}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
