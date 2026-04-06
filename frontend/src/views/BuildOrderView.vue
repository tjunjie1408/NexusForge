<template>
  <div class="build-order-page">
    <div class="build-order-layout">
      <!-- ====== LEFT SIDEBAR — Unit Palette ====== -->
      <aside class="sidebar-left">
        <UnitPalette />
      </aside>

      <!-- ====== MAIN CONTENT ====== -->
      <main class="main-content">
        <!-- Resource Counters Bar -->
        <section class="resource-bar">
          <ResourceCounter />
        </section>

        <!-- Timeline Track -->
        <section class="timeline-section">
          <TimelineTrack />
        </section>

        <!-- Economy Chart -->
        <section class="chart-section">
          <EconomyChart />
        </section>

        <!-- Build Order List (text view) -->
        <section class="build-list-section hud-panel">
          <div class="hud-header">Build Order Sequence</div>
          <div class="build-list">
            <div v-if="simStore.sortedEvents.length === 0" class="empty-state">
              <svg class="w-10 h-10 text-nexus-500 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>
              </svg>
              <p class="text-sm text-nexus-400 font-heading">No build events yet</p>
              <p class="text-xs text-nexus-500 mt-1">Drag units from the left palette onto the timeline above</p>
            </div>
            <div
              v-for="(event, index) in simStore.sortedEvents"
              :key="event.id"
              class="build-list-item"
              :class="{ 'build-list-item--error': event.status === 'error' }"
            >
              <span class="build-list-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="build-list-time">{{ formatGameTime(event.timestamp) }}</span>
              <span class="build-list-icon" :class="getCategoryClass(event.entityId)">
                {{ getEntityLetter(event.entityId) }}
              </span>
              <span class="build-list-name">{{ getEntityName(event.entityId) }}</span>
              <div class="build-list-cost">
                <span v-if="getEntity(event.entityId)?.minerals" class="text-mineral">
                  ◆{{ getEntity(event.entityId).minerals }}
                </span>
                <span v-if="getEntity(event.entityId)?.gas" class="text-gas">
                  ◆{{ getEntity(event.entityId).gas }}
                </span>
              </div>
              <div v-if="event.status === 'error'" class="build-list-error" :title="event.errors?.join(', ')">
                <svg class="w-3.5 h-3.5 text-neon-red" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
              </div>
              <button class="build-list-delete" @click="simStore.removeEvent(event.id)" title="Remove">
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </div>
        </section>
      </main>

      <!-- ====== RIGHT SIDEBAR — Info / Export ====== -->
      <aside class="sidebar-right">
        <!-- Quick Add Panel -->
        <div class="hud-panel mb-4">
          <div class="hud-header">Quick Add</div>
          <div class="p-3 space-y-2">
            <div class="flex gap-2">
              <input
                v-model="quickAddTime"
                type="text"
                placeholder="0:30"
                class="input-field flex-1"
                @keyup.enter="quickAdd"
              />
              <select v-model="quickAddEntity" class="input-field flex-[2]">
                <option value="">Select unit...</option>
                <optgroup label="Units">
                  <option v-for="u in unitOptions" :key="u.id" :value="u.id">{{ u.name }}</option>
                </optgroup>
                <optgroup label="Buildings">
                  <option v-for="b in buildingOptions" :key="b.id" :value="b.id">{{ b.name }}</option>
                </optgroup>
              </select>
            </div>
            <button class="btn-neon w-full text-xs py-1.5" @click="quickAdd" :disabled="!quickAddEntity">
              + Add Event
            </button>
          </div>
        </div>

        <!-- Export / Import -->
        <div class="hud-panel mb-4">
          <div class="hud-header">Scenario</div>
          <div class="p-3 space-y-2">
            <button class="btn-neon-blue w-full text-xs py-1.5" @click="exportJSON">
              ↓ Export JSON
            </button>
            <label class="btn-neon w-full text-xs py-1.5 text-center cursor-pointer block">
              ↑ Import JSON
              <input type="file" accept=".json" class="hidden" @change="importJSON" />
            </label>
          </div>
        </div>

        <!-- Simulation Settings -->
        <div class="hud-panel">
          <div class="hud-header">Settings</div>
          <div class="p-3 space-y-3">
            <div>
              <label class="data-label mb-1 block">Duration (minutes)</label>
              <input
                type="range"
                :value="simStore.simulationDuration / 60"
                @input="simStore.simulationDuration = $event.target.value * 60"
                min="3"
                max="20"
                step="1"
                class="range-input w-full"
              />
              <div class="text-xs font-mono text-nexus-400 mt-1">{{ simStore.simulationDuration / 60 }} min</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useSimulationStore } from '../stores/simulation.js'
import { useGameDataStore } from '../stores/gameData.js'
import { useSimulationEngine } from '../composables/useSimulation.js'
import { formatGameTime, parseGameTime } from '../utils/formatTime.js'
import UnitPalette from '../components/palette/UnitPalette.vue'
import TimelineTrack from '../components/timeline/TimelineTrack.vue'
import EconomyChart from '../components/economy/EconomyChart.vue'
import ResourceCounter from '../components/economy/ResourceCounter.vue'

const simStore = useSimulationStore()
const gameStore = useGameDataStore()

// Initialize the simulation engine (hooks up watchers)
const { executeSimulation } = useSimulationEngine()

// Quick Add form
const quickAddTime = ref('0:30')
const quickAddEntity = ref('')

