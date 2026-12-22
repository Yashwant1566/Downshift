/**
 * @typedef {object} ProductConfig
 * @property {string} brandName
 * @property {number} committedCapacityDiscountPercent
 */

/** @type {Readonly<ProductConfig>} */
export const PRODUCT_CONFIG = Object.freeze({
  brandName: 'Meterline',
  committedCapacityDiscountPercent: 20,
})
