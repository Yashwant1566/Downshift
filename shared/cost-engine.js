import { PRODUCT_CONFIG } from './product-config.js'

const MILLION = 1_000_000
const TIER_SCORE = Object.freeze({ small: 1, mid: 2, frontier: 3 })
export const ROUTING_SPLIT = 0.5

/** @typedef {import('./model-catalog.js').ModelRecord} ModelRecord */

/**
 * @typedef {object} Workload
 * @property {number | string} requestsPerMonth
 * @property {number | string} inputTokensPerRequest
 * @property {number | string} outputTokensPerRequest
 * @property {number | string} [repeatedPrefixPercent]
 * @property {number | string} [batchableRequestsPercent]
 * @property {string} [taskType]
 * @property {string} [qualityRequirement]
 * @property {string} [provider]
 * @property {string} [model]
 */

/** @param {number | string | undefined} value @param {string} field */
function numeric(value, field) {
  const number = Number(value ?? 0)
  if (!Number.isFinite(number) || number < 0) throw new RangeError(`${field} must be a non-negative number`)
  return number
}

/** @param {number | string | undefined} value @param {string} field */
function percent(value, field) {
  const number = numeric(value, field)
  if (number > 100) throw new RangeError(`${field} must be between 0 and 100`)
  return number / 100
}

/** @param {Workload} workload @param {number} [requestShare] */
function tokenVolumes(workload, requestShare = 1) {
  const requestCount = numeric(workload.requestsPerMonth, 'requestsPerMonth') * requestShare
  return {
    inputTokens: requestCount * numeric(workload.inputTokensPerRequest, 'inputTokensPerRequest'),
    outputTokens: requestCount * numeric(workload.outputTokensPerRequest, 'outputTokensPerRequest'),
    repeatedPrefixShare: percent(workload.repeatedPrefixPercent, 'repeatedPrefixPercent'),
  }
}

/** @param {ModelRecord} model @returns {NonNullable<ModelRecord['prices']>} */
function assertPricedModel(model) {
  if (model.status !== 'active' || !model.prices) throw new Error(`Model ${model.id} has no verified price data`)
  return model.prices
}

/** @param {Workload} workload @param {ModelRecord} model @param {number} [requestShare] */
export function calculateCurrentCost(workload, model, requestShare = 1) {
  const prices = assertPricedModel(model)
  if (requestShare < 0 || requestShare > 1) throw new RangeError('requestShare must be between 0 and 1')
  const volume = tokenVolumes(workload, requestShare)
  const tokensPerRequest = numeric(workload.inputTokensPerRequest, 'inputTokensPerRequest')
  if (model.maxPricedInputTokens !== null && tokensPerRequest > model.maxPricedInputTokens) {
    throw new RangeError(`${model.name} price data only covers up to ${model.maxPricedInputTokens} input tokens per request`)
  }
  return (volume.inputTokens * prices.inputPerMillion + volume.outputTokens * prices.outputPerMillion) / MILLION
}

/**
 * Returns a lower-tier alternative at or above the workload's required tier.
 * Candidates stay within the selected provider so this lever means a model downgrade.
 * @param {Workload} workload
 * @param {ReadonlyArray<ModelRecord>} models
 */
export function recommendDowngrade(workload, models) {
  const current = models.find((model) => model.id === workload.model && model.status === 'active')
  if (!current) throw new Error(`Current model ${workload.model ?? '(missing)'} is not in the priced catalog`)
  const taskType = workload.taskType ?? 'chat'
  const quality = workload.qualityRequirement ?? 'good_enough'
  const minScore = quality === 'frontier' ? 3 : quality === 'good_enough' ? 2 : 1
  const candidates = models.filter((model) => {
    const tier = model.taskTiers[taskType]?.tier
    return model.provider === current.provider && model.status === 'active' && model.prices && tier && TIER_SCORE[tier] >= minScore
  })
  if (!candidates.length) return { model: current, cost: calculateCurrentCost(workload, current), saved: 0 }
  const ranked = candidates
    .map((model) => ({ model, cost: calculateCurrentCost(workload, model) }))
    .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id))
  const selected = ranked[0]
  const currentCost = calculateCurrentCost(workload, current)
  if (selected.cost >= currentCost) return { model: current, cost: currentCost, saved: 0 }
  return { ...selected, saved: currentCost - selected.cost }
}

