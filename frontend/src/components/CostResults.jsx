import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, Layers } from 'lucide-react'
import { calculateCurrentCost } from '../../../shared/cost-engine.js'
import { PRODUCT_CONFIG } from '../../../shared/product-config.js'
import { money, pricedModels, providers, signed, stackRows, tasks } from '../lib/estimates.js'
import { CostStack } from './CostStack.jsx'
import './results.css'

/** @typedef {import('../lib/estimates.js').Plan} Plan */
/** @typedef {import('../lib/estimates.js').Rows} Rows */
/** @typedef {import('../lib/workloadStorage.js').WorkloadLine} Line */
/** @typedef {ReturnType<typeof import('../lib/estimates.js').evaluateWorkload>} Evaluation */

/** Compare standalone list costs across providers, without altering the same-provider plan.
 * @param {Line} line */
function topModels(line) {
  const allowed = line.qualityRequirement === 'frontier' ? ['frontier'] :
    line.qualityRequirement === 'good_enough' ? ['frontier', 'mid'] : ['frontier', 'mid', 'small']
  return pricedModels
    .filter(model => allowed.includes(model.taskTiers[line.taskType]?.tier) &&
      (model.maxPricedInputTokens === null || Number(line.inputTokensPerRequest) <= model.maxPricedInputTokens))
    .map(model => ({ model, cost: calculateCurrentCost(line, model) }))
    .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id))
    .slice(0, 3)
}

/** @param {{line: Line}} props */
function ModelList({ line }) {
  return (
    <section className="model-list">
      <h3>Top 3 models</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        Lowest list costs across providers for this task and quality tier, before optimizations.
      </p>
      <ol className="mt-3 divide-y divide-line">
        {topModels(line).map(({ model, cost }, index) => (
          <li key={model.id} className="flex items-start gap-3 py-4">
            <span className="rank">{index + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{model.name}</p>
              <p className="mt-1 text-sm text-muted">{providers[model.provider]} · <a className="source-link"
                href={model.taskTiers[line.taskType].sourceUrl} target="_blank" rel="noreferrer">
                {model.taskTiers[line.taskType].tier} tier
              </a></p>
            </div>
            <a href={model.pricingSourceUrl} target="_blank" rel="noreferrer" className="model-cost"
              aria-label={`${model.name} ${money(cost)} per month, pricing checked ${model.pricingCheckedOn}`}>
              {money(cost)} <ArrowUpRight size={14} className="inline" />
            </a>
          </li>
        ))}
      </ol>
      <p className="mt-1 text-xs leading-relaxed text-muted">Test quality and latency on your own prompts before switching providers.</p>
    </section>
  )
}

/** @param {{plan: Plan, line: Line}} props */
function LineChanges({ plan, line }) {
  const { current, downgrade, routing, caching, batch, committed } = plan
  const notes = {
    current: current.model.name,
    downgrade: current.model.id === downgrade.model.id
      ? 'Keep the current model. No cheaper match met your quality requirement.'
      : `Switch to ${downgrade.model.name} for this task.`,
    routing: routing.model
      ? `Route ${routing.routedShare * 100}% of requests to ${routing.model.name}. Keep the rest on ${routing.primaryModel.name}.`
      : 'No eligible split for this model and task.',
    caching: !line.cacheHitRatePercent
      ? 'Add cache estimates to include this step.'
      : caching.applied
        ? `Use a ${line.cacheHitRatePercent}% hit rate on ${line.repeatedPrefixPercent || '0'}% repeated input, including write and storage charges.`
        : 'The catalog has no applicable cache pricing.',
    batch: batch.multiplier === null
      ? 'No verified batch rate for the primary model.'
      : `Process ${line.batchableRequestsPercent || '0'}% of requests at the batch rate.`,
    committed: `Assume ${committed.discountPercent}% off the remaining cost for committed capacity.`,
  }
  return (
    <section>
      <h3>Monthly changes</h3>
      <ol className="mt-2 divide-y divide-line">
        {stackRows([plan]).slice(1).map(({ key, label, total, change }) => (
          <li key={key} className="flex justify-between gap-4 py-3.5">
            <div>
              <b>{label}</b>
              <p className="mt-1 text-sm leading-relaxed text-muted">{notes[key]}</p>
            </div>
            <div className="max-w-[44%] shrink-0 text-right">
              <strong className={change < 0 ? 'text-savings' : ''}>{signed(change)}</strong>
              <p className="mt-1 text-xs text-muted">{money(total)} left</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** @param {{plan: Plan, line: Line, index: number}} props */
function ResultLine({ plan, line, index }) {
  return (
    <details className="panel result-line" open={index === 0}>
      <summary>
        <span className="flex items-center gap-2 text-sm font-semibold text-cobalt">
          <Layers size={17} /> Layer {String(index + 1).padStart(2, '0')}
        </span>
        <span className="font-semibold">{plan.current.model.name} · {tasks[line.taskType]}</span>
        <span className="result-costs">
          {money(plan.current.cost)} <ArrowRight size={17} />
          <strong>{money(plan.committed.cost)}</strong>
        </span>
        <ChevronDown className="expand" size={21} />
      </summary>
      <div className="breakdown">
        <LineChanges line={line} plan={plan} />
        <ModelList line={line} />
      </div>
      <a className="source-link text-sm" target="_blank" rel="noreferrer" href={plan.current.model.pricingSourceUrl}>
        {providers[line.provider]} price checked {plan.current.model.pricingCheckedOn} <ArrowUpRight size={14} className="inline" />
      </a>
    </details>
  )
}

/** @param {{results: Evaluation[], rows: Rows}} props */
export default function CostResults({ results, rows }) {
  const start = rows[0].total
  const final = rows[rows.length - 1].total
  const beforeCommitment = rows[rows.length - 2].total
  const saved = start - final
  const increase = saved < 0
  return (
    <div className="shell workspace results">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
        <p className="eyebrow">02 / Results</p>
        <a className="secondary" href="#workloads"><ArrowLeft size={17} /> Edit workload</a>
      </div>
      <div className="summary-grid">
        <div className="summary-copy">
          <h1>Estimated monthly {increase ? 'increase' : 'savings'}</h1>
          <p className={`headline-amount ${saved > 0 ? 'text-savings' : ''}`}>{money(Math.abs(saved))}</p>
          <dl>
            <div><dt>Current monthly cost</dt><dd>{money(start)}</dd></div>
            <div><dt>Optimized monthly cost</dt><dd>{money(final)}</dd></div>
            <div><dt>Annual {increase ? 'increase' : 'savings'}</dt><dd>{money(Math.abs(saved) * 12)}</dd></div>
          </dl>
          <p className="commitment">
            <b>Without {PRODUCT_CONFIG.brandName}</b>, the monthly estimate is <b>{money(beforeCommitment)}</b>.
            The green layer assumes a {PRODUCT_CONFIG.committedCapacityDiscountPercent}% discount for committed capacity.
          </p>
        </div>
        <CostStack rows={rows} variant="results" />
      </div>
      <h2 className="mb-5 text-3xl">Changes by workload</h2>
      <div className="space-y-4">
        {results.map(({ plan, line }, index) => plan &&
          <ResultLine plan={plan} line={line} index={index} key={line.id} />)}
      </div>
      <p className="mt-6 text-sm leading-relaxed text-muted">
        Estimates assume the same usage each month. Taxes, tool calls, and regional or priority premiums are excluded.
      </p>
    </div>
  )
}
