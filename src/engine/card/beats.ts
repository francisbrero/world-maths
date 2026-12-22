import type { Card, Visual } from '../types'

/** A beat as the story shows it: an old `history` paragraph has no visual. */
export interface StoryBeat {
  text: string
  visual?: Visual
  alt?: string
}

/** The card's story, one entry per screen: its beats, or else its history paragraphs as beats with no visual. */
export function storyBeats(card: Card): StoryBeat[] {
  if (card.beats && card.beats.length > 0) return card.beats
  return (card.history ?? []).map((text) => ({ text }))
}