/**
 * Routes a fixed half of eligible traffic to the cheapest small-tier model from the same provider.
 * Frontier-required workloads never route down. The 50/50 split is a planning assumption.
 * @param {Workload} workload
 * @param {ModelRecord} primaryModel
 * @param {ReadonlyArray<ModelRecord>} models
 */
export function calculateRoutingCost(workload, primaryModel, models) {
  const primaryCost = calculateCurrentCost(workload, primaryModel)
  const taskType = workload.taskType ?? 'chat'
  const canRoute = workload.qualityRequirement !== 'frontier'
  const candidates = canRoute
    ? models.filter((model) => model.provider === primaryModel.provider && model.status === 'active' && model.prices && model.taskTiers[taskType]?.tier === 'small')
    : []
  const routeModel = candidates
    .map((model) => ({ model, cost: calculateCurrentCost(workload, model) }))
    .sort((a, b) => a.cost - b.cost || a.model.id.localeCompare(b.model.id))[0]?.model
  if (!routeModel || routeModel.id === primaryModel.id) {
    return { cost: primaryCost, routedShare: 0, primaryModel, routeModel: null }
  }
  const cost = calculateCurrentCost(workload, primaryModel, 1 - ROUTING_SPLIT) + calculateCurrentCost(workload, routeModel, ROUTING_SPLIT)
  return { cost, routedShare: ROUTING_SPLIT, primaryModel, routeModel }
}

/**
 * Estimates cache-aware token charges. Cache reads are limited to repeated-prefix tokens;
 * cache write tokens and token-hours must be explicit assumptions or usage estimates.
 * @param {Workload} workload
 * @param {ModelRecord} model
 * @param {{cacheHitRate: number, cacheWriteTokensPerMonth: number, cacheStorageTokenHours?: number, requestShare?: number}} options
 */
export function calculateCachingCost(workload, model, options) {
  const prices = assertPricedModel(model)
  if (options.cacheHitRate < 0 || options.cacheHitRate > 1) throw new RangeError('cacheHitRate must be between 0 and 1')
  const requestShare = options.requestShare ?? 1
  const volume = tokenVolumes(workload, requestShare)
  if (
    prices.cachedInputPerMillion === null ||
    (prices.cacheStoragePerMillionTokenHour !== null && options.cacheStorageTokenHours === undefined)
  ) {
    return { cost: calculateCurrentCost(workload, model, requestShare), readTokens: 0, writeTokens: 0, storageCost: 0, applied: false }
  }
  const readTokens = volume.inputTokens * volume.repeatedPrefixShare * options.cacheHitRate
  const writeTokens = numeric(options.cacheWriteTokensPerMonth, 'cacheWriteTokensPerMonth') * requestShare
  if (readTokens + writeTokens > volume.inputTokens) throw new RangeError('cache read and write tokens cannot exceed total input tokens')
  const uncachedTokens = volume.inputTokens - readTokens - writeTokens
  const regularCost = uncachedTokens * prices.inputPerMillion / MILLION
  const readCost = readTokens * prices.cachedInputPerMillion / MILLION
  // Providers without a separate write rate bill the initial/miss write at the ordinary input rate.
  const writePrice = prices.cacheWritePerMillion ?? prices.inputPerMillion
  const writeCost = writeTokens * writePrice / MILLION
  const outputCost = volume.outputTokens * prices.outputPerMillion / MILLION
  const storageTokenHours = numeric(options.cacheStorageTokenHours, 'cacheStorageTokenHours')
  const storageCost = prices.cacheStoragePerMillionTokenHour === null
    ? 0
    : storageTokenHours * prices.cacheStoragePerMillionTokenHour / MILLION
  return { cost: regularCost + readCost + writeCost + outputCost + storageCost, readTokens, writeTokens, storageCost, applied: true }
}

