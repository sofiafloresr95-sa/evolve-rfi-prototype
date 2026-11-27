import type { PropertyType } from '../config/eligibility'

const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
}

export function Icon({ d, size = 24, strokeWidth = 1.8 }: { d: string; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...base} strokeWidth={strokeWidth} aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

export const PATHS = {
  home: 'M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6',
  room: 'M6 21V3h12v18M3 21h18M14 12h.01',
  timeshare: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  other: 'M12 3L2 21h20zM8 21l4-7 4 7',
  check: 'M20 6L9 17l-5-5',
  back: 'M15 18l-6-6 6-6',
  close: 'M6 6l12 12M18 6L6 18',
  chevron: 'M9 6l6 6-6 6',
  search: 'M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3',
  pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z',
  lock: 'M6 11V8a6 6 0 0112 0v3M5 11h14v10H5z',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  replay: 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5',
}

export const TYPE_ICON: Record<PropertyType, string> = {
  home: PATHS.home,
  room: PATHS.room,
  timeshare: PATHS.timeshare,
  other: PATHS.other,
}

export function Stars() {
  return (
    <span className="stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="15" height="15" viewBox="0 0 24 24">
          <path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z" fill="currentColor" />
        </svg>
      ))}
    </span>
  )
}
