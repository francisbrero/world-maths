/** "2 of 6 places": how many places of a level are done. */
export function placesText(done: number, total: number): string {
  return `${done} of ${total} ${total === 1 ? 'place' : 'places'}`
}
