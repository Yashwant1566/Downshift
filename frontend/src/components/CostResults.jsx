import { MODEL_CATALOG } from '../../../shared/model-catalog.js'
import { calculateOptimizationPlan } from '../../../shared/cost-engine.js'

/** @typedef {import('../../../shared/model-catalog.js').ModelRecord} ModelRecord */
/** @typedef {import('../lib/workloadStorage.js').WorkloadLine} WorkloadLine */

/** @typedef {object} WorkloadEvaluation
 * @property {WorkloadLine} line
 * @property {ModelRecord | null | undefined} model
 * @property {ReturnType<typeof calculateOptimizationPlan> | null} plan
 * @property {boolean} cacheInputsProvided
 * @property {string | null} issue
 */

const money = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

/** @type {Array<['requestsPerMonth' | 'inputTokensPerRequest' | 'outputTokensPerRequest', string]>} */
const requiredFields = [
  ['requestsPerMonth', 'requests per month'],
  ['inputTokensPerRequest', 'average input tokens'],
  ['outputTokensPerRequest', 'average output tokens'],
]

/** @param {string} value */
function isValidNumber(value) {
  return value.trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0
}

/** @param {number} value */
function formatMoney(value) {
  return money.format(value)
}

/** @param {number} value */
function formatPercent(value) {
  return `${(value * 100).toFixed(1).replace(/\.0$/, '')}%`
}

/** @param {WorkloadLine} line @returns {WorkloadEvaluation} */
function evaluateWorkload(line) {
  const model = MODEL_CATALOG.find(
    (candidate) => candidate.status === 'active' && candidate.provider === line.provider && candidate.id === line.model.trim(),
  )

  if (!line.provider || !line.model.trim()) {
    return { line, model: model ?? null, plan: null, cacheInputsProvided: false, issue: 'Choose a provider and a model ID to see a cost estimate.' }
  }
  if (!model) {
    return { line, model: null, plan: null, cacheInputsProvided: false, issue: 'This model has no verified price in the catalog, so Downshift will not estimate its cost.' }
  }

  const missing = requiredFields.filter(([field]) => !isValidNumber(line[field])).map(([, label]) => label)
  if (!line.taskType) missing.push('task type')
  if (!line.qualityRequirement) missing.push('quality requirement')
  if (missing.length) {
    return { line, model, plan: null, cacheInputsProvided: false, issue: `Add ${missing.join(', ')} to calculate this workload.` }
  }

  const cacheInputsProvided =
    line.cacheHitRatePercent.trim() !== '' &&
    line.cacheWriteTokensPerMonth.trim() !== '' &&
    line.cacheStorageTokenHoursPerMonth.trim() !== ''
  if (line.cacheHitRatePercent.trim() !== '' && (!isValidNumber(line.cacheHitRatePercent) || Number(line.cacheHitRatePercent) > 100)) {
    return { line, model, plan: null, cacheInputsProvided: false, issue: 'Cache hit rate must be a number from 0 to 100.' }
  }
  if (line.cacheWriteTokensPerMonth.trim() !== '' && !isValidNumber(line.cacheWriteTokensPerMonth)) {
    return { line, model, plan: null, cacheInputsProvided: false, issue: 'Cache write tokens must be a non-negative number.' }
  }
  if (line.cacheStorageTokenHoursPerMonth.trim() !== '' && !isValidNumber(line.cacheStorageTokenHoursPerMonth)) {
    return { line, model, plan: null, cacheInputsProvided: false, issue: 'Cache storage token-hours must be a non-negative number.' }
  }

  try {
    const plan = calculateOptimizationPlan(line, MODEL_CATALOG, cacheInputsProvided
      ? {
          cacheHitRate: Number(line.cacheHitRatePercent) / 100,
          cacheWriteTokensPerMonth: Number(line.cacheWriteTokensPerMonth),
          cacheStorageTokenHours: Number(line.cacheStorageTokenHoursPerMonth),
        }
      : {})
    return { line, model, plan, cacheInputsProvided, issue: null }
  } catch (error) {
    return {
      line,
      model,
      plan: null,
      cacheInputsProvided: false,
      issue: error instanceof Error ? error.message : 'This workload cannot be estimated with the current catalog.',
    }
  }
}

