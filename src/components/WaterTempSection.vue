<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="flex items-center gap-2.5">
        <span class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white" style="background:#06b6d4">3</span>
        <h3 class="text-base font-semibold text-base-content">水温</h3>
        <span class="text-[10px] uppercase tracking-wide text-base-content/40">Water Temp</span>
      </div>
      <div class="mt-2 flex items-end gap-2">
        <span class="text-3xl font-bold" style="color: #06b6d4">{{ formattedSeaTemp }}</span>
        <span class="pb-1 text-xs text-base-content/50">{{ tempTrendLabel }}</span>
      </div>
      <p class="mt-2 text-xs leading-snug text-base-content/50">
        鱼类是变温动物，水温决定消化与代谢上限；18–24°C 为多数近海鱼种最适区间。
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { convertTemperature } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'

const props = defineProps({
  seaTemp: { type: Number, default: null },
  seaTempTrend: { type: String, default: 'stable' }
})

const { tempUnit } = useUnits()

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
