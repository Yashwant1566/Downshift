import { describe, expect, it } from 'vitest'
import { PRODUCT_CONFIG } from '../../../shared/product-config.js'
import { evaluateWorkload, example, percentChange, signed, stackRows } from './estimates.js'
import { createWorkloadLine } from './workloadStorage.js'

/** @param {Partial<import('./workloadStorage.js').WorkloadLine>} [patch] */
function examplePlan(patch = {}) {
  const { plan, issue } = evaluateWorkload({ ...example, ...patch })
  if (!plan) throw new Error(issue ?? 'Example is unavailable')
  return plan
}

describe('cost stack display', () => {
  it('reconciles the displayed changes with the engine across two workloads', () => {
    const a = examplePlan()
    const b = examplePlan({ requestsPerMonth: '250000', batchableRequestsPercent: '0' })
    const rows = stackRows([a, b])
    expect(rows.map(row => row.key)).toEqual([
      'current', 'downgrade', 'routing', 'caching', 'batch', 'committed',
    ])
    let total = a.current.cost + b.current.cost
    for (const row of rows) {
      total += row.change
      expect(total).toBeCloseTo(a[row.key].cost + b[row.key].cost)
      expect(row.total).toBeCloseTo(total)
    }
    expect(rows.at(-1)?.label).toBe(PRODUCT_CONFIG.brandName)
    expect(rows.at(-1)?.change).toBeCloseTo(total - a.batch.cost - b.batch.cost)
  })

  it('preserves steps with no savings and displays increases with a plus sign', () => {
    const plan = examplePlan({ qualityRequirement: 'frontier', cacheHitRatePercent: '0', batchableRequestsPercent: '0' })
    const rows = stackRows([plan])
    expect(rows.find(row => row.key === 'routing')?.change).toBe(0)
    expect(rows.find(row => row.key === 'batch')?.change).toBe(0)
    const increase = examplePlan({ cacheStorageTokenHoursPerMonth: '1000000000' })
    const cacheChange = increase.caching.cost - increase.routing.cost
    expect(cacheChange).toBeGreaterThan(0)
    expect(signed(cacheChange)).toMatch(/^\+/)
  })

  it('does not show estimates for missing usage, unavailable prices or incomplete cache inputs', () => {
    expect(evaluateWorkload(createWorkloadLine()).plan).toBeNull()
    expect(evaluateWorkload({ ...example, model: 'unpriced' }).plan).toBeNull()
    expect(evaluateWorkload({ ...example, cacheHitRatePercent: '' }).plan).toBeNull()
  })

  it('omits the percentage comparison when the baseline is zero', () => {
    const zero = examplePlan({ requestsPerMonth: '0', cacheStorageTokenHoursPerMonth: '0', cacheWriteTokensPerMonth: '0' })
    expect(percentChange(zero.current.cost, zero.committed.cost)).toBeNull()
  })
})
