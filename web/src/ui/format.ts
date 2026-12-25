/** Kilometers with two decimals, cut off so that it never reads as more than was walked. */
export function formatKm(meters: number): string {
  return (Math.floor(meters / 10) / 100).toFixed(2)
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0')
}

/** `mm:ss`, with hours in front from one hour on. */
export function formatDuration(durationMs: number): string {
  const totalSeconds = Math.floor(durationMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const clock = `${twoDigits(Math.floor(totalSeconds / 60) % 60)}:${twoDigits(totalSeconds % 60)}`
  return hours > 0 ? `${hours}:${clock}` : clock
}

/** Minutes and seconds per kilometer, or a dash while there is no pace yet. */
export function formatPace(minutesPerKm: number | undefined): string {
  if (minutesPerKm === undefined) return '–'
  const totalSeconds = Math.round(minutesPerKm * 60)
  return `${Math.floor(totalSeconds / 60)}'${twoDigits(totalSeconds % 60)}"`
}

const COUNT_FORMAT = new Intl.NumberFormat('ko-KR')

/** The dog's or the owner's steps with thousands separators, always marked as an estimate (MOTIVE-10). */
export function formatPawSteps(steps: number): string {
  return `약 ${COUNT_FORMAT.format(steps)}`
}

/** How many times more, with one decimal, marked as an estimate like the steps it comes from. */
export function formatRatio(ratio: number): string {
  return `약 ${ratio.toFixed(1)}배`
}

const DATE_FORMAT = new Intl.DateTimeFormat('ko-KR', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
})
const WEEKDAY_FORMAT = new Intl.DateTimeFormat('ko-KR', { weekday: 'short' })

/** The phone's local date in Korean with its weekday. */
export function formatDate(at: number): string {
  return `${DATE_FORMAT.format(at)} (${WEEKDAY_FORMAT.format(at)})`
}
