// Experiment flags, read from the URL so any variant can be shared as a link.
// In production these would come from the feature-flag / experimentation tool
// (assignment + exposure logging); here the URL stands in for that.

export type HeroVariant = 'control' | 'c'
export type Channel = 'search' | 'social' | 'landing'

export interface Flags {
  /** Test 1: entry point. control = today's "See if you qualify" button, c = first question in the hero */
  hero: HeroVariant
  /** Which ad / page the owner came from. Picks the hero headline (message match). */
  channel: Channel
  /** Test 2: show "why we ask" helper copy on sensitive steps */
  why: boolean
  /** Show the reviewer panel (lead payload + analytics events) */
  debug: boolean
}

const SEARCH_SOURCES = ['google', 'bing', 'yahoo', 'duckduckgo']
const SOCIAL_SOURCES = ['facebook', 'instagram', 'meta', 'fb', 'ig', 'tiktok', 'pinterest', 'youtube']

/** Explicit ?channel= wins; otherwise infer it from utm_source, defaulting to landing page traffic. */
export function channelFrom(params: URLSearchParams): Channel {
  const explicit = params.get('channel')
  if (explicit === 'search' || explicit === 'social' || explicit === 'landing') return explicit
  const source = (params.get('utm_source') || '').toLowerCase()
  if (SEARCH_SOURCES.includes(source)) return 'search'
  if (SOCIAL_SOURCES.includes(source)) return 'social'
  return 'landing'
}

export function readFlags(search: string = window.location.search): Flags {
  const params = new URLSearchParams(search)
  return {
    hero: params.get('hero') === 'control' ? 'control' : 'c',
    channel: channelFrom(params),
    why: params.get('why') !== '0',
    debug: params.get('debug') !== '0',
  }
}

/** Rewrites the URL without reloading so a reviewer can copy the exact variant they are looking at. */
export function writeFlags(flags: Flags) {
  const params = new URLSearchParams(window.location.search)
  params.set('hero', flags.hero)
  params.set('channel', flags.channel)
  params.set('why', flags.why ? '1' : '0')
  if (!flags.debug) params.set('debug', '0')
  else params.delete('debug')
  window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`)
}
