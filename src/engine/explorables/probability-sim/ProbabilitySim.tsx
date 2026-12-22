import { useRef, useState } from 'react'
import { Button } from '../../ui'
import type { ExplorableProps } from '../types'
import { Histogram } from './Histogram'
import {
  diceSumCounts,
  flipCoins,
  formatCount,
  longestRun,
  longestRunChances,
  percent,
  playOut,
  pointsChanceA,
  reduce,
  rollDice,
} from './math'
import { readProbabilitySimParams, type ProbabilitySimParams } from './validate'
import './ProbabilitySim.css'

type GameProps = { p: ProbabilitySimParams; interactive: boolean; touch: () => void }

/** Roll dice or play out an unfinished game many times; the histogram settles on the exact chances. */
function ProbabilitySimWidget({ params, mode, onInteract }: ExplorableProps) {
  const p = readProbabilitySimParams(params)
  const interacted = useRef(false)
  const touch = () => {
    if (interacted.current) return
    interacted.current = true
    onInteract?.()
  }
  const props = { p, interactive: mode === 'interactive', touch }
  return (
    <div className="probability-sim" data-mode={mode} data-game={p.game}>
      {p.game === 'dice-sum' ? <DiceSum {...props} /> : p.game === 'problem-of-points' ? <Points {...props} /> : <CoinRuns {...props} />}
    </div>
  )
}

function fractionText(num: number, den: number): string {
  const f = reduce(num, den)
  return f.den === 1 ? String(f.num) : `${f.num}/${f.den}`
}

function Controls({ one, many, onOne, onMany, onClear }: {
  one: string
  many: string
  onOne: () => void
  onMany: () => void
  onClear: () => void
}) {
  return (
    <div className="probability-sim__controls">
      <Button size="sm" onClick={onOne}>
        {one}
      </Button>
      <Button size="sm" variant="secondary" onClick={onMany}>
        {many}
      </Button>
      {/* Never disabled: a button that disabled itself on click would drop keyboard focus. */}
      <Button size="sm" variant="ghost" onClick={onClear}>
        Clear
      </Button>
    </div>
  )
}

function Legend({ things }: { things: string }) {
  return (
    <p className="probability-sim__legend" aria-hidden="true">
      <span className="probability-sim__key probability-sim__key--bar" /> {things}
      <span className="probability-sim__key probability-sim__key--exact" /> exact chance
    </p>
  )
}

/* ---------- Dice ---------- */

const PIPS: Record<number, [number, number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
}

function Die({ face }: { face: number }) {
  return (
    <svg className="probability-sim__die" viewBox="0 0 40 40" aria-hidden="true">
      <rect x={2} y={2} width={36} height={36} rx={7} />
      {PIPS[face].map(([c, r]) => (
        <circle key={`${c}${r}`} cx={10 + c * 10} cy={10 + r * 10} r={3.6} />
      ))}
    </svg>
  )
}

function DiceSum({ p, interactive, touch }: GameProps) {
  const ways = diceSumCounts(p.dice)
  const total = 6 ** p.dice
  const exact = ways.map((w) => w / total)
  const labels = ways.map((_, i) => String(p.dice + i))
  const best = ways.indexOf(Math.max(...ways))
  const [counts, setCounts] = useState<number[]>(() => ways.map(() => 0))
  const [roll, setRoll] = useState<{ faces: number[]; n: number } | null>(null)
  const [focus, setFocus] = useState(best)
  const n = counts.reduce((a, b) => a + b, 0)
  const diceWord = p.dice === 1 ? 'one die' : `${p.dice} dice`

  if (!interactive) {
    return (
      <Histogram
        labels={labels}
        exact={exact}
        title={`Chance of each total, ${diceWord}`}
        last={ways.filter((w) => w === ways[best]).length === 1 ? best : undefined}
        description={`Chance of each total with ${diceWord}: ${labels.map((l, i) => `${l}: ${fractionText(ways[i], total)}`).join(', ')}.`}
      />
    )
  }

  const one = () => {
    touch()
    const faces = rollDice(p.dice)
    const i = faces.reduce((a, b) => a + b, 0) - p.dice
    setCounts((c) => c.map((v, j) => (j === i ? v + 1 : v)))
    setRoll((r) => ({ faces, n: (r?.n ?? 0) + 1 }))
    setFocus(i)
  }
  const many = () => {
    touch()
    const next = [...counts]
    for (let t = 0; t < p.trials; t++) next[rollDice(p.dice).reduce((a, b) => a + b, 0) - p.dice]++
    setCounts(next)
    setRoll(null)
    setFocus(best)
  }
  const clear = () => {
    setCounts(ways.map(() => 0))
    setRoll(null)
    setFocus(best)
  }
  const sum = focus + p.dice
  const summary =
    n === 0
      ? `No rolls yet. The marks show the exact chance of each total.`
      : `${formatCount(n)} ${n === 1 ? 'roll' : 'rolls'}. A total of ${sum} came up ${formatCount(counts[focus])} ${counts[focus] === 1 ? 'time' : 'times'} (${percent(counts[focus] / n)}); its exact chance is ${fractionText(ways[focus], total)} ≈ ${percent(exact[focus])}.`

  return (
    <>
      <div className="probability-sim__outcome">
        {roll ? (
          <div key={roll.n} className="probability-sim__dice">
            {roll.faces.map((f, i) => (
              <Die key={i} face={f} />
            ))}
            <span className="probability-sim__total">= {roll.faces.reduce((a, b) => a + b, 0)}</span>
          </div>
        ) : (
          <p className="probability-sim__hint">Roll {diceWord} and add them up.</p>
        )}
      </div>
      <Histogram
        labels={labels}
        exact={exact}
        counts={counts}
        last={roll ? focus : undefined}
        description={`Bar chart of ${formatCount(n)} rolls against the exact chance of each total.`}
      />
      <Legend things="your rolls" />
      <p className="probability-sim__summary" aria-live="polite">
        {summary}
      </p>
      <Controls
        one={p.dice === 1 ? 'Roll the die' : 'Roll the dice'}
        many={`Roll ${formatCount(p.trials)} times`}
        onOne={one}
        onMany={many}
        onClear={clear}
      />
    </>
  )
}

