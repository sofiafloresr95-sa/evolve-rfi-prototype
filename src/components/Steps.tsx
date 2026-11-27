import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { WHY } from '../config/copy'
import { PROPERTY_TYPES, searchAddresses } from '../config/eligibility'
import type { Address } from '../config/eligibility'
import type { Furnished, Renting, Timeline } from '../config/scoring'
import { TIME_SLOTS, formatDay, nextWeekdays } from '../lib/dates'
import { formatPhone, isValidEmail, isValidPhone } from '../lib/rfi'
import type { Answers } from '../lib/rfi'
import { Icon, PATHS } from './Icons'

/* ---------- shared pieces ---------- */

export interface Choice<T extends string> {
  value: T
  label: string
  desc?: string
  icon?: string
}

export function ChoiceStep<T extends string>(props: {
  title: string
  sub?: string
  note?: string
  chip?: string
  choices: Choice<T>[]
  selected?: T
  onPick: (v: T) => void
}) {
  const headId = useId()
  return (
    <div className="step">
      {props.chip && <Chip>{props.chip}</Chip>}
      <div className="q-head">
        <h2 id={headId}>{props.title}</h2>
        {props.sub && <p className="q-sub">{props.sub}</p>}
      </div>
      <div className="options" role="group" aria-labelledby={headId}>
        {props.choices.map((c) => (
          <button
            key={c.value}
            className={`option${props.selected === c.value ? ' is-selected' : ''}`}
            aria-pressed={props.selected === c.value}
            onClick={() => props.onPick(c.value)}
          >
            {c.icon && (
              <span className="option-icon">
                <Icon d={c.icon} />
              </span>
            )}
            <span className="option-text">
              <span className="option-label">{c.label}</span>
              {c.desc && <span className="option-desc">{c.desc}</span>}
            </span>
            <span className="option-chevron">
              <Icon d={PATHS.chevron} size={18} strokeWidth={2} />
            </span>
          </button>
        ))}
      </div>
      {props.note && <p className="q-note">{props.note}</p>}
    </div>
  )
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="chip">
      <Icon d={PATHS.check} size={15} strokeWidth={2.4} />
      <span>{children}</span>
    </span>
  )
}

export function typeLabel(t?: string) {
  return PROPERTY_TYPES.find((p) => p.id === t)?.label ?? 'Your property'
}

/* ---------- step 2: address ---------- */

