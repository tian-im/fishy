<template>
  <header class="navbar sticky top-0 z-50 border-b border-base-300 bg-base-100">
    <div class="navbar-start">
      <h1 class="text-base font-bold text-base-content sm:text-lg">🎣 FishWeather</h1>
    </div>
    <div class="navbar-end gap-2">
      <SearchBar @locationSelected="$emit('locationSelected', $event)" />
      <GpsButton @locationUpdated="$emit('locationUpdated')" />
    </div>
  </header>
</template>

<script setup>
import SearchBar from './SearchBar.vue'
import GpsButton from './GpsButton.vue'

defineEmits(['locationSelected', 'locationUpdated'])
</script>
