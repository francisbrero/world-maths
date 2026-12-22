import { useEffect, useState } from 'react'
import './App.css'
import { levels } from './content/levels'
import { Header, LevelHeading } from './engine/Header'
import { LevelComplete } from './engine/LevelComplete'
import { LocationCard } from './engine/LocationCard'
import {
  currentLevelIndex,
  currentAt,
  emptyProgress,
  isLevelComplete,
  loadProgress,
  failedAt,
  markDone,
  moveToLevel,
  recordFail,
  saveProgress,
  setCurrent,
} from './engine/progress'
import { Timeline } from './engine/Timeline'
import { WorldMap } from './engine/WorldMap'

function App() {
  const [progress, setProgress] = useState(loadProgress)
  const [openId, setOpenId] = useState<string | null>(null)
  // The pin that opened the card, for focus to go back to when it closes.
  const [opener, setOpener] = useState<HTMLElement | null>(null)
  // The level whose level-complete panel the player closed to look at the map.
  const [dismissedId, setDismissedId] = useState<string | null>(null)

  useEffect(() => saveProgress(progress), [progress])

  const index = currentLevelIndex(levels, progress)
  const level = levels[index]
  const next = levels[index + 1]
  const doneIds = progress.done[level.id] ?? []
  const placesDone = level.geographies.filter((g) => doneIds.includes(g.id)).length
  const open = level.geographies.find((g) => g.id === openId)
  const levelDone = isLevelComplete(level, progress)
  // Shown once the last card is closed, so the celebration isn't hidden behind it.
  const showComplete = levelDone && !open && dismissedId !== level.id

  const complete = (id: string) => setProgress((p) => markDone(p, level.id, id))
  const goTo = (i: number) => {
    setOpenId(null)
    setDismissedId(null)
    setProgress((p) => moveToLevel(levels, p, i))
  }
  const goNext = () => goTo(index + 1)
  const reset = () => {
    setOpenId(null)
    setDismissedId(null)
    setProgress(emptyProgress)
  }

  return (
    <main className="app" data-card-open={open ? '' : undefined}>
      <Header done={placesDone} total={level.geographies.length} onReset={reset} />
      <Timeline levels={levels} progress={progress} currentIndex={index} onSelect={goTo} />
      <LevelHeading title={level.title} period={level.period} done={placesDone} total={level.geographies.length} />
      <div className="app__stage">
        {/* Under the panel the map is inert: its pins can't be reached or pressed. */}
        <div className="app__map" inert={showComplete}>
          <WorldMap
            key={level.id}
            mapId={level.map}
            geographies={level.geographies}
            doneIds={doneIds}
            openId={openId}
            onSelect={(id, pin) => {
              setOpenId(id)
              setOpener(pin)
            }}
          />
        </div>
        {showComplete && (
          <LevelComplete
            title={level.title}
            places={level.geographies.length}
            nextTitle={next?.title}
            onContinue={goNext}
            onDismiss={() => setDismissedId(level.id)}
          />
        )}
      </div>
      {open && (
        <LocationCard
          key={open.id}
          geography={open}
          levelTitle={level.title}
          mapId={level.map}
          accomplished={doneIds.includes(open.id)}
          opener={opener}
          onComplete={complete}
          failedIds={failedAt(progress, level.id, open.id)}
          currentId={currentAt(progress, level.id, open.id)}
          onQuestionChange={(questionId) => setProgress((p) => setCurrent(p, level.id, open.id, questionId))}
          onFail={(questionId) => setProgress((p) => recordFail(p, level.id, open.id, open.questions, questionId))}
          onClose={() => setOpenId(null)}
        />
      )}
    </main>
  )
}

export default App