export function AddressStep(props: { answers: Answers; why: boolean; onSelect: (a: Address, manual: boolean) => void }) {
  const [query, setQuery] = useState(props.answers.address?.line1 ?? '')
  const [active, setActive] = useState(0)
  const [manual, setManual] = useState(false)
  const [m, setM] = useState({ line1: '', city: '', state: '', zip: '' })
  const [tried, setTried] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const results = searchAddresses(query)
  const listId = useId()

  useEffect(() => {
    if (!manual) inputRef.current?.focus()
  }, [manual])

  const onKey = (e: KeyboardEvent) => {
    if (!results.length) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      props.onSelect(results[active], false)
    }
  }

  const manualOk = m.line1.trim() && m.city.trim() && /^[A-Za-z]{2}$/.test(m.state.trim()) && /^\d{5}$/.test(m.zip.trim())

  return (
    <div className="step">
      <Chip>{typeLabel(props.answers.type)}</Chip>
      <div className="q-head">
        <h2>Where's your property?</h2>
        {props.why && <p className="q-sub">{WHY.address}</p>}
      </div>
      {!manual ? (
        <div className="field">
          <label htmlFor="addr">Property address</label>
          <div className={`combo${results.length ? ' is-open' : ''}`}>
            <span className="combo-icon">
              <Icon d={PATHS.search} size={20} strokeWidth={2} />
            </span>
            <input
              id="addr"
              ref={inputRef}
              type="text"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
              autoComplete="street-address"
              placeholder="Start typing, e.g. 142 Aspen"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onKey}
            />
          </div>
          {results.length > 0 && (
            <ul className="suggestions" id={listId} role="listbox">
              {results.map((a, i) => (
                <li key={a.line1 + a.city} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                  <button className={i === active ? 'is-active' : ''} onMouseEnter={() => setActive(i)} onClick={() => props.onSelect(a, false)}>
                    <Icon d={PATHS.pin} size={18} strokeWidth={2} />
                    <span>
                      <strong>{a.line1}</strong>
                      <small>{[a.city, a.state].filter(Boolean).join(', ')}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          {query.trim().length > 2 && results.length === 0 && <p className="hint">No matches yet. Try "142 Aspen" or enter it manually.</p>}
          <button className="link-btn" onClick={() => setManual(true)}>
            Can't find it? Enter the address manually
          </button>
        </div>
      ) : (
        <div className="manual">
          <div className="field">
            <label htmlFor="m-line1">Street address</label>
            <input id="m-line1" autoComplete="address-line1" value={m.line1} onChange={(e) => setM({ ...m, line1: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="m-city">City</label>
            <input id="m-city" autoComplete="address-level2" value={m.city} onChange={(e) => setM({ ...m, city: e.target.value })} />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="m-state">State</label>
              <input id="m-state" autoComplete="address-level1" maxLength={2} placeholder="CO" value={m.state} onChange={(e) => setM({ ...m, state: e.target.value.toUpperCase() })} />
            </div>
            <div className="field">
              <label htmlFor="m-zip">ZIP code</label>
              <input id="m-zip" inputMode="numeric" autoComplete="postal-code" maxLength={5} value={m.zip} onChange={(e) => setM({ ...m, zip: e.target.value.replace(/\D/g, '') })} />
            </div>
          </div>
          {tried && !manualOk && <p className="error">Add the street, city, 2-letter state and 5-digit ZIP.</p>}
          <button
            className="btn-primary"
            onClick={() => {
              if (!manualOk) return setTried(true)
              props.onSelect({ line1: m.line1.trim(), city: m.city.trim(), state: m.state.trim(), zip: m.zip.trim(), inServedMarket: true }, true)
            }}
          >
            Continue
          </button>
          <button className="link-btn" onClick={() => setManual(false)}>
            Search for the address instead
          </button>
        </div>
      )}
      {props.why && (
        <p className="privacy">
          <Icon d={PATHS.lock} size={14} strokeWidth={2} />
          Only used to estimate earnings and check our service area.
        </p>
      )}
    </div>
  )
}

/* ---------- step 3: bedrooms + furnished ---------- */

const BEDS = [
  { n: 0, l: 'Studio' },
  { n: 1, l: '1' },
  { n: 2, l: '2' },
  { n: 3, l: '3' },
  { n: 4, l: '4' },
  { n: 5, l: '5' },
  { n: 6, l: '6' },
  { n: 7, l: '7+' },
]
const FURNISHED: Choice<Furnished>[] = [
  { value: 'furnished', label: 'Furnished', desc: 'Ready for guests' },
  { value: 'partly', label: 'Partly furnished' },
  { value: 'unfurnished', label: 'Unfurnished' },
]

export function DetailsStep(props: { answers: Answers; why: boolean; onDone: (bedrooms: number, furnished: Furnished) => void }) {
  const [beds, setBeds] = useState<number | undefined>(props.answers.bedrooms)
  const [furn, setFurn] = useState<Furnished | undefined>(props.answers.furnished)
  const [tried, setTried] = useState(false)
  const a = props.answers.address
  return (
    <div className="step">
      <div className="q-head">
        <h2>Tell us about the space</h2>
        <p className="q-sub">
          {props.why && `${WHY.bedrooms} `}
          {props.answers.bedroomsPrefilled && a ? `We pre-filled what we found for ${a.line1}. Change anything that's not right.` : ''}
        </p>
      </div>
      <fieldset className="field">
        <legend>How many bedrooms does it have?</legend>
        <div className="beds">
          {BEDS.map((b) => (
            <button key={b.n} className={beds === b.n ? 'is-selected' : ''} aria-pressed={beds === b.n} onClick={() => setBeds(b.n)}>
              {b.l}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>Will you rent it out furnished or unfurnished?</legend>
        <div className="options compact">
          {FURNISHED.map((f) => (
            <button key={f.value} className={`option${furn === f.value ? ' is-selected' : ''}`} aria-pressed={furn === f.value} onClick={() => setFurn(f.value)}>
              <span className="option-text row">
                <span className="option-label">{f.label}</span>
                {f.desc && <span className="option-desc">{f.desc}</span>}
              </span>
            </button>
          ))}
        </div>
      </fieldset>
      {tried && (beds == null || !furn) && <p className="error">Choose the number of bedrooms and whether it's furnished.</p>}
      <div className="step-footer">
        <button
          className="btn-primary"
          onClick={() => {
            if (beds == null || !furn) return setTried(true)
            props.onDone(beds, furn)
          }}
        >
          Continue
        </button>
      </div>
    </div>
  )
}

/* ---------- steps 4 + 5 ---------- */

export const RENTING_CHOICES: Choice<Renting>[] = [
  { value: 'short_term', label: 'Yes, as a short-term rental', desc: 'Airbnb, Vrbo or similar' },
  { value: 'long_term', label: 'Yes, to long-term tenants' },
  { value: 'not_yet', label: 'No, not yet' },
  { value: 'buying', label: "I'm still buying it" },
]

export const TIMELINE_CHOICES: Choice<Timeline>[] = [
  { value: 'asap', label: 'As soon as possible' },
  { value: 'within_90_days', label: 'Within 90 days' },
  { value: 'within_6_months', label: 'Within the next 6 months' },
  { value: 'no_timeframe', label: 'No firm timeframe' },
]

/* ---------- step 6: contact ---------- */

export function ContactStep(props: { answers: Answers; why: boolean; summary: string[]; onChange: (patch: Partial<Answers>) => void; onSubmit: () => void }) {
  const [tried, setTried] = useState(false)
  const a = props.answers
  // Owners with no firm timeframe get softer, estimate-first copy instead of a push toward a call.
  const exploring = a.timeline === 'no_timeframe'
  const bad = {
    first: !a.firstName.trim(),
    last: !a.lastName.trim(),
    email: !isValidEmail(a.email),
    phone: !isValidPhone(a.phone),
  }
  const anyBad = bad.first || bad.last || bad.email || bad.phone
  const err = (k: keyof typeof bad) => tried && bad[k]

  return (
    <form
      className="step"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (anyBad) return setTried(true)
        props.onSubmit()
      }}
    >
      <div className="q-head">
        <h2>Last step: where should we send your estimate?</h2>
        <p className="q-sub">
          {exploring
            ? "We'll email your estimate. Add your phone so an advisor can answer questions whenever you're ready."
            : 'An owner advisor will use these to walk you through your estimate.'}
        </p>
      </div>
      <ul className="summary" aria-label="Your answers">
        {props.summary.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
      <div className="field-row">
        <div className="field">
          <label htmlFor="first">First name</label>
          <input id="first" autoComplete="given-name" aria-invalid={err('first')} value={a.firstName} onChange={(e) => props.onChange({ firstName: e.target.value })} />
          {err('first') && <span className="error">Enter your first name</span>}
        </div>
        <div className="field">
          <label htmlFor="last">Last name</label>
          <input id="last" autoComplete="family-name" aria-invalid={err('last')} value={a.lastName} onChange={(e) => props.onChange({ lastName: e.target.value })} />
          {err('last') && <span className="error">Enter your last name</span>}
        </div>
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input id="email" type="email" inputMode="email" autoComplete="email" aria-invalid={err('email')} aria-describedby="email-help" value={a.email} onChange={(e) => props.onChange({ email: e.target.value })} />
        {err('email') ? (
          <span className="error" id="email-help">Enter an email like name@example.com</span>
        ) : (
          props.why && <span className="help" id="email-help">{exploring ? WHY.emailExploring : WHY.email}</span>
        )}
      </div>
      <div className="field">
        <label htmlFor="phone">Phone</label>
        <div className="phone">
          <span className="phone-cc">+1</span>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder="(555) 123-4567"
            aria-invalid={err('phone')}
            aria-describedby="phone-help"
            value={a.phone}
            onChange={(e) => props.onChange({ phone: formatPhone(e.target.value) })}
          />
        </div>
        {err('phone') ? (
          <span className="error" id="phone-help">Enter a 10-digit US phone number</span>
        ) : (
          props.why && <span className="help" id="phone-help">{exploring ? WHY.phoneExploring : WHY.phone}</span>
        )}
      </div>
      <div className="step-footer">
        <button className="btn-primary" type="submit">
          {exploring ? 'Send my estimate' : "See if we're a fit"}
        </button>
        <p className="consent">
          By continuing, you agree to be contacted by Evolve about your property. <a href="#privacy">Privacy policy</a>
        </p>
      </div>
    </form>
  )
}

/* ---------- endings ---------- */

function EndIcon({ d, tone = 'good' }: { d: string; tone?: 'good' | 'neutral' }) {
  return (
    <span className={`end-icon ${tone}`}>
      <Icon d={d} size={26} strokeWidth={2.2} />
    </span>
  )
}

export function HotStep(props: { answers: Answers; strongFit: boolean; onBook: (day: string, time: string) => void; onSkip: () => void }) {
  const days = nextWeekdays(3).map(formatDay)
  const [day, setDay] = useState<string>()
  const [time, setTime] = useState<string>()
  const [tried, setTried] = useState(false)
  const first = props.answers.firstName || 'there'
  return (
    <div className="step end">
      <EndIcon d={PATHS.check} />
      <h2>{props.strongFit ? `Great news, ${first}. Your property looks like a strong fit.` : `Pick a time that works for you, ${first}`}</h2>
      <p className="q-sub">Book a call with an owner advisor. They'll walk you through your estimate and answer your questions.</p>
      <fieldset className="field">
        <legend>Day</legend>
        <div className="slots">
          {days.map((d) => (
            <button key={d} className={day === d ? 'is-selected' : ''} aria-pressed={day === d} onClick={() => setDay(d)}>
              {d}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>Time (your local time)</legend>
        <div className="slots">
          {TIME_SLOTS.map((t) => (
            <button key={t} className={time === t ? 'is-selected' : ''} aria-pressed={time === t} onClick={() => setTime(t)}>
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      {tried && (!day || !time) && <p className="error">Pick a day and a time to book.</p>}
      <div className="step-footer">
        <button
          className="btn-primary"
          onClick={() => {
            if (!day || !time) return setTried(true)
            props.onBook(day, time)
          }}
        >
          Book my call
        </button>
        <button className="link-btn center" onClick={props.onSkip}>
          I'd rather have someone call me
        </button>
      </div>
    </div>
  )
}

export function BookedStep({ answers }: { answers: Answers }) {
  return (
    <div className="step end">
      <EndIcon d={PATHS.calendar} />
      <h2>You're booked, {answers.firstName || 'there'}!</h2>
      <div className="callout">
        <strong>
          {answers.callDay} at {answers.callTime}
        </strong>
        <span>An owner advisor will call {answers.phone || 'you'}.</span>
      </div>
      <p className="q-sub">We sent a calendar invite and a summary of your property to {answers.email || 'your email'}.</p>
    </div>
  )
}

export function WarmStep({ answers, onBook }: { answers: Answers; onBook: () => void }) {
  return (
    <div className="step end">
      <EndIcon d={PATHS.check} />
      <h2>Thanks, {answers.firstName || 'there'}! You're all set.</h2>
      <p className="eyebrow">What happens next</p>
      <ol className="next-steps">
        <li>An owner advisor will call {answers.phone || 'you'} to talk through your estimate.</li>
        <li>We'll email a summary of your property to {answers.email || 'you'}.</li>
      </ol>
      <div className="step-footer">
        <button className="btn-secondary" onClick={onBook}>
          Pick a time instead
        </button>
      </div>
    </div>
  )
}

export function NurtureStep({ answers, onBook }: { answers: Answers; onBook: () => void }) {
  return (
    <div className="step end">
      <EndIcon d={PATHS.mail} />
      <h2>Your estimate is on its way, {answers.firstName || 'there'}</h2>
      <p className="q-sub">
        We're sending it to {answers.email || 'your inbox'}. Take your time with it. When you're ready, an owner advisor can answer your questions.
      </p>
      <div className="step-footer">
        <button className="btn-secondary" onClick={onBook}>
          Talk to an advisor now
        </button>
      </div>
    </div>
  )
}

export function ExitStep({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="step end">
      <EndIcon d={PATHS.home} tone="neutral" />
      <h2>Thanks for checking with us</h2>
      <p className="q-sub">Evolve specializes in whole-home vacation rentals, so we're not the right fit for this property right now.</p>
      <div className="callout">
        <strong>Have another property?</strong>
        <span>If you own a whole home or condo, we'd love to take a look.</span>
        <button className="btn-secondary small" onClick={onRestart}>
          Check another property
        </button>
      </div>
    </div>
  )
}

export function WaitlistStep({ answers, onChange }: { answers: Answers; onChange: (p: Partial<Answers>) => void }) {
  const [done, setDone] = useState(false)
  const [tried, setTried] = useState(false)
  return (
    <div className="step end">
      <EndIcon d={PATHS.pin} tone="neutral" />
      <h2>We're not in your area yet</h2>
      <p className="q-sub">We don't manage vacation rentals near this address today. Want us to let you know when we do?</p>
      {done ? (
        <div className="callout good">You're on the list. We'll email you when we're in your area.</div>
      ) : (
        <form
          className="field"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            if (!isValidEmail(answers.email)) return setTried(true)
            setDone(true)
          }}
        >
          <label htmlFor="wl-email">Email</label>
          <input id="wl-email" type="email" inputMode="email" autoComplete="email" aria-invalid={tried && !isValidEmail(answers.email)} value={answers.email} onChange={(e) => onChange({ email: e.target.value })} />
          {tried && !isValidEmail(answers.email) && <span className="error">Enter an email like name@example.com</span>}
          <button className="btn-primary" type="submit">
            Notify me
          </button>
        </form>
      )}
    </div>
  )
}
