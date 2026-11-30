<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="text-base font-semibold text-base-content">💨 Wind &amp; Barometric Pressure</h3>
        <div class="flex flex-wrap gap-1.5">
          <span class="badge badge-sm" :class="pressureTrendBadge">
            📊 {{ formattedPressure }} {{ pressureTrendArrow }} {{ pressureTrendLabel }}
          </span>
          <span class="badge badge-primary badge-outline badge-sm">🌡 {{ formattedTemp }}</span>
        </div>
      </div>
      <div class="h-[200px]">
        <v-chart :option="chartOption" autoresize />
      </div>
      <div class="mt-1 overflow-hidden px-[50px]">
        <div class="flex justify-between">
          <div
            v-for="(item, index) in windDirectionData"
            :key="index"
            class="flex min-w-0 flex-1 cursor-default flex-col items-center gap-px"
            :title="`${formatDirTime(item.time)} — ${item.compass} (${item.degrees}°) — ${item.speedLabel}`"
          >
            <svg class="h-4 w-4 transition-transform duration-300" viewBox="0 0 24 24" :style="{ transform: `rotate(${item.degrees}deg)` }">
              <path d="M12 2 L15 10 L12 8 L9 10 Z" :fill="item.color" />
              <line x1="12" y1="8" x2="12" y2="22" :stroke="item.color" stroke-width="2" stroke-linecap="round" />
            </svg>
            <span class="text-[9px] font-semibold leading-tight text-base-content/80">{{ item.speedText }}</span>
            <span class="text-[9px] leading-tight text-base-content/50">{{ formatShortTime(item.time) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { convertWindSpeed, convertTemperature, degreesToCompass } from '../../utils/format.js'
import { useUnits } from '../../composables/useUnits.js'
import { chartColors, windColor } from '../../utils/chartColors.js'

use([CanvasRenderer, BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent])

const props = defineProps({
  times: { type: Array, default: () => [] },
  windSpeeds: { type: Array, default: () => [] },
  windGusts: { type: Array, default: () => [] },
  windDirections: { type: Array, default: () => [] },
  temperatures: { type: Array, default: () => [] },
  pressures: { type: Array, default: () => [] }
})

const { windUnit, tempUnit } = useUnits()

const windDirectionData = computed(() => {
  const data = []
  for (let i = 0; i < props.windDirections.length; i += 3) {
    const dir = props.windDirections[i]
    const speed = props.windSpeeds[i] || 0
    if (dir !== null && dir !== undefined) {
      const converted = convertWindSpeed(speed, windUnit.value)
      const unitLabel = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
      data.push({
        time: props.times[i],
        degrees: dir,
        compass: degreesToCompass(dir),
        color: windColor(speed),
        speedText: Math.round(converted),
        speedLabel: `${Math.round(converted)} ${unitLabel}`
      })
    }
  }
  return data
})

function formatDirTime(timeStr) {
  if (!timeStr) return ''
  return new Date(timeStr).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
}

function formatShortTime(timeStr) {
  if (!timeStr) return ''
  return new Date(timeStr).toLocaleTimeString('en-US', { hour: 'numeric', hour12: true })
}

const formattedTemp = computed(() => {
  const temps = props.temperatures.filter(t => t !== null)
  if (!temps.length) return '—'
  const avg = temps.reduce((a, b) => a + b, 0) / temps.length
  const converted = convertTemperature(avg, tempUnit.value)
  const unit = tempUnit.value === 'c' ? '°C' : '°F'
  return `${Math.round(converted)}${unit}`
})

const pressureStats = computed(() => {
  const pressures = props.pressures.filter(p => p !== null)
  if (!pressures.length) return { avg: null, trend: 'stable', diff: 0 }
  const avg = pressures.reduce((a, b) => a + b, 0) / pressures.length
  const diff = pressures[pressures.length - 1] - pressures[0]
  let trend = 'stable'
  if (diff > 2) trend = 'rising'
  else if (diff < -2) trend = 'falling'
  return { avg, trend, diff }
})

const formattedPressure = computed(() => {
  if (pressureStats.value.avg === null) return '—'
  return `${Math.round(pressureStats.value.avg)}hPa`
})

const pressureTrendArrow = computed(() => {
  const t = pressureStats.value.trend
  if (t === 'falling') return '↘'
  if (t === 'rising') return '↗'
  return '→'
})

const pressureTrendLabel = computed(() => {
  const t = pressureStats.value.trend
  if (t === 'falling') return 'Falling'
  if (t === 'rising') return 'Rising'
  return 'Stable'
})

const pressureTrendBadge = computed(() => {
  const t = pressureStats.value.trend
  if (t === 'falling') return 'badge badge-success badge-sm'
  if (t === 'rising') return 'badge badge-error badge-sm'
  return 'badge badge-ghost badge-sm'
})

const chartOption = computed(() => {
  const timeLabels = props.times.map(t => {
    const date = new Date(t)
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  })

  const windUnitLabel = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
  const convertedWinds = props.windSpeeds.map(w => convertWindSpeed(w, windUnit.value))
  const convertedGusts = props.windGusts.map(g => convertWindSpeed(g, windUnit.value))

  const validPressures = props.pressures.filter(p => p !== null)
  const pMin = validPressures.length ? Math.min(...validPressures) : 1000
  const pMax = validPressures.length ? Math.max(...validPressures) : 1030
  const pressureAxisMin = Math.floor(pMin - 5)
  const pressureAxisMax = Math.ceil(pMax + 5)

  return {
    grid: { left: 50, right: 55, top: 40, bottom: 30 },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        let result = params[0].name + '<br/>'
        params.forEach(p => {
          if (p.seriesName === 'Pressure') {
            result += `${p.marker} ${p.seriesName}: ${p.value.toFixed(1)} hPa<br/>`
          } else {
            result += `${p.marker} ${p.seriesName}: ${p.value.toFixed(1)} ${windUnitLabel}<br/>`
          }
        })
        return result
      }
    },
    legend: { top: 0, textStyle: { fontSize: 11 } },
    xAxis: {
      type: 'category',
      data: timeLabels,
      axisLabel: { show: false }
    },
    yAxis: [
      {
        type: 'value',
        name: `Speed (${windUnitLabel})`,
        nameTextStyle: { fontSize: 10 },
        position: 'left'
      },
      {
        type: 'value',
        name: 'Pressure (hPa)',
        nameTextStyle: { fontSize: 10 },
        position: 'right',
        min: pressureAxisMin,
        max: pressureAxisMax,
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: 'Wind',
        type: 'bar',
        yAxisIndex: 0,
        data: convertedWinds,
        itemStyle: {
          color: (params) => {
            const rawSpeed = props.windSpeeds[params.dataIndex] || 0
            return windColor(rawSpeed)
          }
        },
        barWidth: '60%'
      },
      {
        name: 'Gusts',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        data: convertedGusts,
        lineStyle: { color: chartColors.error, width: 2 },
        itemStyle: { color: chartColors.error },
        symbol: 'none'
      },
      {
        name: 'Pressure',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        data: props.pressures,
        lineStyle: { color: chartColors.accent, width: 2, type: 'dashed' },
        itemStyle: { color: chartColors.accent },
        symbol: 'none',
        areaStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(193, 72, 172, 0.15)' },
              { offset: 1, color: 'rgba(193, 72, 172, 0.02)' }
            ]
          }
        }
      }
    ]
  }
})
</script>
