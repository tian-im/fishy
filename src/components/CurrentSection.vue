<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <h3 class="flex items-center gap-1.5 text-base font-semibold text-base-content">
        <AppIcon name="typhoon-line" /> {{ t('current.title') }}
      </h3>
      <div class="flex gap-6">
        <div class="flex flex-col gap-1">
          <span class="text-[11px] uppercase text-base-content/60">{{ t('current.velocity') }}</span>
          <span class="text-base font-semibold text-base-content">{{ formattedVelocity }}</span>
        </div>
        <div class="flex flex-col gap-1">
          <span class="text-[11px] uppercase text-base-content/60">{{ t('current.direction') }}</span>
          <span class="flex items-center gap-1.5 text-base font-semibold text-base-content">
            <AppIcon name="arrow-up-line" class="text-lg text-primary" :style="{ transform: `rotate(${direction}deg)` }" />
            {{ directionText }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { degreesToCompass, convertWindSpeed } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  velocity: { type: Number, default: null },
  direction: { type: Number, default: null }
})

const { windUnit } = useUnits()
const { t, localeCode } = useI18n()

const formattedVelocity = computed(() => {
  if (props.velocity === null) return '—'
  const converted = convertWindSpeed(props.velocity, windUnit.value)
  const unit = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
  return `${converted.toFixed(1)} ${unit}`
})

const directionText = computed(() => {
  if (props.direction === null) return '—'
  return degreesToCompass(props.direction, localeCode.value)
})
</script>
