import { describe, expect, it } from 'vitest'
import { PRODUCT_CONFIG } from '../../shared/product-config.js'
import { MODEL_CATALOG, PRICING_CHECKED_ON, getModelById } from '../../shared/model-catalog.js'
import {
  applyCommittedDiscount,
  calculateBatchCost,
  calculateCachingCost,
  calculateCurrentCost,
  calculateOptimizationPlan,
  calculateRoutingCost,
  recommendDowngrade,
} from '../../shared/cost-engine.js'

const openAiWorkload = {
  provider: 'openai',
  model: 'gpt-6.2-sol',
  taskType: 'classification_extraction',
  qualityRequirement: 'good_enough',
  requestsPerMonth: 1000,
  inputTokensPerRequest: 1000,
  outputTokensPerRequest: 200,
  repeatedPrefixPercent: 50,
  batchableRequestsPercent: 25,
}

describe('sourced model catalog', () => {
  it('records a checked date and official source URL for every priced model', () => {
    expect(PRICING_CHECKED_ON).toBe('2026-12-23')
    for (const model of MODEL_CATALOG.filter((entry) => entry.status === 'active')) {
      expect(model.pricingSourceUrl).toMatch(/^https:\/\//)
      expect(model.pricingCheckedOn).toBe(PRICING_CHECKED_ON)
      expect(model.tierSourceUrl).toMatch(/^https:\/\//)
      expect(model.prices).not.toBeNull()
    }
  })

  it('keeps the unsupported DeepSeek mid tier as an unpriced TODO', () => {
    const todo = MODEL_CATALOG.find((model) => model.id === 'deepseek-small-todo')
    expect(todo?.status).toBe('todo')
    expect(todo?.prices).toBeNull()
    expect(todo?.todo).toMatch(/only V4 Pro and V4.1 Flash/)
  })
})

describe('pure cost functions', () => {
  it('calculates current monthly input and output spend', () => {
    const sol = getModelById('gpt-6.2-sol')
    expect(sol).toBeDefined()
    expect(calculateCurrentCost(openAiWorkload, sol)).toBeCloseTo(4, 10)
  })

  it('calculates cached input reads and explicit cache writes separately', () => {
    const sol = getModelById('gpt-6.2-sol')
    expect(sol).toBeDefined()
    const result = calculateCachingCost(openAiWorkload, sol, {
      cacheHitRate: 1,
      cacheWriteTokensPerMonth: 1000,
    })
    expect(result.readTokens).toBe(500_000)
    expect(result.writeTokens).toBe(1000)
    expect(result.cost).toBeCloseTo(3.0505, 10)
    expect(result.applied).toBe(true)
  })

  it('does not claim cache savings for a model with no published cache price', () => {
    const small4 = getModelById('mistral-small-2603')
    expect(small4).toBeDefined()
    const result = calculateCachingCost(openAiWorkload, small4, {
      cacheHitRate: 1,
      cacheWriteTokensPerMonth: 1000,
    })
    expect(result.applied).toBe(false)
    expect(result.cost).toBeCloseTo(calculateCurrentCost(openAiWorkload, small4), 10)
  })

  it('recommends the cheapest same-provider model that satisfies the task tier', () => {
    const workload = { ...openAiWorkload, model: 'gpt-6.3-astra', qualityRequirement: 'good_enough' }
    const recommendation = recommendDowngrade(workload, MODEL_CATALOG)
    expect(recommendation.model.id).toBe('gpt-6.2-sol')
    expect(recommendation.saved).toBeGreaterThan(0)
  })

  it('routes half of eligible non-frontier traffic to a small model', () => {
    const sol = getModelById('gpt-6.2-sol')
    expect(sol).toBeDefined()
    const routed = calculateRoutingCost(openAiWorkload, sol, MODEL_CATALOG)
    expect(routed.routeModel?.id).toBe('gpt-6-luna')
    expect(routed.routedShare).toBe(0.5)
    expect(routed.cost).toBeCloseTo(2.1, 10)
  })

  it('does not route traffic when frontier quality is required', () => {
    const astra = getModelById('gpt-6.3-astra')
    expect(astra).toBeDefined()
    const routed = calculateRoutingCost({ ...openAiWorkload, qualityRequirement: 'frontier' }, astra, MODEL_CATALOG)
    expect(routed.routeModel).toBeNull()
    expect(routed.routedShare).toBe(0)
    expect(routed.cost).toBeCloseTo(calculateCurrentCost({ ...openAiWorkload, qualityRequirement: 'frontier' }, astra), 10)
  })

  it('applies the batch discount only to the batchable share', () => {
    expect(calculateBatchCost(10, 25, 0.5)).toBeCloseTo(8.75, 10)
    expect(calculateBatchCost(10, 100, null)).toBe(10)
  })

  it('applies the configured committed-capacity discount to the remaining spend', () => {
    expect(applyCommittedDiscount(100)).toBe(80)
    expect(PRODUCT_CONFIG.committedCapacityDiscountPercent).toBe(20)
  })

  it('applies batch once after prior levers instead of counting the same batch share twice', () => {
    const astra = getModelById('gpt-6.3-astra')
    expect(astra).toBeDefined()
    const workload = {
      ...openAiWorkload,
      model: astra.id,
      qualityRequirement: 'frontier',
      requestsPerMonth: 1000,
      inputTokensPerRequest: 1000,
      outputTokensPerRequest: 0,
      repeatedPrefixPercent: 0,
      batchableRequestsPercent: 100,
    }
    const plan = calculateOptimizationPlan(workload, MODEL_CATALOG)
    expect(plan.current.cost).toBeCloseTo(8, 10)
    expect(plan.batch.cost).toBeCloseTo(4, 10)
    expect(plan.committed.cost).toBeCloseTo(3.2, 10)
  })

  it('keeps the optimization stage costs in documented order', () => {
    const plan = calculateOptimizationPlan({ ...openAiWorkload, model: 'gpt-6.3-astra' }, MODEL_CATALOG, {
      cacheHitRate: 0.8,
      cacheWriteTokensPerMonth: 1000,
    })
    expect(plan.current.cost).toBeGreaterThan(plan.downgrade.cost)
    expect(plan.downgrade.cost).toBeGreaterThan(plan.routing.cost)
    expect(plan.routing.cost).toBeGreaterThan(plan.caching.cost)
    expect(plan.caching.cost).toBeGreaterThan(plan.batch.cost)
    expect(plan.batch.cost).toBeGreaterThan(plan.committed.cost)
  })
})
