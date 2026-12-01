<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#14b8a6">4</span>
        <h3 class="text-base font-semibold text-base-content">风与浪</h3>
        <span class="text-[10px] uppercase tracking-wide text-base-content/40">Wind &amp; Waves</span>
        <span class="ml-auto badge badge-ghost badge-sm">气压并入</span>
      </div>
      <div class="h-[480px]">
        <v-chart :option="chartOption" autoresize />
      </div>

      <div class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-base-content/60">
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#22c55e"></span>风速 &lt;20</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#eab308"></span>风速 20–40</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#ef4444"></span>风速 ≥40</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#3b82f6"></span>浪高 / 浪向</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#6366f1"></span>涌浪周期</span>
        <span><span class="mr-1 inline-block h-2.5 w-2.5 rounded-sm align-middle" style="background:#94a3b8"></span>气压</span>
        <span class="text-amber-500">🌅 日出</span>
        <span class="text-orange-400">🌇 日落</span>
        <span v-if="now" class="text-base-content/70">│ 现在</span>
      </div>
      <p class="mt-2 text-xs leading-snug text-base-content/50">
        ↑ 箭头指向来向，颜色按风速分级、深浅随量级；风浪作用在“水体扰动”而非浪高本身。
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import VChart from 'vue-echarts'
import { use } from 'echarts/core'
import { CanvasRenderer } from 'echarts/renderers'
import { BarChart, LineChart, CustomChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, MarkLineComponent } from 'echarts/components'
import { convertWindSpeed, convertHeight } from '../../utils/format.js'
import { useUnits } from '../../composables/useUnits.js'
import { windColor, windShade, waveColor, waveShade } from '../../utils/chartColors.js'

use([CanvasRenderer, BarChart, LineChart, CustomChart, GridComponent, TooltipComponent, MarkLineComponent])

const props = defineProps({
  times: { type: Array, default: () => [] },
  windSpeeds: { type: Array, default: () => [] },
  windDirections: { type: Array, default: () => [] },
  waveHeights: { type: Array, default: () => [] },
  waveDirections: { type: Array, default: () => [] },
  swellPeriods: { type: Array, default: () => [] },
  pressures: { type: Array, default: () => [] },
  sunrise: String,
  sunset: String,
  now: { type: Number, default: null }
})

const { windUnit, heightUnit } = useUnits()

function toMs(t) {
  return t ? new Date(t).getTime() : null
}