const unitOptions = computed(() => {
  return Object.values(gameStore.units).filter(u => u.id !== 'larva')
})
const buildingOptions = computed(() => Object.values(gameStore.buildings))

function quickAdd() {
  if (!quickAddEntity.value) return
  const time = parseGameTime(quickAddTime.value)
  const entityType = gameStore.getEntityType(quickAddEntity.value)
  const type = entityType === 'building' ? 'build_building' :
               entityType === 'upgrade' ? 'research_upgrade' : 'build_unit'
  simStore.addEvent(quickAddEntity.value, time, type)
  quickAddTime.value = ''
}

function getEntity(entityId) {
  return gameStore.getEntity(entityId)
}

function getEntityName(entityId) {
  return gameStore.getEntity(entityId)?.name || entityId
}

function getEntityLetter(entityId) {
  return getEntityName(entityId).charAt(0).toUpperCase()
}

function getCategoryClass(entityId) {
  const entity = gameStore.getEntity(entityId)
  const cat = entity?.category
  const map = {
    worker: 'bg-mineral/20 text-mineral',
    army: 'bg-neon-red/15 text-neon-red',
    support: 'bg-neon-purple/15 text-neon-purple',
    supply: 'bg-neon-yellow/15 text-neon-yellow',
    townhall: 'bg-neon-green/15 text-neon-green',
    tech: 'bg-neon-blue/15 text-neon-blue',
    economy: 'bg-gas/15 text-gas',
    defense: 'bg-neon-orange/15 text-neon-orange',
  }
  return map[cat] || 'bg-nexus-600/30 text-gray-400'
}

function exportJSON() {
  const data = simStore.exportScenario()
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `nexusforge-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function importJSON(event) {
  const file = event.target.files[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      simStore.importScenario(data)
    } catch (err) {
      console.error('Invalid scenario file:', err)
    }
  }
  reader.readAsText(file)
  event.target.value = ''
}
</script>

<style scoped>
.build-order-page {
  @apply min-h-screen;
  padding: 16px;
}

.build-order-layout {
  display: grid;
  grid-template-columns: 260px 1fr 240px;
  gap: 16px;
  max-width: 1920px;
  margin: 0 auto;
  min-height: calc(100vh - 72px);
}

.sidebar-left {
  @apply flex flex-col;
  max-height: calc(100vh - 72px);
  position: sticky;
  top: 72px;
}

.main-content {
  @apply flex flex-col gap-4;
}

.sidebar-right {
  position: sticky;
  top: 72px;
  max-height: calc(100vh - 72px);
  overflow-y: auto;
}

.resource-bar {
  @apply animate-fade-in;
}

.timeline-section {
  @apply animate-slide-up;
}

.chart-section {
  @apply animate-slide-up;
  animation-delay: 0.05s;
}

.build-list-section {
  @apply animate-slide-up;
  animation-delay: 0.1s;
}

/* Build Order List */
.build-list {
  @apply p-2;
  max-height: 300px;
  overflow-y: auto;
}
.empty-state {
  @apply flex flex-col items-center justify-center py-8;
}

.build-list-item {
  @apply flex items-center gap-2 px-2 py-1.5 rounded transition-all duration-100;
  border: 1px solid transparent;
}
.build-list-item:hover {
  background: rgba(0, 255, 136, 0.03);
  border-color: rgba(0, 255, 136, 0.06);
}
.build-list-item--error {
  background: rgba(255, 45, 85, 0.03);
}
.build-list-item--error:hover {
  background: rgba(255, 45, 85, 0.06);
  border-color: rgba(255, 45, 85, 0.1);
}

.build-list-index {
  @apply text-[10px] font-mono text-nexus-500 w-5;
}
.build-list-time {
  @apply text-[11px] font-mono text-neon-green/60 w-10;
}
.build-list-icon {
  @apply w-5 h-5 rounded-sm flex items-center justify-center text-[10px] font-bold flex-shrink-0;
}
.build-list-name {
  @apply text-xs text-gray-300 flex-1 truncate;
}
.build-list-cost {
  @apply flex items-center gap-1.5 text-[10px] font-mono;
}
.build-list-error {
  @apply flex-shrink-0;
}
.build-list-delete {
  @apply w-5 h-5 flex items-center justify-center rounded text-nexus-500 hover:text-neon-red 
         opacity-0 group-hover:opacity-100 transition-all duration-150 flex-shrink-0;
}
.build-list-item:hover .build-list-delete {
  opacity: 1;
}

/* Input Styles */
.input-field {
  @apply px-2.5 py-1.5 rounded text-xs font-mono text-gray-200 outline-none transition-all duration-150;
  background: rgba(10, 10, 18, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.input-field:focus {
  border-color: rgba(0, 255, 136, 0.3);
  box-shadow: 0 0 8px rgba(0, 255, 136, 0.05);
}
.input-field option {
  background: #0a0a12;
  color: #c8c8d8;
}

.range-input {
  @apply appearance-none h-1 rounded-full cursor-pointer;
  background: rgba(255, 255, 255, 0.06);
}
.range-input::-webkit-slider-thumb {
  @apply appearance-none w-3 h-3 rounded-full cursor-pointer;
  background: #00ff88;
  box-shadow: 0 0 6px rgba(0, 255, 136, 0.4);
}

/* Responsive */
@media (max-width: 1024px) {
  .build-order-layout {
    grid-template-columns: 1fr;
  }
  .sidebar-left, .sidebar-right {
    position: static;
    max-height: none;
  }
}
</style>
