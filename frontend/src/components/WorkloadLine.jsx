import { ChevronDown, Layers, Trash2 } from 'lucide-react'
import { money, pricedModels, providers, qualities, tasks } from '../lib/estimates.js'

/** @typedef {import('../lib/workloadStorage.js').WorkloadLine} Line */
/** @typedef {ReturnType<typeof import('../lib/estimates.js').evaluateWorkload>} Evaluation */

/** @param {{result: Evaluation, index: number, removable: boolean, showIssues: boolean,
 * onUpdate: (patch: Partial<Line>) => void, onRemove: () => void }} props */
export function WorkloadLine({ result, index, removable, showIssues, onUpdate, onRemove }) {
  const { line, plan, issue } = result
  const models = pricedModels.filter(model => model.provider === line.provider)
  const options = Object.fromEntries(models.map(model => [model.id, model.name]))
  const hasCache = !!(line.cacheHitRatePercent || line.cacheWriteTokensPerMonth || line.cacheStorageTokenHoursPerMonth)

  /** @param {keyof Line} key @param {string} label @param {Record<string,string>} choices */
  function select(key, label, choices) {
    const value = line[key].trim()
    return (
      <label className="field">{label}
        <select required value={value} disabled={key === 'model' && !line.provider}
          onChange={event => onUpdate(key === 'provider'
            ? { provider: event.target.value, model: '' }
            : { [key]: event.target.value })}>
          <option value="">Choose {key === 'qualityRequirement' ? 'quality' : 'a ' + label.toLowerCase()}</option>
          {value && !Object.hasOwn(choices, value) && <option value={value}>{value} (unavailable)</option>}
          {Object.entries(choices).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </label>
    )
  }

  /** @param {keyof Line} key @param {string} label @param {boolean} [required] */
  function number(key, label, required = false) {
    const percent = key.endsWith('Percent')
    return (
      <label className="field">{label}
        <input type="number" min="0" step="any" max={percent ? 100 : undefined}
          inputMode={percent ? 'decimal' : 'numeric'} required={required}
          value={line[key]} placeholder={percent ? '0–100' : 'Enter count'}
          onChange={event => onUpdate({ [key]: event.target.value })} />
      </label>
    )
  }

  const hasBasics = line.provider && line.model && line.taskType && line.qualityRequirement &&
    line.requestsPerMonth && line.inputTokensPerRequest && line.outputTokensPerRequest
  return (
    <fieldset id={`layer-${index}`} className="workload panel" tabIndex={-1}>
      <legend className="sr-only">Workload {index + 1}</legend>
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-line pb-4">
        <h2 className="flex items-center gap-2 text-xl">
          <Layers className="text-cobalt" size={20} /> Layer {String(index + 1).padStart(2, '0')}
        </h2>
        <div className="flex min-w-0 items-center gap-2">
          {plan && <span className="wrap-anywhere text-sm font-semibold">{money(plan.current.cost)} / mo</span>}
          {removable && <button type="button" className="tool" onClick={onRemove}
            aria-label={`Remove workload ${index + 1}`}><Trash2 size={17} /></button>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {select('provider', 'Provider', providers)}
        {select('model', 'Model', options)}
        {select('taskType', 'Task type', tasks)}
        {select('qualityRequirement', 'Quality requirement', qualities)}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">
        {number('requestsPerMonth', 'Requests / month', true)}
        {number('inputTokensPerRequest', 'Input tokens / request', true)}
        {number('outputTokensPerRequest', 'Output tokens / request', true)}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {number('repeatedPrefixPercent', 'Repeated input prefix (%)')}
        {number('batchableRequestsPercent', 'Batchable requests (%)')}
      </div>
      <details className="mt-5 border-t border-line pt-2" open={hasCache || undefined}>
        <summary className="flex min-h-11 items-center gap-2 text-sm font-semibold">
          <ChevronDown size={17} />Cache estimates <span className="font-normal text-muted">Optional</span>
        </summary>
        <p className="mb-4 text-sm text-muted">Fill in all three to include caching. Enter zero if writes or storage are unused.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          {number('cacheHitRatePercent', 'Cache hit rate (%)')}
          {number('cacheWriteTokensPerMonth', 'Write tokens / month')}
          {number('cacheStorageTokenHoursPerMonth', 'Token-hours / month')}
        </div>
      </details>
      {issue && (showIssues || hasBasics || (line.model && !options[line.model.trim()])) &&
        <p role="alert" className="mt-3 rounded-lg border-l-4 border-amber bg-mist p-3 text-sm">{issue}</p>}
    </fieldset>
  )
}
