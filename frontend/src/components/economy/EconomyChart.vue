<template>
  <div class="economy-chart hud-panel">
    <div class="hud-header">Economy Overview</div>
    <div class="chart-container" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, markRaw } from 'vue'
import * as echarts from 'echarts'
import { useSimulationStore } from '../../stores/simulation.js'
import { formatGameTime } from '../../utils/formatTime.js'

const simStore = useSimulationStore()
const chartRef = ref(null)
let chart = null

function initChart() {
  if (!chartRef.value) return
  chart = markRaw(echarts.init(chartRef.value, null, { renderer: 'canvas' }))

  const option = {
    backgroundColor: 'transparent',
    animation: false,
    grid: {
      left: 50,
      right: 16,
      top: 16,
      bottom: 40,
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(5, 5, 8, 0.92)',
      borderColor: 'rgba(0, 255, 136, 0.15)',
      borderWidth: 1,
      textStyle: {
        color: '#c8c8d8',
        fontSize: 11,
        fontFamily: 'JetBrains Mono',
      },
      formatter: function (params) {
        const time = formatGameTime(params[0]?.axisValue || 0)
        let html = `<div style="font-size:10px;color:rgba(0,255,136,0.6);margin-bottom:4px">${time}</div>`
        params.forEach(p => {
          html += `<div style="display:flex;align-items:center;gap:6px;font-size:11px;">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color}"></span>
            <span style="color:#999">${p.seriesName}:</span>
            <span style="font-weight:600;color:#e8e8f0">${Math.floor(p.value)}</span>
          </div>`
        })
        return html
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: [],
      axisLine: { lineStyle: { color: 'rgba(255,255,255,0.06)' } },
      axisTick: { show: false },
      axisLabel: {
        color: 'rgba(200,200,216,0.3)',
        fontSize: 9,
        fontFamily: 'JetBrains Mono',
        formatter: (val) => formatGameTime(Number(val)),
        interval: 29,
      },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: 'rgba(200,200,216,0.25)',
        fontSize: 9,
        fontFamily: 'JetBrains Mono',
      },
      splitLine: {
        lineStyle: { color: 'rgba(255,255,255,0.03)' },
      },
    },
    series: [
      {
        name: 'Minerals',
        type: 'line',
        data: [],
        symbol: 'none',
        lineStyle: { width: 2, color: '#4fc3f7' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(79, 195, 247, 0.12)' },
            { offset: 1, color: 'rgba(79, 195, 247, 0)' },
          ]),
        },
        smooth: 0.2,
      },
      {
        name: 'Gas',
        type: 'line',
        data: [],
        symbol: 'none',
        lineStyle: { width: 2, color: '#66bb6a' },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: 'rgba(102, 187, 106, 0.12)' },
            { offset: 1, color: 'rgba(102, 187, 106, 0)' },
          ]),
        },
        smooth: 0.2,
      },
      {
        name: 'Supply',
        type: 'line',
        data: [],
        symbol: 'none',
        lineStyle: { width: 1.5, color: '#ef5350', type: 'dashed' },
        smooth: 0,
      },
      {
        name: 'Max Supply',
        type: 'line',
        data: [],
        symbol: 'none',
        lineStyle: { width: 1, color: 'rgba(239, 83, 80, 0.3)', type: 'dotted' },
        smooth: 0,
      },
    ],
  }

  chart.setOption(option)
}

function updateChart() {
  if (!chart) return
  const snapshots = simStore.economySnapshots
  if (!snapshots || !snapshots.length) return

  // Sample every N points to keep rendering fast
  const maxPoints = 300
  const step = Math.max(1, Math.floor(snapshots.length / maxPoints))
  const sampled = snapshots.filter((_, i) => i % step === 0 || i === snapshots.length - 1)

  chart.setOption({
    xAxis: {
      data: sampled.map(s => s.time),
    },
    series: [
      { data: sampled.map(s => s.minerals) },
      { data: sampled.map(s => s.gas) },
      { data: sampled.map(s => s.supply) },
      { data: sampled.map(s => s.maxSupply) },
    ],
  })
}

// Add cursor line via markLine
function updateCursorMark() {
  if (!chart) return
  chart.setOption({
    series: [
      {
        markLine: {
          silent: true,
          symbol: 'none',
          lineStyle: { color: 'rgba(0, 255, 136, 0.4)', width: 1, type: 'solid' },
          data: [{ xAxis: simStore.currentTime }],
          label: { show: false },
        },
      },
      {}, {}, {},
    ],
  })
}

watch(() => simStore.economySnapshots, updateChart)
watch(() => simStore.currentTime, updateCursorMark)

onMounted(() => {
  initChart()
  updateChart()

  const observer = new ResizeObserver(() => { chart?.resize() })
  if (chartRef.value) observer.observe(chartRef.value)
})

onUnmounted(() => {
  chart?.dispose()
  chart = null
})
</script>

<style scoped>
.economy-chart {
  @apply flex flex-col;
}
.chart-container {
  width: 100%;
  height: 220px;
  padding: 4px;
}
</style>
