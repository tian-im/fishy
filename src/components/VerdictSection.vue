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
            <div class="text-[9px] leading-none opacity-90">{{ t('verdict.scoreUnit') }}</div>
          </div>
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-base font-bold text-base-content">{{ verdict }}</div>
          <div class="mt-0.5 text-xs text-base-content/60">{{ t('verdict.summary') }}</div>
        </div>
      </div>

      <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-base-200 pt-2.5 text-sm">
        <AppIcon :name="weatherIcon" class="text-xl" />
        <span class="font-medium text-base-content">{{ weatherDesc }}</span>
        <span class="mono text-base-content/70">{{ tempMaxText }} / {{ tempMinText }}</span>
        <span class="ml-auto text-xs text-base-content/50">{{ t('verdict.precipitation', { value: precipitation }) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { convertTemperature } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  score: { type: Number, default: 0 },
  verdict: { type: String, default: '' },
  weatherIcon: { type: String, default: 'question-line' },
  weatherDesc: { type: String, default: '' },
  tempMax: { type: Number, default: null },
  tempMin: { type: Number, default: null },
  precipitation: { type: Number, default: 0 }
})

const { tempUnit } = useUnits()
const { t } = useI18n()

const scoreGradient = computed(() => {
  if (props.score >= 80) return 'linear-gradient(135deg, #34d399, #14b8a6)'
  if (props.score >= 65) return 'linear-gradient(135deg, #38bdf8, #0ea5e9)'
  if (props.score >= 50) return 'linear-gradient(135deg, #fbbf24, #f59e0b)'
  return 'linear-gradient(135deg, #fb7185, #e5484d)'
})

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
.mono {
  font-variant-numeric: tabular-nums;
}
</style>
