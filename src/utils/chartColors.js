// Hex equivalents of daisyUI's `winter` theme tokens, plus line colors and
// direction-arrow fill/outline ramps.
export const chartColors = {
  primary: '#0069ff',
  secondary: '#463aa2',
  accent: '#c148ac',
  neutral: '#021431',
  success: '#2bb7c4',
  warning: '#f5b64c',
  error: '#e5484d',
  // Air is blue, water is teal, pressure is dark amber. Secondary series reuse
  // their primary's hue with a dashed, lighter or thinner stroke instead of a
  // near-black, which would out-read the series it describes.
  windLine: '#2563eb',
  gustLine: '#3b82f6',
  pressureLine: '#b45309',
  waveLine: '#0d9488',
  waveArea: 'rgba(13, 148, 136, 0.10)',
  periodLine: '#0f766e',
  swellLine: '#0d9488'
}

// Direction-arrow colors. Each returns a light fill, a mid-tone fill used on
// hover/emphasis, and a dark outline. The fill is always lighter than the
// outline; hovering deepens the fill but keeps it below the outline.
export function windArrowStyle(speedKmh) {
  if (speedKmh < 20) return { fill: '#bbf7d0', hover: '#4ade80', outline: '#166534' }
  if (speedKmh < 40) return { fill: '#fef08a', hover: '#facc15', outline: '#854d0e' }
  return { fill: '#fecaca', hover: '#f87171', outline: '#991b1b' }
}

export function waveArrowStyle() {
  return { fill: '#ccfbf1', hover: '#2dd4bf', outline: '#115e59' }
}

// WillyWeather-style sky shading: light-purple night, pale-yellow dawn, pale-orange dusk.
const NIGHT = 'rgba(148, 130, 236, 0.16)'
const DAWN = 'rgba(250, 214, 105, 0.24)'
const DAWN_FAINT = 'rgba(250, 214, 105, 0.12)'
const DUSK = 'rgba(250, 172, 82, 0.24)'
const DUSK_FAINT = 'rgba(250, 172, 82, 0.12)'

// Full-height vertical bands for the day/night background. `coord` uses
// [timestamp, y-value]; y spans the given axis min/max so the band covers the
// whole grid height. Twilight bands fade with a horizontal gradient. Returns
// markArea `data` (a list of [point, point] pairs).
export function skyBands(ts, yMin, yMax, dawn, sunrise, sunset, dusk) {
  if (!ts.length) return []
  const t0 = ts[0]
  const tN = ts[ts.length - 1]
  const clamp = (v) => (v == null ? null : Math.min(Math.max(v, t0), tN))
  const d = clamp(dawn)
  const r = clamp(sunrise)
  const s = clamp(sunset)
  const k = clamp(dusk)

  const bands = []
  const solid = (from, to, color) => [
    { coord: [from, yMin], itemStyle: { color, borderWidth: 0 } },
    { coord: [to, yMax] }
  ]
  const fade = (from, to, fromColor, toColor) => [
    {
      coord: [from, yMin],
      itemStyle: {
        color: {
          type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
          colorStops: [
            { offset: 0, color: fromColor },
            { offset: 1, color: toColor }
          ]
        },
        borderWidth: 0
      }
    },
    { coord: [to, yMax] }
  ]

  if (d != null && d > t0) bands.push(solid(t0, d, NIGHT))
  // Twilight stays yellow/orange the whole span, brightening toward sunrise and
  // fading after sunset, so the dawn/dusk lines sit inside the tinted band.
  if (d != null && r != null && r > d) bands.push(fade(d, r, DAWN_FAINT, DAWN))
  if (s != null && k != null && k > s) bands.push(fade(s, k, DUSK, DUSK_FAINT))
  if (k != null && k < tN) bands.push(solid(k, tN, NIGHT))

  return bands
}

// A subtle solid solar-events marker line (dawn/sunrise/sunset/dusk) that
// reveals its label + time on hover.
export function sunMarkLine(ms, label) {
  return {
    xAxis: ms,
    lineStyle: { color: 'rgba(0, 0, 0, 0.32)', type: 'solid', width: 1 },
    label: { show: false },
    emphasis: {
      lineStyle: { width: 1 },
      label: {
        show: true,
        formatter: `${label} ${fmtHM(ms)}`,
        position: 'insideEndTop',
        fontSize: 10,
        color: '#1f2937'
      }
    }
  }
}

function fmtHM(ms) {
  const d = new Date(ms)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
