import { computed, ref, watch } from 'vue'

const STORAGE_KEY = 'fishy_language'

// Two locales only: any zh-* browser locale maps to zh, everything else to en.
export const LOCALES = [
  { value: 'zh', label: '中文' },
  { value: 'en', label: 'English' }
]

const messages = {
  en: {
    meta: { title: 'Fishy - Fishing Forecast' },
    language: { label: 'Language' },
    loading: 'Loading weather data...',
    search: { placeholder: 'Search city...', recent: 'Recent', clear: 'Clear' },
    gps: { useCurrentLocation: 'Use current location' },
    location: { current: 'Current Location' },
    dayTabs: { prevDay: 'Previous day', nextDay: 'Next day' },
    weather: { unknown: 'Unknown' },
    verdict: {
      excellent: 'Excellent',
      good: 'Good',
      fair: 'Fair',
      poor: 'Poor',
      bad: 'Bad',
      scoreUnit: 'pts',
      summary: 'Light · tide · water temp · wind & wave · pressure combined',
      precipitation: 'Rain {value} mm'
    },
    order: {
      title: 'Ordered by scientific importance · Rationale',
      light: '① Light & daily rhythm (incl. water temp)',
      lightNote: 'Dawn and dusk windows are the most basic, most stable signal; water temperature sets the metabolic ceiling',
      tide: '② Tide & current',
      tideNote: 'Critical inshore and in estuaries — moves bait, including swell',
      wind: '③ Wind, waves & pressure',
      windNote: 'Acts through water disturbance'
    },
    light: {
      title: 'Light & Daily Rhythm',
      major: 'Major',
      minor: 'Minor',
      seaTemp: 'Water temp',
      trendRising: 'warming ↑',
      trendFalling: 'cooling ↓',
      trendStable: 'steady →'
    },
    chart: {
      dawn: 'Dawn',
      sunrise: 'Sunrise',
      sunset: 'Sunset',
      dusk: 'Dusk',
      now: 'Now',
      tideTitle: 'Tide & Current',
      tide: 'Tide',
      swell: 'Swell',
      highTide: 'High tide',
      lowTide: 'Low tide',
      currentSpeed: 'Current',
      currentDirection: 'Direction',
      tideAxis: 'Tide ({unit})',
      swellAxis: 'Swell ({unit})',
      windTitle: 'Wind, Waves & Pressure',
      wind: 'Wind',
      gust: 'Gusts',
      pressure: 'Pressure',
      wave: 'Wave',
      period: 'Period',
      arrows: 'Wind / wave arrows',
      windDirection: 'Wind dir',
      waveDirection: 'Wave dir',
      windAxis: 'Wind ({unit})',
      pressureAxis: 'Pressure hPa',
      waveAxis: 'Wave ({unit})',
      periodAxis: 'Period s'
    },
    moon: {
      newMoon: 'New Moon',
      waxingCrescent: 'Waxing Crescent',
      firstQuarter: 'First Quarter',
      waxingGibbous: 'Waxing Gibbous',
      fullMoon: 'Full Moon',
      waningGibbous: 'Waning Gibbous',
      lastQuarter: 'Last Quarter',
      waningCrescent: 'Waning Crescent'
    },
    current: { title: 'Ocean Current', velocity: 'Velocity', direction: 'Direction' },
    hourly: {
      title: 'Hourly Data',
      time: 'Time',
      temp: 'Temp',
      wind: 'Wind',
      gust: 'Gust',
      direction: 'Dir',
      wave: 'Wave',
      swell: 'Swell',
      pressure: 'Pres'
    },
    waterTemp: {
      title: 'Water Temp',
      note: 'Fish are cold-blooded: water temperature caps digestion and metabolism. 18–24°C suits most inshore species.'
    }
  },
  zh: {
    meta: { title: 'Fishy - 钓鱼天气预报' },
    language: { label: '语言' },
    loading: '正在加载天气数据…',
    search: { placeholder: '搜索城市…', recent: '最近', clear: '清除' },
    gps: { useCurrentLocation: '使用当前位置' },
    location: { current: '当前位置' },
    dayTabs: { prevDay: '前一天', nextDay: '后一天' },
    weather: { unknown: '未知' },
    verdict: {
      excellent: '很适合出钓',
      good: '建议出钓',
      fair: '一般',
      poor: '谨慎',
      bad: '不建议',
      scoreUnit: '分',
      summary: '综合光线 · 潮汐 · 水温 · 风浪 · 气压协同评估',
      precipitation: '降水 {value} mm'
    },
    order: {
      title: '信息按科学重要性排序 · 排序依据',
      light: '① 光照与昼夜节律（含水温）',
      lightNote: '晨昏窗口最基础、最稳定；水温决定代谢上限',
      tide: '② 潮汐与水流',
      tideNote: '近海/河口关键，搬运饵料（含涌浪）',
      wind: '③ 风、浪、气压',
      windNote: '通过水体扰动起作用'
    },
    light: {
      title: '光照与昼夜节律',
      major: '主要时段',
      minor: '次要时段',
      seaTemp: '水温',
      trendRising: '微升 ↑',
      trendFalling: '微降 ↓',
      trendStable: '稳定 →'
    },
    chart: {
      dawn: '晨光',
      sunrise: '日出',
      sunset: '日落',
      dusk: '暮光',
      now: '现在',
      tideTitle: '潮汐与水流',
      tide: '潮高',
      swell: '涌浪',
      highTide: '最高潮',
      lowTide: '最低潮',
      currentSpeed: '流速',
      currentDirection: '流向',
      tideAxis: '潮高 {unit}',
      swellAxis: '涌浪 {unit}',
      windTitle: '风、浪、气压',
      wind: '风速',
      gust: '阵风',
      pressure: '气压',
      wave: '浪高',
      period: '浪周期',
      arrows: '风向 / 浪向箭头',
      windDirection: '风向',
      waveDirection: '浪向',
      windAxis: '风速 {unit}',
      pressureAxis: '气压 hPa',
      waveAxis: '浪高 {unit}',
      periodAxis: '周期 s'
    },
    moon: {
      newMoon: '新月',
      waxingCrescent: '娥眉月',
      firstQuarter: '上弦月',
      waxingGibbous: '盈凸月',
      fullMoon: '满月',
      waningGibbous: '亏凸月',
      lastQuarter: '下弦月',
      waningCrescent: '残月'
    },
    current: { title: '海洋洋流', velocity: '流速', direction: '方向' },
    hourly: {
      title: '逐时数据',
      time: '时间',
      temp: '气温',
      wind: '风速',
      gust: '阵风',
      direction: '风向',
      wave: '浪高',
      swell: '涌浪',
      pressure: '气压'
    },
    waterTemp: {
      title: '水温',
      note: '鱼类是变温动物，水温决定消化与代谢上限；18–24°C 为多数近海鱼种最适区间。'
    }
  }
}

