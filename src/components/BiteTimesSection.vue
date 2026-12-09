<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#f59e0b">1</span>
        <h3 class="text-base font-semibold text-base-content">光照与昼夜节律</h3>
        <span class="text-[10px] uppercase tracking-wide text-base-content/40">Light &amp; Rhythm</span>
        <div class="ml-auto flex items-center gap-1.5">
          <AppIcon :name="moonIllumination >= 0.5 ? 'moon-fill' : 'moon-line'" class="text-lg" />
          <span class="text-xs text-base-content/60">{{ moonPhaseName }} · {{ Math.round(moonIllumination * 100) }}%</span>
        </div>
      </div>

      <div class="flex flex-col gap-2.5">
        <div
          v-for="(period, i) in majors"
          :key="'major' + i"
          class="flex items-center justify-between rounded-lg border border-success/40 bg-success/15 px-3.5 py-2.5"
        >
          <div class="text-xs font-semibold text-base-content">═══ Major ═══</div>
          <div class="text-sm font-medium text-base-content">{{ formatTime12(period.start) }} - {{ formatTime12(period.end) }}</div>
          <div class="flex items-center gap-0.5 text-xs">
            <AppIcon v-for="n in 3" :key="n" name="star-fill" />
          </div>
        </div>
        <div
          v-for="(period, i) in minors"
          :key="'minor' + i"
          class="flex items-center justify-between rounded-lg border border-base-300 bg-base-200 px-3.5 py-2.5"
        >
          <div class="text-xs font-semibold text-base-content">Minor</div>
          <div class="text-sm font-medium text-base-content">{{ formatTime12(period.start) }} - {{ formatTime12(period.end) }}</div>
          <div class="text-xs"><AppIcon name="star-fill" /></div>
        </div>
      </div>

      <div class="flex flex-wrap justify-center gap-3 border-t border-base-200 pt-3">
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="sun-line" class="text-amber-500" /> {{ sunriseText }}
        </span>
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="sun-line" class="text-orange-500" /> {{ sunsetText }}
        </span>
        <span class="flex items-center gap-1 text-xs text-base-content/60">
          <AppIcon name="temp-hot-line" /> 水温 {{ formattedSeaTemp }} {{ tempTrendLabel }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { formatTime12, convertTemperature } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'

const props = defineProps({
  majors: { type: Array, default: () => [] },
  minors: { type: Array, default: () => [] },
  moonPhase: { type: Number, default: 0 },
  moonPhaseName: { type: String, default: '' },
  moonIllumination: { type: Number, default: 0 },
  // SunCalc returns Date objects, unlike the weather API's ISO strings.
  sunrise: [String, Date],
  sunset: [String, Date],
  seaTemp: { type: Number, default: null },
  seaTempTrend: { type: String, default: 'stable' }
})

const { tempUnit } = useUnits()

const sunriseText = computed(() => {
  if (!props.sunrise) return '—'
  return formatTime12(props.sunrise)
})

const sunsetText = computed(() => {
  if (!props.sunset) return '—'
  return formatTime12(props.sunset)
})

const formattedSeaTemp = computed(() => {
  if (props.seaTemp === null || props.seaTemp === undefined) return '—'
  const converted = convertTemperature(props.seaTemp, tempUnit.value)
  const unit = tempUnit.value === 'c' ? '°C' : '°F'
  return `${Math.round(converted)}${unit}`
})

const tempTrendLabel = computed(() => {
  if (props.seaTempTrend === 'falling') return '微降 ↓'
  if (props.seaTempTrend === 'rising') return '微升 ↑'
  return '稳定 →'
})
</script>
