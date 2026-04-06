/**
 * economyCalc.js — Resource Income Calculator
 * 
 * Calculates mineral and gas income per second based on worker counts
 * and saturation levels. Uses SC2 Legacy of the Void economy model.
 * 
 * Key SC2 economy rules:
 * - Each mineral patch supports 2 workers optimally (16 per base = 8 patches)
 * - Beyond 16 workers, income per additional worker drops (diminishing returns)
 * - Each geyser supports 3 workers (6 per base = 2 geysers)
 * - Base mineral rate: ~1.008 minerals/second/worker (at optimal saturation)
 * - Base gas rate: ~0.94 gas/second/worker
 */

/**
 * Calculate mineral income per second
 * @param {number} workersOnMinerals - Number of workers mining minerals
 * @param {number} mineralPatches - Number of available mineral patches (typically 8 per base)
 * @returns {number} minerals per second
 */
export function calcMineralIncome(workersOnMinerals, mineralPatches = 8) {
  if (workersOnMinerals <= 0 || mineralPatches <= 0) return 0

  const optimalWorkers = mineralPatches * 2 // 2 per patch = optimal
  const maxEffectiveWorkers = mineralPatches * 3 // 3 per patch = max (diminishing)

  const BASE_RATE = 1.008 // minerals per second per optimally-saturated worker
  const DIMINISHED_RATE = 0.504 // roughly half rate for 3rd worker on a patch

  if (workersOnMinerals <= optimalWorkers) {
    // Full efficiency
    return workersOnMinerals * BASE_RATE
  } else if (workersOnMinerals <= maxEffectiveWorkers) {
    // Optimal workers at full rate + extras at diminished rate
    const extraWorkers = workersOnMinerals - optimalWorkers
    return (optimalWorkers * BASE_RATE) + (extraWorkers * DIMINISHED_RATE)
  } else {
    // Beyond 3 per patch, almost no additional income
    const extraWorkers = workersOnMinerals - maxEffectiveWorkers
    return (optimalWorkers * BASE_RATE) + 
           ((maxEffectiveWorkers - optimalWorkers) * DIMINISHED_RATE) +
           (extraWorkers * 0.1)
  }
}

/**
 * Calculate gas income per second
 * @param {number} workersOnGas - Number of workers mining gas
 * @param {number} activeGeysers - Number of active extractors/assimilators/refineries
 * @returns {number} gas per second
 */
export function calcGasIncome(workersOnGas, activeGeysers = 0) {
  if (workersOnGas <= 0 || activeGeysers <= 0) return 0

  const GAS_RATE = 0.94 // gas per second per worker
  const maxGasWorkers = activeGeysers * 3

  // Only count up to max effective workers
  const effectiveWorkers = Math.min(workersOnGas, maxGasWorkers)
  return effectiveWorkers * GAS_RATE
}

/**
 * Calculate total income for a snapshot in time
 * @param {object} state - Current game state
 * @returns {{ mineralIncome: number, gasIncome: number }}
 */
export function calcIncome(state) {
  const mineralPatches = (state.bases || 1) * 8
  const activeGeysers = state.activeGeysers || 0

  return {
    mineralIncome: calcMineralIncome(state.workersOnMinerals || 0, mineralPatches),
    gasIncome: calcGasIncome(state.workersOnGas || 0, activeGeysers),
  }
}

/**
 * Determine how to auto-assign a new worker
 * (Simplified: new drones go to minerals unless minerals are saturated)
 * @param {object} state - Current game state
 * @returns {'minerals' | 'gas'}
 */
export function autoAssignWorker(state) {
  const optimalMinWorkers = (state.bases || 1) * 16
  if (state.workersOnMinerals < optimalMinWorkers) {
    return 'minerals'
  }
  const maxGasWorkers = (state.activeGeysers || 0) * 3
  if (state.workersOnGas < maxGasWorkers) {
    return 'gas'
  }
  return 'minerals'
}
