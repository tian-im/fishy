<template>
  <div class="join">
    <button
      v-for="unit in units"
      :key="unit.value"
      class="btn btn-xs join-item"
      :class="modelValue === unit.value ? 'btn-primary' : 'btn-outline'"
      @click="$emit('update:modelValue', unit.value)"
    >
      {{ unit.label }}
    </button>
  </div>
</template>

<script setup>
defineProps({
  modelValue: String,
  units: {
    type: Array,
    required: true
  }
})

defineEmits(['update:modelValue'])
</script>
