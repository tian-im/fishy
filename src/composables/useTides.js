import { ref } from 'vue'

// openwaters.io (Slackwater engine): free, keyless, global astronomical
// tide predictions. Heights are relative to the station's chart datum
// (LAT) by default, so they are non-negative, unlike Open-Meteo's
// sea_level_height_msl (which is relative to mean sea level and can dip
// below zero).
const tidesData = ref(null)
const isLoading = ref(false)
const error = ref(null)

const UA = 'fishy-app/1.0 (https://fishy.tian.im)'
const API = 'https://api.openwaters.io/tides'

// Local midnight (in the given IANA timezone) as a UTC ISO string, so the
// 7-day request aligns with the app's day tabs.
function localMidnightIso(timezone) {
  const now = new Date()
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  })
  const parts = fmt.formatToParts(now)
  const get = (t) => parts.find((p) => p.type === t)?.value
  const h = Number(get('hour'))
  const m = Number(get('minute'))
  return new Date(now.getTime() - (h * 60 + m) * 60 * 1000).toISOString()
}

// Convert a UTC ISO timestamp to a local date + naive local ISO string in
// the given timezone, matching the weather/marine data format.
function utcToLocal(utcIso, timezone) {
  const d = new Date(utcIso)
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  })
  const parts = fmt.formatToParts(d)
  const get = (t) => parts.find((p) => p.type === t)?.value
  return {
    date: `${get('year')}-${get('month')}-${get('day')}`,
    iso: `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`
  }
}

export function useTides() {
  async function fetchTides(lat, lng, timezone = 'UTC') {
    isLoading.value = true
    error.value = null

    try {
      const start = localMidnightIso(timezone)
      const q = `latitude=${lat}&longitude=${lng}&start=${encodeURIComponent(start)}`
      const [extRes, tlRes] = await Promise.all([
        fetch(`${API}/extremes?${q}`, { headers: { 'User-Agent': UA } }),
        fetch(`${API}/timeline?${q}`, { headers: { 'User-Agent': UA } })
      ])
      if (!extRes.ok || !tlRes.ok) throw new Error('Tide API failed')

      const ext = await extRes.json()
      const tl = await tlRes.json()
      tidesData.value = {
        timezone: ext.station?.timezone || tl.station?.timezone || timezone,
        extremes: ext.extremes || [],
        timeline: tl.timeline || []
      }
      return tidesData.value
    } catch (err) {
      error.value = err.message
      return null
    } finally {
      isLoading.value = false
    }
  }

  function getDayTideData(dayIndex) {
    const data = tidesData.value
    if (!data) return { times: [], heights: [], highTides: [], lowTides: [] }

    // Group timeline points by local date, preserving order.
    const days = []
    const dayMap = new Map()
    for (const p of data.timeline) {
      const local = utcToLocal(p.time, data.timezone)
      // Downsample to on-the-hour points so the tide aligns with the hourly
      // marine (swell) series, which shares this x-axis.
      if (!local.iso.endsWith(':00')) continue
      if (!dayMap.has(local.date)) {
        dayMap.set(local.date, days.length)
        days.push({ date: local.date, points: [] })
      }
      days[dayMap.get(local.date)].points.push({ time: local.iso, level: p.level })
    }

    const day = days[dayIndex]
    if (!day) return { times: [], heights: [], highTides: [], lowTides: [] }

    const highTides = []
    const lowTides = []
    for (const e of data.extremes) {
      const local = utcToLocal(e.time, data.timezone)
      if (local.date === day.date) {
        const entry = { time: local.iso, height: e.level }
        if (e.high) highTides.push(entry)
        else lowTides.push(entry)
      }
    }

    return {
      times: day.points.map((p) => p.time),
      heights: day.points.map((p) => p.level),
      highTides,
      lowTides
    }
  }

  return {
    tidesData,
    isLoading,
    error,
    fetchTides,
    getDayTideData
  }
}
