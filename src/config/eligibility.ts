// Gate rules: decide whether a lead can go to sales at all.
// ASSUMPTION: based on Evolve's public "is my home a good fit" content (no private
// rooms in a home you live in, no non-deeded timeshares, a kitchen is required).
// To confirm with Sales Ops before shipping.

export type PropertyType = 'home' | 'room' | 'timeshare' | 'other'

export interface PropertyTypeOption {
  id: PropertyType
  label: string
  desc?: string
}

/** Evolve's current answer options, kept word for word. */
export const PROPERTY_TYPES: PropertyTypeOption[] = [
  { id: 'home', label: 'A whole home or condo', desc: 'house, cabin, townhouse, studio, tiny home, etc.' },
  { id: 'room', label: 'A private room' },
  { id: 'timeshare', label: 'A timeshare' },
  { id: 'other', label: 'Something else', desc: 'tent, houseboat, or movable camper' },
]

export type Flag = 'separate_unit' | 'deeded_timeshare' | 'timeshare_unsure' | 'other_property_type' | 'manual_address'

export type GateResult = { pass: true; flags: Flag[] } | { pass: false; reason: 'property_type' }

/** What happens right after the property type answer, before any follow-up. */
export function nextAfterType(type: PropertyType): 'address' | 'room' | 'timeshare' {
  if (type === 'room') return 'room'
  if (type === 'timeshare') return 'timeshare'
  return 'address'
}

export function gateForType(type: PropertyType): GateResult {
  if (type === 'home') return { pass: true, flags: [] }
  if (type === 'other') return { pass: true, flags: ['other_property_type'] }
  throw new Error(`${type} needs a follow-up answer`)
}

/** Private room follow-up: "Is it a separate space with its own private entrance, bathroom, and kitchen or kitchenette?" */
export function gateForRoom(isSeparateUnit: boolean): GateResult {
  return isSeparateUnit ? { pass: true, flags: ['separate_unit'] } : { pass: false, reason: 'property_type' }
}

/** Timeshare follow-up: "Is it a deeded timeshare?" */
export function gateForTimeshare(answer: 'yes' | 'no' | 'unsure'): GateResult {
  if (answer === 'yes') return { pass: true, flags: ['deeded_timeshare'] }
  if (answer === 'unsure') return { pass: true, flags: ['timeshare_unsure'] }
  return { pass: false, reason: 'property_type' }
}

export interface Address {
  line1: string
  city: string
  state: string
  zip?: string
  /** In production this comes from a service-area lookup. */
  inServedMarket: boolean
}

/**
 * Mock address autocomplete. In production: a places API (e.g. Google Places)
 * plus Evolve's own service-area check and property-data lookup.
 */
export const MOCK_ADDRESSES: Address[] = [
  { line1: '142 Aspen Ridge Rd', city: 'Gypsum', state: 'CO', zip: '81637', inServedMarket: true },
  { line1: '142 Aspen Way', city: 'Broken Bow', state: 'OK', zip: '74728', inServedMarket: true },
  { line1: '142 Aspen Ct', city: 'Gatlinburg', state: 'TN', zip: '37738', inServedMarket: true },
  { line1: '88 Harbor St', city: 'Destin', state: 'FL', zip: '32541', inServedMarket: true },
  { line1: '27 Lakeview Dr', city: 'Lake Placid', state: 'NY', zip: '12946', inServedMarket: true },
  { line1: '142 Aspen Lane', city: 'Outside our markets (demo)', state: '', inServedMarket: false },
]

export function searchAddresses(query: string): Address[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const words = q.split(/\s+/)
  return MOCK_ADDRESSES.filter((a) => {
    const text = `${a.line1} ${a.city} ${a.state} ${a.zip ?? ''}`.toLowerCase()
    return words.every((w) => text.includes(w))
  }).slice(0, 5)
}

/** Mock property-data lookup used to prefill bedrooms. ASSUMPTION: Evolve has access to such data. */
export function lookupBedrooms(address: Address): number | null {
  return address.inServedMarket ? 3 : null
}
