<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="cursor-pointer select-none" @click="expanded = !expanded">
        <div class="flex items-center justify-between">
          <h3 class="flex items-center gap-1.5 text-base font-semibold text-base-content">
            <AppIcon name="bar-chart-2-line" />
            {{ t('hourly.title') }}
          </h3>
          <span class="text-xs text-base-content/60">
            <AppIcon :name="expanded ? 'arrow-down-s-line' : 'arrow-right-s-line'" />
          </span>
        </div>
      </div>
      <div v-if="expanded" class="overflow-x-auto">
        <table class="table table-xs">
          <thead>
            <tr>
              <th>{{ t('hourly.time') }}</th>
              <th>{{ t('hourly.temp') }}</th>
              <th>{{ t('hourly.wind') }}</th>
              <th>{{ t('hourly.gust') }}</th>
              <th>{{ t('hourly.direction') }}</th>
              <th>{{ t('hourly.wave') }}</th>
              <th>{{ t('hourly.swell') }}</th>
              <th>{{ t('hourly.pressure') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in tableData" :key="i" class="hover">
              <td>{{ row.time }}</td>
              <td>{{ row.temp }}</td>
              <td>{{ row.wind }}</td>
              <td>{{ row.gust }}</td>
              <td>{{ row.dir }}</td>
              <td>{{ row.wave }}</td>
              <td>{{ row.swell }}</td>
              <td>{{ row.pres }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppIcon from './AppIcon.vue'
import { degreesToCompass, convertWindSpeed, convertTemperature, convertHeight, formatTime } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'
import { useI18n } from '../composables/useI18n.js'

const props = defineProps({
  weatherHourly: Object,
  marineHourly: Object
})

const { windUnit, tempUnit, heightUnit } = useUnits()
const { t, localeCode } = useI18n()

const expanded = ref(false)

const tableData = computed(() => {
  if (!props.weatherHourly) return []

  const rows = []
  const times = props.weatherHourly.time || []

  for (let i = 0; i < times.length; i += 3) {
    const time = formatTime(times[i], localeCode.value)

    const temp = props.weatherHourly.temperature?.[i]
    const wind = props.weatherHourly.windSpeed?.[i]
    const gust = props.weatherHourly.windGusts?.[i]
    const dir = props.weatherHourly.windDirection?.[i]
    const pres = props.weatherHourly.pressure?.[i]

    const wave = props.marineHourly?.waveHeight?.[i]
    const swell = props.marineHourly?.swellHeight?.[i]

    const windUnitLabel = windUnit.value === 'kn' ? 'kn' : windUnit.value === 'ms' ? 'm/s' : 'km/h'
    const tempUnitLabel = tempUnit.value === 'c' ? '°C' : '°F'
    const heightUnitLabel = heightUnit.value === 'm' ? 'm' : 'ft'

    rows.push({
      time,
      temp: temp !== null && temp !== undefined ? `${Math.round(convertTemperature(temp, tempUnit.value))}${tempUnitLabel}` : '—',
      wind: wind !== null && wind !== undefined ? `${Math.round(convertWindSpeed(wind, windUnit.value))}${windUnitLabel}` : '—',
      gust: gust !== null && gust !== undefined ? `${Math.round(convertWindSpeed(gust, windUnit.value))}${windUnitLabel}` : '—',
      dir: dir !== null && dir !== undefined ? degreesToCompass(dir, localeCode.value) : '—',
      wave: wave !== null && wave !== undefined ? `${convertHeight(wave, heightUnit.value).toFixed(1)}${heightUnitLabel}` : '—',
      swell: swell !== null && swell !== undefined ? `${convertHeight(swell, heightUnit.value).toFixed(1)}${heightUnitLabel}` : '—',
      pres: pres !== null && pres !== undefined ? `${Math.round(pres)}hPa` : '—'
    })
  }

  return rows
})
</script>
