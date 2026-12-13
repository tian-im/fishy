<template>
  <button class="btn btn-circle btn-ghost btn-sm" @click="handleGps" :disabled="isLoading" :aria-label="t('gps.useCurrentLocation')">
    <span v-if="isLoading" class="loading loading-spinner loading-xs"></span>
    <AppIcon v-else name="gps-line" class="text-lg" />
  </button>
</template>

<script setup>
import AppIcon from './AppIcon.vue'
import { useLocation } from '../composables/useLocation.js'
import { useI18n } from '../composables/useI18n.js'

const emit = defineEmits(['locationUpdated'])

const { useGps, isLoading } = useLocation()
const { t } = useI18n()

async function handleGps() {
  const success = await useGps()
  if (success) {
    emit('locationUpdated')
  }
}
</script>
