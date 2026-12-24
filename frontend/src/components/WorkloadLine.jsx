/** @typedef {import('../lib/workloadStorage.js').WorkloadLine} WorkloadLine */
/** @typedef {Exclude<keyof WorkloadLine, 'id'>} WorkloadField */
/** @typedef {(id: string, field: WorkloadField, value: string) => void} UpdateWorkloadLine */
import { MODEL_CATALOG } from '../../../shared/model-catalog.js'

const PROVIDERS = [
  ['openai', 'OpenAI'],
  ['anthropic', 'Anthropic'],
  ['google', 'Google Gemini'],
  ['mistral', 'Mistral'],
  ['deepseek', 'DeepSeek'],
  ['groq', 'Groq · hosted open-weight'],
  ['together', 'Together AI · hosted open-weight'],
]

const TASK_TYPES = [
  ['chat', 'Chat'],
  ['classification_extraction', 'Classification / extraction'],
  ['summarization', 'Summarisation'],
  ['code_generation', 'Code generation'],
  ['rag_qa', 'RAG / Q&A'],
  ['agentic_multi_step', 'Agentic / multi-step'],
]

const QUALITY_REQUIREMENTS = [
  ['frontier', 'Must stay frontier'],
  ['good_enough', 'Good enough is fine'],
  ['cheapest_that_works', 'Cheapest that works'],
]

const fieldClassName =
  'mt-1.5 min-h-11 w-full rounded-xl border border-[#dce4dc] bg-white px-3.5 py-2.5 text-sm text-[#17251f] shadow-sm transition placeholder:text-[#8b978f] hover:border-[#b8c8bc] focus:border-[#55896a] focus:outline-none focus:ring-4 focus:ring-[#e4f0e6]'

/**
 * @param {{ line: WorkloadLine, index: number, count: number, onUpdate: UpdateWorkloadLine, onRemove: (id: string) => void }} props
 */
