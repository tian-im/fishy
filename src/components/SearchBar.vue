<template>
  <div class="relative w-full min-w-0">
    <div class="relative">
      <input
        type="text"
        v-model="query"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
        :placeholder="t('search.placeholder')"
        class="input input-bordered input-sm w-full rounded-full pl-9 text-sm"
      />
      <AppIcon name="search-line" class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm" />
    </div>
    <div
      v-if="showResults && (results.length || showRecent)"
      class="absolute left-0 right-0 top-full z-[100] mt-1 max-h-80 min-w-[280px] overflow-y-auto rounded-lg border border-base-300 bg-base-100 shadow-lg"
    >
      <template v-if="showRecent">
        <div class="flex items-center justify-between border-b border-base-200 px-3 py-2">
          <span class="text-[11px] font-semibold uppercase tracking-wide text-base-content/60">{{ t('search.recent') }}</span>
          <span class="cursor-pointer text-[11px] text-error hover:underline" @mousedown.prevent="clearRecent">{{ t('search.clear') }}</span>
        </div>
        <div
          v-for="(result, index) in recentLocations"
          :key="'recent-' + index"
          class="flex cursor-pointer items-center gap-2 border-b border-base-200 px-3 py-2.5 text-[13px] hover:bg-base-200 last:border-b-0"
          @mousedown.prevent="selectResult(result)"
        >
          <AppIcon name="history-line" class="shrink-0 text-xs" />
          <span class="flex-1 overflow-hidden text-ellipsis whitespace-nowrap">{{ result.name }}</span>
          <span class="shrink-0 px-1 text-[11px] text-base-content/40 hover:text-error" @mousedown.prevent.stop="removeRecent(result)">
            <AppIcon name="close-line" />
          </span>
        </div>
      </template>
      <template v-else>
        <div
          v-for="(result, index) in results"
          :key="index"
          class="cursor-pointer border-b border-base-200 px-3 py-2.5 text-[13px] hover:bg-base-200 last:border-b-0"
          @mousedown.prevent="selectResult(result)"
        >
          {{ result.name }}
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { useLocation } from '../composables/useLocation.js'
import { useI18n } from '../composables/useI18n.js'

const emit = defineEmits(['locationSelected'])

const { searchLocations, setLocation, recentLocations, clearRecent, removeRecent } = useLocation()
const { t } = useI18n()

const query = ref('')
const results = ref([])
const showResults = ref(false)
let debounceTimer = null

const showRecent = computed(() => {
  return query.value.length < 2 && recentLocations.value.length > 0
})

function onInput() {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(async () => {
    if (query.value.length >= 2) {
      results.value = await searchLocations(query.value)
      showResults.value = true
    } else {
      results.value = []
    }
  }, 300)
}

function onFocus() {
  showResults.value = true
}

function onBlur() {
  setTimeout(() => {
    showResults.value = false
  }, 200)
}

function selectResult(result) {
  setLocation(result)
  query.value = ''
  results.value = []
  showResults.value = false
  emit('locationSelected', result)
}
</script>
