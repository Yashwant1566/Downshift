import { describe, expect, it } from 'vitest'
import {
  createWorkloadLine,
  loadWorkloadLines,
  saveWorkloadLines,
  WORKLOAD_STORAGE_KEY,
} from './workloadStorage.js'

class MemoryStorage {
  /** @type {Map<string, string>} */
  values = new Map()

  /** @param {string} key */
  getItem(key) {
    return this.values.get(key) ?? null
  }

  /** @param {string} key @param {string} value */
  setItem(key, value) {
    this.values.set(key, value)
  }
}

describe('workload draft storage', () => {
  it('starts with blank values and neutral optimization shares', () => {
    expect(createWorkloadLine('line-1')).toEqual({
      id: 'line-1',
      provider: '',
      model: '',
      requestsPerMonth: '',
      inputTokensPerRequest: '',
      outputTokensPerRequest: '',
      taskType: '',
      qualityRequirement: '',
      repeatedPrefixPercent: '0',
      batchableRequestsPercent: '0',
      cacheHitRatePercent: '',
      cacheWriteTokensPerMonth: '',
      cacheStorageTokenHoursPerMonth: '',
    })
  })

  it('round-trips multiple workload lines through browser storage', () => {
    const storage = new MemoryStorage()
    const lines = [createWorkloadLine('line-1'), createWorkloadLine('line-2')]
    lines[0].provider = 'openai'
    lines[0].model = 'Current model from provider'
    lines[1].taskType = 'summarization'

    expect(saveWorkloadLines(lines, storage)).toBe(true)
    expect(storage.getItem(WORKLOAD_STORAGE_KEY)).toContain('Current model from provider')
    expect(loadWorkloadLines(storage)).toEqual(lines)
  })

  it('recovers to a blank line when saved data is invalid', () => {
    const storage = new MemoryStorage()
    storage.setItem(WORKLOAD_STORAGE_KEY, '{not json')

    const lines = loadWorkloadLines(storage)

    expect(lines).toHaveLength(1)
    expect(lines[0]).toMatchObject({
      provider: '',
      model: '',
      requestsPerMonth: '',
    })
  })

  it('keeps one blank line when storage is empty or contains no lines', () => {
    const storage = new MemoryStorage()

    expect(loadWorkloadLines(storage)).toHaveLength(1)
    storage.setItem(WORKLOAD_STORAGE_KEY, '[]')
    expect(loadWorkloadLines(storage)).toHaveLength(1)
  })

  it('reports when the browser refuses a write', () => {
    const blockedStorage = {
      getItem() {
        return null
      },
      setItem() {
        throw new Error('Storage unavailable')
      },
    }

    expect(
      saveWorkloadLines(
        [createWorkloadLine('line-1')],
        /** @type {Pick<Storage, 'getItem' | 'setItem'>} */ (blockedStorage),
      ),
    ).toBe(false)
  })
})