export function WorkloadLine({ line, index, count, onUpdate, onRemove }) {
  /** @param {string} name */
  const fieldId = (name) => `workload-${line.id}-${name}`
  const modelListId = fieldId('known-models')
  const knownModels = MODEL_CATALOG.filter(
    (model) => model.status === 'active' && model.provider === line.provider,
  )

  return (
    <fieldset className="rounded-2xl border border-[#e3e9e3] bg-white p-4 shadow-[0_8px_24px_rgba(30,52,38,0.035)] sm:p-6">
      <legend className="sr-only">Workload {index + 1}</legend>
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#edf1ed] pb-4">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-xl bg-[#edf5ed] text-xs font-bold tabular-nums text-[#346848]">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-[#24352b]">Workload line</h3>
            <p className="mt-0.5 text-xs text-[#758379]">One model and task</p>
          </div>
        </div>
        {count > 1 && (
          <button
            type="button"
            onClick={() => onRemove(line.id)}
            aria-label={`Remove workload ${index + 1}`}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#7c4943] transition hover:bg-[#fbf0ee] hover:text-[#713b35] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8e5147]"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 fill-none stroke-current stroke-[1.6]">
              <path d="M3 4.5h10M6 4.5V3h4v1.5m1.5 0-.5 8h-6l-.5-8M6.5 7v3.5m3-3.5v3.5" />
            </svg>
            <span className="hidden sm:inline">Remove</span>
          </button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[#34453a]">
          Current provider
          <select
            id={fieldId('provider')}
            value={line.provider}
            onChange={(event) => onUpdate(line.id, 'provider', event.target.value)}
            className={fieldClassName}
          >
            <option value="">Choose a provider</option>
            {PROVIDERS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-[#34453a]">
          Current model ID
          <input
            id={fieldId('model')}
            type="text"
            value={line.model}
            onChange={(event) => onUpdate(line.id, 'model', event.target.value)}
            placeholder="Choose or enter a model ID"
            autoComplete="off"
            list={modelListId}
            className={fieldClassName}
          />
          <datalist id={modelListId}>
            {knownModels.map((model) => (
              <option key={model.id} value={model.id}>{model.name}</option>
            ))}
          </datalist>
        </label>
      </div>

      <p className="mt-2 text-xs leading-5 text-[#758379]">
        Choose a suggested API model ID or enter your exact ID. Estimates are available only when it matches a sourced catalog entry.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium text-[#34453a]">
          Task type
          <select
            id={fieldId('taskType')}
            value={line.taskType}
            onChange={(event) => onUpdate(line.id, 'taskType', event.target.value)}
            className={fieldClassName}
          >
            <option value="">Choose the main task</option>
            {TASK_TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium text-[#34453a]">
          Quality requirement
          <select
            id={fieldId('qualityRequirement')}
            value={line.qualityRequirement}
            onChange={(event) => onUpdate(line.id, 'qualityRequirement', event.target.value)}
            className={fieldClassName}
          >
            <option value="">Choose a quality bar</option>
            {QUALITY_REQUIREMENTS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-6 border-t border-[#edf1ed] pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#6f7e73]">
          Monthly volume
        </h4>
        <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-sm font-medium text-[#34453a]">
            Requests per month
            <input
              id={fieldId('requestsPerMonth')}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={line.requestsPerMonth}
              onChange={(event) => onUpdate(line.id, 'requestsPerMonth', event.target.value)}
              className={fieldClassName}
            />
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Average input tokens / request
            <input
              id={fieldId('inputTokensPerRequest')}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={line.inputTokensPerRequest}
              onChange={(event) => onUpdate(line.id, 'inputTokensPerRequest', event.target.value)}
              className={fieldClassName}
            />
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Average output tokens / request
            <input
              id={fieldId('outputTokensPerRequest')}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={line.outputTokensPerRequest}
              onChange={(event) => onUpdate(line.id, 'outputTokensPerRequest', event.target.value)}
              className={fieldClassName}
            />
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Repeated input prefix
            <div className="relative">
              <input
                id={fieldId('repeatedPrefixPercent')}
                type="number"
                min="0"
                max="100"
                step="1"
                inputMode="numeric"
                value={line.repeatedPrefixPercent}
                onChange={(event) => onUpdate(line.id, 'repeatedPrefixPercent', event.target.value)}
                aria-describedby={fieldId('repeatedPrefixHelp')}
                className={`${fieldClassName} pr-10`}
              />
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#7c897f]">%</span>
            </div>
            <span id={fieldId('repeatedPrefixHelp')} className="mt-1 block text-xs font-normal leading-5 text-[#758379]">
              Share of input that repeats, such as a system prompt.
            </span>
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Requests that can wait 24 hours
            <div className="relative">
              <input
                id={fieldId('batchableRequestsPercent')}
                type="number"
                min="0"
                max="100"
                step="1"
                inputMode="numeric"
                value={line.batchableRequestsPercent}
                onChange={(event) => onUpdate(line.id, 'batchableRequestsPercent', event.target.value)}
                aria-describedby={fieldId('batchableHelp')}
                className={`${fieldClassName} pr-10`}
              />
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#7c897f]">%</span>
            </div>
            <span id={fieldId('batchableHelp')} className="mt-1 block text-xs font-normal leading-5 text-[#758379]">
              Portion of requests that are not time-sensitive.
            </span>
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Cache hit rate assumption
            <div className="relative">
              <input
                id={fieldId('cacheHitRatePercent')}
                type="number"
                min="0"
                max="100"
                step="1"
                inputMode="numeric"
                value={line.cacheHitRatePercent}
                onChange={(event) => onUpdate(line.id, 'cacheHitRatePercent', event.target.value)}
                aria-describedby={fieldId('cacheHitHelp')}
                className={`${fieldClassName} pr-10`}
              />
              <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-[#7c897f]">%</span>
            </div>
            <span id={fieldId('cacheHitHelp')} className="mt-1 block text-xs font-normal leading-5 text-[#758379]">
              Estimate of repeated-prefix input served from cache. Leave blank to skip cache savings.
            </span>
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Cache write tokens / month
            <input
              id={fieldId('cacheWriteTokensPerMonth')}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={line.cacheWriteTokensPerMonth}
              onChange={(event) => onUpdate(line.id, 'cacheWriteTokensPerMonth', event.target.value)}
              aria-describedby={fieldId('cacheWriteHelp')}
              className={fieldClassName}
            />
            <span id={fieldId('cacheWriteHelp')} className="mt-1 block text-xs font-normal leading-5 text-[#758379]">
              Monthly tokens written into prompt cache. Enter 0 if there are no billed writes.
            </span>
          </label>
          <label className="block text-sm font-medium text-[#34453a]">
            Cache storage token-hours / month
            <input
              id={fieldId('cacheStorageTokenHoursPerMonth')}
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={line.cacheStorageTokenHoursPerMonth}
              onChange={(event) => onUpdate(line.id, 'cacheStorageTokenHoursPerMonth', event.target.value)}
              aria-describedby={fieldId('cacheStorageHelp')}
              className={fieldClassName}
            />
            <span id={fieldId('cacheStorageHelp')} className="mt-1 block text-xs font-normal leading-5 text-[#758379]">
              Cached tokens multiplied by hours stored. Enter 0 if the provider does not charge storage.
            </span>
          </label>
        </div>
      </div>
    </fieldset>
  )
}