function fmtHM(ms) {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

// Direction arrows anchored at each bar top, rotated to point toward the
// source, colored/shaded by magnitude. Rows are [ts, mag, dir, raw].
function arrowSeries(xIdx, yIdx, name, rows, colorFn, shadeFn, step) {
  const sampled = []
  for (let i = 0; i < rows.length; i += step) sampled.push(rows[i])
  return {
    name,
    type: 'custom',
    xAxisIndex: xIdx,
    yAxisIndex: yIdx,
    silent: true,
    z: 20,
    renderItem: (params, api) => {
      const t = api.value(0)
      const mag = api.value(1)
      const dir = api.value(2)
      const raw = api.value(3)
      if (t == null || mag == null || dir == null) return null
      const pt = api.coord([t, mag])
      if (!pt) return null
      const x = pt[0]
      const y = pt[1]
      const len = 12
      const rad = (dir * Math.PI) / 180
      const dx = Math.sin(rad) * len
      const dy = -Math.cos(rad) * len
      const ax = x + dx
      const ay = y + dy
      const head = 5
      const bx = ax - (dx / len) * head
      const by = ay - (dy / len) * head
      const pxx = Math.cos(rad) * head * 0.55
      const pyy = Math.sin(rad) * head * 0.55
      const color = colorFn(raw)
      const op = shadeFn(raw)
      return {
        type: 'group',
        children: [
          { type: 'line', shape: { x1: x, y1: y, x2: ax, y2: ay }, style: { stroke: color, lineWidth: 2, opacity: op } },
          { type: 'polygon', shape: { points: [[ax, ay], [bx + pxx, by + pyy], [bx - pxx, by - pyy]] }, style: { fill: color, opacity: op } }
        ]
      }
    },
    data: sampled
  }
}

const chartOption = computed(() => {
  const ts = props.times.map(toMs)
  const windUnitLabel = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
  const heightUnitLabel = heightUnit.value === 'm' ? 'm' : 'ft'

  const convertedWind = props.windSpeeds.map(w => convertWindSpeed(w, windUnit.value))
  const convertedWave = props.waveHeights.map(h => convertHeight(h, heightUnit.value))

  const windRows = props.windSpeeds.map((w, i) => [ts[i], +convertedWind[i].toFixed(1), props.windDirections[i], w])
  const waveRows = props.waveHeights.map((h, i) => [ts[i], +convertedWave[i].toFixed(2), props.waveDirections[i], h])
  const windRangeData = (lo, hi) => props.windSpeeds.map((w, i) => {
    if (w == null) return [ts[i], null]
    return [ts[i], (w >= lo && w < hi) ? +convertedWind[i].toFixed(1) : null]
  })

  const validPres = props.pressures.filter(p => p != null)
  const pmin = validPres.length ? Math.floor(Math.min(...validPres)) - 2 : 1000
  const pmax = validPres.length ? Math.ceil(Math.max(...validPres)) + 2 : 1030

  const maxWind = Math.max(...convertedWind.filter(v => v != null), 1) * 1.3
  const maxWave = Math.max(...convertedWave.filter(v => v != null), 0.5) * 1.4

  const sunriseMs = toMs(props.sunrise)
  const sunsetMs = toMs(props.sunset)

  function buildMarkline(withLabel) {
    const data = []
    if (sunriseMs) {
      data.push({ xAxis: sunriseMs, lineStyle: { color: '#f59e0b', type: 'dashed', width: 1 }, label: withLabel ? { formatter: '🌅', position: 'insideEndTop', fontSize: 10 } : { show: false } })
    }
    if (sunsetMs) {
      data.push({ xAxis: sunsetMs, lineStyle: { color: '#fb923c', type: 'dashed', width: 1 }, label: withLabel ? { formatter: '🌇', position: 'insideEndTop', fontSize: 10 } : { show: false } })
    }
    if (props.now) {
      data.push({ xAxis: props.now, lineStyle: { color: '#021431', type: 'solid', width: 1.5 }, label: withLabel ? { formatter: '现在', position: 'insideEndTop', fontSize: 9, color: '#021431' } : { show: false } })
    }
    return { symbol: 'none', silent: true, data }
  }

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
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross', link: [{ xAxisIndex: 'all' }] },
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
      { left: 46, right: 20, top: '3%', height: '20%' },
      { left: 46, right: 20, top: '29%', height: '20%' },
      { left: 46, right: 20, top: '55%', height: '17%' },
      { left: 46, right: 20, top: '78%', height: '17%' }
    ],
    xAxis: [timeAxis(0, false), timeAxis(1, false), timeAxis(2, false), timeAxis(3, true)],
    yAxis: [
      { gridIndex: 0, type: 'value', name: `风速 ${windUnitLabel}`, min: 0, max: Math.ceil(maxWind), nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
      { gridIndex: 1, type: 'value', name: `浪高 ${heightUnitLabel}`, min: 0, max: Math.ceil(maxWave * 10) / 10, nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
      { gridIndex: 2, type: 'value', name: '周期 s', min: 0, nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { lineStyle: { color: '#eef2f7' } } },
      { gridIndex: 3, type: 'value', name: '气压 hPa', min: pmin, max: pmax, nameTextStyle: { fontSize: 9, color: '#94a3b8' }, axisLabel: { fontSize: 9, color: '#94a3b8' }, splitLine: { lineStyle: { color: '#eef2f7' } } }
    ],
    series: [
      { name: '风速', type: 'line', xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, connectNulls: false, lineStyle: { color: '#22c55e', width: 2 }, data: windRangeData(-Infinity, 20), markLine: buildMarkline(true) },
      { name: '风速', type: 'line', xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, connectNulls: false, lineStyle: { color: '#eab308', width: 2 }, data: windRangeData(20, 40) },
      { name: '风速', type: 'line', xAxisIndex: 0, yAxisIndex: 0, smooth: true, showSymbol: false, connectNulls: false, lineStyle: { color: '#ef4444', width: 2 }, data: windRangeData(40, Infinity) },
      arrowSeries(0, 0, '风向', windRows, windColor, windShade, 2),
      { name: '浪高', type: 'line', xAxisIndex: 1, yAxisIndex: 1, smooth: true, showSymbol: false, lineStyle: { color: '#3b82f6', width: 2 }, areaStyle: { color: 'rgba(59,130,246,.10)' }, data: props.waveHeights.map((h, i) => [ts[i], h == null ? null : +convertedWave[i].toFixed(2)]), markLine: buildMarkline(false) },
      arrowSeries(1, 1, '浪向', waveRows, waveColor, waveShade, 2),
      {
        name: '涌浪周期 Period',
        type: 'line',
        xAxisIndex: 2,
        yAxisIndex: 2,
        smooth: true,
        showSymbol: false,
        data: props.swellPeriods.map((v, i) => [ts[i], v == null ? null : +v.toFixed(1)]),
        lineStyle: { color: '#6366f1', width: 1.5 },
        areaStyle: { color: 'rgba(99,102,241,.10)' },
        markLine: buildMarkline(false)
      },
      {
        name: '气压 Pressure',
        type: 'line',
        xAxisIndex: 3,
        yAxisIndex: 3,
        smooth: true,
        showSymbol: false,
        data: props.pressures.map((v, i) => [ts[i], v == null ? null : +v.toFixed(1)]),
        lineStyle: { color: '#94a3b8', width: 1.5 },
        areaStyle: { color: 'rgba(148,163,184,.12)' },
        markLine: buildMarkline(false)
      }
    ]
  }
})
</script>
