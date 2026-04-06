<template>
  <div class="timeline-track-wrapper" ref="wrapperRef">
    <!-- Timeline Header / Controls -->
    <div class="timeline-header">
      <div class="flex items-center gap-3">
        <button class="ctrl-btn" @click="simStore.togglePlayback()" :title="simStore.isPlaying ? 'Pause' : 'Play'">
          <svg v-if="!simStore.isPlaying" class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 3 19 12 5 21 5 3"/>
          </svg>
          <svg v-else class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
            <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
          </svg>
        </button>
        <button class="ctrl-btn" @click="simStore.resetPlayback()" title="Reset">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2"/></svg>
        </button>
        <span class="font-mono text-sm text-neon-green text-glow-green tabular-nums">
          {{ formatGameTime(simStore.currentTime) }}
        </span>
        <span class="text-nexus-400 text-xs font-mono">/ {{ formatGameTime(simStore.simulationDuration) }}</span>
      </div>
      <div class="flex items-center gap-2">
        <button
          v-for="speed in [1, 2, 4]"
          :key="speed"
          class="speed-btn"
          :class="{ 'speed-btn--active': simStore.playbackSpeed === speed }"
          @click="simStore.setPlaybackSpeed(speed)"
        >
          {{ speed }}x
        </button>
        <button class="ctrl-btn ml-2 text-neon-red/70 hover:text-neon-red" @click="clearAll" title="Clear All">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- Timeline Track Body -->
    <div
      class="timeline-body"
      ref="trackRef"
      @dragover.prevent="onDragOver"
      @drop="onDrop"
      @click="onTrackClick"
      @mousedown="onTrackMouseDown"
    >
      <!-- Time Ruler -->
      <div class="time-ruler">
        <div
          v-for="mark in timeMarks"
          :key="mark.time"
          class="time-mark"
          :style="{ left: timeToPixel(mark.time) + 'px' }"
        >
          <div class="time-mark-line" :class="{ 'time-mark-line--major': mark.major }"></div>
          <span v-if="mark.major" class="time-mark-label">{{ mark.label }}</span>
        </div>
      </div>

      <!-- Event Lane -->
      <div class="event-lane">
        <div
          v-for="event in simStore.sortedEvents"
          :key="event.id"
          class="timeline-event"
          :class="{
            'error': event.status === 'error',
            'selected': selectedEventId === event.id
          }"
          :style="{ left: timeToPixel(event.timestamp) + 'px' }"
          :title="getEventTooltip(event)"
          draggable="true"
          @dragstart="onEventDragStart($event, event)"
          @click.stop="selectEvent(event)"
          @contextmenu.prevent="removeEvent(event)"
        >
          <span class="event-letter">{{ getEntityLetter(event.entityId) }}</span>
          <div v-if="event.status === 'error'" class="error-dot"></div>
        </div>
      </div>

      <!-- Playback Cursor -->
      <div
        class="cursor-line"
        :style="{ left: timeToPixel(simStore.currentTime) + 'px' }"
      >
        <div class="cursor-head"></div>
      </div>

      <!-- Drop indicator -->
      <div
        v-if="dropIndicator !== null"
        class="drop-indicator"
        :style="{ left: dropIndicator + 'px' }"
      ></div>
    </div>

    <!-- Event Detail Panel -->
    <div v-if="selectedEvent" class="event-detail">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <span class="text-xs font-heading font-semibold text-gray-200">{{ selectedEntityName }}</span>
          <span class="text-[10px] font-mono text-nexus-400">@ {{ formatGameTime(selectedEvent.timestamp) }}</span>
        </div>
        <button @click="selectedEventId = null" class="text-nexus-400 hover:text-gray-300">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div v-if="selectedEvent.errors?.length" class="mt-2 space-y-1">
        <div v-for="(err, i) in selectedEvent.errors" :key="i" class="error-msg">
          ⚠ {{ err }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useSimulationStore } from '../../stores/simulation.js'
import { useGameDataStore } from '../../stores/gameData.js'
import { formatGameTime } from '../../utils/formatTime.js'

const simStore = useSimulationStore()
const gameStore = useGameDataStore()

const wrapperRef = ref(null)
const trackRef = ref(null)
const dropIndicator = ref(null)
const selectedEventId = ref(null)

