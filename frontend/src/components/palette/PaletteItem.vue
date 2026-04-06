<template>
  <div
    class="palette-item group"
    :class="{ 'palette-item--disabled': !canAfford, 'palette-item--locked': isLocked }"
    :draggable="canAfford && !isLocked"
    @dragstart="onDragStart"
    @dragend="onDragEnd"
    :title="tooltip"
  >
    <!-- Icon -->
    <div class="palette-icon" :class="categoryClass">
      <span class="text-lg font-bold">{{ iconLetter }}</span>
    </div>

    <!-- Info -->
    <div class="flex-1 min-w-0">
      <div class="text-xs font-heading font-semibold text-gray-200 truncate group-hover:text-white transition-colors">
        {{ entity.name }}
      </div>
      <div class="flex items-center gap-2 mt-0.5">
        <span v-if="entity.minerals" class="cost cost-minerals">
          <span class="cost-icon">◆</span>{{ entity.minerals }}
        </span>
        <span v-if="entity.gas" class="cost cost-gas">
          <span class="cost-icon">◆</span>{{ entity.gas }}
        </span>
        <span v-if="supplyCost > 0" class="cost cost-supply">
          <span class="cost-icon">▲</span>{{ supplyCost }}
        </span>
        <span v-if="entity.providesSupply" class="cost cost-supply-provide">
          +{{ entity.providesSupply }}
        </span>
      </div>
    </div>

    <!-- Build time -->
    <div class="text-[10px] font-mono text-nexus-400 flex-shrink-0">
      {{ formatGameTime(entity.buildTime || entity.researchTime || 0) }}
    </div>

    <!-- Lock overlay -->
    <div v-if="isLocked" class="absolute inset-0 flex items-center justify-center bg-nexus-950/60 rounded-lg">
      <svg class="w-4 h-4 text-neon-red/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatGameTime } from '../../utils/formatTime.js'
import { useSimulationStore } from '../../stores/simulation.js'

const props = defineProps({
  entity: { type: Object, required: true },
  entityType: { type: String, default: 'unit' }, // 'unit', 'building', 'upgrade'
  canAfford: { type: Boolean, default: true },
  isLocked: { type: Boolean, default: false },
  lockReason: { type: String, default: '' },
})

const simStore = useSimulationStore()

const supplyCost = computed(() => {
  const s = props.entity.supply || 0
  return s > 0 ? s : 0
})

const iconLetter = computed(() => {
  return props.entity.name?.charAt(0)?.toUpperCase() || '?'
})

const categoryClass = computed(() => {
  const cat = props.entity.category
  const map = {
    worker: 'bg-mineral/20 border-mineral/30 text-mineral',
    army: 'bg-neon-red/15 border-neon-red/30 text-neon-red',
    support: 'bg-neon-purple/15 border-neon-purple/30 text-neon-purple',
    supply: 'bg-neon-yellow/15 border-neon-yellow/30 text-neon-yellow',
    townhall: 'bg-neon-green/15 border-neon-green/30 text-neon-green',
    tech: 'bg-neon-blue/15 border-neon-blue/30 text-neon-blue',
    economy: 'bg-gas/15 border-gas/30 text-gas',
    defense: 'bg-neon-orange/15 border-neon-orange/30 text-neon-orange',
  }
  return map[cat] || 'bg-nexus-600/30 border-nexus-500/30 text-gray-400'
})

const tooltip = computed(() => {
  if (props.isLocked) return `🔒 ${props.lockReason || 'Tech requirement not met'}`
  let tip = `${props.entity.name}`
  if (props.entity.description) tip += `\n${props.entity.description}`
  return tip
})

function onDragStart(event) {
  if (props.isLocked || !props.canAfford) {
    event.preventDefault()
    return
  }
  event.dataTransfer.setData('application/nexusforge-entity', JSON.stringify({
    entityId: props.entity.id,
    entityType: props.entityType,
    name: props.entity.name,
  }))
  event.dataTransfer.effectAllowed = 'copy'
}

function onDragEnd() {
  // Could add visual feedback here
}
</script>

<style scoped>
.palette-item {
  @apply relative flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-grab
         transition-all duration-150 select-none;
  background: rgba(18, 18, 32, 0.5);
  border: 1px solid rgba(255, 255, 255, 0.04);
}
.palette-item:hover:not(.palette-item--disabled):not(.palette-item--locked) {
  background: rgba(30, 30, 55, 0.7);
  border-color: rgba(0, 255, 136, 0.15);
  transform: translateX(2px);
  box-shadow: 0 0 12px rgba(0, 255, 136, 0.05);
}
.palette-item:active:not(.palette-item--disabled):not(.palette-item--locked) {
  @apply cursor-grabbing;
  transform: scale(0.98);
}
.palette-item--disabled {
  @apply opacity-40 cursor-not-allowed;
}
.palette-item--locked {
  @apply opacity-30 cursor-not-allowed;
  filter: grayscale(0.6);
}

.palette-icon {
  @apply w-8 h-8 rounded-md border flex items-center justify-center flex-shrink-0 text-sm font-bold;
}

.cost {
  @apply text-[10px] font-mono flex items-center gap-0.5;
}
.cost-icon {
  @apply text-[8px];
}
.cost-minerals { color: #4fc3f7; }
.cost-gas { color: #66bb6a; }
.cost-supply { color: #ef5350; }
.cost-supply-provide { 
  color: #66bb6a;
  @apply text-[10px] font-mono;
}
</style>
