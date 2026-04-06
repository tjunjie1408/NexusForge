/**
 * simulator.js — Core Discrete-Event Simulation Engine
 * 
 * This is the HEART of NexusForge. It takes a starting state and an array
 * of timeline events, then simulates the game second-by-second, producing
 * an array of economy snapshots and validation results.
 * 
 * Algorithm:
 * 1. Initialize state from race starting conditions
 * 2. For each second (0 to maxTime):
 *    a. Calculate income (minerals/gas) based on current workers
 *    b. Process completed production (check production queue)
 *    c. Handle larva regeneration (Zerg-specific)
 *    d. Process new events scheduled at this time
 *    e. Record state snapshot
 * 3. Return { snapshots[], validationErrors{} }
 */

import { calcMineralIncome, calcGasIncome, autoAssignWorker } from './economyCalc.js'
import { canBuild } from './techTree.js'

/**
 * Run a full simulation
 * @param {object} params
 * @param {object} params.gameData - Full race data (units, buildings, upgrades, startingState, etc.)
 * @param {Array} params.events - Timeline events sorted by timestamp
 * @param {number} params.duration - Total simulation duration in game seconds
 * @returns {{ snapshots: Array, validationErrors: object, completedEvents: Array }}
 */
export function runSimulation({ gameData, events, duration = 600 }) {
  // ---- Initialize State ----
  const state = initializeState(gameData)
  const productionQueue = [] // { entityId, type, startTime, completionTime, eventId }
  const snapshots = []
  const validationErrors = {}
  const completedEvents = []

  // Sort events by timestamp
  const sortedEvents = [...events].sort((a, b) => a.timestamp - b.timestamp)
  let eventIndex = 0

  // ---- Simulation Loop ----
  for (let t = 0; t <= duration; t++) {
    // Step A: Calculate and apply income
    if (t > 0) {
      const mineralIncome = calcMineralIncome(
        state.workersOnMinerals,
        state.bases * 8 // 8 mineral patches per base
      )
      const gasIncome = calcGasIncome(
        state.workersOnGas,
        state.activeGeysers
      )
      state.minerals += mineralIncome
      state.gas += gasIncome
    }

    // Step B: Process completed production
    processCompletions(t, state, productionQueue, gameData, completedEvents)

    // Step C: Larva regeneration (Zerg-specific)
    processLarvaRegen(t, state, gameData)

    // Step D: Process events at this timestamp
    while (eventIndex < sortedEvents.length && sortedEvents[eventIndex].timestamp <= t) {
      const event = sortedEvents[eventIndex]
      
      if (event.timestamp === t) {
        processEvent(event, state, productionQueue, gameData, validationErrors, t)
      }
      eventIndex++
    }

    // Step E: Record snapshot
    snapshots.push(createSnapshot(t, state))
  }

  return { snapshots, validationErrors, completedEvents }
}

/**
 * Initialize the simulation state from race starting data
 */
function initializeState(gameData) {
  const start = gameData.startingState

  return {
    minerals: start.minerals || 50,
    gas: start.gas || 0,
    supply: start.supply || 12,
    maxSupply: start.maxSupply || 15,
    
    // Worker assignments
    workersOnMinerals: start.workersOnMinerals || 12,
    workersOnGas: start.workersOnGas || 0,
    
    // Economy infrastructure
    bases: Object.values(start.buildings || {}).reduce((sum, count) => {
      return sum + count // Count hatcheries as bases
    }, 0) || 1,
    activeGeysers: 0,
    
    // Units and buildings (counts)
    units: { ...(start.units || {}) },
    buildings: { ...(start.buildings || {}) },
    upgrades: {},

    // Zerg-specific
    larva: start.larva || 3,
    larvaRegenTimers: {}, // hatcheryIndex -> lastRegenTime
    maxLarvaPerHatchery: start.maxLarvaPerHatchery || 3,
    larvaRegenTime: start.larvaRegenTime || 11,

    // Production tracking
    totalUnitsProduced: 0,
    totalBuildingsBuilt: 0,

    // Busy buildings (buildings currently producing something)
    busyBuildings: {}, // buildingId -> count of busy instances
  }
}

/**
 * Process a single timeline event
 */
function processEvent(event, state, productionQueue, gameData, validationErrors, currentTime) {
  const entityId = event.entityId
  const entity = getEntityData(entityId, gameData)

  if (!entity) {
    validationErrors[event.id] = [`Unknown entity: ${entityId}`]
    return
  }

  // Run validation
  const validation = canBuild(entityId, entity, state, gameData)

  if (!validation.canBuild) {
    validationErrors[event.id] = validation.errors
    return
  }

  // ---- Deduct resources ----
  state.minerals -= (entity.minerals || 0)
  state.gas -= (entity.gas || 0)

  // ---- Handle supply cost ----
  const supplyCost = entity.supply || 0
  if (supplyCost > 0) {
    state.supply += supplyCost
  }

  // ---- Handle production source ----
  const entityType = getEntityType(entityId, gameData)

  if (entity.producedFrom === 'larva') {
    // Consume a larva
    state.larva = Math.max(0, state.larva - 1)
  } else if (entity.producedFrom === 'drone' && entityType === 'building') {
    // Building from drone — drone is consumed
    state.units.drone = Math.max(0, (state.units.drone || 0) - 1)
    state.workersOnMinerals = Math.max(0, state.workersOnMinerals - 1)
    state.supply -= 1 // drone supply is freed (drone becomes building)
  } else if (entity.morphsFrom) {
    // Morph — consume source unit
    const sourceId = entity.morphsFrom
    state.units[sourceId] = Math.max(0, (state.units[sourceId] || 0) - 1)
  }

  // ---- Determine build time and add to production queue ----
  const buildTime = entity.buildTime || entity.researchTime || 0
  const completionTime = currentTime + buildTime

  productionQueue.push({
    entityId,
    entityType,
    startTime: currentTime,
    completionTime,
    eventId: event.id,
    entity,
  })
}

