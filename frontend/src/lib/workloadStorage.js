/**
 * @typedef {object} WorkloadLine
 * @property {string} id
 * @property {string} provider
 * @property {string} model
 * @property {string} requestsPerMonth
 * @property {string} inputTokensPerRequest
 * @property {string} outputTokensPerRequest
 * @property {string} taskType
 * @property {string} qualityRequirement
 * @property {string} repeatedPrefixPercent
 * @property {string} batchableRequestsPercent
 */

export const WORKLOAD_STORAGE_KEY = 'downshift.workloads.v1'

/** @typedef {Pick<Storage, 'getItem' | 'setItem'>} WorkloadStorage */

/** @returns {string} */
function createWorkloadId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }

  return `workload-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** @param {string} [id] @returns {WorkloadLine} */
export function createWorkloadLine(id = createWorkloadId()) {
  return {
    id,
    provider: '',
    model: '',
    requestsPerMonth: '',
    inputTokensPerRequest: '',
    outputTokensPerRequest: '',
    taskType: '',
    qualityRequirement: '',
    repeatedPrefixPercent: '0',
    batchableRequestsPercent: '0',
  }
}

/**
 * @param {unknown} value
 * @returns {value is WorkloadLine}
 */
function isWorkloadLine(value) {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false
  }

  const line = /** @type {Record<string, unknown>} */ (value)
  return (
    typeof line.id === 'string' &&
    typeof line.provider === 'string' &&
    typeof line.model === 'string' &&
    typeof line.requestsPerMonth === 'string' &&
    typeof line.inputTokensPerRequest === 'string' &&
    typeof line.outputTokensPerRequest === 'string' &&
    typeof line.taskType === 'string' &&
    typeof line.qualityRequirement === 'string' &&
    typeof line.repeatedPrefixPercent === 'string' &&
    typeof line.batchableRequestsPercent === 'string'
  )
}

/**
 * @param {WorkloadStorage | undefined} [storage]
 * @returns {WorkloadLine[]}
 */
export function loadWorkloadLines(storage) {
  try {
    const saved = (storage ?? globalThis.localStorage).getItem(WORKLOAD_STORAGE_KEY)
    if (!saved) return [createWorkloadLine()]

    /** @type {unknown} */
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(isWorkloadLine)) {
      return parsed
    }
  } catch {
    return [createWorkloadLine()]
  }

  return [createWorkloadLine()]
}

/**
 * @param {WorkloadLine[]} lines
 * @param {WorkloadStorage | undefined} [storage]
 * @returns {boolean}
 */
export function saveWorkloadLines(lines, storage) {
  try {
    ;(storage ?? globalThis.localStorage).setItem(
      WORKLOAD_STORAGE_KEY,
      JSON.stringify(lines),
    )
    return true
  } catch {
    return false
  }
}
