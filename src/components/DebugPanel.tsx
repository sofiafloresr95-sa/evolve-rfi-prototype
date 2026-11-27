import { useState, useSyncExternalStore } from 'react'
import type { Channel, Flags } from '../config/flags'
import { getEvents, subscribe } from '../lib/analytics'

/**
 * Reviewer panel: not part of the owner experience. Lets the reviewer switch
 * experiment variants and see exactly what sales would receive and which
 * analytics events each step fires.
 */
export function DebugPanel(props: { open: boolean; onOpen: (open: boolean) => void; flags: Flags; onFlags: (f: Flags) => void; payload: unknown }) {
  const { open, onOpen: setOpen } = props
  const [tab, setTab] = useState<'lead' | 'events'>('lead')
  const events = useSyncExternalStore(subscribe, () => getEvents().length)
  const list = getEvents()
  const f = props.flags

  if (!open) {
    return (
      <button className="debug-toggle" onClick={() => setOpen(true)}>
        Reviewer panel: variants &amp; lead data
      </button>
    )
  }

  return (
    <aside className="debug" aria-label="Reviewer panel">
      <div className="debug-head">
        <strong>Reviewer panel</strong>
        <button onClick={() => setOpen(false)} aria-label="Close reviewer panel">
          ×
        </button>
      </div>
      <div className="debug-flags">
        <label>
          Hero
          <select value={f.hero} onChange={(e) => props.onFlags({ ...f, hero: e.target.value as Flags['hero'] })}>
            <option value="c">Variant C: first question in hero</option>
            <option value="control">Control: "See if you qualify" button</option>
          </select>
        </label>
        <label>
          Channel
          <select value={f.channel} disabled={f.hero === 'control'} onChange={(e) => props.onFlags({ ...f, channel: e.target.value as Channel })}>
            <option value="social">Social ad</option>
            <option value="search">Search ad</option>
            <option value="landing">Landing page</option>
          </select>
        </label>
        <label className="check">
          <input type="checkbox" checked={f.why} onChange={(e) => props.onFlags({ ...f, why: e.target.checked })} />
          "Why we ask" copy
        </label>
      </div>
      <div className="debug-tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'lead'} onClick={() => setTab('lead')}>
          What sales receives
        </button>
        <button role="tab" aria-selected={tab === 'events'} onClick={() => setTab('events')}>
          Events ({events})
        </button>
      </div>
      {tab === 'lead' ? (
        <pre className="debug-pre">{JSON.stringify(props.payload, null, 2)}</pre>
      ) : (
        <ol className="debug-events">
          {list
            .slice()
            .reverse()
            .map((e, i) => (
              <li key={list.length - i}>
                <code>{e.name}</code>
                <span>{Object.entries(e.props).map(([k, v]) => `${k}=${v}`).join(' · ')}</span>
              </li>
            ))}
        </ol>
      )}
    </aside>
  )
}
