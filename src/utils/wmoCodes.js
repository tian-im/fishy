export const wmoCodes = {
  0: { emoji: '☀️', description: 'Clear sky' },
  1: { emoji: '🌤️', description: 'Mainly clear' },
  2: { emoji: '⛅', description: 'Partly cloudy' },
  3: { emoji: '☁️', description: 'Overcast' },
  45: { emoji: '🌫️', description: 'Fog' },
  48: { emoji: '🌫️', description: 'Depositing rime fog' },
  51: { emoji: '🌦️', description: 'Light drizzle' },
  53: { emoji: '🌦️', description: 'Moderate drizzle' },
  55: { emoji: '🌧️', description: 'Dense drizzle' },
  56: { emoji: '🌧️', description: 'Light freezing drizzle' },
  57: { emoji: '🌧️', description: 'Dense freezing drizzle' },
  61: { emoji: '🌧️', description: 'Slight rain' },
  63: { emoji: '🌧️', description: 'Moderate rain' },
  65: { emoji: '🌧️', description: 'Heavy rain' },
  66: { emoji: '🌧️', description: 'Light freezing rain' },
  67: { emoji: '🌧️', description: 'Heavy freezing rain' },
  71: { emoji: '🌨️', description: 'Slight snow' },
  73: { emoji: '🌨️', description: 'Moderate snow' },
  75: { emoji: '❄️', description: 'Heavy snow' },
  77: { emoji: '❄️', description: 'Snow grains' },
  80: { emoji: '🌦️', description: 'Slight rain showers' },
  81: { emoji: '🌧️', description: 'Moderate rain showers' },
  82: { emoji: '⛈️', description: 'Violent rain showers' },
  85: { emoji: '🌨️', description: 'Slight snow showers' },
  86: { emoji: '🌨️', description: 'Heavy snow showers' },
  95: { emoji: '⛈️', description: 'Thunderstorm' },
  96: { emoji: '⛈️', description: 'Thunderstorm with slight hail' },
  99: { emoji: '⛈️', description: 'Thunderstorm with heavy hail' }
}

export function getWmoInfo(code) {
  return wmoCodes[code] || { emoji: '❓', description: 'Unknown' }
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

export function getWmoZh(code) {
  return wmoZh[code] || getWmoInfo(code).description
}
