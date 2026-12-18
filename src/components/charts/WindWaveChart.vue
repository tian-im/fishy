<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#14b8a6">3</span>
        <h3 class="text-base font-semibold text-base-content">{{ t('chart.windTitle') }}</h3>
      </div>
      <div class="h-[440px]">
        <v-chart :option="chartOption" autoresize group="fishy" />
      </div>

      <div class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-base-content/60">
        <span><span class="mr-1 inline-block h-0.5 w-4 align-middle" :style="{ background: chartColors.windLine }"></span>{{ t('chart.wind') }}</span>
        <span><span class="mr-1 inline-block h-0.5 w-4 align-middle" :style="dashSwatch(chartColors.gustLine)"></span>{{ t('chart.gust') }}</span>
        <span><span class="mr-1 inline-block h-0.5 w-4 align-middle" :style="{ background: chartColors.pressureLine }"></span>{{ t('chart.pressure') }}</span>
        <span><span class="mr-1 inline-block h-0.5 w-4 align-middle" :style="{ background: chartColors.waveLine }"></span>{{ t('chart.wave') }}</span>
        <span><span class="mr-1 inline-block h-0.5 w-4 align-middle" :style="dashSwatch(chartColors.periodLine)"></span>{{ t('chart.period') }}</span>
        <span><span class="mr-1 inline-block h-2 w-2 align-middle" style="background:#94a3b8"></span>{{ t('chart.arrows') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="sun-foggy-line" /> {{ t('chart.dawn') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="sun-line" class="text-amber-500" /> {{ t('chart.sunrise') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="sun-line" class="text-orange-500" /> {{ t('chart.sunset') }}</span>
        <span class="flex items-center gap-1 text-base-content/60"><AppIcon name="moon-line" /> {{ t('chart.dusk') }}</span>
        <span v-if="now" class="whitespace-nowrap text-base-content/70">│ {{ t('chart.now') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import VChart from 'vue-echarts'
import AppIcon from '../AppIcon.vue'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { LineChart, ScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, AxisPointerComponent, MarkLineComponent, MarkAreaComponent } from 'echarts/components'
import { convertWindSpeed, convertHeight, formatAxisNumber } from '../../utils/format.js'
import { useUnits } from '../../composables/useUnits.js'
import { useI18n } from '../../composables/useI18n.js'
import { chartColors, windArrowStyle, waveArrowStyle, skyBands, sunMarkLine } from '../../utils/chartColors.js'

use([CanvasRenderer, LineChart, ScatterChart, GridComponent, TooltipComponent, AxisPointerComponent, MarkLineComponent, MarkAreaComponent])

const props = defineProps({
  times: { type: Array, default: () => [] },
  windSpeeds: { type: Array, default: () => [] },
  windGusts: { type: Array, default: () => [] },
  windDirections: { type: Array, default: () => [] },
  waveHeights: { type: Array, default: () => [] },
  waveDirections: { type: Array, default: () => [] },
  swellPeriods: { type: Array, default: () => [] },
  pressures: { type: Array, default: () => [] },
  sunrise: String,
  sunset: String,
  dawn: String,
  dusk: String,
  now: { type: Number, default: null }
})

const { windUnit, heightUnit } = useUnits()
const { t } = useI18n()

// 手机窄屏上 24 个逐时风向箭头挤在一起，改为每 2 小时一个（step 2）；
// 桌面保持每小时（step 1）。
const isNarrow = ref(false)
let mql = null
const onBreakpointChange = (e) => { isNarrow.value = e.matches }
onMounted(() => {
  mql = window.matchMedia('(max-width: 639px)')
  isNarrow.value = mql.matches
  mql.addEventListener('change', onBreakpointChange)
})
onBeforeUnmount(() => {
  mql?.removeEventListener('change', onBreakpointChange)
})

function toMs(t) {
  return t ? new Date(t).getTime() : null
}

function fmtHM(ms) {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function dashSwatch(color) {
  return { backgroundImage: `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 8px)` }
}

// Direction arrows: a real arrow symbol (solid fill + outline), centered on
// the line point and rotated toward the source. On hover the fill deepens but
// stays lighter than the outline. Rows are [ts, mag, dir, raw].
function arrowSeries(xIdx, yIdx, name, rows, styleFn, step) {
  const sampled = []
  for (let i = 0; i < rows.length; i += step) {
    const row = rows[i]
    if (row[1] != null && row[2] != null) sampled.push(row)
  }
  return {
    name,
    type: 'scatter',
    xAxisIndex: xIdx,
    yAxisIndex: yIdx,
    symbol: 'path://M0,-10 L5,-3 L2,-3 L2,10 L-2,10 L-2,-3 L-5,-3 Z',
    symbolSize: 14,
    z: 20,
    tooltip: { show: false },
    data: sampled.map(([t, mag, dir, raw]) => {
      const style = styleFn(raw)
      return {
        value: [t, mag],
        symbolRotate: dir,
        itemStyle: { color: style.fill, borderColor: style.outline, borderWidth: 1.5 },
        emphasis: { itemStyle: { color: style.hover } }
      }
    })
  }
}

const chartOption = computed(() => {
  const ts = props.times.map(toMs)
  const windUnitLabel = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
  const heightUnitLabel = heightUnit.value === 'm' ? 'm' : 'ft'

  const convertedWind = props.windSpeeds.map(w => convertWindSpeed(w, windUnit.value))
  const convertedGust = props.windGusts.map(g => convertWindSpeed(g, windUnit.value))
  const convertedWave = props.waveHeights.map(h => convertHeight(h, heightUnit.value))

  const windRows = props.windSpeeds.map((w, i) => [ts[i], +convertedWind[i].toFixed(1), props.windDirections[i], w])
  const waveRows = props.waveHeights.map((h, i) => [ts[i], +convertedWave[i].toFixed(2), props.waveDirections[i], h])

  const validPres = props.pressures.filter(p => p != null)
  const pmin = validPres.length ? Math.floor(Math.min(...validPres)) - 2 : 1000
  const pmax = validPres.length ? Math.ceil(Math.max(...validPres)) + 2 : 1030

  const maxWind = Math.max(...convertedWind.filter(v => v != null), ...convertedGust.filter(v => v != null), 1) * 1.3
  const maxWave = Math.max(...convertedWave.filter(v => v != null), 0.5) * 1.4

  const sunriseMs = toMs(props.sunrise)
  const sunsetMs = toMs(props.sunset)
  const dawnMs = toMs(props.dawn)
  const duskMs = toMs(props.dusk)

  function buildMarkline(withLabel) {
    const data = []
    if (dawnMs) data.push(sunMarkLine(dawnMs, t('chart.dawn')))
    if (sunriseMs) data.push(sunMarkLine(sunriseMs, t('chart.sunrise')))
    if (sunsetMs) data.push(sunMarkLine(sunsetMs, t('chart.sunset')))
    if (duskMs) data.push(sunMarkLine(duskMs, t('chart.dusk')))
    if (props.now) {
      data.push({ xAxis: props.now, lineStyle: { color: '#021431', type: 'solid', width: 1.5 }, label: withLabel ? { formatter: t('chart.now'), position: 'insideEndTop', fontSize: 9, color: '#021431' } : { show: false } })
    }
    return { symbol: 'none', silent: false, data }
  }

  // Day/night background per grid, spanning its left (primary) axis height.
  const markArea = (yMax) => ({
    silent: true,
    label: { show: false },
    data: skyBands(ts, 0, yMax, dawnMs, sunriseMs, sunsetMs, duskMs)
  })

  const timeAxis = (gridIndex, showLabel) => ({
    gridIndex,
    type: 'time',
    min: ts.length ? ts[0] : undefined,
    max: ts.length ? ts[ts.length - 1] : undefined,
    axisLabel: { formatter: (v) => fmtHM(v), hideOverlap: true, show: showLabel },
    axisLine: { lineStyle: { color: '#cbd5e1' } },
    axisTick: { show: false }
  })

  return {
    axisPointer: { link: [{ xAxisIndex: 'all' }] },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross' },
      formatter: (params) => {
        if (!params || !params.length) return ''
        const p0 = params[0]
        const t = Array.isArray(p0.value) ? fmtHM(p0.value[0]) : ''
        let s = `<b>${t}</b>`
        params.forEach(p => {
          const v = Array.isArray(p.value) ? p.value[1] : p.value
          if (v == null) return
          s += `<br/>${p.marker}${p.seriesName}: ${(+v).toFixed(1)}`
        })
        return s
      }
    },
    grid: [
      { left: 46, right: 46, top: '3%', height: '42%' },
      { left: 46, right: 46, top: '50%', height: '42%' }
    ],
    xAxis: [timeAxis(0, false), timeAxis(1, true)],
    yAxis: [
      { gridIndex: 0, type: 'value', name: t('chart.windAxis', { unit: windUnitLabel }), min: 0, max: Math.ceil(maxWind), nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8', formatter: formatAxisNumber }, splitLine: { lineStyle: { color: '#eef2f7' } } },
      { gridIndex: 0, type: 'value', name: t('chart.pressureAxis'), min: pmin, max: pmax, position: 'right', nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8', formatter: formatAxisNumber }, splitLine: { show: false } },
      { gridIndex: 1, type: 'value', name: t('chart.waveAxis', { unit: heightUnitLabel }), min: 0, max: Math.ceil(maxWave * 10) / 10, nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8', formatter: formatAxisNumber }, splitLine: { lineStyle: { color: '#eef2f7' } } },
      { gridIndex: 1, type: 'value', name: t('chart.periodAxis'), min: 0, position: 'right', nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8', formatter: formatAxisNumber }, splitLine: { show: false } }
    ],
    series: [
      { name: t('chart.wind'), type: 'line', xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, symbol: 'path://M0,-10 L5,-3 L2,-3 L2,10 L-2,10 L-2,-3 L-5,-3 Z', symbolSize: 12, itemStyle: { color: chartColors.windLine }, lineStyle: { color: chartColors.windLine, width: 2 }, data: props.windSpeeds.map((w, i) => [ts[i], w == null ? null : +convertedWind[i].toFixed(1)]), markLine: buildMarkline(true), markArea: markArea(Math.ceil(maxWind)) },
      { name: t('chart.gust'), type: 'line', xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, itemStyle: { color: chartColors.gustLine }, lineStyle: { color: chartColors.gustLine, width: 1.5, type: 'dashed' }, data: props.windGusts.map((g, i) => [ts[i], g == null ? null : +convertedGust[i].toFixed(1)]) },
      { name: t('chart.pressure'), type: 'line', xAxisIndex: 0, yAxisIndex: 1, smooth: true, showSymbol: false, itemStyle: { color: chartColors.pressureLine }, lineStyle: { color: chartColors.pressureLine, width: 1.5 }, data: props.pressures.map((p, i) => [ts[i], p == null ? null : +p.toFixed(1)]) },
      arrowSeries(0, 0, t('chart.windDirection'), windRows, windArrowStyle, isNarrow.value ? 2 : 1),
      { name: t('chart.wave'), type: 'line', xAxisIndex: 1, yAxisIndex: 2, smooth: true, showSymbol: false, symbol: 'path://M0,-10 L5,-3 L2,-3 L2,10 L-2,10 L-2,-3 L-5,-3 Z', symbolSize: 12, itemStyle: { color: chartColors.waveLine }, lineStyle: { color: chartColors.waveLine, width: 2 }, areaStyle: { color: chartColors.waveArea }, data: props.waveHeights.map((h, i) => [ts[i], h == null ? null : +convertedWave[i].toFixed(2)]), markLine: buildMarkline(false), markArea: markArea(Math.ceil(maxWave * 10) / 10) },
      arrowSeries(1, 2, t('chart.waveDirection'), waveRows, waveArrowStyle, isNarrow.value ? 2 : 1),
      { name: t('chart.period'), type: 'line', xAxisIndex: 1, yAxisIndex: 3, smooth: true, showSymbol: true, symbol: 'circle', symbolSize: 5, itemStyle: { color: chartColors.periodLine }, lineStyle: { color: chartColors.periodLine, width: 1.2 }, data: props.swellPeriods.map((v, i) => [ts[i], v == null ? null : +v.toFixed(1)]) }
    ]
  }
})
</script>
