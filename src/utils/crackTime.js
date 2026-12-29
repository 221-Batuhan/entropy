export function estimateSeconds(entropy, guessesPerSecond) {
  if (!Number.isFinite(entropy) || entropy < 0) return 0
  return (2 ** entropy) / guessesPerSecond / 2
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 1) return 'less than 1 second'
  const minute = 60
  const hour = 60 * minute
  const day = 24 * hour
  const year = 365.25 * day

  if (seconds < minute) return `${Math.round(seconds)} seconds`
  if (seconds < hour) return `${Math.round(seconds / minute)} minutes`
  if (seconds < day) return `${Math.round(seconds / hour)} hours`
  if (seconds < year) return `${Math.round(seconds / day)} days`

  const years = seconds / year
  if (years > 1e12) return 'billions of trillions of years'
  if (years > 1e9) return `${years.toExponential(1)} years`
  if (years > 100000) return `${Math.round(years).toLocaleString()} years`
  return `${Math.round(years)} years`
}
