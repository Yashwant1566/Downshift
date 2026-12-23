/**
 * Sourced per-token prices and vendor-described task tiers.
 * Prices are USD per 1,000,000 tokens and were checked on 2026-12-23.
 * TODO entries intentionally have no price and are excluded from estimates.
 */

export const PRICING_CHECKED_ON = '2026-12-23'

export const TASK_TYPES = Object.freeze([
  'chat',
  'classification_extraction',
  'summarization',
  'code_generation',
  'rag_qa',
  'agentic_multi_step',
])

/** @typedef {'frontier' | 'mid' | 'small'} ModelTier */

/**
 * @typedef {object} ModelPrice
 * @property {number} inputPerMillion
 * @property {number} outputPerMillion
 * @property {number | null} cachedInputPerMillion
 * @property {number | null} cacheWritePerMillion
 * @property {number | null} cacheStoragePerMillionTokenHour
 * @property {number | null} batchMultiplier
 */

/**
 * @typedef {object} ModelRecord
 * @property {string} id
 * @property {string} provider
 * @property {string} name
 * @property {'active' | 'todo'} status
 * @property {ModelTier | null} tier
 * @property {Record<string, {tier: ModelTier, sourceUrl: string}>} taskTiers
 * @property {ModelPrice | null} prices
 * @property {number | null} maxPricedInputTokens
 * @property {string} pricingSourceUrl
 * @property {string} pricingCheckedOn
 * @property {string} tierSourceUrl
 * @property {string} [todo]
 */

const ALL_TASKS = TASK_TYPES
const ROUTINE_TASKS = ['chat', 'classification_extraction', 'summarization']

/** @param {ModelTier} tier @param {string} sourceUrl @param {readonly string[]} [tasks] */
function makeTaskTiers(tier, sourceUrl, tasks = ALL_TASKS) {
  return Object.fromEntries(tasks.map((task) => [task, { tier, sourceUrl }]))
}

