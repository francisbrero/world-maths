// Content types. Every level file in src/content/levels/ must match these.
// The game cards contract (beats, visuals, explorables) is docs/game-cards.md.

import type { ExplorableKind } from './explorables/types'

/** What every exercise has. `id` stays stable: saved progress tracks failed and current questions by id. */
interface QuestionBase {
  id: string
  prompt: string
  hint?: string
  explanation?: string
}

/** Multiple choice. `type` may be omitted: every question written before the other types is one. */
export interface ChoiceQuestion extends QuestionBase {
  type?: 'choice'
  options: string[]
  /** Index into `options` of the right answer. */
  answerIndex: number
}

/** Put the items in order. `items` is the right order; the player sees them shuffled. */
export interface OrderQuestion extends QuestionBase {
  type: 'order'
  items: string[]
}

/** Pick a value on a slider from `min` to `max` in steps of `step`; right when within `tolerance` of `answer`. */
export interface EstimateQuestion extends QuestionBase {
  type: 'estimate'
  min: number
  max: number
  step: number
  answer: number
  tolerance: number
  /** Shown after the value, e.g. "km" or "%". */
  unit?: string
}

/** A short typed answer: trimmed, case-insensitive, numbers compared as numbers; `accept` lists other right answers. */
export interface FillQuestion extends QuestionBase {
  type: 'fill'
  answer: string
  accept?: string[]
}

/** A spot to tap on a tap question's figure: `x`, `y` and radius `r` in a 0–100 box over the figure. */
export interface TapHotspot {
  id: string
  x: number
  y: number
  r: number
  /** The accessible name of the spot's button. */
  label: string
}

/** Tap the right spot on a widget's still figure. */
export interface TapQuestion extends QuestionBase {
  type: 'tap'
  figure: { widget: ExplorableKind; params: Record<string, unknown> }
  hotspots: TapHotspot[]
  /** Id of the right hotspot. */
  answerId: string
}

export type Question = ChoiceQuestion | OrderQuestion | EstimateQuestion | FillQuestion | TapQuestion

/** One screen of a card's story: a drawn visual above a short text. */
export interface Beat {
  /** At most 50 words. */
  text: string
  visual: Visual
  /** Describes the visual for screen readers. */
  alt: string
}

/** The history card shown when a geography is opened. A card has `beats`, or the older `history`. */
export interface Card {
  title: string
  /** Display text, e.g. "c. 300 BCE". */
  date: string
  /** The story, 2 to 4 beats. When present, `history` is not shown. */
  beats?: Beat[]
  /** The old format: paragraphs of history text, shown as beats with no visual. */
  history?: string[]
  /** One striking fact, shown as a pull quote on the story's last beat. At most 160 characters. */
  keyFact?: string
}

/** The hands-on widget of a place's Try it step. */
export interface Explorable {
  kind: ExplorableKind
  params: Record<string, unknown>
  title: string
  /** One sentence: what to try. */
  prompt: string
  /** One sentence, shown once the player has interacted or asked to be shown. */
  takeaway: string
}

/** A place on the map, with its card and its exercises. */
export interface Geography {
  id: string
  name: string
  lat: number
  lon: number
  card: Card
  /** The Try it step. Without one, the story leads straight to the challenge. */
  explorable?: Explorable
  questions: Question[]
}

/** One era of the game, loaded from one JSON file. */
export interface Level {
  id: string
  order: number
  title: string
  /** Display text for the era. */
  period: string
  /** Id of the base map the level is drawn on. */
  map: string
  geographies: Geography[]
}

/** The kinds of object an artifact visual can be drawn as. */
export type ArtifactStyle = 'tablet' | 'papyrus' | 'scroll' | 'codex' | 'letter' | 'notebook' | 'blackboard'

/**
 * A picture drawn in code for a story beat (docs/game-cards.md). Drawn by
 * src/engine/visuals/Visual.tsx and checked by src/engine/visuals/validateVisual.ts.
 */
export type Visual =
  /** An object with writing on it: `title` and each line lettered inside. */
  | { kind: 'artifact'; style: ArtifactStyle; title?: string; lines: string[] }
  /** An explorable widget drawn in its still figure mode. */
  | { kind: 'figure'; widget: ExplorableKind; params: Record<string, unknown> }
  /** An engraved medallion: a generic ink silhouette (not a likeness) and a name plate. */
  | { kind: 'portrait'; name: string; years?: string }
  /** Unicode maths set large, e.g. "x² + 10x = 39". */
  | { kind: 'formula'; text: string; caption?: string }
  | { kind: 'quote'; text: string; by?: string }
  /** This place, zoomed in on its era's map. */
  | { kind: 'map-inset' }