/** @param {{ lines: import('../lib/workloadStorage.js').WorkloadLine[] }} props */
export function CostResults({ lines }) {
  const results = lines.map(evaluateWorkload)
  const complete = results.flatMap((result) => result.plan ? [result.plan] : [])
  const allComplete = complete.length === lines.length
  const totals = complete.reduce((sum, plan) => ({
    current: sum.current + plan.current.cost,
    projected: sum.projected + plan.committed.cost,
  }), { current: 0, projected: 0 })
  const saved = totals.current - totals.projected
  const savedPercent = totals.current > 0 ? saved / totals.current : 0

  return (
    <section id="cost-estimates" aria-labelledby="cost-estimates-title" className="mt-12 scroll-mt-6">
      <div className="mb-5">
        <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-[#718075]">02 / Cost estimate</div>
        <h2 id="cost-estimates-title" className="text-xl font-semibold tracking-[-0.03em] text-[#24352a] sm:text-2xl">
          Monthly cost outlook
        </h2>
        <p className="mt-1.5 max-w-3xl text-sm leading-6 text-[#748177]">
          Estimates use sourced token prices and your workload inputs. Routing assumes half of eligible traffic can use a small model; cache savings require your hit-rate and write-volume assumptions.
        </p>
      </div>

      {allComplete ? (
        <div className="mb-5 grid gap-3 sm:grid-cols-3">
          <SummaryCard label="Current monthly cost" value={formatMoney(totals.current)} />
          <SummaryCard label="Projected after selected levers" value={formatMoney(totals.projected)} featured />
          <SummaryCard label="Estimated difference" value={`${formatMoney(saved)} (${formatPercent(savedPercent)})`} />
        </div>
      ) : (
        <p className="mb-5 rounded-xl border border-[#e3e9e3] bg-white px-4 py-3 text-sm text-[#68766b]" role="status">
          Complete each workload line to see an all-workload monthly total. Complete lines below show their own estimates.
        </p>
      )}

      <div className="space-y-4">
        {results.map((result, index) => (
          <article key={result.line.id} className="rounded-2xl border border-[#e3e9e3] bg-white p-4 shadow-[0_8px_24px_rgba(30,52,38,0.035)] sm:p-6">
            <div className="flex flex-col gap-2 border-b border-[#edf1ed] pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="font-semibold text-[#24352b]">Workload {index + 1}</h3>
                {result.model && <p className="mt-1 break-all text-xs text-[#758379]">{result.model.name} · {result.model.id}</p>}
              </div>
              {result.model && (
                <a
                  href={result.model.pricingSourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-medium text-[#346848] underline decoration-[#acc4af] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55896a]"
                >
                  Price checked {result.model.pricingCheckedOn} ↗
                </a>
              )}
            </div>

            {result.issue || !result.plan ? (
              <p className="mt-4 text-sm leading-6 text-[#68766b]">{result.issue}</p>
            ) : (
              <>
                <dl className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
                  <CostRow label="Current model" value={result.plan.current.cost} />
                  <CostRow
                    label={`Quality tier model · ${result.plan.downgrade.model.name}`}
                    value={result.plan.downgrade.cost}
                  />
                  <CostRow
                    label={result.plan.routing.model
                      ? `After 50% routing · ${result.plan.routing.model.name}`
                      : 'After routing · no eligible split'}
                    value={result.plan.routing.cost}
                  />
                  <CostRow
                    label="After caching"
                    value={result.plan.caching.cost}
                    note={!result.cacheInputsProvided
                      ? 'Add cache hit rate, write tokens, and storage token-hours to include this lever.'
                      : result.plan.caching.applied
                        ? 'Uses your hit rate and write-token estimate.'
                        : 'No complete cache rates are published for this model.'}
                  />
                  <CostRow
                    label="After batch"
                    value={result.plan.batch.cost}
                    note={result.plan.batch.multiplier === null
                      ? 'No verified batch rate; no batch savings applied.'
                      : `${result.line.batchableRequestsPercent}% of requests at the sourced batch rate.`}
                  />
                  <CostRow
                    label={`After ${result.plan.committed.discountPercent}% Meterline capacity assumption`}
                    value={result.plan.committed.cost}
                    featured
                  />
                </dl>
                <p className="mt-4 border-t border-[#edf1ed] pt-3 text-xs leading-5 text-[#758379]">
                  {result.plan.routing.model
                    ? `Routing assumption: ${formatPercent(result.plan.routing.routedShare)} of requests move to ${result.plan.routing.model.name}; the rest stay on ${result.plan.routing.primaryModel.name}. `
                    : 'No traffic routing was applied. '}
                  This is a deterministic estimate, not a measured quality or savings guarantee.
                </p>
              </>
            )}
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs leading-5 text-[#758379]">
        Prices exclude provider-specific tool charges, taxes, and regional or priority-service premiums. The Meterline capacity discount is a configured scenario assumption, not a provider quote.
      </p>
    </section>
  )
}

/** @param {{ label: string, value: string, featured?: boolean }} props */
function SummaryCard({ label, value, featured = false }) {
  return (
    <div className={`rounded-2xl border p-4 ${featured ? 'border-[#b9d0bc] bg-[#edf5ed]' : 'border-[#e3e9e3] bg-white'}`}>
      <p className="text-xs font-medium text-[#6f7d72]">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#24352a]">{value}</p>
    </div>
  )
}

/** @param {{ label: string, value: number, note?: string, featured?: boolean }} props */
function CostRow({ label, value, note, featured = false }) {
  return (
    <div className={`rounded-xl p-3 ${featured ? 'bg-[#edf5ed]' : 'bg-[#f8faf7]'}`}>
      <dt className="text-xs font-medium leading-5 text-[#6f7d72]">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums text-[#24352a]">{formatMoney(value)}</dd>
      {note && <p className="mt-1 text-[11px] leading-4 text-[#758379]">{note}</p>}
    </div>
  )
}
