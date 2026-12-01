<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#f59e0b">1</span>
        <h3 class="text-base font-semibold text-base-content">光照与昼夜节律</h3>
        <span class="text-[10px] uppercase tracking-wide text-base-content/40">Light &amp; Rhythm</span>
        <div class="ml-auto flex items-center gap-1.5">
          <span class="text-lg">{{ moonPhaseEmoji }}</span>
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
          <div class="text-xs">⭐⭐⭐</div>
        </div>
        <div
          v-for="(period, i) in minors"
          :key="'minor' + i"
          class="flex items-center justify-between rounded-lg border border-base-300 bg-base-200 px-3.5 py-2.5"
        >
          <div class="text-xs font-semibold text-base-content">Minor</div>
          <div class="text-sm font-medium text-base-content">{{ formatTime12(period.start) }} - {{ formatTime12(period.end) }}</div>
          <div class="text-xs">⭐</div>
        </div>
      </div>

      <div class="flex flex-wrap justify-center gap-3 border-t border-base-200 pt-3">
        <span class="text-xs text-base-content/60">🌅 {{ sunriseText }}</span>
        <span class="text-xs text-base-content/60">🌇 {{ sunsetText }}</span>
        <span class="text-xs text-base-content/60">🌡 水温 {{ formattedSeaTemp }} {{ tempTrendLabel }}</span>
      </div>
      <p class="mt-2 text-xs leading-snug text-base-content/50">弱光下鱼类视觉优势与隐蔽性平衡，晨昏捕食成功率最高——最基础、最稳定的因子。</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { formatTime12, convertTemperature } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'

const props = defineProps({
  majors: { type: Array, default: () => [] },
  minors: { type: Array, default: () => [] },
  moonPhase: { type: Number, default: 0 },
  moonPhaseName: { type: String, default: '' },
  moonPhaseEmoji: { type: String, default: '🌑' },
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
