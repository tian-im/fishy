<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#0ea5e9">2</span>
        <h3 class="text-base font-semibold text-base-content">潮汐与水流</h3>
        <span class="text-[10px] uppercase tracking-wide text-base-content/40">Tide &amp; Current</span>
      </div>
      <div class="h-[220px]">
        <v-chart :option="chartOption" autoresize group="fishy" />
      </div>

      <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-base-content/60">
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#0069ff"></span>潮高 Tide</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#14b8a6"></span>涌浪 Swell</span>
        <span class="text-base-content/60">🌄 晨光</span>
        <span class="text-base-content/60">🌅 日出</span>
        <span class="text-base-content/60">🌇 日落</span>
        <span class="text-base-content/60">🌆 暮光</span>
        <span v-if="now" class="text-base-content/70">│ 现在</span>
      </div>

      <!-- 潮汐极值 + 洋流 -->
      <div class="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 rounded-lg bg-base-200 px-3 py-2.5 text-sm">
        <span class="text-[11px] uppercase leading-5 text-base-content/50">最高潮 High</span>
        <span class="flex flex-wrap items-center gap-1.5">
          <span v-for="(tide, i) in highTides" :key="'h' + i" class="badge badge-success badge-sm">
            H {{ formatTime(tide.time) }} {{ formatHeight(tide.height) }}
          </span>
        </span>

        <span class="text-[11px] uppercase leading-5 text-base-content/50">最低潮 Low</span>
        <span class="flex flex-wrap items-center gap-1.5">
          <span v-for="(tide, i) in lowTides" :key="'l' + i" class="badge badge-error badge-sm">
            L {{ formatTime(tide.time) }} {{ formatHeight(tide.height) }}
          </span>
        </span>

        <span class="text-[11px] uppercase leading-5 text-base-content/50">流速 Velocity</span>
        <span class="font-semibold text-base-content">{{ formattedVelocity }}</span>

        <span class="text-[11px] uppercase leading-5 text-base-content/50">流向 Direction</span>
        <span class="flex items-center gap-1.5 font-semibold text-base-content">
          <span class="inline-block text-lg" :style="{ transform: `rotate(${currentDirection}deg)`, color: '#0069ff' }">↑</span>
          {{ directionText }}
        </span>
      </div>
      <p class="mt-2 text-xs leading-snug text-base-content/50">潮流搬运饵料并形成回流伏击点；涌浪周期与浪高决定近岸翻浪强度。</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, AxisPointerComponent, MarkPointComponent, MarkLineComponent, MarkAreaComponent } from 'echarts/components'
import { convertHeight, formatTime, degreesToCompass, convertWindSpeed, formatAxisNumber } from '../../utils/format.js'
import { useUnits } from '../../composables/useUnits.js'
import { chartColors, skyBands, sunMarkLine } from '../../utils/chartColors.js'

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, AxisPointerComponent, MarkPointComponent, MarkLineComponent, MarkAreaComponent])

const props = defineProps({
  times: { type: Array, default: () => [] },
  heights: { type: Array, default: () => [] },
  swellHeights: { type: Array, default: () => [] },
  highTides: { type: Array, default: () => [] },
  lowTides: { type: Array, default: () => [] },
  sunrise: String,
  sunset: String,
  dawn: String,
  dusk: String,
  now: { type: Number, default: null },
  currentVelocity: { type: Number, default: null },
  currentDirection: { type: Number, default: null }
})

const { heightUnit, windUnit } = useUnits()

function formatHeight(value) {
  const converted = convertHeight(value, heightUnit.value)
  const unit = heightUnit.value === 'm' ? 'm' : 'ft'
  return `${converted.toFixed(1)}${unit}`
}

function toMs(t) {
  return t ? new Date(t).getTime() : null
}

