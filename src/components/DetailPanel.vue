<template>
  <div class="p-4">
    <h2 class="mb-3 text-lg font-semibold text-base-content">{{ formattedDate }}</h2>

    <div class="flex flex-col gap-3">
      <VerdictSection
        :score="rating.score"
        :verdict="rating.label"
        :weatherIcon="weatherIcon"
        :weatherDescZh="weatherDescZh"
        :weatherDescEn="weatherDescEn"
        :tempMax="dayWeather?.tempMax"
        :tempMin="dayWeather?.tempMin"
        :precipitation="dayWeather?.precipitation ?? 0"
      />

      <details class="overflow-hidden rounded-box border border-base-300 bg-base-100 text-sm">
        <summary class="cursor-pointer select-none px-4 py-2.5 font-medium text-base-content">
          <AppIcon name="compass-3-line" class="mr-1.5" />信息按科学重要性排序 · 排序依据
        </summary>
        <ol class="space-y-1.5 border-t border-base-200 px-4 py-2.5 text-xs text-base-content/70">
          <li><b class="text-amber-600">① 光照与昼夜节律（含水温）</b> <span class="text-base-content/40">Light &amp; rhythm · Water temp</span> — 晨昏窗口最基础、最稳定；水温决定代谢上限</li>
          <li><b class="text-sky-600">② 潮汐与水流</b> <span class="text-base-content/40">Tide &amp; current</span> — 近海/河口关键，搬运饵料（含涌浪）</li>
          <li><b class="text-teal-600">③ 风、浪、气压</b> <span class="text-base-content/40">Wind, waves &amp; pressure</span> — 通过水体扰动起作用</li>
        </ol>
      </details>

      <BiteTimesSection
        :majors="biteTimes.majors"
        :minors="biteTimes.minors"
        :moonPhase="biteTimes.moonPhase"
        :moonPhaseName="biteTimes.moonPhaseName"
        :moonIllumination="biteTimes.moonIllumination"
        :sunrise="biteTimes.sunrise"
        :sunset="biteTimes.sunset"
        :seaTemp="marineSummary?.seaTemp"
        :seaTempTrend="seaTempTrend"
      />

      <TideChart
        :times="tideData.times"
        :heights="tideData.heights"
        :swellHeights="marineHourly?.swellHeight || []"
        :highTides="tideData.highTides"
        :lowTides="tideData.lowTides"
        :sunrise="sunTimes?.sunrise"
        :sunset="sunTimes?.sunset"
        :dawn="sunTimes?.dawn"
        :dusk="sunTimes?.dusk"
        :now="now"
        :currentVelocity="avgCurrentVelocity"
        :currentDirection="avgCurrentDirection"
      />

      <WindWaveChart
        :times="weatherHourly?.time || []"
        :windSpeeds="weatherHourly?.windSpeed || []"
        :windGusts="weatherHourly?.windGusts || []"
        :windDirections="weatherHourly?.windDirection || []"
        :waveHeights="marineHourly?.waveHeight || []"
        :waveDirections="marineHourly?.waveDirection || []"
        :swellPeriods="marineHourly?.swellPeriod || []"
        :pressures="weatherHourly?.pressure || []"
        :sunrise="sunTimes?.sunrise"
        :sunset="sunTimes?.sunset"
        :dawn="sunTimes?.dawn"
        :dusk="sunTimes?.dusk"
        :now="now"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'
import { connect } from 'echarts/core'
import TideChart from './charts/TideChart.vue'
import WindWaveChart from './charts/WindWaveChart.vue'
import VerdictSection from './VerdictSection.vue'
import BiteTimesSection from './BiteTimesSection.vue'
import { getWmoInfo, getWmoZh } from '../utils/wmoCodes.js'

const props = defineProps({
  rating: { type: Object, default: () => ({ score: 0, label: '', factors: { light: 50, tide: 50, temp: 50, windWave: 50, pressure: 50 } }) },
  now: { type: Number, default: null },
  dayWeather: Object,
  marineHourly: Object,
  weatherHourly: Object,
  tideData: Object,
  biteTimes: Object,
  marineSummary: Object,
  sunTimes: Object
})

const formattedDate = computed(() => {
  if (!props.dayWeather?.date) return ''
  const date = new Date(props.dayWeather.date)
  return date.toLocaleDateString('zh-CN', { weekday: 'long', month: 'long', day: 'numeric' })
})

const weatherCode = computed(() => {
  const codes = props.dayWeather?.weatherCode || []
  if (!codes.length) return null
  return Math.round(codes.reduce((a, b) => a + (b || 0), 0) / codes.length)
})

const weatherIcon = computed(() => {
  if (weatherCode.value === null) return 'question-line'
  return getWmoInfo(weatherCode.value).icon
})

const weatherDescZh = computed(() => {
  if (weatherCode.value === null) return '—'
  return getWmoZh(weatherCode.value)
})

const weatherDescEn = computed(() => {
  if (weatherCode.value === null) return '—'
  return getWmoInfo(weatherCode.value).description
})

const seaTempTrend = computed(() => {
  const temps = (props.marineHourly?.seaTemp || []).filter(t => t !== null)
  if (temps.length < 2) return 'stable'
  const diff = temps[temps.length - 1] - temps[0]
  if (diff > 0.5) return 'rising'
  if (diff < -0.5) return 'falling'
  return 'stable'
})

const avgCurrentVelocity = computed(() => {
  const velocities = props.marineHourly?.currentVelocity?.filter(v => v !== null) || []
  if (!velocities.length) return null
  return velocities.reduce((a, b) => a + b, 0) / velocities.length
})

const avgCurrentDirection = computed(() => {
  const directions = props.marineHourly?.currentDirection?.filter(d => d !== null) || []
  if (!directions.length) return null
  const sinSum = directions.reduce((sum, d) => sum + Math.sin(d * Math.PI / 180), 0)
  const cosSum = directions.reduce((sum, d) => sum + Math.cos(d * Math.PI / 180), 0)
  let avg = Math.atan2(sinSum, cosSum) * 180 / Math.PI
  if (avg < 0) avg += 360
  return avg
})

// 潮汐图与风浪图通过同一个 group 联动：hover 任一图时竖线/tooltip 同步。
onMounted(() => connect('fishy'))
</script>
