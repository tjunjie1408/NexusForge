/**
 * useSimulation.js — Composable connecting the simulation engine to Vue reactivity
 * 
 * Watches timeline events and re-runs the simulator whenever they change,
 * feeding results into the Pinia store and ECharts.
 */

import { watch, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useSimulationStore } from '../stores/simulation.js'
import { useGameDataStore } from '../stores/gameData.js'
import { runSimulation } from '../engine/simulator.js'

export function useSimulationEngine() {
  const simStore = useSimulationStore()
  const gameStore = useGameDataStore()

  const { events, simulationDuration } = storeToRefs(simStore)

  // Debounce timer
  let debounceTimer = null

  /**
   * Run the simulation and update stores
   */
  function executeSimulation() {
    const gameData = gameStore.activeRaceData
    if (!gameData) return

    const result = runSimulation({
      gameData,
      events: events.value,
      duration: simulationDuration.value,
    })

    // Update stores with results
    simStore.setEconomySnapshots(result.snapshots)
    simStore.setValidationErrors(result.validationErrors)

    // Update event statuses
    events.value.forEach(evt => {
      if (result.validationErrors[evt.id]) {
        evt.status = 'error'
        evt.errors = result.validationErrors[evt.id]
      } else {
        evt.status = 'valid'
        evt.errors = []
      }
    })
  }

  /**
   * Debounced simulation — avoids running on every keystroke
   */
  function debouncedSimulation() {
    if (debounceTimer) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      executeSimulation()
    }, 50) // 50ms debounce — fast enough to feel real-time
  }

  // Watch events for any changes and re-run simulation
  watch(
    events,
    () => {
      debouncedSimulation()
    },
    { deep: true }
  )

  // Also re-run when duration changes
  watch(simulationDuration, () => {
    debouncedSimulation()
  })

  // Run initial simulation
  executeSimulation()

  // Chart data formatted for ECharts
  const chartData = computed(() => {
    const snapshots = simStore.economySnapshots
    if (!snapshots || !snapshots.length) return null

    return {
      times: snapshots.map(s => s.time),
      minerals: snapshots.map(s => s.minerals),
      gas: snapshots.map(s => s.gas),
      supply: snapshots.map(s => s.supply),
      maxSupply: snapshots.map(s => s.maxSupply),
      workers: snapshots.map(s => s.workersOnMinerals + s.workersOnGas),
      armySupply: snapshots.map(s => s.armySupply),
    }
  })

  return {
    executeSimulation,
    chartData,
  }
}
