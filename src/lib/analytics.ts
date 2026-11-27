// Minimal analytics layer. Every event goes to window.dataLayer (what a tag
// manager / product analytics tool would read) and to an in-memory log that
// the reviewer panel displays.

export interface AnalyticsEvent {
  name: string
  props: Record<string, string | number | boolean | null>
  at: number
}

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

const log: AnalyticsEvent[] = []
const listeners = new Set<() => void>()

export function track(name: string, props: AnalyticsEvent['props'] = {}) {
  const event = { name, props, at: Date.now() }
  log.push(event)
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event: name, ...props })
  listeners.forEach((fn) => fn())
}

export function getEvents(): AnalyticsEvent[] {
  return log
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function clearEvents() {
  log.length = 0
  listeners.forEach((fn) => fn())
}