function fmtHM(ms) {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const chartOption = computed(() => {
  const ts = props.times.map(toMs)
  const unit = heightUnit.value === 'm' ? 'm' : 'ft'
  const convertedHeights = props.heights.map(h => convertHeight(h, heightUnit.value))
  const convertedSwells = props.swellHeights.map(h => convertHeight(h, heightUnit.value))

  const markPoints = [
    ...props.highTides.map(tide => ({
      name: 'H',
      coord: [toMs(tide.time), convertHeight(tide.height, heightUnit.value)],
      value: 'H',
      symbol: 'pin',
      symbolSize: 32,
      itemStyle: { color: chartColors.success },
      label: { fontSize: 9, color: '#fff' }
    })),
    ...props.lowTides.map(tide => ({
      name: 'L',
      coord: [toMs(tide.time), convertHeight(tide.height, heightUnit.value)],
      value: 'L',
      symbol: 'pin',
      symbolSize: 32,
      itemStyle: { color: chartColors.error },
      label: { fontSize: 9, color: '#fff' }
    }))
  ]

  const markLineData = []
  if (toMs(props.dawn)) {
    markLineData.push(sunMarkLine(toMs(props.dawn), '🌄 晨光'))
  }
  if (toMs(props.sunrise)) {
    markLineData.push(sunMarkLine(toMs(props.sunrise), '🌅 日出'))
  }
  if (toMs(props.sunset)) {
    markLineData.push(sunMarkLine(toMs(props.sunset), '🌇 日落'))
  }
  if (toMs(props.dusk)) {
    markLineData.push(sunMarkLine(toMs(props.dusk), '🌆 暮光'))
  }
  if (props.now) {
    markLineData.push({ xAxis: props.now, lineStyle: { color: '#021431', type: 'solid', width: 1.5 }, label: { formatter: '现在', position: 'insideEndTop', fontSize: 9, color: '#021431' } })
  }

  // Tide heights are non-negative (LAT datum); pad the top so the line never
  // touches the grid edge and the sky bands fill the full height.
  const allHeights = [...convertedHeights, ...convertedSwells].filter((v) => v != null && Number.isFinite(v))
  const yMin = 0
  const yMax = allHeights.length ? Math.max(...allHeights) * 1.15 : 3

  const markArea = {
    silent: true,
    label: { show: false },
    data: skyBands(ts, yMin, yMax, toMs(props.dawn), toMs(props.sunrise), toMs(props.sunset), toMs(props.dusk))
  }

  return {
    grid: { left: 46, right: 46, top: 30, bottom: 26 },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const p = params[0]
        const t = Array.isArray(p.value) ? fmtHM(p.value[0]) : ''
        let s = `<b>${t}</b>`
        params.forEach(pp => {
          const v = Array.isArray(pp.value) ? pp.value[1] : pp.value
          s += `<br/>${pp.marker}${pp.seriesName}: ${(+v).toFixed(2)}${unit}`
        })
        return s
      }
    },
    xAxis: {
      type: 'time',
      min: ts.length ? ts[0] : undefined,
      max: ts.length ? ts[ts.length - 1] : undefined,
      axisLabel: { formatter: (v) => fmtHM(v), hideOverlap: true },
      axisLine: { lineStyle: { color: '#cbd5e1' } },
      axisTick: { show: false }
    },
    yAxis: [
      {
        type: 'value',
        name: `潮高 ${unit}`,
        min: yMin,
        max: yMax,
        nameTextStyle: { fontSize: 10 },
        axisLabel: { fontSize: 9, formatter: formatAxisNumber },
        splitLine: { lineStyle: { color: '#eef2f7' } }
      },
      {
        type: 'value',
        name: `涌浪 ${unit}`,
        position: 'right',
        nameTextStyle: { fontSize: 10 },
        axisLabel: { fontSize: 9, formatter: formatAxisNumber },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: '潮高 Tide',
        type: 'line',
        yAxisIndex: 0,
        smooth: true,
        showSymbol: false,
        data: convertedHeights.map((v, i) => [ts[i], +v.toFixed(2)]),
        itemStyle: { color: chartColors.primary },
        lineStyle: { color: chartColors.primary, width: 2 },
        areaStyle: {
          color: {
            type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(0, 105, 255, 0.22)' },
              { offset: 1, color: 'rgba(0, 105, 255, 0.02)' }
            ]
          }
        },
        markPoint: { data: markPoints },
        markLine: { symbol: 'none', silent: false, data: markLineData },
        markArea
      },
      {
        name: '涌浪 Swell',
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        showSymbol: false,
        data: convertedSwells.map((v, i) => [ts[i], +v.toFixed(2)]),
        itemStyle: { color: '#14b8a6' },
        lineStyle: { color: '#14b8a6', width: 1.5, type: 'dashed' }
      }
    ]
  }
})

const formattedVelocity = computed(() => {
  if (props.currentVelocity === null || props.currentVelocity === undefined) return '—'
  const converted = convertWindSpeed(props.currentVelocity, windUnit.value)
  const unit = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
  return `${converted.toFixed(1)} ${unit}`
})

const directionText = computed(() => {
  if (props.currentDirection === null || props.currentDirection === undefined) return '—'
  return degreesToCompass(props.currentDirection)
})
</script>
