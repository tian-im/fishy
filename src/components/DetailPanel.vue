<template>
  <div class="p-4">
    <h2 class="mb-3 text-lg font-semibold text-base-content">{{ formattedDate }}</h2>

    <div class="flex flex-col gap-3">
      <VerdictSection
        :score="rating.score"
        :verdict="rating.label"
        :factors="rating.factors"
        :weatherEmoji="weatherEmoji"
        :weatherDesc="weatherDesc"
        :tempMax="dayWeather?.tempMax"
        :tempMin="dayWeather?.tempMin"
        :precipitation="dayWeather?.precipitation ?? 0"
      />

      <BiteTimesSection
        :majors="biteTimes.majors"
        :minors="biteTimes.minors"
        :moonPhase="biteTimes.moonPhase"
        :moonPhaseName="biteTimes.moonPhaseName"
        :moonPhaseEmoji="biteTimes.moonPhaseEmoji"
        :moonIllumination="biteTimes.moonIllumination"
        :sunrise="biteTimes.sunrise"
        :sunset="biteTimes.sunset"
      />

      <TideChart
        :times="tideData.times"
        :heights="tideData.heights"
        :swellHeights="marineHourly?.swellHeight || []"
        :highTides="tideData.highTides"
        :lowTides="tideData.lowTides"
        :sunrise="dayWeather?.sunrise"
        :sunset="dayWeather?.sunset"
        :now="now"
        :currentVelocity="avgCurrentVelocity"
        :currentDirection="avgCurrentDirection"
      />

      <WaterTempSection
        :seaTemp="marineSummary?.seaTemp"
        :seaTempTrend="seaTempTrend"
      />

      <WindWaveChart
        :times="weatherHourly?.time || []"
        :windSpeeds="weatherHourly?.windSpeed || []"
        :windDirections="weatherHourly?.windDirection || []"
        :waveHeights="marineHourly?.waveHeight || []"
        :waveDirections="marineHourly?.waveDirection || []"
        :swellPeriods="marineHourly?.swellPeriod || []"
        :pressures="weatherHourly?.pressure || []"
        :sunrise="dayWeather?.sunrise"
        :sunset="dayWeather?.sunset"
        :now="now"
      />

      <HourlyTable
        :weatherHourly="weatherHourly"
        :marineHourly="marineHourly"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import TideChart from './charts/TideChart.vue'
import WindWaveChart from './charts/WindWaveChart.vue'
import VerdictSection from './VerdictSection.vue'
import WaterTempSection from './WaterTempSection.vue'
import BiteTimesSection from './BiteTimesSection.vue'
import HourlyTable from './HourlyTable.vue'
import { getWmoInfo } from '../utils/wmoCodes.js'

const props = defineProps({
  rating: { type: Object, default: () => ({ score: 0, label: '', factors: { light: 50, tide: 50, temp: 50, windWave: 50, pressure: 50 } }) },
  now: { type: Number, default: null },
  dayWeather: Object,
  marineHourly: Object,
  weatherHourly: Object,
  tideData: Object,
  biteTimes: Object,
  marineSummary: Object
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

const weatherEmoji = computed(() => {
  if (weatherCode.value === null) return '❓'
  return getWmoInfo(weatherCode.value).emoji
})

const weatherDesc = computed(() => {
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
</script>
