export function formatDate(dateStr, format = 'short', locale = 'en-US') {
  const date = new Date(dateStr)
  if (format === 'short') {
    return date.toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })
  }
  if (format === 'long') {
    return date.toLocaleDateString(locale, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
  }
  return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' })
}

export function formatTime(dateStr, locale = 'en-US') {
  const date = new Date(dateStr)
  return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false })
}

// 24-hour in Chinese, 12-hour with AM/PM in English.
export function formatTime12(dateStr, locale = 'en-US') {
  const date = new Date(dateStr)
  return date.toLocaleTimeString(locale, {
    hour: locale.startsWith('zh') ? '2-digit' : 'numeric',
    minute: '2-digit',
    hour12: !locale.startsWith('zh')
  })
}

const compassPoints = {
  'en-US': ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
  'zh-CN': ['北', '北东北', '东北', '东东北', '东', '东东南', '东南', '南东南', '南', '南西南', '西南', '西西南', '西', '西西北', '西北', '北西北']
}

export function degreesToCompass(degrees, locale = 'en-US') {
  const directions = locale.startsWith('zh') ? compassPoints['zh-CN'] : compassPoints['en-US']
  const index = Math.round(degrees / 22.5) % 16
  return directions[index]
}

export function convertWindSpeed(kmh, unit) {
  if (unit === 'kn') return kmh * 0.539957
  if (unit === 'ms') return kmh / 3.6
  return kmh
}

export function convertTemperature(celsius, unit) {
  if (unit === 'f') return celsius * 9 / 5 + 32
  return celsius
}

export function convertHeight(meters, unit) {
  if (unit === 'ft') return meters * 3.28084
  return meters
}

export function formatValue(value, unit, decimals = 1) {
  if (value === null || value === undefined) return '—'
  const converted = unit === 'wind' ? convertWindSpeed(value, unit) :
                    unit === 'temp' ? convertTemperature(value, unit) :
                    unit === 'height' ? convertHeight(value, unit) : value
  return converted.toFixed(decimals)
}

export function getUnitSymbol(unit) {
  const symbols = {
    wind: { kn: 'kn', kmh: 'km/h', ms: 'm/s' },
    temp: { c: '°C', f: '°F' },
    height: { m: 'm', ft: 'ft' }
  }
  return symbols[unit] || {}
}

// Round an axis tick value to at most 2 decimals, dropping trailing zeros.
export function formatAxisNumber(value) {
  if (value == null || !Number.isFinite(value)) return ''
  return +value.toFixed(2)
}
