<script setup>
import { computed } from 'vue'

import arrowDownLine from 'remixicon/icons/Arrows/arrow-down-line.svg?raw'
import arrowDownSLine from 'remixicon/icons/Arrows/arrow-down-s-line.svg?raw'
import arrowLeftSLine from 'remixicon/icons/Arrows/arrow-left-s-line.svg?raw'
import arrowRightSLine from 'remixicon/icons/Arrows/arrow-right-s-line.svg?raw'
import arrowRightUpLine from 'remixicon/icons/Arrows/arrow-right-up-line.svg?raw'
import arrowUpLine from 'remixicon/icons/Arrows/arrow-up-line.svg?raw'
import barChart2Line from 'remixicon/icons/Business/bar-chart-2-line.svg?raw'
import gpsLine from 'remixicon/icons/Device/gps-line.svg?raw'
import translate2 from 'remixicon/icons/Editor/translate-2.svg?raw'
import waterFlashLine from 'remixicon/icons/Finance/water-flash-line.svg?raw'
import compass3Line from 'remixicon/icons/Map/compass-3-line.svg?raw'
import mapPin2Line from 'remixicon/icons/Map/map-pin-2-line.svg?raw'
import closeLine from 'remixicon/icons/System/close-line.svg?raw'
import historyLine from 'remixicon/icons/System/history-line.svg?raw'
import questionLine from 'remixicon/icons/System/question-line.svg?raw'
import searchLine from 'remixicon/icons/System/search-line.svg?raw'
import starFill from 'remixicon/icons/System/star-fill.svg?raw'
import starLine from 'remixicon/icons/System/star-line.svg?raw'
import cloudyLine from 'remixicon/icons/Weather/cloudy-line.svg?raw'
import drizzleLine from 'remixicon/icons/Weather/drizzle-line.svg?raw'
import foggyLine from 'remixicon/icons/Weather/foggy-line.svg?raw'
import hailLine from 'remixicon/icons/Weather/hail-line.svg?raw'
import heavyShowersLine from 'remixicon/icons/Weather/heavy-showers-line.svg?raw'
import moonLine from 'remixicon/icons/Weather/moon-line.svg?raw'
import rainyLine from 'remixicon/icons/Weather/rainy-line.svg?raw'
import showersLine from 'remixicon/icons/Weather/showers-line.svg?raw'
import snowflakeLine from 'remixicon/icons/Weather/snowflake-line.svg?raw'
import snowyLine from 'remixicon/icons/Weather/snowy-line.svg?raw'
import sunCloudyLine from 'remixicon/icons/Weather/sun-cloudy-line.svg?raw'
import sunFoggyLine from 'remixicon/icons/Weather/sun-foggy-line.svg?raw'
import sunLine from 'remixicon/icons/Weather/sun-line.svg?raw'
import tempHotLine from 'remixicon/icons/Weather/temp-hot-line.svg?raw'
import thunderstormsLine from 'remixicon/icons/Weather/thunderstorms-line.svg?raw'
import typhoonLine from 'remixicon/icons/Weather/typhoon-line.svg?raw'
import windyLine from 'remixicon/icons/Weather/windy-line.svg?raw'

const icons = {
  'arrow-down-line': arrowDownLine,
  'arrow-down-s-line': arrowDownSLine,
  'arrow-left-s-line': arrowLeftSLine,
  'arrow-right-s-line': arrowRightSLine,
  'arrow-right-up-line': arrowRightUpLine,
  'arrow-up-line': arrowUpLine,
  'bar-chart-2-line': barChart2Line,
  'compass-3-line': compass3Line,
  'close-line': closeLine,
  'cloudy-line': cloudyLine,
  'drizzle-line': drizzleLine,
  'foggy-line': foggyLine,
  'gps-line': gpsLine,
  'hail-line': hailLine,
  'heavy-showers-line': heavyShowersLine,
  'history-line': historyLine,
  'map-pin-2-line': mapPin2Line,
  'moon-line': moonLine,
  'question-line': questionLine,
  'rainy-line': rainyLine,
  'search-line': searchLine,
  'showers-line': showersLine,
  'snowflake-line': snowflakeLine,
  'snowy-line': snowyLine,
  'star-fill': starFill,
  'star-line': starLine,
  'sun-cloudy-line': sunCloudyLine,
  'sun-foggy-line': sunFoggyLine,
  'sun-line': sunLine,
  'temp-hot-line': tempHotLine,
  'thunderstorms-line': thunderstormsLine,
  'translate-2': translate2,
  'typhoon-line': typhoonLine,
  'water-flash-line': waterFlashLine,
  'windy-line': windyLine
}

const props = defineProps({
  name: { type: String, required: true },
  label: { type: String, default: '' }
})

// Remixicon SVGs carry a viewBox but no intrinsic size, so default them to 1em
// and let the surrounding font-size scale the icon.
const markup = computed(() => {
  const svg = icons[props.name]
  return svg ? svg.replace('<svg ', '<svg width="1em" height="1em" ') : ''
})
</script>

<template>
  <span
    v-if="markup"
    class="inline-flex shrink-0 items-center justify-center"
    :role="label ? 'img' : null"
    :aria-label="label || null"
    :aria-hidden="label ? null : 'true'"
    v-html="markup"
  />
</template>
