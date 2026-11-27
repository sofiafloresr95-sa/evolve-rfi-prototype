import type { Address, Flag, PropertyType } from '../config/eligibility'
import type { Furnished, Renting, ScoreResult, Timeline } from '../config/scoring'
import { scoreLead } from '../config/scoring'

export type Screen =
  | 'hero'
  | 'type'
  | 'room'
  | 'timeshare'
  | 'address'
  | 'details'
  | 'renting'
  | 'timeline'
  | 'contact'
  | 'hot'
  | 'booked'
  | 'warm'
  | 'nurture'
  | 'exit'
  | 'waitlist'

export const STEP_OF: Partial<Record<Screen, number>> = {
  type: 1,
  room: 1,
  timeshare: 1,
  address: 2,
  details: 3,
  renting: 4,
  timeline: 5,
  contact: 6,
}
export const TOTAL_STEPS = 6

export const ENDINGS: Screen[] = ['hot', 'booked', 'warm', 'nurture', 'exit', 'waitlist']

export interface Answers {
  type?: PropertyType
  address?: Address
  bedrooms?: number
  bedroomsPrefilled?: boolean
  furnished?: Furnished
  renting?: Renting
  timeline?: Timeline
  firstName: string
  lastName: string
  email: string
  phone: string
  callDay?: string
  callTime?: string
}

export const EMPTY_ANSWERS: Answers = { firstName: '', lastName: '', email: '', phone: '' }

export function scoreFor(a: Answers): ScoreResult | null {
  if (a.timeline == null || a.renting == null || a.furnished == null || a.bedrooms == null) return null
  return scoreLead({ timeline: a.timeline, renting: a.renting, furnished: a.furnished, bedrooms: a.bedrooms })
}

export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
export const phoneDigits = (v: string) => v.replace(/\D/g, '')
/** US numbers: 10 digits, or 11 with a leading 1. Rejects obvious fakes like 555-555-5555 or all one digit. */
export function isValidPhone(v: string): boolean {
  let d = phoneDigits(v)
  if (d.length === 11 && d.startsWith('1')) d = d.slice(1)
  if (d.length !== 10) return false
  if (/^(\d)\1{9}$/.test(d)) return false
  if (d.startsWith('0') || d.startsWith('1')) return false
  return true
}

/** As the owner types: (555) 123-4567 */
export function formatPhone(v: string): string {
  const d = phoneDigits(v).slice(0, 10)
  if (d.length < 4) return d
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`
}

/** What would be sent to the CRM. Shown in the reviewer panel. */
export function leadPayload(a: Answers, flags: Flag[], screen: Screen) {
  const score = scoreFor(a)
  const eligibility = screen === 'exit' ? 'ineligible' : screen === 'waitlist' ? 'out_of_market' : 'pass'
  return {
    eligibility,
    flags,
    property: {
      type: a.type ?? null,
      address: a.address ? `${a.address.line1}, ${a.address.city} ${a.address.state}`.trim() : null,
      bedrooms: a.bedrooms ?? null,
      bedrooms_prefilled: a.bedroomsPrefilled ?? false,
      furnished: a.furnished ?? null,
      currently_renting: a.renting ?? null,
    },
    timeline: a.timeline ?? null,
    contact: {
      first_name: a.firstName || null,
      last_name: a.lastName || null,
      email: a.email || null,
      phone: a.phone ? phoneDigits(a.phone) : null,
    },
    score: score ? score.score : null,
    tier: score ? score.tier : null,
    call: a.callDay ? `${a.callDay} ${a.callTime}` : null,
  }
}
