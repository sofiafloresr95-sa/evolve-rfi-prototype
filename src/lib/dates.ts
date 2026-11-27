/** The next `count` weekdays starting tomorrow, so booking slots never look stale. */
export function nextWeekdays(count: number, from: Date = new Date()): Date[] {
  const days: Date[] = []
  const d = new Date(from)
  while (days.length < count) {
    d.setDate(d.getDate() + 1)
    const dow = d.getDay()
    if (dow !== 0 && dow !== 6) days.push(new Date(d))
  }
  return days
}

export function formatDay(d: Date): string {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

export const TIME_SLOTS = ['10:00 AM', '1:30 PM', '4:00 PM']