/**
 * Process production completions at the current time
 */
function processCompletions(currentTime, state, productionQueue, gameData, completedEvents) {
  for (let i = productionQueue.length - 1; i >= 0; i--) {
    const item = productionQueue[i]
    
    if (item.completionTime <= currentTime) {
      // Remove from queue
      productionQueue.splice(i, 1)

      const entityId = item.entityId
      const entity = item.entity

      if (item.entityType === 'unit') {
        // Add unit(s) to state
        const count = entity.spawnCount || 1
        state.units[entityId] = (state.units[entityId] || 0) + count
        state.totalUnitsProduced += count

        // Handle supply provider (overlord)
        if (entity.providesSupply) {
          state.maxSupply += entity.providesSupply
          // Cap at 200
          state.maxSupply = Math.min(state.maxSupply, 200)
        }

        // Auto-assign workers
        if (entity.category === 'worker') {
          const assignment = autoAssignWorker(state)
          if (assignment === 'minerals') {
            state.workersOnMinerals += count
          } else {
            state.workersOnGas += count
          }
        }
      } else if (item.entityType === 'building') {
        // Add building to state
        state.buildings[entityId] = (state.buildings[entityId] || 0) + 1
        state.totalBuildingsBuilt++

        // Handle supply provider (hatchery provides 6 supply)
        if (entity.providesSupply) {
          state.maxSupply += entity.providesSupply
          state.maxSupply = Math.min(state.maxSupply, 200)
        }

        // Handle extractors — enable gas mining
        if (entityId === 'extractor') {
          state.activeGeysers += 1
          // Move workers to gas (up to 3)
          const toMove = Math.min(3, state.workersOnMinerals)
          state.workersOnMinerals -= toMove
          state.workersOnGas += toMove
        }

        // Handle morphed buildings (lair from hatchery, etc.)
        if (entity.morphsFrom) {
          const fromId = entity.morphsFrom
          state.buildings[fromId] = Math.max(0, (state.buildings[fromId] || 0) - 1)
        }

        // Handle townhall buildings as new bases
        if (entity.category === 'townhall' && !entity.morphsFrom) {
          state.bases += 1
        }
      } else if (item.entityType === 'upgrade') {
        state.upgrades[entityId] = true
      }

      completedEvents.push({
        eventId: item.eventId,
        entityId,
        completedAt: currentTime,
      })
    }
  }
}

/**
 * Process Zerg larva regeneration
 * Each hatchery/lair/hive regenerates 1 larva every 11 seconds, up to 3 max per hatch
 */
function processLarvaRegen(currentTime, state, gameData) {
  if (currentTime === 0) return

  const regenInterval = state.larvaRegenTime || 11
  const hatchCount = (state.buildings.hatchery || 0) + 
                     (state.buildings.lair || 0) + 
                     (state.buildings.hive || 0)
  
  if (hatchCount <= 0) return

  // Simplified: check if we should regen this second
  // Each hatch passively regenerates 1 larva every 11 seconds
  if (currentTime % regenInterval === 0) {
    const maxTotalLarva = hatchCount * (state.maxLarvaPerHatchery || 3)
    const toAdd = Math.min(hatchCount, maxTotalLarva - state.larva)
    if (toAdd > 0) {
      state.larva += toAdd
    }
  }
}

/**
 * Create a state snapshot for recording
 */
function createSnapshot(time, state) {
  return {
    time,
    minerals: Math.floor(state.minerals * 100) / 100,
    gas: Math.floor(state.gas * 100) / 100,
    supply: state.supply,
    maxSupply: Math.min(state.maxSupply, 200),
    workersOnMinerals: state.workersOnMinerals,
    workersOnGas: state.workersOnGas,
    larva: state.larva,
    bases: state.bases,
    activeGeysers: state.activeGeysers,
    totalUnits: Object.values(state.units).reduce((a, b) => a + b, 0),
    totalBuildings: Object.values(state.buildings).reduce((a, b) => a + b, 0),
    armySupply: state.supply - state.workersOnMinerals - state.workersOnGas,
  }
}

/**
 * Look up entity data across units, buildings, and upgrades
 */
function getEntityData(entityId, gameData) {
  return gameData.units?.[entityId] || 
         gameData.buildings?.[entityId] || 
         gameData.upgrades?.[entityId] || 
         null
}

/**
 * Get entity type
 */
function getEntityType(entityId, gameData) {
  if (gameData.units?.[entityId]) return 'unit'
  if (gameData.buildings?.[entityId]) return 'building'
  if (gameData.upgrades?.[entityId]) return 'upgrade'
  return null
}
