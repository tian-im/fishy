export function useFishingRating() {
  function calculateRating(dayData, marineSummary, biteTimes, pressureTrend) {
    let score = 50

    if (pressureTrend === 'falling') score += 15
    else if (pressureTrend === 'stable') score += 5
    else score -= 5

    if (dayData) {
      const avgWind = dayData.hourly.windSpeed.reduce((a, b) => a + (b || 0), 0) / dayData.hourly.windSpeed.length
      if (avgWind < 10) score += 15
      else if (avgWind < 15) score += 10
      else if (avgWind < 20) score += 5
      else score -= 5
    }

    if (biteTimes) {
      const majorCount = biteTimes.majors.length
      const minorCount = biteTimes.minors.length
      score += majorCount * 5 + minorCount * 2

      if (biteTimes.moonPhase < 0.1 || biteTimes.moonPhase > 0.9) score += 10
      else if (biteTimes.moonPhase < 0.2 || biteTimes.moonPhase > 0.8) score += 5
      else if (Math.abs(biteTimes.moonPhase - 0.5) < 0.1) score += 8
    }

    if (marineSummary) {
      if (marineSummary.maxWaveHeight !== null) {
        if (marineSummary.maxWaveHeight < 1.5) score += 10
        else if (marineSummary.maxWaveHeight < 2.5) score += 5
        else score -= 10
      }
    }

    if (dayData) {
      const avgCode = dayData.hourly.weatherCode.reduce((a, b) => a + (b || 0), 0) / dayData.hourly.weatherCode.length
      if (avgCode < 3) score += 5
      else if (avgCode > 60) score -= 10
    }

    return Math.min(100, Math.max(0, Math.round(score)))
  }

  function ratingToStars(score) {
    if (score >= 80) return 5
    if (score >= 65) return 4
    if (score >= 50) return 3
    if (score >= 35) return 2
    return 1
  }

  function ratingToLabel(score) {
    if (score >= 80) return 'Excellent'
    if (score >= 65) return 'Good'
    if (score >= 50) return 'Fair'
    if (score >= 35) return 'Poor'
    return 'Bad'
  }

  // Decomposes the same inputs into five factor sub-scores (0–100) for the
  // "explainable" verdict, ordered by scientific importance: light, tide,
  // water temp, wind/wave, then pressure (an indirect signal, weighted last).
  function calculateRatingFactors(dayData, marineSummary, biteTimes, pressureTrend, tideRange) {
    const clamp = (v) => Math.min(100, Math.max(0, Math.round(v)))

    // 光照：solunar 质量已含月相/昼夜/晨昏，直接作为光线因子。
    const light = clamp(biteTimes?.quality ?? 50)

    // 潮汐：中等潮差带来较适中的潮流窗口，过小无流、过大冲刷。
    let tide = 50
    if (tideRange != null) {
      if (tideRange < 1) tide = 35
      else if (tideRange < 2) tide = 60
      else if (tideRange < 4) tide = 82
      else tide = 55
    }

    // 水温：多数近海鱼种最适 18–24°C。
    let temp = 50
    if (marineSummary?.seaTemp != null) {
      const t = marineSummary.seaTemp
      if (t >= 18 && t <= 24) temp = 90
      else if (t >= 15 && t <= 27) temp = 68
      else temp = 45
    }

    // 风浪：风速与浪高通过水体扰动起作用。
    let windWave = 60
    if (dayData?.hourly) {
      const winds = dayData.hourly.windSpeed.filter((w) => w != null)
      const avgWind = winds.length ? winds.reduce((a, b) => a + b, 0) / winds.length : 0
      if (avgWind < 10) windWave += 20
      else if (avgWind < 15) windWave += 10
      else if (avgWind < 20) windWave -= 5
      else windWave -= 20
    }
    if (marineSummary?.maxWaveHeight != null) {
      if (marineSummary.maxWaveHeight < 1.5) windWave += 10
      else if (marineSummary.maxWaveHeight >= 2.5) windWave -= 20
    }

    // 气压：趋势仅作间接信号。
    let pressure = 50
    if (pressureTrend === 'falling') pressure = 72
    else if (pressureTrend === 'stable') pressure = 55
    else pressure = 38

    return {
      light: clamp(light),
      tide: clamp(tide),
      temp: clamp(temp),
      windWave: clamp(windWave),
      pressure: clamp(pressure)
    }
  }

  return {
    calculateRating,
    calculateRatingFactors,
    ratingToStars,
    ratingToLabel
  }
}
