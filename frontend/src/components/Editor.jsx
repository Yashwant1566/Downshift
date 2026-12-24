import { useState } from 'react'
import { ArrowRight, Check, Plus, Save } from 'lucide-react'
import { PRODUCT_CONFIG } from '../../../shared/product-config.js'
import { createWorkloadLine } from '../lib/workloadStorage.js'
import { CostStack } from './CostStack.jsx'
import { WorkloadLine } from './WorkloadLine.jsx'
import './workspace.css'

/** @typedef {import('../lib/workloadStorage.js').WorkloadLine} Line */
/** @typedef {ReturnType<typeof import('../lib/estimates.js').evaluateWorkload>} Evaluation */

/** @param {number} index */
function focusLayer(index) {
  window.requestAnimationFrame(() => {
    const layer = document.getElementById(`layer-${index}`)
    const field = layer?.querySelector('select:invalid, input:invalid')
    const target = field instanceof HTMLElement ? field : layer
    target?.focus({ preventScroll: true })
    layer?.scrollIntoView({ block: 'start' })
  })
}

/** @param {{results: Evaluation[], rows: import('../lib/estimates.js').Rows | null,
 * onChange: (lines: Line[]) => void, saveDraft: () => void, saved: string}} props */
export function Editor({ results, rows, onChange, saveDraft, saved }) {
  const [showIssues, setShowIssues] = useState(false)
  const lines = results.map(result => result.line)
  const invalidIndex = results.findIndex(result => !result.plan)
  const complete = results.filter(result => result.plan).length

  /** @param {import('react').FormEvent<HTMLFormElement>} event */
  function analyze(event) {
    event.preventDefault()
    if (invalidIndex !== -1) {
      setShowIssues(true)
      focusLayer(invalidIndex)
      return
    }
    window.location.hash = 'results'
  }

  return (
    <div className="shell workspace">
      <div className="page-heading">
        <div>
          <p className="eyebrow">01 / Workload</p>
          <h1>Your workloads</h1>
          <p className="text-muted">Add a layer for each model and task you run.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className="secondary" onClick={saveDraft}>
            {saved === 'Draft saved just now' ? <Check size={17} /> : <Save size={17} />} Save draft
          </button>
          <span role="status" className="text-sm text-muted">{saved || 'Autosaves in this browser'}</span>
        </div>
      </div>
      <form className="workspace-grid" noValidate onSubmit={analyze}>
        <div className="min-w-0 space-y-5">
          {results.map((result, index) => (
            <WorkloadLine key={result.line.id} result={result} index={index}
              removable={lines.length > 1} showIssues={showIssues}
              onUpdate={patch => onChange(lines.map((line, i) => i === index ? { ...line, ...patch } : line))}
              onRemove={() => {
                onChange(lines.filter((_, i) => i !== index))
                focusLayer(Math.min(index, lines.length - 2))
              }} />
          ))}
          <button className="secondary w-full border-dashed" type="button" onClick={() => {
            onChange([...lines, createWorkloadLine()])
            focusLayer(lines.length)
          }}>
            <Plus size={18} /> Add another workload
          </button>
        </div>
        <aside className="preview">
          {rows ? (
            <>
              {invalidIndex !== -1 && <p role="status" className="mb-3 text-sm text-muted">Showing {complete} of {lines.length} complete layers.</p>}
              <CostStack variant="preview" rows={rows} />
              <p className="my-4 text-sm leading-relaxed text-muted">The last layer assumes {PRODUCT_CONFIG.committedCapacityDiscountPercent}% off for a {PRODUCT_CONFIG.brandName} capacity commitment.</p>
            </>
          ) : (
            <div className="empty-preview">
              <h2 className="text-xl">Live preview</h2>
              <svg viewBox="0 0 220 190" aria-hidden="true" width="210" className="mx-auto my-6">
                {[3, 2, 1, 0].map(i => <path key={i} transform={`translate(0 ${i * 26})`}
                  d="M103 6 Q110 2 117 6 L210 51 Q218 55 210 59 L117 104 Q110 108 103 104 L10 59 Q2 55 10 51Z"
                  stroke="#7892d6" strokeWidth="1.6" strokeDasharray={i ? '4 4' : undefined} fill={i ? 'white' : '#eef1f6'} />)}
                <path d="M92 52 110 61 128 52M92 42 110 51 128 42" fill="none" stroke="#2f55d4" strokeWidth="5" />
              </svg>
              <p className="mx-auto max-w-72 text-center text-sm leading-relaxed text-muted">
                Complete a workload to see your monthly cost and potential savings.
              </p>
            </div>
          )}
          <button className="primary w-full" type="submit">View results <ArrowRight size={19} /></button>
        </aside>
      </form>
    </div>
  )
}
