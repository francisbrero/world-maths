import { useState } from 'react'
import { explorables } from '..'
import type { ExplorableKind, ExplorableMode } from '../types'
import './Gallery.css'
import { samples } from './samples'

export function Gallery() {
  const query = new URLSearchParams(window.location.search)
  const only = query.get('kind')
  const mode = query.get('mode') as ExplorableMode | null
  const sample = Number(query.get('sample') ?? 0)
  // Widgets with sample params below; add a line to samples.ts to see another.
  const kinds = (Object.keys(explorables) as ExplorableKind[]).filter((k) => samples[k] && (!only || k === only))
  return (
    <main className="gallery">
      <h1>Explorables</h1>
      {kinds.map((kind) => {
        const params = samples[kind]?.[sample] ?? {}
        return (
          <section key={kind} className="gallery__kind" data-kind={kind}>
            <h2>{kind}</h2>
            <div className="gallery__modes">
              {(!mode || mode === 'interactive') && <Frame kind={kind} mode="interactive" params={params} />}
              {(!mode || mode === 'figure') && <Frame kind={kind} mode="figure" params={params} />}
            </div>
          </section>
        )
      })}
    </main>
  )
}

function Frame({ kind, mode, params }: { kind: ExplorableKind; mode: ExplorableMode; params: Record<string, unknown> }) {
  const [touched, setTouched] = useState(false)
  const { component: Widget, validate } = explorables[kind]!
  const error = validate(params)
  return (
    <figure className="gallery__frame" data-mode={mode}>
      <figcaption>
        {mode}
        {mode === 'interactive' && (touched ? ' · interacted' : ' · not yet')}
        {error && <strong> · invalid: {error}</strong>}
      </figcaption>
      <div className="gallery__widget">
        <Widget params={params} mode={mode} onInteract={() => setTouched(true)} />
      </div>
    </figure>
  )
}
