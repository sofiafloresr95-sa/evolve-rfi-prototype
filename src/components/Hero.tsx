import type { Flags } from '../config/flags'
import { HERO_COPY, REASSURANCE, WHY } from '../config/copy'
import { PROPERTY_TYPES } from '../config/eligibility'
import type { PropertyType } from '../config/eligibility'
import { Icon, PATHS, Stars, TYPE_ICON } from './Icons'

/** Left column of the hero. Stays visible on desktop while the owner moves through the flow. */
export function HeroCopy({ flags }: { flags: Flags }) {
  const copy =
    flags.hero === 'control'
      ? {
          headline: 'Vacation rental management just got better',
          sub: 'Put your property in front of millions, book up your calendar, and get the edge to earn more with low fees.',
        }
      : HERO_COPY[flags.channel]
  return (
    <div className="hero-copy">
      <h1>{copy.headline}</h1>
      <p className="hero-sub">{copy.sub}</p>
      <Trust className="trust-desktop" />
    </div>
  )
}

/**
 * Proof from Evolve's current owner page. Beside the headline on desktop, under the question on mobile.
 * The revenue claim leads because it's the only proof about the owner's own outcome.
 * In production it needs the same methodology note Evolve uses on its site.
 */
export function Trust({ className }: { className: string }) {
  return (
    <div className={`trust ${className}`}>
      <p className="trust-lead">
        <strong>18% more revenue</strong> than the market average
      </p>
      <div className="trust-rating">
        <Stars />
        <span>4.8 average guest rating</span>
      </div>
      <span className="trust-line">Trusted by 30,000+ owners · Listed on Airbnb, Vrbo, Booking.com and more</span>
    </div>
  )
}

/** Variant C: the first RFI question is the hero's call to action. */
export function FirstQuestionCard({ onPick, why }: { onPick: (t: PropertyType) => void; why: boolean }) {
  return (
    <section className="card question-card" aria-labelledby="q-type">
      <div className="card-progress">
        <div className="progress-row">
          <span>Step 1 of 6</span>
          <span className="accent">Free earning estimate</span>
        </div>
        <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={6} aria-valuenow={1}>
          <div style={{ width: '16%' }} />
        </div>
      </div>
      <div className="q-head">
        <h2 id="q-type">Which of these best describes your property?</h2>
        {why && <p className="q-sub">{WHY.propertyType}</p>}
      </div>
      <div className="options">
        {PROPERTY_TYPES.map((t) => (
          <button key={t.id} className="option" onClick={() => onPick(t.id)}>
            <span className="option-icon">
              <Icon d={TYPE_ICON[t.id]} />
            </span>
            <span className="option-text">
              <span className="option-label">{t.label}</span>
              {t.desc && <span className="option-desc">{t.desc}</span>}
            </span>
          </button>
        ))}
      </div>
      <ul className="reassure">
        {REASSURANCE.map((r) => (
          <li key={r}>
            <Icon d={PATHS.check} size={15} strokeWidth={2.4} />
            {r}
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Control: today's pattern, a single "See if you qualify" button. */
export function ControlCard({ onStart }: { onStart: () => void }) {
  return (
    <section className="card control-card">
      <h2>Ready to see if your property qualifies?</h2>
      <p>Tell us a bit about you and your property.</p>
      <button className="btn-primary" onClick={onStart}>
        See if you qualify
      </button>
    </section>
  )
}
