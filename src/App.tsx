import './App.css'
import { levels } from './content/levels'
import { WorldMap } from './engine/WorldMap'

function App() {
  const level = levels[0]
  return (
    <main className="app">
      <h1>World Maths</h1>
      <p>Explore the history of mathematics, one era at a time.</p>
      {/* onSelect opens the card once the card issue lands. */}
      <WorldMap mapId={level.map} geographies={level.geographies} onSelect={() => {}} />
    </main>
  )
}

export default App
