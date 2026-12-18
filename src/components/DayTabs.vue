<template>
  <div class="bg-base-200 py-3">
    <div class="relative">
      <button
        type="button"
        class="absolute left-1 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-base-300 bg-base-100 text-base-content shadow-md transition hover:bg-base-200 active:scale-95 disabled:opacity-50 disabled:hover:bg-base-100"
        :disabled="!canPrev"
        :aria-label="t('dayTabs.prevDay')"
        @click="goPrev"
      >
        <AppIcon name="arrow-left-s-line" class="text-xl" />
      </button>

      <div ref="scroller" class="relative flex gap-2.5 overflow-x-auto px-4 pb-2">
        <div
          v-for="(day, index) in days"
          :key="index"
          :ref="(el) => setCardRef(el, index)"
          class="shrink-0"
        >
          <DayCard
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

      <button
        type="button"
        class="absolute right-1 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-base-300 bg-base-100 text-base-content shadow-md transition hover:bg-base-200 active:scale-95 disabled:opacity-50 disabled:hover:bg-base-100"
        :disabled="!canNext"
        :aria-label="t('dayTabs.nextDay')"
        @click="goNext"
      >
        <AppIcon name="arrow-right-s-line" class="text-xl" />
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import DayCard from './DayCard.vue'
import AppIcon from './AppIcon.vue'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  days: {
    type: Array,
    required: true
  },
  selectedIndex: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['select'])

const { t } = useI18n()

const scroller = ref(null)
const cardEls = ref([])

const canPrev = computed(() => props.selectedIndex > 0)
const canNext = computed(() => props.selectedIndex < props.days.length - 1)

function setCardRef(el, index) {
  if (el) cardEls.value[index] = el
}

function goPrev() {
  if (canPrev.value) emit('select', props.selectedIndex - 1)
}

function goNext() {
  if (canNext.value) emit('select', props.selectedIndex + 1)
}

// 选中日变化时，把对应卡片横向滚到中间，形成 carousel 反馈。
function centerActiveCard() {
  const el = scroller.value
  const card = cardEls.value[props.selectedIndex]
  if (!el || !card) return
  nextTick(() => {
    const target = card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2
    const clamped = Math.max(0, Math.min(target, el.scrollWidth - el.clientWidth))
    el.scrollTo({ left: clamped, behavior: 'smooth' })
  })
}

watch(() => props.selectedIndex, centerActiveCard)
</script>
