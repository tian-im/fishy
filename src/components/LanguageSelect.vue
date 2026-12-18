<template>
  <div class="flex shrink-0 items-center gap-1 rounded-full border border-base-300 bg-base-100 pl-2 text-xs">
    <AppIcon name="translate-2" class="hidden text-sm text-base-content/60 sm:inline-flex" />
    <select
      class="select select-ghost select-xs w-auto max-w-[104px] cursor-pointer pl-0 pr-8 text-xs focus:outline-none"
      :value="locale"
      :aria-label="t('language.label')"
      @change="setLocale($event.target.value)"
    >
      <option v-for="item in locales" :key="item.value" :value="item.value">{{ item.label }}</option>
    </select>
  </div>
</template>

<script setup>
import AppIcon from './AppIcon.vue'
import { useI18n } from '../composables/useI18n.js'

const { locale, t, setLocale, locales } = useI18n()
</script>