// Timeline scale: pixels per second
const PIXELS_PER_SECOND = 8
const TRACK_PADDING = 20

// ---- Time <-> Pixel conversion ----
function timeToPixel(time) {
  return TRACK_PADDING + time * PIXELS_PER_SECOND
}

function pixelToTime(pixel) {
  return Math.max(0, Math.round((pixel - TRACK_PADDING) / PIXELS_PER_SECOND))
}

// ---- Time marks for the ruler ----
const timeMarks = computed(() => {
  const marks = []
  const duration = simStore.simulationDuration
  for (let t = 0; t <= duration; t += 5) {
    marks.push({
      time: t,
      major: t % 30 === 0,
      label: formatGameTime(t),
    })
  }
  return marks
})

const trackWidth = computed(() => {
  return TRACK_PADDING * 2 + simStore.simulationDuration * PIXELS_PER_SECOND
})

// ---- Selected event ----
const selectedEvent = computed(() => {
  if (!selectedEventId.value) return null
  return simStore.events.find(e => e.id === selectedEventId.value) || null
})

const selectedEntityName = computed(() => {
  if (!selectedEvent.value) return ''
  const entity = gameStore.getEntity(selectedEvent.value.entityId)
  return entity?.name || selectedEvent.value.entityId
})

// ---- Event helpers ----
function getEntityLetter(entityId) {
  const entity = gameStore.getEntity(entityId)
  return entity?.name?.charAt(0)?.toUpperCase() || '?'
}

function getEventTooltip(event) {
  const entity = gameStore.getEntity(event.entityId)
  const name = entity?.name || event.entityId
  let tip = `${name} @ ${formatGameTime(event.timestamp)}`
  if (event.status === 'error' && event.errors?.length) {
    tip += '\n⚠ ' + event.errors.join('\n⚠ ')
  }
  return tip
}

function selectEvent(event) {
  selectedEventId.value = event.id
}

function removeEvent(event) {
  simStore.removeEvent(event.id)
  if (selectedEventId.value === event.id) {
    selectedEventId.value = null
  }
}

function clearAll() {
  simStore.clearAllEvents()
  selectedEventId.value = null
}

// ---- Drag & Drop from Palette ----
function onDragOver(event) {
  const rect = trackRef.value?.getBoundingClientRect()
  if (!rect) return
  const x = event.clientX - rect.left + (trackRef.value?.scrollLeft || 0)
  dropIndicator.value = x
}

function onDrop(event) {
  dropIndicator.value = null
  const raw = event.dataTransfer.getData('application/nexusforge-entity')
  if (!raw) return

  const data = JSON.parse(raw)
  const rect = trackRef.value?.getBoundingClientRect()
  if (!rect) return

  const x = event.clientX - rect.left + (trackRef.value?.scrollLeft || 0)
  const time = pixelToTime(x)

  const entityType = data.entityType
  const type = entityType === 'building' ? 'build_building' : 
               entityType === 'upgrade' ? 'research_upgrade' : 'build_unit'

  simStore.addEvent(data.entityId, time, type)
}

// ---- Drag events on timeline ----
let draggedEventId = null

function onEventDragStart(event, timelineEvent) {
  draggedEventId = timelineEvent.id
  event.dataTransfer.setData('text/plain', timelineEvent.id)
  event.dataTransfer.effectAllowed = 'move'
}

// ---- Click on track to set cursor ----
function onTrackClick(event) {
  const rect = trackRef.value?.getBoundingClientRect()
  if (!rect) return
  const x = event.clientX - rect.left + (trackRef.value?.scrollLeft || 0)
  const time = pixelToTime(x)
  simStore.setCurrentTime(time)
}

function onTrackMouseDown() {
  dropIndicator.value = null
}

// ---- Playback loop ----
let playbackInterval = null

watch(() => simStore.isPlaying, (playing) => {
  if (playing) {
    playbackInterval = setInterval(() => {
      const newTime = simStore.currentTime + simStore.playbackSpeed
      if (newTime >= simStore.simulationDuration) {
        simStore.setCurrentTime(simStore.simulationDuration)
        simStore.stopPlayback()
      } else {
        simStore.setCurrentTime(newTime)
      }
    }, 1000)
  } else {
    if (playbackInterval) {
      clearInterval(playbackInterval)
      playbackInterval = null
    }
  }
})

