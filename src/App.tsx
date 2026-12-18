import { useState } from 'react'
import './App.css'
import { levels } from './content/levels'
import { LocationCard } from './engine/LocationCard'
import { WorldMap } from './engine/WorldMap'

function App() {
  const level = levels[0]
  const [openId, setOpenId] = useState<string | null>(null)
  const [doneIds, setDoneIds] = useState<string[]>([])

  const open = level.geographies.find((g) => g.id === openId)
  const levelDone = level.geographies.every((g) => doneIds.includes(g.id))
  const complete = (id: string) => setDoneIds((ids) => (ids.includes(id) ? ids : [...ids, id]))

  return (
    <main className="app">
      <h1>World Maths</h1>
      <h2>{level.title}</h2>
      <p className="app__period">{level.period}</p>
      {levelDone && (
        <p className="app__banner" role="alert">
          Level complete! You finished {level.title}.
        </p>
      )}
      <WorldMap mapId={level.map} geographies={level.geographies} doneIds={doneIds} onSelect={setOpenId} />
      {open && (
        <div className="app__overlay">
          <LocationCard
            key={open.id}
            geography={open}
            accomplished={doneIds.includes(open.id)}
            onComplete={complete}
            onClose={() => setOpenId(null)}
          />
        </div>
      )}
    </main>
  )
}

export default App
