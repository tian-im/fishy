<template>
  <div class="bg-base-200 py-3">
    <div class="flex gap-2.5 overflow-x-auto px-4 pb-2">
      <DayCard
        v-for="(day, index) in days"
        :key="index"
        :date="day.date"
        :dayIndex="index"
        :isActive="selectedIndex === index"
        :tempMax="day.tempMax"
        :tempMin="day.tempMin"
        :weatherCode="day.weatherCode"
        :maxWaveHeight="day.maxWaveHeight"
        :swellPeriod="day.swellPeriod"
        :swellDirection="day.swellDirection"
        :fishingScore="day.fishingScore"
        @select="$emit('select', index)"
      />
    </div>
  </div>
</template>

<script setup>
import DayCard from './DayCard.vue'

defineProps({
  days: {
    type: Array,
    required: true
  },
  selectedIndex: {
    type: Number,
    default: 0
  }
})

defineEmits(['select'])
</script>
