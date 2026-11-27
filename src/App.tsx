import { useEffect, useRef, useState } from 'react'
import { readFlags, writeFlags } from './config/flags'
import type { Flags } from './config/flags'
import { gateForRoom, gateForTimeshare, gateForType, lookupBedrooms, nextAfterType } from './config/eligibility'
import type { Address, Flag, GateResult, PropertyType } from './config/eligibility'
import { clearEvents, track } from './lib/analytics'
import { EMPTY_ANSWERS, ENDINGS, STEP_OF, TOTAL_STEPS, leadPayload, scoreFor } from './lib/rfi'
import type { Answers, Screen } from './lib/rfi'
import { ControlCard, FirstQuestionCard, HeroCopy, Trust } from './components/Hero'
import {
  AddressStep,
  BookedStep,
  ChoiceStep,
  ContactStep,
  DetailsStep,
  ExitStep,
  HotStep,
  NurtureStep,
  RENTING_CHOICES,
  TIMELINE_CHOICES,
  WaitlistStep,
  WarmStep,
  typeLabel,
} from './components/Steps'
import type { Choice } from './components/Steps'
import { DebugPanel } from './components/DebugPanel'
import { Icon, PATHS, TYPE_ICON } from './components/Icons'
import { PROPERTY_TYPES } from './config/eligibility'
import { WHY } from './config/copy'

const FURNISHED_LABEL = { furnished: 'Furnished', partly: 'Partly furnished', unfurnished: 'Unfurnished' }

