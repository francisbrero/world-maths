// Content types. Every level file in src/content/levels/ must match these.

/** A multiple-choice exercise. `id` stays stable so later versions can track failed questions. */
export interface Question {
  id: string
  prompt: string
  options: string[]
  /** Index into `options` of the right answer. */
  answerIndex: number
  hint?: string
  explanation?: string
}

/** The history card shown when a geography is opened. */
export interface Card {
  title: string
  /** Display text, e.g. "c. 300 BCE". */
  date: string
  /** Paragraphs of history text. */
  history: string[]
  /** One striking fact, shown as a pull quote after the first paragraph. At most 160 characters. */
  keyFact?: string
}

/** A place on the map, with its card and its exercises. */
export interface Geography {
  id: string
  name: string
  lat: number
  lon: number
  card: Card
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
