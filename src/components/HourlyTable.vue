<template>
  <div class="card bg-base-100 shadow-sm">
    <div class="card-body p-4">
      <div class="cursor-pointer select-none" @click="expanded = !expanded">
        <div class="flex items-center justify-between">
          <h3 class="flex items-center gap-1.5 text-base font-semibold text-base-content">
            <AppIcon name="bar-chart-2-line" />
            Hourly Data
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
              <th>Time</th>
              <th>Temp</th>
              <th>Wind</th>
              <th>Gust</th>
              <th>Dir</th>
              <th>Wave</th>
              <th>Swell</th>
              <th>Pres</th>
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
import { degreesToCompass, convertWindSpeed, convertTemperature, convertHeight } from '../utils/format.js'
import { useUnits } from '../composables/useUnits.js'

const props = defineProps({
  weatherHourly: Object,
  marineHourly: Object
})

const { windUnit, tempUnit, heightUnit } = useUnits()

const expanded = ref(false)

const tableData = computed(() => {
  if (!props.weatherHourly) return []

  const rows = []
  const times = props.weatherHourly.time || []

  for (let i = 0; i < times.length; i += 3) {
    const time = new Date(times[i]).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })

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
      dir: dir !== null && dir !== undefined ? degreesToCompass(dir) : '—',
      wave: wave !== null && wave !== undefined ? `${convertHeight(wave, heightUnit.value).toFixed(1)}${heightUnitLabel}` : '—',
      swell: swell !== null && swell !== undefined ? `${convertHeight(swell, heightUnit.value).toFixed(1)}${heightUnitLabel}` : '—',
      pres: pres !== null && pres !== undefined ? `${Math.round(pres)}hPa` : '—'
    })
  }

  return rows
})
</script>
