// Lead score: never blocks anyone, only tells sales how fast to follow up.
// The weights are a hypothesis: calibrate them against historical
// lead-to-signup conversion with Sales Ops before relying on them.

export type Timeline = 'asap' | 'within_90_days' | 'within_6_months' | 'no_timeframe'
export type Renting = 'yes' | 'no'
export type Furnished = 'furnished' | 'partly' | 'unfurnished'
export type Tier = 'hot' | 'warm' | 'nurture'

export const TIMELINE_POINTS: Record<Timeline, number> = { asap: 3, within_90_days: 2, within_6_months: 1, no_timeframe: 0 }
/** Evolve's question is a plain yes/no. An owner already hosting is the strongest readiness signal. */
export const RENTING_POINTS: Record<Renting, number> = { yes: 3, no: 1 }
export const FURNISHED_POINTS: Record<Furnished, number> = { furnished: 2, partly: 1, unfurnished: 0 }

export function bedroomPoints(bedrooms: number): number {
  if (bedrooms >= 3) return 2
  if (bedrooms >= 1) return 1
  return 0 // studio
}

export const MAX_SCORE = 10
export const TIER_THRESHOLDS = { hot: 7, warm: 4 } as const

export interface ScoreInput {
  timeline: Timeline
  renting: Renting
  furnished: Furnished
  bedrooms: number
}

export interface ScoreResult {
  score: number
  tier: Tier
  breakdown: Record<keyof ScoreInput, number>
}

export function scoreLead(input: ScoreInput): ScoreResult {
  const breakdown = {
    timeline: TIMELINE_POINTS[input.timeline],
    renting: RENTING_POINTS[input.renting],
    furnished: FURNISHED_POINTS[input.furnished],
    bedrooms: bedroomPoints(input.bedrooms),
  }
  const score = breakdown.timeline + breakdown.renting + breakdown.furnished + breakdown.bedrooms
  const tier: Tier = score >= TIER_THRESHOLDS.hot ? 'hot' : score >= TIER_THRESHOLDS.warm ? 'warm' : 'nurture'
  return { score, tier, breakdown }
}
