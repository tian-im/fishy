// Hex equivalents of daisyUI's `winter` theme tokens, plus a wind-speed ramp
// with strong enough contrast to read on white cards.
export const chartColors = {
  primary: '#0069ff',
  secondary: '#463aa2',
  accent: '#c148ac',
  neutral: '#021431',
  success: '#2bb7c4',
  warning: '#f5b64c',
  error: '#e5484d',
}

export function windColor(speedKmh) {
  if (speedKmh < 11) return '#38bdf8'
  if (speedKmh < 20) return '#2dd4bf'
  if (speedKmh < 30) return '#fbbf24'
  if (speedKmh < 40) return '#fb923c'
  if (speedKmh < 50) return '#ef4444'
  return '#b91c1c'
}