/**
 * Applies one batch discount to the batchable share of a pre-batch dollar total.
 * @param {number} costBeforeBatch
 * @param {number} batchableSharePercent
 * @param {number | null} batchMultiplier
 */
export function calculateBatchCost(costBeforeBatch, batchableSharePercent, batchMultiplier) {
  if (costBeforeBatch < 0) throw new RangeError('costBeforeBatch must be non-negative')
  const share = percent(batchableSharePercent, 'batchableSharePercent')
  if (batchMultiplier === null) return costBeforeBatch
  if (batchMultiplier < 0 || batchMultiplier > 1) throw new RangeError('batchMultiplier must be between 0 and 1')
  return costBeforeBatch * (1 - share * (1 - batchMultiplier))
}

/** @param {number} cost @param {number} [discountPercent] */
export function applyCommittedDiscount(cost, discountPercent = PRODUCT_CONFIG.committedCapacityDiscountPercent) {
  if (cost < 0) throw new RangeError('cost must be non-negative')
  const discount = percent(discountPercent, 'discountPercent')
  return cost * (1 - discount)
}

/**
 * Applies cache calculations to the post-routing model mixture, then batch and the configured
 * Meterline committed-capacity discount once each. Caching options are required for cache savings.
 * @param {Workload} workload
 * @param {ReadonlyArray<ModelRecord>} models
 * @param {{cacheHitRate?: number, cacheWriteTokensPerMonth?: number, cacheStorageTokenHours?: number}} [options]
 */
export function calculateOptimizationPlan(workload, models, options = {}) {
  const current = models.find((model) => model.id === workload.model)
  if (!current) throw new Error(`Current model ${workload.model ?? '(missing)'} is not in the priced catalog`)
  const baseline = calculateCurrentCost(workload, current)
  const downgrade = recommendDowngrade(workload, models)
  const routed = calculateRoutingCost(workload, downgrade.model, models)

  let cachedCost = routed.cost
  let cacheApplied = false
  if (options.cacheHitRate !== undefined && options.cacheWriteTokensPerMonth !== undefined) {
    const primaryShare = 1 - routed.routedShare
    const primaryCache = calculateCachingCost(workload, routed.primaryModel, {
      cacheHitRate: options.cacheHitRate,
      cacheWriteTokensPerMonth: options.cacheWriteTokensPerMonth,
      cacheStorageTokenHours: options.cacheStorageTokenHours,
      requestShare: primaryShare,
    })
    cachedCost = primaryCache.cost
    cacheApplied = primaryCache.applied
    if (routed.routeModel) {
      const routeCache = calculateCachingCost(workload, routed.routeModel, {
        cacheHitRate: options.cacheHitRate,
        cacheWriteTokensPerMonth: options.cacheWriteTokensPerMonth,
        cacheStorageTokenHours: options.cacheStorageTokenHours,
        requestShare: routed.routedShare,
      })
      cachedCost += routeCache.cost
      cacheApplied = cacheApplied || routeCache.applied
    }
  }
  const batchMultiplier = routed.primaryModel.prices?.batchMultiplier ?? null
  const batchCost = calculateBatchCost(cachedCost, numeric(workload.batchableRequestsPercent, 'batchableRequestsPercent'), batchMultiplier)
  const finalCost = applyCommittedDiscount(batchCost)
  return {
    current: { model: current, cost: baseline },
    downgrade: { model: downgrade.model, cost: downgrade.cost },
    routing: {
      model: routed.routeModel,
      primaryModel: routed.primaryModel,
      routedShare: routed.routedShare,
      cost: routed.cost,
    },
    caching: { cost: cachedCost, applied: cacheApplied },
    batch: { multiplier: batchMultiplier, cost: batchCost },
    committed: { discountPercent: PRODUCT_CONFIG.committedCapacityDiscountPercent, cost: finalCost },
  }
}
