import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import zergData from '../data/zerg.json'

export const useGameDataStore = defineStore('gameData', () => {
  // ---- State ----
  const currentRace = ref('zerg')
  const raceData = ref({
    zerg: zergData
  })

  // ---- Getters ----
  const activeRaceData = computed(() => raceData.value[currentRace.value])
  const raceName = computed(() => activeRaceData.value?.raceName ?? 'Unknown')
  const raceColor = computed(() => activeRaceData.value?.raceColor ?? '#888')

  const units = computed(() => activeRaceData.value?.units ?? {})
  const buildings = computed(() => activeRaceData.value?.buildings ?? {})
  const upgrades = computed(() => activeRaceData.value?.upgrades ?? {})
  const techTree = computed(() => activeRaceData.value?.techTree ?? {})
  const startingState = computed(() => activeRaceData.value?.startingState ?? {})
  const economyConstants = computed(() => activeRaceData.value?.economyConstants ?? {})

  // Combined entities for lookup
  const allEntities = computed(() => ({
    ...units.value,
    ...buildings.value,
    ...upgrades.value
  }))

  // Get entity by ID from any category
  function getEntity(id) {
    return allEntities.value[id] ?? null
  }

  // Get entity type: 'unit', 'building', or 'upgrade'
  function getEntityType(id) {
    if (units.value[id]) return 'unit'
    if (buildings.value[id]) return 'building'
    if (upgrades.value[id]) return 'upgrade'
    return null
  }

  // Get all entities of a specific category
  function getByCategory(category) {
    const result = []
    for (const entity of Object.values(units.value)) {
      if (entity.category === category) result.push(entity)
    }
    for (const entity of Object.values(buildings.value)) {
      if (entity.category === category) result.push(entity)
    }
    return result
  }

  // Get buildable units (from larva or specific building)
  function getUnitsProducedFrom(producerId) {
    return Object.values(units.value).filter(u => u.producedFrom === producerId)
  }

  // ---- Actions ----
  function setRace(race) {
    if (raceData.value[race]) {
      currentRace.value = race
    }
  }

  return {
    // State
    currentRace,
    raceData,

    // Getters
    activeRaceData,
    raceName,
    raceColor,
    units,
    buildings,
    upgrades,
    techTree,
    startingState,
    economyConstants,
    allEntities,

    // Methods
    getEntity,
    getEntityType,
    getByCategory,
    getUnitsProducedFrom,
    setRace,
  }
})
