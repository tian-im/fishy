<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import AppIcon from './components/AppIcon.vue'
import HeaderBar from './components/HeaderBar.vue'
import DayTabs from './components/DayTabs.vue'
import DetailPanel from './components/DetailPanel.vue'
import UnitToggle from './components/UnitToggle.vue'
import { useLocation } from './composables/useLocation.js'
import { useWeather } from './composables/useWeather.js'
import { useMarine } from './composables/useMarine.js'
import { useTides } from './composables/useTides.js'
import { useBiteTimes } from './composables/useBiteTimes.js'
import { useFishingRating } from './composables/useFishingRating.js'
import { useUnits } from './composables/useUnits.js'
import { sunTimesLocal } from './utils/solunar.js'

const { location } = useLocation()
const { weatherData, fetchWeather, getDayData, getPressureTrend } = useWeather()
const { marineData, fetchMarine, getDayMarineData, getDaySummary } = useMarine()
const { fetchTides, getDayTideData } = useTides()
const { calculateBiteTimes } = useBiteTimes()
const { calculateRating, ratingToLabel } = useFishingRating()
const { windUnit, tempUnit, heightUnit } = useUnits()

const selectedDay = ref(0)
const isLoading = ref(false)

const windUnits = [
  { value: 'kn', label: 'kn' },
  { value: 'kmh', label: 'km/h' },
  { value: 'ms', label: 'm/s' }
]

const tempUnits = [
  { value: 'c', label: '°C' },
  { value: 'f', label: '°F' }
]

const heightUnits = [
  { value: 'm', label: 'm' },
  { value: 'ft', label: 'ft' }
]

async function loadData() {
  isLoading.value = true
  try {
    await Promise.all([
      fetchWeather(location.value.lat, location.value.lng),
      fetchMarine(location.value.lat, location.value.lng)
    ])
    // Tide needs the location timezone, available only after weather resolves.
    const timezone = weatherData.value?.timezone || 'UTC'
    await fetchTides(location.value.lat, location.value.lng, timezone)
  } finally {
    isLoading.value = false
  }
}

const dailySummaries = computed(() => {
  if (!weatherData.value || !marineData.value) return []

  const summaries = []
  for (let i = 0; i < 7; i++) {
    const weatherDay = getDayData(i)
    const marineSummary = getDaySummary(i)
    const biteTimes = calculateBiteTimes(weatherDay?.date || new Date(), location.value.lat, location.value.lng)
    const pressureTrend = getPressureTrend(i)
    const score = calculateRating(weatherDay, marineSummary, biteTimes, pressureTrend)

    const weatherCodes = weatherDay?.hourly?.weatherCode || []
    const avgCode = weatherCodes.length ? weatherCodes.reduce((a, b) => a + (b || 0), 0) / weatherCodes.length : 0

    summaries.push({
      date: weatherDay?.date,
      tempMax: weatherDay?.tempMax,
      tempMin: weatherDay?.tempMin,
      weatherCode: Math.round(avgCode),
      maxWaveHeight: marineSummary?.maxWaveHeight,
      swellPeriod: marineSummary?.avgSwellPeriod,
      swellDirection: marineSummary?.dominantSwellDirection,
      fishingScore: score
    })
  }
  return summaries
})

const currentDayWeather = computed(() => {
  return getDayData(selectedDay.value)
})

const currentMarineHourly = computed(() => {
  const dayMarine = getDayMarineData(selectedDay.value)
  return dayMarine?.hourly || null
})

const currentWeatherHourly = computed(() => {
  const dayWeather = getDayData(selectedDay.value)
  return dayWeather?.hourly || null
})

const currentTideData = computed(() => {
  return getDayTideData(selectedDay.value)
})

const currentBiteTimes = computed(() => {
  const date = currentDayWeather.value?.date
  if (!date) return { majors: [], minors: [], moonPhase: 0, moonPhaseName: '', moonIllumination: 0 }
  return calculateBiteTimes(date, location.value.lat, location.value.lng)
})

const currentMarineSummary = computed(() => {
  return getDaySummary(selectedDay.value)
})

// 晨昏时刻（dawn=第一道光，dusk=最后一缕光），用于图表昼夜背景。
const currentSunTimes = computed(() => {
  const date = currentDayWeather.value?.date
  if (!date) return { dawn: null, sunrise: null, sunset: null, dusk: null }
  return sunTimesLocal(date, location.value.lat, location.value.lng, weatherData.value?.timezone || 'UTC')
})

const VERDICT_ZH = {
  Excellent: '很适合出钓',
  Good: '建议出钓',
  Fair: '一般',
  Poor: '谨慎',
  Bad: '不建议'
}

const currentRating = computed(() => {
  const weatherDay = currentDayWeather.value
  const marineSummary = currentMarineSummary.value
  const biteTimes = currentBiteTimes.value
  const pressureTrend = getPressureTrend(selectedDay.value)

  const score = calculateRating(weatherDay, marineSummary, biteTimes, pressureTrend)
  return {
    score,
    label: VERDICT_ZH[ratingToLabel(score)] || ratingToLabel(score)
  }
})

// "现在"竖线仅对今天有意义，其余日期隐藏。
const nowLine = computed(() => (selectedDay.value === 0 ? Date.now() : null))

watch(() => [location.value.lat, location.value.lng], () => {
  selectedDay.value = 0
  loadData()
})

onMounted(() => {
  loadData()
})
</script>

<template>
  <div class="min-h-screen bg-base-200">
    <HeaderBar @locationSelected="loadData" @locationUpdated="loadData" />

    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-base-300 bg-base-100 px-4 py-2.5">
      <span class="flex items-center gap-1 text-sm font-medium text-base-content">
        <AppIcon name="map-pin-2-line" /> {{ location.name }}
      </span>
      <div class="flex gap-2">
        <UnitToggle v-model="windUnit" :units="windUnits" />
        <UnitToggle v-model="tempUnit" :units="tempUnits" />
        <UnitToggle v-model="heightUnit" :units="heightUnits" />
      </div>
    </div>

    <div v-if="isLoading" class="flex flex-col items-center justify-center gap-4 py-16 text-base-content/60">
      <span class="loading loading-spinner loading-lg text-primary"></span>
      <span>Loading weather data...</span>
    </div>

    <template v-else>
      <DayTabs
        :days="dailySummaries"
        :selectedIndex="selectedDay"
        @select="selectedDay = $event"
      />

      <DetailPanel
        :rating="currentRating"
        :now="nowLine"
        :dayWeather="currentDayWeather"
        :marineHourly="currentMarineHourly"
        :weatherHourly="currentWeatherHourly"
        :tideData="currentTideData"
        :biteTimes="currentBiteTimes"
        :marineSummary="currentMarineSummary"
        :sunTimes="currentSunTimes"
      />
    </template>
  </div>
</template>