export default function App() {
  const [flags, setFlags] = useState<Flags>(() => readFlags())
  const [screen, setScreen] = useState<Screen>('hero')
  const [history, setHistory] = useState<Screen[]>([])
  const [answers, setAnswers] = useState<Answers>(EMPTY_ANSWERS)
  const [gateFlags, setGateFlags] = useState<Flag[]>([])
  const [panelOpen, setPanelOpen] = useState(() => window.innerWidth >= 1600)
  const cardRef = useRef<HTMLDivElement>(null)

  // Experiment exposure: logged once per variant shown.
  useEffect(() => {
    writeFlags(flags)
    track('experiment_exposure', { hero: flags.hero, channel: flags.channel, why_copy: flags.why })
  }, [flags])

  useEffect(() => {
    track('rfi_step_view', { step: screen, step_number: STEP_OF[screen] ?? null })
    // Move focus to the new step's heading for keyboard and screen reader users.
    if (screen !== 'hero') {
      const heading = cardRef.current?.querySelector('h2')
      heading?.setAttribute('tabindex', '-1')
      heading?.focus({ preventScroll: true })
    }
    window.scrollTo({ top: 0 })
  }, [screen])

  const go = (next: Screen) => {
    setHistory((h) => [...h, screen])
    setScreen(next)
  }
  const back = () => {
    const prev = history[history.length - 1] ?? 'hero'
    setHistory((h) => h.slice(0, -1))
    setScreen(prev)
  }
  const patch = (p: Partial<Answers>) => setAnswers((a) => ({ ...a, ...p }))
  const answer = (step: string, value: string | number) => track('rfi_answer', { step, value })

  const restart = (clearContact: boolean) => {
    setScreen('hero')
    setHistory([])
    setGateFlags([])
    setAnswers((a) => (clearContact ? EMPTY_ANSWERS : { ...EMPTY_ANSWERS, firstName: a.firstName, lastName: a.lastName, email: a.email, phone: a.phone }))
  }

  const applyGate = (g: GateResult) => {
    if (!g.pass) {
      track('rfi_exit', { reason: g.reason })
      go('exit')
      return
    }
    setGateFlags((f) => Array.from(new Set([...f, ...g.flags])))
    go('address')
  }

  const pickType = (t: PropertyType) => {
    answer('property_type', t)
    patch({ type: t })
    setGateFlags([])
    const next = nextAfterType(t)
    if (next === 'address') applyGate(gateForType(t))
    else go(next)
  }

  const pickAddress = (a: Address, manual: boolean) => {
    answer('address', manual ? 'manual' : 'autocomplete')
    if (!a.inServedMarket) {
      patch({ address: a })
      track('rfi_exit', { reason: 'out_of_market' })
      go('waitlist')
      return
    }
    const found = lookupBedrooms(a)
    patch({ address: a, bedrooms: found ?? undefined, bedroomsPrefilled: found != null })
    if (manual) setGateFlags((f) => Array.from(new Set([...f, 'manual_address' as Flag])))
    go('details')
  }

  const score = scoreFor(answers)
  const submit = () => {
    if (!score) return
    track('rfi_lead_submitted', { score: score.score, tier: score.tier, flags: gateFlags.join(',') || 'none', timeline: answers.timeline ?? null })
    go(score.tier)
  }

  const step = STEP_OF[screen]
  const isEnding = ENDINGS.includes(screen)
  const inFlow = screen !== 'hero'
  const summary = [
    typeLabel(answers.type),
    answers.address ? [answers.address.city, answers.address.state].filter(Boolean).join(', ') : '',
    answers.bedrooms == null ? '' : answers.bedrooms === 0 ? 'Studio' : `${answers.bedrooms >= 7 ? '7+' : answers.bedrooms} bedroom${answers.bedrooms === 1 ? '' : 's'}`,
    answers.furnished ? FURNISHED_LABEL[answers.furnished] : '',
  ].filter(Boolean)
  const chip = [typeLabel(answers.type), answers.address ? `${answers.address.city}, ${answers.address.state}` : ''].filter(Boolean).join(' · ')

  const typeChoices: Choice<PropertyType>[] = PROPERTY_TYPES.map((t) => ({ value: t.id, label: t.label, desc: t.desc, icon: TYPE_ICON[t.id] }))

  const renderStep = () => {
    switch (screen) {
      case 'type':
        return <ChoiceStep title="Which of these best describes your property?" sub={flags.why ? WHY.propertyType : undefined} choices={typeChoices} selected={answers.type} onPick={pickType} />
      case 'room':
        return (
          <ChoiceStep
            title="Is it a separate space with its own private entrance, bathroom, and kitchen or kitchenette?"
            sub="Like a guest house, basement apartment or ADU."
            choices={[
              { value: 'yes', label: 'Yes' },
              { value: 'no', label: 'No' },
            ]}
            onPick={(v) => {
              answer('separate_unit', v)
              applyGate(gateForRoom(v === 'yes'))
            }}
          />
        )
      case 'timeshare':
        return (
          <ChoiceStep
            title="Is it a deeded timeshare?"
            sub="Deeded means you own a share of the property itself, not just the right to use it."
            choices={[
              { value: 'yes', label: 'Yes, it is deeded' },
              { value: 'no', label: 'No' },
              { value: 'unsure', label: "I'm not sure" },
            ]}
            onPick={(v) => {
              answer('deeded_timeshare', v)
              applyGate(gateForTimeshare(v as 'yes' | 'no' | 'unsure'))
            }}
          />
        )
      case 'address':
        return <AddressStep answers={answers} why={flags.why} onSelect={pickAddress} />
      case 'details':
        return (
          <DetailsStep
            answers={answers}
            why={flags.why}
            onDone={(bedrooms, furnished) => {
              answer('bedrooms', bedrooms)
              answer('furnished', furnished)
              patch({ bedrooms, furnished })
              go('renting')
            }}
          />
        )
      case 'renting':
        return (
          <ChoiceStep
            title="Are you currently renting it out as a vacation rental?"
            chip={chip}
            choices={RENTING_CHOICES}
            selected={answers.renting}
            onPick={(v) => {
              answer('currently_renting', v)
              patch({ renting: v })
              go('timeline')
            }}
          />
        )
      case 'timeline':
        return (
          <ChoiceStep
            title="How soon would you like to get started?"
            chip={chip}
            note="Just exploring? That's fine. We'll send your estimate so you can take your time."
            choices={TIMELINE_CHOICES}
            selected={answers.timeline}
            onPick={(v) => {
              answer('timeline', v)
              patch({ timeline: v })
              go('contact')
            }}
          />
        )
      case 'contact':
        return <ContactStep answers={answers} why={flags.why} summary={summary} onChange={patch} onSubmit={submit} />
      case 'hot':
        return (
          <HotStep
            answers={answers}
            strongFit={score?.tier === 'hot'}
            onBook={(day, time) => {
              patch({ callDay: day, callTime: time })
              track('rfi_call_booked', { day, time })
              go('booked')
            }}
            onSkip={() => go('warm')}
          />
        )
      case 'booked':
        return <BookedStep answers={answers} />
      case 'warm':
        return <WarmStep answers={answers} onBook={() => go('hot')} />
      case 'nurture':
        return <NurtureStep answers={answers} onBook={() => go('hot')} />
      case 'exit':
        return <ExitStep onRestart={() => restart(false)} />
      case 'waitlist':
        return <WaitlistStep answers={answers} onChange={patch} />
      default:
        return null
    }
  }

  return (
    <div className={`app${inFlow ? ' in-flow' : ''}${flags.debug && panelOpen ? ' with-panel' : ''}`}>
      <header className="site-header">
        <span className="wordmark">evolve</span>
        <span className="case-tag">Case study prototype</span>
        <a href="#login">Owner login</a>
      </header>
      <main className="hero-band">
        <div className="hero-inner">
          <HeroCopy flags={flags} />
          <div className="card-slot" ref={cardRef}>
            {screen === 'hero' ? (
              flags.hero === 'c' ? (
                <FirstQuestionCard onPick={pickType} why={flags.why} />
              ) : (
                <ControlCard onStart={() => go('type')} />
              )
            ) : (
              <section className="card flow-card">
                <div className="flow-bar">
                  {!isEnding ? (
                    <>
                      <button className="icon-btn" onClick={back} aria-label="Back">
                        <Icon d={PATHS.back} size={22} strokeWidth={2} />
                      </button>
                      <span className="flow-step">{step === TOTAL_STEPS ? 'Last step' : `Step ${step} of ${TOTAL_STEPS}`}</span>
                      <button className="icon-btn" onClick={() => restart(false)} aria-label="Close and start over">
                        <Icon d={PATHS.close} size={22} strokeWidth={2} />
                      </button>
                    </>
                  ) : (
                    <>
                      <span />
                      <button
                        className="replay"
                        onClick={() => {
                          restart(true)
                          clearEvents()
                          track('rfi_replay')
                        }}
                      >
                        <Icon d={PATHS.replay} size={16} strokeWidth={2.2} />
                        Replay flow
                      </button>
                    </>
                  )}
                </div>
                {!isEnding && step && (
                  <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={TOTAL_STEPS} aria-valuenow={step}>
                    <div style={{ width: `${Math.round((step / TOTAL_STEPS) * 100)}%` }} />
                  </div>
                )}
                {renderStep()}
              </section>
            )}
          </div>
          {!inFlow && <Trust className="trust-mobile" />}
        </div>
      </main>
      {flags.debug && (
        <DebugPanel
          open={panelOpen}
          onOpen={setPanelOpen}
          flags={flags}
          onFlags={(f) => {
            setFlags(f)
            restart(true)
          }}
          payload={leadPayload(answers, gateFlags, screen)}
        />
      )}
    </div>
  )
}
