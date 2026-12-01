<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-3">
        <div
          class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-center text-white"
          :style="{ background: scoreGradient }"
        >
          <div class="leading-tight">
            <div class="text-lg font-bold leading-none">{{ score }}</div>
            <div class="text-[9px] leading-none opacity-90">分</div>
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-base font-bold text-base-content">{{ verdict }}</div>
          <div class="mt-0.5 text-xs text-base-content/60">多因子协同：光线 · 潮汐 · 水温 · 风浪 · 气压</div>
        </div>
      </div>

      <!-- 天气 -->
      <div class="mt-3 flex items-center gap-2 border-t border-base-200 pt-2.5 text-sm">
        <span class="text-xl">{{ weatherEmoji }}</span>
        <span class="font-medium text-base-content">{{ weatherDesc }}</span>
        <span class="text-base-content/70">{{ tempMaxText }} / {{ tempMinText }}</span>
        <span class="ml-auto text-xs text-base-content/50">降水 {{ precipitation }} mm</span>
      </div>

      <!-- 因子分解 -->
      <div class="mt-3 space-y-2">
        <div v-for="f in factorRows" :key="f.key" class="flex items-center gap-2 text-xs">
          <span class="factor-dot" :style="{ background: f.color }"></span>
          <span class="w-14 shrink-0 text-base-content/70">{{ f.label }}</span>
          <div class="h-1.5 flex-1 rounded-full bg-base-200">
            <div class="h-1.5 rounded-full" :style="{ width: f.value + '%', background: f.color }"></div>
          </div>
          <span class="mono w-7 shrink-0 text-right text-base-content/70">{{ f.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { convertTemperature } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'

const props = defineProps({
  score: { type: Number, default: 0 },
  verdict: { type: String, default: '' },
  factors: { type: Object, default: () => ({ light: 50, tide: 50, temp: 50, windWave: 50, pressure: 50 }) },
  weatherEmoji: { type: String, default: '' },
  weatherDesc: { type: String, default: '' },
  tempMax: { type: Number, default: null },
  tempMin: { type: Number, default: null },
  precipitation: { type: Number, default: 0 }
})

const { tempUnit } = useUnits()

const scoreGradient = computed(() => {
  if (props.score >= 80) return 'linear-gradient(135deg, #34d399, #14b8a6)'
  if (props.score >= 65) return 'linear-gradient(135deg, #38bdf8, #0ea5e9)'
  if (props.score >= 50) return 'linear-gradient(135deg, #fbbf24, #f59e0b)'
  return 'linear-gradient(135deg, #fb7185, #e5484d)'
})

const factorRows = computed(() => [
  { key: 'light', label: '光照', color: '#f59e0b', value: props.factors.light },
  { key: 'tide', label: '潮汐', color: '#0ea5e9', value: props.factors.tide },
  { key: 'temp', label: '水温', color: '#06b6d4', value: props.factors.temp },
  { key: 'windWave', label: '风浪', color: '#14b8a6', value: props.factors.windWave },
  { key: 'pressure', label: '气压', color: '#94a3b8', value: props.factors.pressure }
])

const tempMaxText = computed(() => {
  if (props.tempMax === null || props.tempMax === undefined) return '—'
  const unit = tempUnit.value === 'c' ? '°C' : '°F'
  return `${Math.round(convertTemperature(props.tempMax, tempUnit.value))}${unit}`
})

const tempMinText = computed(() => {
  if (props.tempMin === null || props.tempMin === undefined) return '—'
  const unit = tempUnit.value === 'c' ? '°C' : '°F'
  return `${Math.round(convertTemperature(props.tempMin, tempUnit.value))}${unit}`
})
</script>

<style scoped>
.factor-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 9999px;
  flex-shrink: 0;
}
.mono {
  font-variant-numeric: tabular-nums;
}
</style>
