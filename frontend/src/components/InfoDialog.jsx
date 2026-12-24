import { useEffect, useRef } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import { PRODUCT_CONFIG } from '../../../shared/product-config.js'
import { ROUTING_SPLIT } from '../../../shared/cost-engine.js'
import { evaluateWorkload, example, pricedModels, providers } from '../lib/estimates.js'

/** @param {{topic: string, close: () => void}} props */
export function InfoDialog({ topic, close }) {
  const ref = useRef(/** @type {HTMLDialogElement | null} */ (null))
  useEffect(() => { ref.current?.showModal() }, [])
  const guide = topic === 'guide'
  return (
    <dialog ref={ref} aria-labelledby="dialog-title" onClose={close}
      onClick={event => { if (event.target === ref.current) ref.current?.close() }}>
      <div className="p-5 sm:p-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="dialog-title" className="text-2xl">{guide ? 'How it works' : 'Pricing sources'}</h2>
          <button className="tool" onClick={() => ref.current?.close()} aria-label="Close"><X size={20} /></button>
        </div>
        {guide ? <Guide /> : <Sources />}
      </div>
    </dialog>
  )
}

function Guide() {
  const plan = evaluateWorkload(example).plan
  return (
    <div className="space-y-5 text-[.9375rem] leading-relaxed text-muted">
      <p><b>Enter a workload.</b> Add a line for each model and task. We use your monthly requests and average token counts to estimate the current bill.</p>
      <p><b>Explore the stack.</b> Select a layer to see the cost through that step. Select it again to go back one step. The table shows all monthly totals.</p>
      <p><b>Review the assumptions.</b> The plan checks cheaper models from the same provider, then routes {ROUTING_SPLIT * 100}% of eligible requests to a small model. Caching uses your estimates. Batch rates apply only to the share you can delay.</p>
      <p><b>The green layer</b> assumes a {PRODUCT_CONFIG.committedCapacityDiscountPercent}% discount on the remaining spend for committing capacity with {PRODUCT_CONFIG.brandName}. Actual savings depend on your agreement.</p>
      {plan && <div className="rounded-xl bg-mist p-4 text-sm leading-relaxed">
        <b className="mb-1 block">Example inputs</b>
        {plan.current.model.name} summarizes {Number(example.requestsPerMonth).toLocaleString('en-US')} requests a month at {example.inputTokensPerRequest} input and {example.outputTokensPerRequest} output tokens each.
        The example allows a mid-tier model, {example.repeatedPrefixPercent}% repeated input, {example.cacheHitRatePercent}% cache hits, {Number(example.cacheWriteTokensPerMonth).toLocaleString('en-US')} write tokens, {Number(example.cacheStorageTokenHoursPerMonth).toLocaleString('en-US')} storage token-hours and {example.batchableRequestsPercent}% batchable requests.
      </div>}
    </div>
  )
}

function Sources() {
  return (
    <>
      <p className="text-sm leading-relaxed text-muted">Monthly estimates use the catalog’s listed USD token rates. Taxes, tool calls, and regional or priority premiums are excluded.</p>
      <ul className="my-4 divide-y divide-line">
        {pricedModels.map(model => (
          <li key={model.id}>
            <a className="flex items-center justify-between gap-3 py-3 text-sm hover:text-cobalt" href={model.pricingSourceUrl} target="_blank" rel="noreferrer">
              <span><b className="block">{model.name}</b>
                <span className="text-xs text-muted">{providers[model.provider]} · Checked {model.pricingCheckedOn}</span>
              </span>
              <ArrowUpRight size={17} className="shrink-0" />
            </a>
          </li>
        ))}
      </ul>
      <p className="text-sm text-muted">The final {PRODUCT_CONFIG.brandName} discount is a planning assumption.</p>
    </>
  )
}
