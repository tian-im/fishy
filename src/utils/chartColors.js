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
  windLine: '#3b82f6',
  gustLine: '#111827',
  pressureLine: '#eab308',
  waveLine: '#3b82f6',
  periodLine: '#6366f1'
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
  return { fill: '#bfdbfe', hover: '#60a5fa', outline: '#1e40af' }
}
