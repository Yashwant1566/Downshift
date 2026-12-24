import { calculateOptimizationPlan } from '../../../shared/cost-engine.js'
import { MODEL_CATALOG } from '../../../shared/model-catalog.js'
import { PRODUCT_CONFIG } from '../../../shared/product-config.js'

/** @typedef {import('./workloadStorage.js').WorkloadLine} WorkloadLine */
/** @typedef {ReturnType<typeof calculateOptimizationPlan>} Plan */

/** @type {Record<string,string>} */
export const providers = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Gemini',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  together: 'Together AI',
}
/** @type {Record<string,string>} */
export const tasks = {
  chat: 'Chat',
  classification_extraction: 'Classification / extraction',
  summarization: 'Summarization',
  code_generation: 'Code generation',
  rag_qa: 'RAG / Q&A',
  agentic_multi_step: 'Agentic / multi-step',
}
/** @type {Record<string,string>} */
export const qualities = {
  frontier: 'Must stay frontier',
  good_enough: 'Good enough is fine',
  cheapest_that_works: 'Cheapest that works',
}

export const pricedModels = MODEL_CATALOG.filter(model => model.status === 'active' && model.prices)

/** Illustrative inputs only. The example never enters draft storage.
 * @type {WorkloadLine} */
export const example = {
  id: 'example',
  provider: 'google',
  model: 'gemini-4-carbon',
  taskType: 'summarization',
  qualityRequirement: 'good_enough',
  requestsPerMonth: '500000',
  inputTokensPerRequest: '2000',
  outputTokensPerRequest: '400',
  repeatedPrefixPercent: '50',
  cacheHitRatePercent: '80',
  cacheWriteTokensPerMonth: '100000000',
  cacheStorageTokenHoursPerMonth: '39000000',
  batchableRequestsPercent: '50',
}

/** @param {WorkloadLine} line
 * @returns {{line: WorkloadLine, plan: Plan | null, issue: string | null}} */
export function evaluateWorkload(line) {
  const invalid = (/** @type {string} */ issue) => ({ line, plan: null, issue })
  const model = pricedModels.find(item => item.provider === line.provider && item.id === line.model.trim())
  if (!model) return invalid(line.model ? 'Choose a model with a verified price.' : 'Choose a provider and model.')
  if (!Object.hasOwn(tasks, line.taskType) || !Object.hasOwn(qualities, line.qualityRequirement)) {
    return invalid('Choose the task type and quality requirement.')
  }

  const usage = [line.requestsPerMonth, line.inputTokensPerRequest, line.outputTokensPerRequest]
  const cache = [line.cacheHitRatePercent, line.cacheWriteTokensPerMonth, line.cacheStorageTokenHoursPerMonth]
  if (usage.some(value => !value.trim())) return invalid('Enter monthly requests and both token counts.')
  if ([...usage, ...cache].some(value => !Number.isFinite(Number(value)) || Number(value) < 0)) {
    return invalid('Use non-negative numbers for usage and caching.')
  }
  if (cache.some(value => value.trim()) && !cache.every(value => value.trim())) {
    return invalid('Complete all three cache estimates or clear them to skip caching.')
  }

  try {
    const plan = calculateOptimizationPlan({ ...line, model: model.id }, MODEL_CATALOG,
      line.cacheHitRatePercent.trim() ? {
        cacheHitRate: Number(line.cacheHitRatePercent) / 100,
        cacheWriteTokensPerMonth: Number(line.cacheWriteTokensPerMonth),
        cacheStorageTokenHours: Number(line.cacheStorageTokenHoursPerMonth),
      } : {},
    )
    if (!Number.isFinite(plan.committed.cost)) return invalid('Usage exceeds the supported numeric range.')
    return { line, plan, issue: null }
  } catch (error) {
    return invalid(error instanceof Error ? error.message : 'Cannot estimate this workload.')
  }
}

/** @type {[keyof Plan, string][]} */
const stages = [
  ['current', 'Current cost'],
  ['downgrade', 'Downgrade'],
  ['routing', 'Routing'],
  ['caching', 'Caching'],
  ['batch', 'Batch'],
  ['committed', PRODUCT_CONFIG.brandName],
]

/** Sum the engine's successive balances first. Each change belongs to exactly one step.
 * @param {Plan[]} plans */
export function stackRows(plans) {
  const totals = stages.map(([key]) => plans.reduce((sum, plan) => sum + plan[key].cost, 0))
  return stages.map(([key, label], index) => ({
    key, label, total: totals[index], change: index ? totals[index] - totals[index - 1] : 0,
  }))
}

/** @typedef {ReturnType<typeof stackRows>} Rows */
const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 })
const precise = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 })
/** @param {number} value */
export function money(value) {
  if (value !== 0 && Math.abs(value) < 0.00005) return value < 0 ? '−<$0.0001' : '<$0.0001'
  return (Math.abs(value) < 1 && value !== 0 ? precise : usd).format(value).replace('-', '−')
}

/** @param {number} change */
export function signed(change) {
  return (change > 0 ? '+' : '') + money(change)
}

/** @param {number} start @param {number} end */
export function percentChange(start, end) {
  if (!start) return null
  return ((end - start) / start).toLocaleString('en-US', { style: 'percent', maximumFractionDigits: 1 })
}
