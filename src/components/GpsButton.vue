<template>
  <button class="btn btn-circle btn-ghost btn-sm" @click="handleGps" :disabled="isLoading">
    <span v-if="isLoading" class="loading loading-spinner loading-xs"></span>
    <span v-else>📍</span>
  </button>
</template>

<script setup>
import { useLocation } from '../composables/useLocation.js'

const emit = defineEmits(['locationUpdated'])

const { useGps, isLoading } = useLocation()

async function handleGps() {
  const success = await useGps()
  if (success) {
    emit('locationUpdated')
  }
}
</script>
