<template>
  <div
    class="flex w-[90px] shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border-2 bg-base-100 p-2.5 text-center shadow-sm transition-all hover:-translate-y-0.5"
    :class="isActive ? 'border-primary shadow-md' : 'border-transparent'"
    @click="$emit('select')"
  >
    <div class="text-[11px] text-base-content/60">{{ formattedDate }}</div>
    <div class="text-[13px] font-semibold text-base-content">{{ dayName }}</div>
    <div class="text-2xl">{{ weatherEmoji }}</div>
    <div class="text-xs text-base-content/80">{{ formattedTemp }}</div>
    <div class="text-[11px] text-primary">🌊 {{ formattedWave }}</div>
    <div class="text-[10px] text-base-content/60">{{ formattedSwellPeriod }}</div>
    <div class="flex justify-center gap-px">
      <span v-for="i in 5" :key="i" class="text-[10px]" :class="i <= stars ? 'opacity-100' : 'opacity-30'">🐟</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getWmoInfo } from '../utils/wmoCodes.js'
import { degreesToCompass, convertTemperature, convertHeight, convertWindSpeed } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'

const props = defineProps({
  date: String,
  dayIndex: Number,
  isActive: Boolean,
  tempMax: Number,
  tempMin: Number,
  weatherCode: Number,
  maxWaveHeight: Number,
  swellPeriod: Number,
  swellDirection: Number,
  fishingScore: Number
})

defineEmits(['select'])

const { tempUnit, heightUnit } = useUnits()

const dayName = computed(() => {
  const date = new Date(props.date)
  return date.toLocaleDateString('en-US', { weekday: 'short' })
})

const formattedDate = computed(() => {
  const date = new Date(props.date)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
})

const weatherEmoji = computed(() => {
  return getWmoInfo(props.weatherCode).emoji
})

const formattedTemp = computed(() => {
  const max = convertTemperature(props.tempMax, tempUnit.value)
  const min = convertTemperature(props.tempMin, tempUnit.value)
  const unit = tempUnit.value === 'c' ? '°C' : '°F'
  return `${Math.round(max)}° / ${Math.round(min)}°`
})

const formattedWave = computed(() => {
  if (props.maxWaveHeight === null) return '—'
  const height = convertHeight(props.maxWaveHeight, heightUnit.value)
  const unit = heightUnit.value === 'm' ? 'm' : 'ft'
  return `${height.toFixed(1)}${unit}`
})

const formattedSwellPeriod = computed(() => {
  if (props.swellPeriod === null) return '—'
  const dir = props.swellDirection !== null ? degreesToCompass(props.swellDirection) : ''
  return `↗${dir} ${Math.round(props.swellPeriod)}s`
})

const stars = computed(() => {
  if (props.fishingScore >= 80) return 5
  if (props.fishingScore >= 65) return 4
  if (props.fishingScore >= 50) return 3
  if (props.fishingScore >= 35) return 2
  return 1
})
</script>