/* ---------- Problem of points ---------- */

function Points({ p, interactive, touch }: GameProps) {
  const [a, b] = p.score
  const needA = p.target - a
  const needB = p.target - b
  const chanceA = pointsChanceA(needA, needB)
  const pa = chanceA.num / chanceA.den
  const exact = [pa, 1 - pa]
  const shareA = fractionText(chanceA.num, chanceA.den)
  const shareB = fractionText(chanceA.den - chanceA.num, chanceA.den)
  const labels = ['A wins', 'B wins']
  const [counts, setCounts] = useState([0, 0])
  const [game, setGame] = useState<{ rounds: ('A' | 'B')[]; n: number } | null>(null)
  const n = counts[0] + counts[1]

  const money = (share: number) => {
    const v = (p.stake as number) * share
    const rounded = Math.round(v * 100) / 100
    return Math.abs(v - rounded) < 1e-9 ? String(rounded) : `≈ ${rounded}`
  }
  const fair = `Fair split: A ${shareA}, B ${shareB}`
  const stakeLine = p.stake !== undefined ? `Of ${p.stake}: A ${money(pa)}, B ${money(1 - pa)}` : null
  const split = `${fair}${stakeLine ? ` (${stakeLine.replace('Of', 'of')})` : ''}.`

  const scoreboard = (
    <p className="probability-sim__score">
      First to {p.target} wins. The game stopped at <strong>A {a}</strong>, <strong>B {b}</strong>.
    </p>
  )

  if (!interactive) {
    const stopped = `First to ${p.target}, stopped at A ${a}, B ${b}`
    return (
      <Histogram
        labels={labels}
        exact={exact}
        title={stakeLine ? [stopped, fair, stakeLine] : [stopped, fair]}
        description={`${stopped}. ${split}`}
      />
    )
  }

  const one = () => {
    touch()
    const rounds = playOut(a, b, p.target)
    const winner = rounds.at(-1) === 'A' ? 0 : 1
    setCounts((c) => c.map((v, j) => (j === winner ? v + 1 : v)))
    setGame((g) => ({ rounds, n: (g?.n ?? 0) + 1 }))
  }
  const many = () => {
    touch()
    const next = [...counts]
    for (let t = 0; t < p.trials; t++) next[playOut(a, b, p.target).at(-1) === 'A' ? 0 : 1]++
    setCounts(next)
    setGame(null)
  }
  const clear = () => {
    setCounts([0, 0])
    setGame(null)
  }
  const summary =
    n === 0
      ? `Play the game out from here to see who would have won. ${split}`
      : `${formatCount(n)} ${n === 1 ? 'game' : 'games'} played out. A won ${formatCount(counts[0])} (${percent(counts[0] / n)}). ${split}`

  return (
    <>
      {scoreboard}
      <div className="probability-sim__outcome">
        {game ? (
          <ol key={game.n} className="probability-sim__rounds" aria-label="Rounds played out">
            {game.rounds.map((r, i) => (
              <li key={i} data-player={r}>
                {r}
              </li>
            ))}
            <li className="probability-sim__winner">{game.rounds.at(-1)} wins</li>
          </ol>
        ) : (
          <p className="probability-sim__hint">Each round is a fair toss.</p>
        )}
      </div>
      <Histogram
        labels={labels}
        exact={exact}
        counts={counts}
        last={game ? (game.rounds.at(-1) === 'A' ? 0 : 1) : undefined}
        description={`Bar chart of ${formatCount(n)} games played out against the fair split.`}
      />
      <Legend things="games played out" />
      <p className="probability-sim__summary" aria-live="polite">
        {summary}
      </p>
      <Controls
        one="Play it out"
        many={`Play out ${formatCount(p.trials)} games`}
        onOne={one}
        onMany={many}
        onClear={clear}
      />
    </>
  )
}

