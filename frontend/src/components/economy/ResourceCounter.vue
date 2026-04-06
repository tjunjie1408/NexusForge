<template>
  <div class="resource-counters">
    <!-- Minerals -->
    <div class="counter-box">
      <div class="counter-icon bg-mineral/15 border-mineral/25">
        <svg class="w-4 h-4 text-mineral" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L2 12l10 10 10-10L12 2zm0 3l7 7-7 7-7-7 7-7z"/>
        </svg>
      </div>
      <div>
        <div class="data-label">Minerals</div>
        <div class="data-value text-mineral tabular-nums">{{ formattedMinerals }}</div>
      </div>
    </div>

    <!-- Gas -->
    <div class="counter-box">
      <div class="counter-icon bg-gas/15 border-gas/25">
        <svg class="w-4 h-4 text-gas" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C8 2 4 6 4 10c0 5 8 12 8 12s8-7 8-12c0-4-4-8-8-8zm0 14c-3 0-6-2.7-6-6s3-6 6-6 6 2.7 6 6-3 6-6 6z"/>
        </svg>
      </div>
      <div>
        <div class="data-label">Vespene Gas</div>
        <div class="data-value text-gas tabular-nums">{{ formattedGas }}</div>
      </div>
    </div>

    <!-- Supply -->
    <div class="counter-box">
      <div class="counter-icon bg-supply/15 border-supply/25">
        <svg class="w-4 h-4 text-supply" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2L4 7v10l8 5 8-5V7l-8-5zm0 2.5L18 9v6l-6 3.5L6 15V9l6-4.5z"/>
        </svg>
      </div>
      <div>
        <div class="data-label">Supply</div>
        <div class="data-value tabular-nums">
          <span :class="supplyColor">{{ currentSupply }}</span>
          <span class="text-nexus-400">/</span>
          <span class="text-gray-400">{{ currentMaxSupply }}</span>
        </div>
      </div>
      <!-- Supply Bar -->
      <div class="supply-bar-wrap">
        <div class="supply-bar-bg">
          <div class="supply-bar-fill" :style="{ width: supplyPercent + '%' }" :class="supplyBarClass"></div>
        </div>
      </div>
    </div>

    <!-- Workers -->
    <div class="counter-box">
      <div class="counter-icon bg-neon-green/10 border-neon-green/20">
        <svg class="w-4 h-4 text-neon-green" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="7" r="4"/><path d="M5.5 21a6.5 6.5 0 0113 0"/>
        </svg>
      </div>
      <div>
        <div class="data-label">Workers</div>
        <div class="data-value text-neon-green tabular-nums">
          {{ workersMin }}<span class="text-nexus-400 text-[10px]">m</span>
          <span class="text-nexus-400 mx-0.5">/</span>
          {{ workersGas }}<span class="text-nexus-400 text-[10px]">g</span>
        </div>
      </div>
    </div>

    <!-- Larva -->
    <div class="counter-box">
      <div class="counter-icon bg-zerg-primary/15 border-zerg-primary/25">
        <span class="text-zerg-primary font-bold text-sm">L</span>
      </div>
      <div>
        <div class="data-label">Larva</div>
        <div class="data-value text-zerg-primary tabular-nums">{{ larvaCount }}</div>
      </div>
    </div>

    <!-- Events -->
    <div class="counter-box">
      <div class="counter-icon bg-neon-blue/10 border-neon-blue/20">
        <span class="text-neon-blue font-bold text-sm">#</span>
      </div>
      <div>
        <div class="data-label">Events</div>
        <div class="data-value text-neon-blue tabular-nums">
          {{ eventCount }}
          <span v-if="errorCount > 0" class="text-neon-red text-[10px] ml-1">⚠{{ errorCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useSimulationStore } from '../../stores/simulation.js'

const simStore = useSimulationStore()

const snap = computed(() => simStore.currentSnapshot)

const formattedMinerals = computed(() => Math.floor(snap.value?.minerals ?? 0))
const formattedGas = computed(() => Math.floor(snap.value?.gas ?? 0))
const currentSupply = computed(() => snap.value?.supply ?? 0)
const currentMaxSupply = computed(() => Math.min(snap.value?.maxSupply ?? 0, 200))
const workersMin = computed(() => snap.value?.workersOnMinerals ?? 0)
const workersGas = computed(() => snap.value?.workersOnGas ?? 0)
const larvaCount = computed(() => snap.value?.larva ?? 0)
const eventCount = computed(() => simStore.eventCount)
const errorCount = computed(() => Object.keys(simStore.validationErrors).length)

const supplyPercent = computed(() => {
  const max = currentMaxSupply.value
  if (max <= 0) return 0
  return Math.min(100, (currentSupply.value / max) * 100)
})

const supplyColor = computed(() => {
  const pct = supplyPercent.value
  if (pct >= 100) return 'text-neon-red'
  if (pct >= 85) return 'text-neon-orange'
  return 'text-supply'
})

const supplyBarClass = computed(() => {
  const pct = supplyPercent.value
  if (pct >= 100) return 'supply-bar--blocked'
  if (pct >= 85) return 'supply-bar--warning'
  return 'supply-bar--normal'
})
</script>

<style scoped>
.resource-counters {
  @apply flex flex-wrap gap-2;
}

.counter-box {
  @apply flex items-center gap-2.5 px-3 py-2 rounded-lg;
  background: rgba(10, 10, 18, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.04);
  min-width: 130px;
}

.counter-icon {
  @apply w-8 h-8 rounded-md border flex items-center justify-center flex-shrink-0;
}

.supply-bar-wrap {
  @apply absolute bottom-0 left-0 right-0;
}
.supply-bar-bg {
  @apply h-[2px] rounded-full;
  background: rgba(255, 255, 255, 0.04);
}
.supply-bar-fill {
  @apply h-full rounded-full transition-all duration-300;
}
.supply-bar--normal { background: #ef5350; }
.supply-bar--warning { background: #ff8a00; box-shadow: 0 0 6px rgba(255, 138, 0, 0.4); }
.supply-bar--blocked { background: #ff2d55; box-shadow: 0 0 8px rgba(255, 45, 85, 0.5); animation: glow-pulse 1s ease-in-out infinite; }

.counter-box {
  position: relative;
}
</style>
