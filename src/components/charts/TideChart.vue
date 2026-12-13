<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#0ea5e9">2</span>
        <h3 class="text-base font-semibold text-base-content">{{ t('chart.tideTitle') }}</h3>
      </div>
      <div class="h-[220px]">
        <v-chart :option="chartOption" autoresize group="fishy" />
      </div>

      <div class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-base-content/60">
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" :style="{ background: chartColors.primary }"></span>{{ t('chart.tide') }}</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" :style="{ background: chartColors.swellLine }"></span>{{ t('chart.swell') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="sun-foggy-line" /> {{ t('chart.dawn') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="sun-line" class="text-amber-500" /> {{ t('chart.sunrise') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="sun-line" class="text-orange-500" /> {{ t('chart.sunset') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="moon-line" /> {{ t('chart.dusk') }}</span>
        <span v-if="now" class="whitespace-nowrap text-base-content/70">│ {{ t('chart.now') }}</span>
      </div>

      <!-- 潮汐极值 + 洋流 -->
      <div class="flex flex-wrap justify-center gap-3 border-t border-base-200 pt-3">
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="arrow-up-line" class="text-success" /> {{ t('chart.highTide') }} {{ highTideText }}
        </span>
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="arrow-down-line" class="text-error" /> {{ t('chart.lowTide') }} {{ lowTideText }}
        </span>
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="windy-line" /> {{ t('chart.currentSpeed') }} {{ formattedVelocity }}
        </span>
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="compass-3-line" /> {{ t('chart.currentDirection') }}
          <AppIcon
            name="arrow-up-line"
            :style="{ transform: `rotate(${currentDirection}deg)`, color: chartColors.primary }"
          />
          {{ directionText }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import VChart from 'vue-echarts'
import AppIcon from '../AppIcon.vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, AxisPointerComponent, MarkPointComponent, MarkLineComponent, MarkAreaComponent } from 'echarts/components'
import { convertHeight, formatTime, degreesToCompass, convertWindSpeed, formatAxisNumber } from '../../utils/format.js'
import { useUnits } from '../../composables/useUnits.js'
import { useI18n } from '../../composables/useI18n.js'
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
const { t, localeCode } = useI18n()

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
    markLineData.push(sunMarkLine(toMs(props.dawn), t('chart.dawn')))
  }
  if (toMs(props.sunrise)) {
    markLineData.push(sunMarkLine(toMs(props.sunrise), t('chart.sunrise')))
  }
  if (toMs(props.sunset)) {
    markLineData.push(sunMarkLine(toMs(props.sunset), t('chart.sunset')))
  }
  if (toMs(props.dusk)) {
    markLineData.push(sunMarkLine(toMs(props.dusk), t('chart.dusk')))
  }
  if (props.now) {
    markLineData.push({ xAxis: props.now, lineStyle: { color: '#021431', type: 'solid', width: 1.5 }, label: { formatter: t('chart.now'), position: 'insideEndTop', fontSize: 9, color: '#021431' } })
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
        name: t('chart.tideAxis', { unit }),
        min: yMin,
        max: yMax,
        nameTextStyle: { fontSize: 10 },
        axisLabel: { fontSize: 9, formatter: formatAxisNumber },
        splitLine: { lineStyle: { color: '#eef2f7' } }
      },
      {
        type: 'value',
        name: t('chart.swellAxis', { unit }),
        position: 'right',
        nameTextStyle: { fontSize: 10 },
        axisLabel: { fontSize: 9, formatter: formatAxisNumber },
        splitLine: { show: false }
      }
    ],
    series: [
      {
        name: t('chart.tide'),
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
        name: t('chart.swell'),
        type: 'line',
        yAxisIndex: 1,
        smooth: true,
        showSymbol: false,
        data: convertedSwells.map((v, i) => [ts[i], +v.toFixed(2)]),
        itemStyle: { color: chartColors.swellLine },
        lineStyle: { color: chartColors.swellLine, width: 1.5, type: 'dashed' }
      }
    ]
  }
})

const highTideText = computed(() => {
  if (!props.highTides.length) return '—'
  return props.highTides.map(tide => `${formatTime(tide.time, localeCode.value)} ${formatHeight(tide.height)}`).join(' · ')
})

const lowTideText = computed(() => {
  if (!props.lowTides.length) return '—'
  return props.lowTides.map(tide => `${formatTime(tide.time, localeCode.value)} ${formatHeight(tide.height)}`).join(' · ')
})

const formattedVelocity = computed(() => {
  if (props.currentVelocity === null || props.currentVelocity === undefined) return '—'
  const converted = convertWindSpeed(props.currentVelocity, windUnit.value)
  const unit = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
  return `${converted.toFixed(1)} ${unit}`
})

const directionText = computed(() => {
  if (props.currentDirection === null || props.currentDirection === undefined) return '—'
  return degreesToCompass(props.currentDirection, localeCode.value)
})
</script>
