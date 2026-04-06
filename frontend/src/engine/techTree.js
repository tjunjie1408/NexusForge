/**
 * techTree.js — Tech Requirement Validator
 * 
 * Validates whether a unit, building, or upgrade can be produced
 * given the current state of buildings/tech in the player's base.
 */

/**
 * Check if prerequisites are met for building/training an entity
 * @param {string} entityId - The ID of the entity to check
 * @param {object} entity - The entity data from game data
 * @param {object} currentState - The current game state
 * @param {object} gameData - Full race game data (units, buildings, upgrades)
 * @returns {{ canBuild: boolean, errors: string[] }}
 */
export function canBuild(entityId, entity, currentState, gameData) {
  const errors = []

  if (!entity) {
    errors.push(`Unknown entity: ${entityId}`)
    return { canBuild: false, errors }
  }

  // 1. Check tech requirements (required buildings must exist and be completed)
  if (entity.requires && entity.requires.length > 0) {
    for (const reqId of entity.requires) {
      const reqCount = getCompletedCount(reqId, currentState)
      // Check morphed versions too (e.g., lair counts as hatchery for some purposes)
      const morphedCount = getMorphedEquivalentCount(reqId, currentState, gameData)
      
      if (reqCount + morphedCount <= 0) {
        const reqEntity = gameData.buildings?.[reqId] || gameData.upgrades?.[reqId]
        const reqName = reqEntity?.name || reqId
        errors.push(`Tech requirement not met: ${reqName} required`)
      }
    }
  }

  // 2. Check producer availability
  if (entity.producedFrom) {
    const producerId = entity.producedFrom
    
    if (producerId === 'larva') {
      // Zerg-specific: check larva count
      if ((currentState.larva || 0) <= 0) {
        errors.push('No Larva available')
      }
    } else if (producerId === 'drone') {
      // Buildings cost a drone (drone morphs into building)
      if ((currentState.units?.drone || 0) <= 0) {
        errors.push('No Drone available to morph')
      }
    } else if (entity.morphsFrom) {
      // Morph units (baneling from zergling, ravager from roach, etc.)
      const sourceCount = currentState.units?.[entity.morphsFrom] || 0
      if (sourceCount <= 0) {
        const sourceEntity = gameData.units?.[entity.morphsFrom]
        const sourceName = sourceEntity?.name || entity.morphsFrom
        errors.push(`No ${sourceName} available to morph`)
      }
    } else {
      // Standard production from a building
      const producerCount = getCompletedCount(producerId, currentState)
      if (producerCount <= 0) {
        const prodEntity = gameData.buildings?.[producerId]
        const prodName = prodEntity?.name || producerId
        errors.push(`No ${prodName} available for production`)
      }
    }
  }

  // 3. Check resource availability
  const minerals = entity.minerals || 0
  const gas = entity.gas || 0

  if (minerals > 0 && (currentState.minerals || 0) < minerals) {
    errors.push(`Insufficient Minerals: need ${minerals}, have ${Math.floor(currentState.minerals || 0)}`)
  }
  if (gas > 0 && (currentState.gas || 0) < gas) {
    errors.push(`Insufficient Gas: need ${gas}, have ${Math.floor(currentState.gas || 0)}`)
  }

  // 4. Check supply
  const supplyCost = entity.supply || 0
  if (supplyCost > 0) {
    const availableSupply = (currentState.maxSupply || 0) - (currentState.supply || 0)
    if (availableSupply < supplyCost) {
      errors.push(`Supply blocked: ${currentState.supply || 0}/${currentState.maxSupply || 0} (need ${supplyCost} more)`)
    }
  }

  return {
    canBuild: errors.length === 0,
    errors
  }
}

/**
 * Get count of completed buildings/units of a given type
 */
function getCompletedCount(entityId, state) {
  const buildingCount = state.buildings?.[entityId] || 0
  const unitCount = state.units?.[entityId] || 0
  return buildingCount + unitCount
}

/**
 * Check if a morphed equivalent exists
 * e.g., lair/hive count as hatchery for tech purposes
 */
function getMorphedEquivalentCount(reqId, state, gameData) {
  let count = 0

  // Check all buildings to see if any morphed FROM the required building
  if (gameData.buildings) {
    for (const [buildingId, buildingData] of Object.entries(gameData.buildings)) {
      if (buildingData.morphsFrom === reqId) {
        count += state.buildings?.[buildingId] || 0
        // Recursively check further morphs (e.g., hive -> lair -> hatchery)
        count += getMorphedEquivalentCount(buildingId, state, gameData)
      }
    }
  }

  return count
}

/**
 * Get all currently buildable entities given the state
 * @param {object} gameData - Full race data
 * @param {object} currentState - Current game state
 * @returns {object} Map of entityId -> { canBuild, errors }
 */
export function getBuildableEntities(gameData, currentState) {
  const result = {}

  // Check units
  for (const [id, entity] of Object.entries(gameData.units || {})) {
    if (id === 'larva') continue // larva is special, not buildable
    result[id] = canBuild(id, entity, currentState, gameData)
  }

  // Check buildings
  for (const [id, entity] of Object.entries(gameData.buildings || {})) {
    result[id] = canBuild(id, entity, currentState, gameData)
  }

  // Check upgrades
  for (const [id, entity] of Object.entries(gameData.upgrades || {})) {
    result[id] = canBuild(id, entity, currentState, gameData)
  }

  return result
}

/**
 * Check if a building is a tech prerequisite for anything
 */
export function isTechBuilding(buildingId, gameData) {
  for (const entity of Object.values(gameData.units || {})) {
    if (entity.requires?.includes(buildingId)) return true
  }
  for (const entity of Object.values(gameData.buildings || {})) {
    if (entity.requires?.includes(buildingId)) return true
  }
  for (const entity of Object.values(gameData.upgrades || {})) {
    if (entity.requires?.includes(buildingId)) return true
  }
  return false
}