function isSupported(value) {
  return value === 'zh' || value === 'en'
}

function detectLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (isSupported(saved)) return saved
  } catch (e) {}

  const browserLocales = navigator.languages?.length ? navigator.languages : [navigator.language]
  for (const lang of browserLocales) {
    if (!lang) continue
    if (lang.toLowerCase().startsWith('zh')) return 'zh'
    if (lang.toLowerCase().startsWith('en')) return 'en'
  }
  // The app targets Chinese and English anglers; English is the wider fallback.
  return 'en'
}

function lookup(localeName, key) {
  const read = (table) => key.split('.').reduce((node, part) => node?.[part], table)
  return read(messages[localeName]) ?? read(messages.en) ?? key
}

const locale = ref(detectLocale())
const localeCode = computed(() => (locale.value === 'zh' ? 'zh-CN' : 'en-US'))

function t(key, params) {
  const value = lookup(locale.value, key)
  if (typeof value !== 'string' || !params) return value
  return value.replace(/\{(\w+)\}/g, (match, name) => (params[name] ?? match))
}

function setLocale(value) {
  if (!isSupported(value)) return
  locale.value = value
  try {
    localStorage.setItem(STORAGE_KEY, value)
  } catch (e) {}
}

watch(locale, (value) => {
  document.documentElement.lang = value === 'zh' ? 'zh-CN' : 'en'
  document.title = t('meta.title')
}, { immediate: true })

export function useI18n() {
  return { locale, localeCode, t, setLocale, locales: LOCALES }
}
