import type { Channel } from './flags'

/** Message match: the hero headline continues the promise of the ad the owner clicked. */
export const HERO_COPY: Record<Channel, { headline: string; sub: string }> = {
  search: {
    headline: 'Vacation rental management from 10%',
    sub: 'Fees only kick in after guests check in. See if your property qualifies.',
  },
  social: {
    headline: 'What could your home earn as a vacation rental?',
    sub: 'Answer a few quick questions to see your estimate. No commitment.',
  },
  landing: {
    headline: "Let's see if Evolve is right for your property",
    sub: 'Tell us about your property to check if we are a fit.',
  },
}

/** Claims taken from Evolve's current owner landing page. */
export const REASSURANCE = ['No long-term contract', 'Fees only after guests check in', '6-month money-back guarantee on fees']

/**
 * "Why we ask" copy, rewritten from the brief's reasons into what the owner gets.
 * Shown only on the steps where the reason is not obvious or the ask feels sensitive
 * (Baymard: unexplained required fields cause abandonment and fake data).
 */
export const WHY = {
  propertyType: "So we can tell you right away if we're a fit.",
  address: 'We use it to look up your home and estimate what it could earn.',
  bedrooms: 'Bedrooms shape your earning estimate.',
  email: "We'll send your estimate and a summary of your property here.",
  emailExploring: "We'll send your estimate here.",
  phone: 'So an advisor can walk you through your estimate. We only contact you about your property.',
  phoneExploring: 'So an advisor can answer your questions when you are ready. We only contact you about your property.',
}
