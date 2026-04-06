<template>
  <div class="unit-palette hud-panel">
    <div class="hud-header">Units & Buildings</div>
    
    <!-- Race Selector -->
    <div class="px-3 py-2 border-b border-nexus-700/30">
      <div class="flex items-center gap-2">
        <div class="w-2 h-2 rounded-full" :style="{ background: raceColor }"></div>
        <span class="text-xs font-heading font-semibold uppercase tracking-wider text-gray-300">
          {{ raceName }}
        </span>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="flex border-b border-nexus-700/30">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        class="tab-btn"
        :class="{ 'tab-btn--active': activeTab === tab.key }"
        @click="activeTab = tab.key"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Items List -->
    <div class="palette-list">
      <div v-if="filteredItems.length === 0" class="px-3 py-6 text-center text-xs text-nexus-400 font-mono">
        No items available
      </div>
      <PaletteItem
        v-for="item in filteredItems"
        :key="item.entity.id"
        :entity="item.entity"
        :entity-type="item.type"
        :can-afford="true"
        :is-locked="item.locked"
        :lock-reason="item.lockReason"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useGameDataStore } from '../../stores/gameData.js'
import { useSimulationStore } from '../../stores/simulation.js'
import { canBuild } from '../../engine/techTree.js'
import PaletteItem from './PaletteItem.vue'

const gameStore = useGameDataStore()
const simStore = useSimulationStore()

const { raceName, raceColor, units, buildings, upgrades, activeRaceData } = storeToRefs(gameStore)

const activeTab = ref('units')

const tabs = [
  { key: 'units', label: 'Units' },
  { key: 'buildings', label: 'Buildings' },
  { key: 'upgrades', label: 'Upgrades' },
]

// Determine tech lock status based on current simulation state at cursor time
const currentState = computed(() => {
  const snap = simStore.currentSnapshot
  if (!snap) {
    const start = activeRaceData.value?.startingState || {}
    return {
      minerals: start.minerals || 50,
      gas: start.gas || 0,
      supply: start.supply || 12,
      maxSupply: start.maxSupply || 15,
      larva: start.larva || 3,
      units: { ...(start.units || {}) },
      buildings: { ...(start.buildings || {}) },
    }
  }
  return snap
})

const filteredItems = computed(() => {
  let source = {}
  let type = 'unit'

  if (activeTab.value === 'units') {
    source = units.value
    type = 'unit'
  } else if (activeTab.value === 'buildings') {
    source = buildings.value
    type = 'building'
  } else {
    source = upgrades.value
    type = 'upgrade'
  }

  return Object.values(source)
    .filter(entity => entity.id !== 'larva') // Hide larva from palette
    .map(entity => {
      // Check tech tree lock (ignore resource/supply for palette display)
      const reqs = entity.requires || []
      let locked = false
      let lockReason = ''

      // For palette, just check if the tech requirements exist
      // (not resources — those change over time)
      if (reqs.length > 0) {
        for (const reqId of reqs) {
          const hasReq = (currentState.value.buildings?.[reqId] || 0) > 0
          if (!hasReq) {
            const reqEntity = gameStore.getEntity(reqId)
            locked = true
            lockReason = `Requires ${reqEntity?.name || reqId}`
            break
          }
        }
      }

      return { entity, type, locked, lockReason }
    })
    .sort((a, b) => {
      // Sort: unlocked first, then by name
      if (a.locked !== b.locked) return a.locked ? 1 : -1
      return a.entity.name.localeCompare(b.entity.name)
    })
})
</script>

<style scoped>
.unit-palette {
  @apply flex flex-col h-full;
}

.palette-list {
  @apply flex-1 overflow-y-auto p-2 space-y-1;
  max-height: calc(100vh - 300px);
}

.tab-btn {
  @apply flex-1 px-2 py-2 text-[10px] font-heading font-semibold uppercase tracking-wider
         text-nexus-400 transition-all duration-150 border-b-2 border-transparent;
}
.tab-btn:hover {
  @apply text-gray-300;
  background: rgba(0, 255, 136, 0.03);
}
.tab-btn--active {
  @apply text-neon-green;
  border-bottom-color: #00ff88;
  background: rgba(0, 255, 136, 0.05);
}
</style>