onUnmounted(() => {
  if (playbackInterval) clearInterval(playbackInterval)
})
</script>

<style scoped>
.timeline-track-wrapper {
  @apply flex flex-col;
  background: rgba(10, 10, 18, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.04);
  border-radius: 8px;
  overflow: hidden;
}

.timeline-header {
  @apply flex items-center justify-between px-4 py-2;
  background: rgba(0, 255, 136, 0.03);
  border-bottom: 1px solid rgba(0, 255, 136, 0.08);
}

.ctrl-btn {
  @apply w-7 h-7 rounded flex items-center justify-center text-gray-400 hover:text-neon-green
         transition-all duration-150;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
}
.ctrl-btn:hover {
  border-color: rgba(0, 255, 136, 0.2);
  background: rgba(0, 255, 136, 0.05);
}

.speed-btn {
  @apply px-2 py-0.5 rounded text-[10px] font-mono text-nexus-400 transition-all duration-150;
  border: 1px solid rgba(255, 255, 255, 0.04);
}
.speed-btn:hover { @apply text-gray-300; }
.speed-btn--active {
  @apply text-neon-green;
  background: rgba(0, 255, 136, 0.1);
  border-color: rgba(0, 255, 136, 0.3);
}

.timeline-body {
  position: relative;
  height: 100px;
  overflow-x: auto;
  overflow-y: hidden;
  cursor: crosshair;
}

.time-ruler {
  position: absolute;
  top: 0;
  left: 0;
  height: 24px;
  width: 100%;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.time-mark {
  position: absolute;
  top: 0;
  height: 100%;
}
.time-mark-line {
  width: 1px;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
}
.time-mark-line--major {
  height: 16px;
  background: rgba(0, 255, 136, 0.2);
}
.time-mark-label {
  position: absolute;
  top: 6px;
  left: 4px;
  font-size: 9px;
  font-family: 'JetBrains Mono', monospace;
  color: rgba(200, 200, 216, 0.3);
  white-space: nowrap;
}

.event-lane {
  position: absolute;
  top: 30px;
  left: 0;
  right: 0;
  height: 40px;
}

.timeline-event {
  @apply absolute flex items-center justify-center rounded-sm cursor-grab transition-all duration-100;
  width: 28px;
  height: 28px;
  top: 6px;
  border: 1px solid rgba(0, 255, 136, 0.3);
  background: rgba(0, 255, 136, 0.08);
  z-index: 1;
}
.timeline-event:hover {
  border-color: rgba(0, 255, 136, 0.6);
  background: rgba(0, 255, 136, 0.15);
  z-index: 10;
  transform: scale(1.15);
}
.timeline-event.selected {
  border-color: rgba(0, 212, 255, 0.6);
  background: rgba(0, 212, 255, 0.15);
  box-shadow: 0 0 10px rgba(0, 212, 255, 0.2);
}
.timeline-event.error {
  border-color: rgba(255, 45, 85, 0.5);
  background: rgba(255, 45, 85, 0.1);
}
.event-letter {
  font-size: 10px;
  font-family: 'Rajdhani', sans-serif;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.8);
}
.error-dot {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #ff2d55;
  box-shadow: 0 0 6px rgba(255, 45, 85, 0.6);
}

.cursor-line {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: linear-gradient(to bottom, #00ff88, rgba(0, 255, 136, 0.3));
  z-index: 20;
  pointer-events: none;
  transition: left 0.1s linear;
}
.cursor-head {
  position: absolute;
  top: -1px;
  left: -5px;
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 8px solid #00ff88;
  filter: drop-shadow(0 0 4px rgba(0, 255, 136, 0.5));
}

.drop-indicator {
  position: absolute;
  top: 24px;
  bottom: 0;
  width: 2px;
  background: rgba(0, 212, 255, 0.5);
  z-index: 15;
  pointer-events: none;
  box-shadow: 0 0 8px rgba(0, 212, 255, 0.3);
}

.event-detail {
  @apply px-4 py-2;
  background: rgba(0, 0, 0, 0.3);
  border-top: 1px solid rgba(255, 255, 255, 0.04);
}

.error-msg {
  @apply text-[11px] font-mono px-2 py-1 rounded;
  color: #ff6b8a;
  background: rgba(255, 45, 85, 0.06);
  border: 1px solid rgba(255, 45, 85, 0.1);
}
</style>