/** @type {ReadonlyArray<Omit<ModelRecord, 'pricingCheckedOn'>>} */
const MODEL_RECORDS = Object.freeze([
  {
    id: 'gpt-6.3-astra', provider: 'openai', name: 'GPT-6.3 Astra', status: 'active', tier: 'frontier',
    taskTiers: makeTaskTiers('frontier', 'https://developers.openai.com/api/docs/models/gpt-6.3-astra'),
    prices: { inputPerMillion: 8, outputPerMillion: 40, cachedInputPerMillion: 0.4, cacheWritePerMillion: 10, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 272000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    tierSourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6.3-astra',
  },
  {
    id: 'gpt-6.2-sol', provider: 'openai', name: 'GPT-6.2 Sol', status: 'active', tier: 'mid',
    taskTiers: makeTaskTiers('mid', 'https://developers.openai.com/api/docs/models/gpt-6.2-sol'),
    prices: { inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1, cacheWritePerMillion: 2.5, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 272000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    tierSourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6.2-sol',
  },
  {
    id: 'gpt-6-luna', provider: 'openai', name: 'GPT-6 Luna', status: 'active', tier: 'small',
    taskTiers: makeTaskTiers('small', 'https://developers.openai.com/api/docs/models/gpt-6-luna', ROUTINE_TASKS),
    prices: { inputPerMillion: 0.1, outputPerMillion: 0.5, cachedInputPerMillion: 0.01, cacheWritePerMillion: 0.125, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 272000,
    pricingSourceUrl: 'https://developers.openai.com/api/docs/pricing',
    tierSourceUrl: 'https://developers.openai.com/api/docs/models/gpt-6-luna',
  },

  {
    id: 'claude-fable-5-2', provider: 'anthropic', name: 'Claude Fable 5.2', status: 'active', tier: 'frontier',
    taskTiers: makeTaskTiers('frontier', 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model'),
    prices: { inputPerMillion: 8, outputPerMillion: 40, cachedInputPerMillion: 0.2, cacheWritePerMillion: 10, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 100000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    tierSourceUrl: 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',
  },
  {
    id: 'claude-sonnet-5-6', provider: 'anthropic', name: 'Claude Sonnet 5.6', status: 'active', tier: 'mid',
    taskTiers: makeTaskTiers('mid', 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model'),
    prices: { inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.1, cacheWritePerMillion: 2.5, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 100000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    tierSourceUrl: 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',
  },
  {
    id: 'claude-haiku-5-5', provider: 'anthropic', name: 'Claude Haiku 5.5', status: 'active', tier: 'small',
    taskTiers: makeTaskTiers('small', 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model', ROUTINE_TASKS),
    prices: { inputPerMillion: 0.1, outputPerMillion: 0.5, cachedInputPerMillion: 0.01, cacheWritePerMillion: 0.125, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 100000,
    pricingSourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing',
    tierSourceUrl: 'https://platform.claude.com/docs/en/about-claude/models/choosing-a-model',
  },

  {
    id: 'gemini-4-carbon', provider: 'google', name: 'Gemini 4 Carbon', status: 'active', tier: 'frontier',
    taskTiers: makeTaskTiers('frontier', 'https://aistudio.google.com/docs/pricing#gemini-4-carbon'),
    prices: { inputPerMillion: 4, outputPerMillion: 20, cachedInputPerMillion: 0.2, cacheWritePerMillion: 4, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://aistudio.google.com/docs/pricing',
    tierSourceUrl: 'https://aistudio.google.com/docs/pricing#gemini-4-carbon',
  },
  {
    id: 'gemini-4-hydrogen', provider: 'google', name: 'Gemini 4 Hydrogen', status: 'active', tier: 'mid',
    taskTiers: makeTaskTiers('mid', 'https://aistudio.google.com/docs/pricing#gemini-4-hydrogen'),
    prices: { inputPerMillion: 1.5, outputPerMillion: 7.5, cachedInputPerMillion: 0.075, cacheWritePerMillion: 1.5, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://aistudio.google.com/docs/pricing',
    tierSourceUrl: 'https://aistudio.google.com/docs/pricing#gemini-4-hydrogen',
  },
  {
    id: 'gemini-3.5-flash-lite', provider: 'google', name: 'Gemini 3.5 Flash-Lite', status: 'active', tier: 'small',
    taskTiers: makeTaskTiers('small', 'https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite', ROUTINE_TASKS),
    prices: { inputPerMillion: 0.3, outputPerMillion: 2.5, cachedInputPerMillion: 0.03, cacheWritePerMillion: 0.3, cacheStoragePerMillionTokenHour: 1, batchMultiplier: 0.5 },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://aistudio.google.com/docs/pricing',
    tierSourceUrl: 'https://aistudio.google.com/docs/pricing#gemini-3.5-flash-lite',
  },

  {
    id: 'mistral-large-4-0', provider: 'mistral', name: 'Mistral Large 4', status: 'active', tier: 'frontier',
    taskTiers: makeTaskTiers('frontier', 'https://docs.mistral.ai/models/mistral-large-4-0'),
    prices: { inputPerMillion: 0.7, outputPerMillion: 2.1, cachedInputPerMillion: 0.07, cacheWritePerMillion: 0.7, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    tierSourceUrl: 'https://docs.mistral.ai/models/mistral-large-4-0',
  },
  {
    id: 'mistral-small-2603', provider: 'mistral', name: 'Mistral Small 4', status: 'active', tier: 'mid',
    taskTiers: makeTaskTiers('mid', 'https://docs.mistral.ai/models/mistral-small-4-0-26-03'),
    prices: { inputPerMillion: 0.15, outputPerMillion: 0.6, cachedInputPerMillion: null, cacheWritePerMillion: null, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 256000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    tierSourceUrl: 'https://docs.mistral.ai/resources/release-notes/2026-03-16-mistral-small-4-release',
  },
  {
    id: 'ministral-3b-latest', provider: 'mistral', name: 'Ministral 3 (3B)', status: 'active', tier: 'small',
    taskTiers: makeTaskTiers('small', 'https://docs.mistral.ai/models/ministral-3-3b-25-12', ROUTINE_TASKS),
    prices: { inputPerMillion: 0.1, outputPerMillion: 0.1, cachedInputPerMillion: null, cacheWritePerMillion: null, cacheStoragePerMillionTokenHour: null, batchMultiplier: 0.5 },
    maxPricedInputTokens: 256000,
    pricingSourceUrl: 'https://docs.mistral.ai/inference/pricing',
    tierSourceUrl: 'https://docs.mistral.ai/models/ministral-3',
  },

  {
    id: 'deepseek-v4-pro', provider: 'deepseek', name: 'DeepSeek V4 Pro', status: 'active', tier: 'frontier',
    taskTiers: makeTaskTiers('frontier', 'https://api-docs.deepseek.com/quick_start/pricing/'),
    prices: { inputPerMillion: 1.32, outputPerMillion: 3.96, cachedInputPerMillion: 0.044, cacheWritePerMillion: 1.32, cacheStoragePerMillionTokenHour: null, batchMultiplier: null },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    tierSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
  },
  {
    id: 'deepseek-flash', provider: 'deepseek', name: 'DeepSeek V4.1 Flash', status: 'active', tier: 'mid',
    taskTiers: makeTaskTiers('mid', 'https://api-docs.deepseek.com/quick_start/pricing/'),
    prices: { inputPerMillion: 0.3, outputPerMillion: 1.2, cachedInputPerMillion: 0.006, cacheWritePerMillion: 0.3, cacheStoragePerMillionTokenHour: null, batchMultiplier: null },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    tierSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
  },
  {
    id: 'deepseek-small-todo', provider: 'deepseek', name: 'DeepSeek small-tier model (TODO)', status: 'todo', tier: null,
    taskTiers: {}, prices: null, maxPricedInputTokens: null,
    pricingSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    tierSourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing/',
    todo: 'DeepSeek official API pricing lists only V4 Pro and V4.1 Flash; no third current API model was listed on 2026-12-23.',
  },

  {
    id: 'moonshotai/Kimi-K3.1-Pro', provider: 'together', name: 'Kimi K3.1 Pro (Together AI)', status: 'active', tier: 'frontier',
    taskTiers: makeTaskTiers('frontier', 'https://docs.together.ai/docs/inference/recommended-models'),
    prices: { inputPerMillion: 2, outputPerMillion: 10, cachedInputPerMillion: 0.2, cacheWritePerMillion: 2, cacheStoragePerMillionTokenHour: null, batchMultiplier: null },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://docs.together.ai/docs/serverless/models',
    tierSourceUrl: 'https://docs.together.ai/docs/inference/recommended-models',
  },
  {
    id: 'deepseek-ai/DeepSeek-V4.1-Flash-1017', provider: 'together', name: 'DeepSeek V4.1 Flash 1017 (Together AI)', status: 'active', tier: 'mid',
    taskTiers: makeTaskTiers('mid', 'https://docs.together.ai/docs/inference/recommended-models'),
    prices: { inputPerMillion: 0.3, outputPerMillion: 1.2, cachedInputPerMillion: 0.006, cacheWritePerMillion: 0.3, cacheStoragePerMillionTokenHour: null, batchMultiplier: null },
    maxPricedInputTokens: 1000000,
    pricingSourceUrl: 'https://docs.together.ai/docs/serverless/models',
    tierSourceUrl: 'https://docs.together.ai/docs/inference/recommended-models',
  },
  {
    id: 'Qwen/Qwen3.5-9B', provider: 'together', name: 'Qwen3.5 9B (Together AI)', status: 'active', tier: 'small',
    taskTiers: makeTaskTiers('small', 'https://docs.together.ai/docs/inference/recommended-models', ROUTINE_TASKS),
    prices: { inputPerMillion: 0.17, outputPerMillion: 0.25, cachedInputPerMillion: null, cacheWritePerMillion: null, cacheStoragePerMillionTokenHour: null, batchMultiplier: null },
    maxPricedInputTokens: 262144,
    pricingSourceUrl: 'https://docs.together.ai/docs/serverless/models',
    tierSourceUrl: 'https://docs.together.ai/docs/inference/recommended-models',
  },
])

/** @type {ReadonlyArray<ModelRecord>} */
export const MODEL_CATALOG = Object.freeze(
  MODEL_RECORDS.map((model) => ({ ...model, pricingCheckedOn: PRICING_CHECKED_ON })),
)

/** @param {string} id */
export function getModelById(id) {
  const model = MODEL_CATALOG.find((entry) => entry.id === id && entry.status === 'active')
  if (!model) throw new Error(`No active priced model found for ${id}`)
  return model
}
