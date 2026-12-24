import { useEffect, useState } from 'react'
import { PRODUCT_CONFIG } from '../../shared/product-config.js'
import { CostResults } from './components/CostResults.jsx'
import { WorkloadLine as WorkloadLineCard } from './components/WorkloadLine.jsx'
import {
  createWorkloadLine,
  loadWorkloadLines,
  saveWorkloadLines,
} from './lib/workloadStorage.js'

/** @typedef {import('./lib/workloadStorage.js').WorkloadLine} WorkloadLine */
/** @typedef {Exclude<keyof WorkloadLine, 'id'>} WorkloadField */
/** @typedef {'saving' | 'saved' | 'savedNow' | 'unavailable'} SaveState */

const saveMessages = {
  saving: 'Saving on this device…',
  saved: 'Saved on this device',
  savedNow: 'Draft saved just now',
  unavailable: 'This browser could not save the draft.',
}

function App() {
  const [workloadLines, setWorkloadLines] = useState(loadWorkloadLines)
  const [saveState, setSaveState] = useState(/** @type {SaveState} */ ('saved'))

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSaveState(saveWorkloadLines(workloadLines) ? 'saved' : 'unavailable')
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [workloadLines])

  /** @param {string} id @param {WorkloadField} field @param {string} value */
  function updateWorkloadLine(id, field, value) {
    setSaveState('saving')
    setWorkloadLines((currentLines) =>
      currentLines.map((line) =>
        line.id === id ? { ...line, [field]: value } : line,
      ),
    )
  }

  function addWorkloadLine() {
    setSaveState('saving')
    setWorkloadLines((currentLines) => [...currentLines, createWorkloadLine()])
  }

  /** @param {string} id */
  function removeWorkloadLine(id) {
    setSaveState('saving')
    setWorkloadLines((currentLines) =>
      currentLines.length > 1
        ? currentLines.filter((line) => line.id !== id)
        : currentLines,
    )
  }

  function saveDraft() {
    setSaveState(saveWorkloadLines(workloadLines) ? 'savedNow' : 'unavailable')
  }

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  function handleFormSubmit(event) {
    event.preventDefault()
    saveDraft()
  }

  return (
    <div className="min-h-screen bg-[#f5f7f4] text-[#17251f]">
      <a
        href="#workload-editor"
        className="sr-only z-50 rounded-lg bg-white px-4 py-3 text-sm font-semibold text-[#1f5635] shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to workload form
      </a>

      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <a href="#main-content" aria-label="Downshift home" className="flex items-center gap-2.5 rounded-lg">
          <span className="grid size-9 place-items-center rounded-xl bg-[#24563a] text-white shadow-sm shadow-[#24563a]/15">
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
              <path d="M6 6.5 17.5 18M17.5 18V9.5M17.5 18H9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-[17px] font-bold tracking-[-0.04em] text-[#1c2d23]">downshift</span>
          <span className="hidden text-sm text-[#78867c] sm:inline">by {PRODUCT_CONFIG.brandName}</span>
        </a>

        <div className="flex items-center gap-2 rounded-full border border-[#dde6dd] bg-white/80 px-3 py-1.5 text-xs font-medium text-[#53675a] shadow-sm sm:px-3.5">
          <span className="size-1.5 rounded-full bg-[#5a9b6d]" aria-hidden="true" />
          Workload planner
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-6xl px-5 pb-12 sm:px-8 sm:pb-16 lg:px-10">
        <section className="grid gap-8 pb-8 pt-8 sm:pb-10 sm:pt-12 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-end lg:gap-12 lg:pb-12 lg:pt-16">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#4d795a]">
              <span className="h-px w-6 bg-[#79a783]" aria-hidden="true" />
              Start with your workload
            </div>
            <h1 className="max-w-3xl text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.055em] text-[#1c2d23] sm:text-5xl lg:text-[3.5rem]">
              Know what your LLM workload is costing you.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#66756a] sm:text-lg sm:leading-8">
              Add each model and task you run. A clear workload is the first step toward a cost review you can trust.
            </p>
          </div>

          <aside className="flex gap-3 rounded-2xl border border-[#dce7dc] bg-[#ebf3eb] p-4 sm:max-w-md lg:mb-1 lg:max-w-none lg:p-5" aria-label="Privacy information">
            <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[#3d704d] shadow-sm">
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 fill-none stroke-current stroke-[1.5]">
                <path d="M10 2.8 4.7 5v4.2c0 3.5 2.1 6.1 5.3 8 3.2-1.9 5.3-4.5 5.3-8V5L10 2.8Z" strokeLinejoin="round" />
                <path d="m7.5 9.9 1.7 1.7 3.4-3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div>
              <p className="text-sm font-semibold text-[#2d5137]">Private by default</p>
              <p className="mt-1 text-xs leading-5 text-[#58725e]">
                Your draft stays in this browser. No account or model call is needed for this form.
              </p>
            </div>
          </aside>
        </section>

        <form id="workload-editor" onSubmit={handleFormSubmit} className="scroll-mt-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#718075]">01 / Workload input</div>
              <h2 className="text-xl font-semibold tracking-[-0.03em] text-[#24352a] sm:text-2xl">Your model workloads</h2>
              <p className="mt-1.5 text-sm leading-6 text-[#748177]">Create one line for each distinct model and task.</p>
            </div>
            <p className="text-xs font-medium text-[#748177]" aria-live="polite">
              {workloadLines.length} {workloadLines.length === 1 ? 'line' : 'lines'} added
            </p>
          </div>

          <div className="space-y-4">
            {workloadLines.map((line, index) => (
              <WorkloadLineCard
                key={line.id}
                line={line}
                index={index}
                count={workloadLines.length}
                onUpdate={updateWorkloadLine}
                onRemove={removeWorkloadLine}
              />
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={addWorkloadLine}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#acc4af] bg-[#f9fbf8] px-4 text-sm font-semibold text-[#346848] transition hover:border-[#6b9b75] hover:bg-[#eff6ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55896a] sm:w-auto"
            >
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4 fill-none stroke-current stroke-[1.8]">
                <path d="M10 4v12M4 10h12" strokeLinecap="round" />
              </svg>
              Add another workload
            </button>

            <div className="flex flex-col-reverse gap-3 border-t border-[#e0e7e0] pt-4 sm:flex-row sm:items-center sm:border-0 sm:pt-0">
              <p className="min-h-5 text-xs text-[#6f7d72] sm:mr-2" role="status" aria-live="polite">
                {saveMessages[saveState]}
              </p>
              <a
                href="#cost-estimates"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-[#d2dfd3] bg-white px-4 text-sm font-semibold text-[#346848] transition hover:bg-[#f4f8f3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55896a] sm:w-auto"
              >
                View estimates
              </a>
              <button
                type="button"
                onClick={saveDraft}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#24563a] px-5 text-sm font-semibold text-white shadow-sm shadow-[#24563a]/15 transition hover:bg-[#1d492f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55896a] sm:w-auto"
              >
                Save draft
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-[1.6]">
                  <path d="M3 8h9m-3.5-3.5L12 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </form>

        <CostResults lines={workloadLines} />

        <footer className="mt-9 flex flex-col gap-2 border-t border-[#e0e7e0] pt-5 text-xs leading-5 text-[#758379] sm:flex-row sm:items-center sm:justify-between">
          <p>Inputs are saved locally on this device until you clear this site’s browser data.</p>
          <p>
            {PRODUCT_CONFIG.brandName} committed-capacity assumption: {PRODUCT_CONFIG.committedCapacityDiscountPercent}% off list price.
          </p>
        </footer>
      </main>
    </div>
  )
}

export default App