/* ---------- Coin runs ---------- */

function CoinRuns({ p, interactive, touch }: GameProps) {
  const all = longestRunChances(p.flips)
  // Show run lengths up to where 99.99% of the chance is covered (99.9% in a figure), so the axis
  // rarely grows; longer when a longer run is seen.
  const cover = interactive ? 0.9999 : 0.999
  let shown = 1
  for (let acc = 0; shown <= all.length && acc < cover; shown++) acc += all[shown - 1]
  shown -= 1
  const [counts, setCounts] = useState<number[]>(() => all.map(() => 0))
  const [seq, setSeq] = useState<{ flips: ('H' | 'T')[]; n: number } | null>(null)
  const n = counts.reduce((x, y) => x + y, 0)
  const seen = counts.reduce((m, c, i) => (c > 0 ? i + 1 : m), 0)
  const upTo = Math.max(shown, seen)
  const labels = Array.from({ length: upTo }, (_, i) => String(i + 1))
  const exact = all.slice(0, upTo)
  const best = exact.indexOf(Math.max(...exact))

  if (!interactive) {
    return (
      <Histogram
        labels={labels}
        exact={exact}
        title={`Longest run in ${p.flips} coin flips`}
        last={best}
        description={`Chance of each longest run of heads or tails in ${p.flips} flips. The most likely longest run is ${best + 1}, with a chance of about ${percent(exact[best])}.`}
      />
    )
  }

  const one = () => {
    touch()
    const flips = flipCoins(p.flips)
    const run = longestRun(flips)
    setCounts((c) => c.map((v, j) => (j === run.length - 1 ? v + 1 : v)))
    setSeq((s) => ({ flips, n: (s?.n ?? 0) + 1 }))
  }
  const many = () => {
    touch()
    const next = [...counts]
    for (let t = 0; t < p.trials; t++) next[longestRun(flipCoins(p.flips)).length - 1]++
    setCounts(next)
    setSeq(null)
  }
  const clear = () => {
    setCounts(all.map(() => 0))
    setSeq(null)
  }
  const run = seq ? longestRun(seq.flips) : null
  const face = run && seq ? (seq.flips[run.start] === 'H' ? 'heads' : 'tails') : ''
  const observedBest = counts.indexOf(Math.max(...counts))
  const summary =
    n === 0
      ? `Flip ${p.flips} coins and look for the longest run of the same face.`
      : run
        ? `Longest run this time: ${run.length} ${face} in a row. Over ${formatCount(n)} ${n === 1 ? 'sequence' : 'sequences'}, a longest run of ${observedBest + 1} came up most often.`
        : `Over ${formatCount(n)} sequences of ${p.flips} flips, a longest run of ${observedBest + 1} came up most often (${percent(counts[observedBest] / n)}; exact chance ${percent(all[observedBest])}).`

  return (
    <>
      <div className="probability-sim__outcome">
        {seq && run ? (
          <ol key={seq.n} className="probability-sim__coins" aria-label={`${p.flips} flips`}>
            {seq.flips.map((f, i) => (
              <li key={i} data-face={f} data-run={i >= run.start && i < run.start + run.length ? 'true' : undefined}>
                {f}
              </li>
            ))}
          </ol>
        ) : (
          <p className="probability-sim__hint">H is heads, T is tails. How long can a run get by chance?</p>
        )}
      </div>
      <Histogram
        labels={labels}
        exact={exact}
        counts={counts.slice(0, upTo)}
        last={run ? run.length - 1 : undefined}
        description={`Bar chart of the longest run in ${formatCount(n)} sequences of ${p.flips} flips against the exact chances.`}
      />
      <Legend things="your sequences" />
      <p className="probability-sim__summary" aria-live="polite">
        {summary}
      </p>
      <Controls
        one={`Flip ${p.flips} coins`}
        many={`Repeat ${formatCount(p.trials)} times`}
        onOne={one}
        onMany={many}
        onClear={clear}
      />
    </>
  )
}

/** A fresh widget whenever the params or the mode change, so no state outlives the params it came from. */
export function ProbabilitySim(props: ExplorableProps) {
  return <ProbabilitySimWidget key={`${props.mode}:${JSON.stringify(props.params)}`} {...props} />
}
