<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#06b6d4">3</span>
        <h3 class="text-base font-semibold text-base-content">{{ t('waterTemp.title') }}</h3>
      </div>
      <div class="mt-2 flex items-end gap-2">
        <span class="text-3xl font-bold" style="color: #06b6d4">{{ formattedSeaTemp }}</span>
        <span class="pb-1 text-xs text-base-content/50">{{ tempTrendLabel }}</span>
      </div>
      <p class="mt-2 text-xs leading-snug text-base-content/50">
        {{ t('waterTemp.note') }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { convertTemperature } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  seaTemp: { type: Number, default: null },
  seaTempTrend: { type: String, default: 'stable' }
})

const { tempUnit } = useUnits()
const { t } = useI18n()

const formattedSeaTemp = computed(() => {
  if (props.seaTemp === null || props.seaTemp === undefined) return '—'
  const converted = convertTemperature(props.seaTemp, tempUnit.value)
  const unit = tempUnit.value === 'c' ? '°C' : '°F'
  return `${Math.round(converted)}${unit}`
})

const tempTrendLabel = computed(() => {
  if (props.seaTempTrend === 'falling') return t('light.trendFalling')
  if (props.seaTempTrend === 'rising') return t('light.trendRising')
  return t('light.trendStable')
})
</script>
