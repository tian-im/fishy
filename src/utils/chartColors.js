// Hex equivalents of daisyUI's `winter` theme tokens, plus color ramps for
// wind-speed / wave-height magnitude (used by arrows and bars).
export const chartColors = {
  primary: '#0069ff',
  secondary: '#463aa2',
  accent: '#c148ac',
  neutral: '#021431',
  success: '#2bb7c4',
  warning: '#f5b64c',
  error: '#e5484d',
}

// Wind speed (km/h) three-tier: green <20, yellow 20–40, red ≥40.
export function windColor(speedKmh) {
  if (speedKmh < 20) return '#22c55e'
  if (speedKmh < 40) return '#eab308'
  return '#ef4444'
}

// Opacity deepens with magnitude, so stronger wind reads darker.
export function windShade(speedKmh) {
  return Math.min(1, 0.55 + (speedKmh / 40) * 0.45)
}

export function waveColor() {
  return '#3b82f6'
}

export function waveShade(heightM) {
  return Math.min(1, 0.5 + (heightM / 2) * 0.5)
}
