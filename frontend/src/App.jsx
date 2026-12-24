import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { BookOpen, Database } from 'lucide-react'
import { Landing } from './components/Landing.jsx'
import { InfoDialog } from './components/InfoDialog.jsx'
import { Editor } from './components/Editor.jsx'
import { loadWorkloadLines, saveWorkloadLines } from './lib/workloadStorage.js'
import { evaluateWorkload, stackRows } from './lib/estimates.js'

const CostResults = lazy(() => import('./components/CostResults.jsx'))

function route() {
  return window.location.hash.slice(1)
}

function App() {
  const [page, setPage] = useState(route)
  const [topic, setTopic] = useState('')
  const [lines, setLines] = useState(loadWorkloadLines)
  const [saved, setSaved] = useState('')
  const main = useRef(/** @type {HTMLElement | null} */ (null))

  const results = useMemo(() => lines.map(evaluateWorkload), [lines])
  const plans = results.flatMap(result => result.plan ? [result.plan] : [])
  const ready = plans.length === lines.length
  const view = page === 'results' && ready ? 'results' : ['results', 'workloads'].includes(page) ? 'workloads' : 'home'

  useEffect(() => {
    function navigate() {
      setPage(route())
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  useEffect(() => {
    if (page === 'results' && !ready) window.location.replace('#workloads')
    document.title = `${{ home: 'LLM cost optimizer', workloads: 'Your workloads', results: 'Cost results' }[view]} · Downshift`
  }, [page, ready, view])

  /** @param {typeof lines} next */
  function save(next) {
    setSaved(saveWorkloadLines(next)
      ? next === lines ? 'Draft saved just now' : 'Saved on this device'
      : 'This browser could not save the draft.')
    setLines(next)
  }

  return (
    <>
      <a className="sr-only z-50 rounded-md bg-white p-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-4"
        href="#main" onClick={event => { event.preventDefault(); main.current?.focus() }}>Skip to content</a>
      <header className="site-head">
        <div className="shell">
          <a href="#home" aria-label="Downshift home" className="brand">
            <img src="/favicon.svg" alt="" width="35" height="35" />Downshift
          </a>
          <nav aria-label="Information">
            <button className="nav-action" onClick={() => setTopic('guide')} aria-haspopup="dialog">
              <BookOpen size={17} />How it works
            </button>
            <button className="nav-action" onClick={() => setTopic('sources')} aria-haspopup="dialog">
              <Database size={17} />Pricing<span className="-ml-1 hidden sm:inline">sources</span>
            </button>
          </nav>
        </div>
      </header>
      <main tabIndex={-1} id="main" className="outline-none" ref={main}>
        {view === 'home' && <Landing />}
        {view === 'workloads' && <Editor results={results} rows={plans.length ? stackRows(plans) : null}
          onChange={save} saveDraft={() => save(lines)} saved={saved} />}
        {view === 'results' && (
          <Suspense fallback={<p className="shell py-16" role="status">Loading cost results…</p>}>
            <CostResults results={results} rows={stackRows(plans)} />
          </Suspense>
        )}
      </main>
      {topic && <InfoDialog topic={topic} close={() => setTopic('')} />}
    </>
  )
}

export default App
