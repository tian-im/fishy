<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base font-semibold text-base-content">🌊 Tide</h3>
        <div class="flex flex-wrap gap-1.5">
          <span v-for="(tide, i) in highTides" :key="'h' + i" class="badge badge-success badge-sm">
            H {{ formatTime(tide.time) }} {{ formatHeight(tide.height) }}
          </span>
          <span v-for="(tide, i) in lowTides" :key="'l' + i" class="badge badge-error badge-sm">
            L {{ formatTime(tide.time) }} {{ formatHeight(tide.height) }}
          </span>
        </div>
      </div>
      <div class="h-[200px]">
        <v-chart :option="chartOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, MarkPointComponent, MarkLineComponent } from 'echarts/components'
import { convertHeight, formatTime } from '../../utils/format.js'
import { useUnits } from '../../composables/useUnits.js'
import { chartColors } from '../../utils/chartColors.js'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, MarkPointComponent, MarkLineComponent])

const props = defineProps({
  times: { type: Array, default: () => [] },
  heights: { type: Array, default: () => [] },
  highTides: { type: Array, default: () => [] },
  lowTides: { type: Array, default: () => [] },
  sunrise: String,
  sunset: String
})

const { heightUnit } = useUnits()

function formatHeight(value) {
  const converted = convertHeight(value, heightUnit.value)
  const unit = heightUnit.value === 'm' ? 'm' : 'ft'
  return `${converted.toFixed(1)}${unit}`
}

const chartOption = computed(() => {
  const timeLabels = props.times.map(t => {
    const date = new Date(t)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  })

  const convertedHeights = props.heights.map(h => convertHeight(h, heightUnit.value))
  const unit = heightUnit.value === 'm' ? 'm' : 'ft'

  const markPoints = [
    ...props.highTides.map(tide => ({
      name: 'H',
      coord: [
        props.times.indexOf(tide.time),
        convertHeight(tide.height, heightUnit.value)
      ],
      value: formatHeight(tide.height),
      symbol: 'pin',
      symbolSize: 40,
      itemStyle: { color: chartColors.success }
    })),
    ...props.lowTides.map(tide => ({
      name: 'L',
      coord: [
        props.times.indexOf(tide.time),
        convertHeight(tide.height, heightUnit.value)
      ],
      value: formatHeight(tide.height),
      symbol: 'pin',
      symbolSize: 40,
      itemStyle: { color: chartColors.error }
    }))
  ]

  const markLines = []
  if (props.sunrise) {
    const sunriseTime = new Date(props.sunrise).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    const idx = timeLabels.indexOf(sunriseTime)
    if (idx >= 0) {
      markLines.push({ xAxis: idx, label: { formatter: '🌅', position: 'start' }, lineStyle: { color: chartColors.warning, type: 'dashed' } })
    }
  }
  if (props.sunset) {
    const sunsetTime = new Date(props.sunset).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
    const idx = timeLabels.indexOf(sunsetTime)
    if (idx >= 0) {
      markLines.push({ xAxis: idx, label: { formatter: '🌇', position: 'start' }, lineStyle: { color: '#fb923c', type: 'dashed' } })
    }
  }

  return {
    grid: { left: 50, right: 20, top: 30, bottom: 30 },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const p = params[0]
        return `${p.name}<br/>Height: ${p.value.toFixed(2)}${unit}`
      }
    },
    xAxis: {
      type: 'category',
      data: timeLabels,
      axisLabel: { fontSize: 10, interval: 3 }
    },
    yAxis: {
      type: 'value',
      name: `Height (${unit})`,
      nameTextStyle: { fontSize: 10 }
    },
    series: [{
      type: 'line',
      smooth: true,
      data: convertedHeights,
      lineStyle: { color: chartColors.primary, width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(0, 105, 255, 0.3)' },
            { offset: 1, color: 'rgba(0, 105, 255, 0.05)' }
          ]
        }
      },
      markPoint: { data: markPoints },
      markLine: { data: markLines, silent: true }
    }]
  }
})
</script>
