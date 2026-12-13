export const wmoCodes = {
  0: { icon: 'sun-line', description: 'Clear sky' },
  1: { icon: 'sun-cloudy-line', description: 'Mainly clear' },
  2: { icon: 'sun-cloudy-line', description: 'Partly cloudy' },
  3: { icon: 'cloudy-line', description: 'Overcast' },
  45: { icon: 'foggy-line', description: 'Fog' },
  48: { icon: 'foggy-line', description: 'Depositing rime fog' },
  51: { icon: 'drizzle-line', description: 'Light drizzle' },
  53: { icon: 'drizzle-line', description: 'Moderate drizzle' },
  55: { icon: 'rainy-line', description: 'Dense drizzle' },
  56: { icon: 'rainy-line', description: 'Light freezing drizzle' },
  57: { icon: 'rainy-line', description: 'Dense freezing drizzle' },
  61: { icon: 'rainy-line', description: 'Slight rain' },
  63: { icon: 'rainy-line', description: 'Moderate rain' },
  65: { icon: 'heavy-showers-line', description: 'Heavy rain' },
  66: { icon: 'rainy-line', description: 'Light freezing rain' },
  67: { icon: 'heavy-showers-line', description: 'Heavy freezing rain' },
  71: { icon: 'snowy-line', description: 'Slight snow' },
  73: { icon: 'snowy-line', description: 'Moderate snow' },
  75: { icon: 'snowflake-line', description: 'Heavy snow' },
  77: { icon: 'snowflake-line', description: 'Snow grains' },
  80: { icon: 'showers-line', description: 'Slight rain showers' },
  81: { icon: 'showers-line', description: 'Moderate rain showers' },
  82: { icon: 'heavy-showers-line', description: 'Violent rain showers' },
  85: { icon: 'snowy-line', description: 'Slight snow showers' },
  86: { icon: 'snowy-line', description: 'Heavy snow showers' },
  95: { icon: 'thunderstorms-line', description: 'Thunderstorm' },
  96: { icon: 'hail-line', description: 'Thunderstorm with slight hail' },
  99: { icon: 'hail-line', description: 'Thunderstorm with heavy hail' }
}

export function getWmoInfo(code) {
  return wmoCodes[code] || { icon: 'question-line', description: 'Unknown' }
}

const wmoZh = {
  0: '晴', 1: '基本晴', 2: '多云', 3: '阴', 45: '雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '大毛毛雨',
  56: '小冻毛毛雨', 57: '大冻毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨',
  66: '小冻雨', 67: '大冻雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '霰',
  80: '小阵雨', 81: '阵雨', 82: '强阵雨',
  85: '小阵雪', 86: '大阵雪',
  95: '雷暴', 96: '雷暴伴冰雹', 99: '强雷暴伴冰雹'
}

export function getWmoLabel(code, locale = 'en') {
  if (!wmoCodes[code]) return null
  return locale === 'zh' ? wmoZh[code] : wmoCodes[code].description
}
