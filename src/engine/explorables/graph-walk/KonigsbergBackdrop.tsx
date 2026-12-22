import { HEIGHT } from './layout'

/**
 * The river for backdrop 'konigsberg', drawn in a 100 x 70 box and squeezed to the widget's 100 x 66.7: one
 * stream from the west splits around an island, joins again, then forks into
 * two arms with a second piece of land between them. Four pieces of land: the
 * north bank, the south bank, the island and the land between the arms. The
 * land centres are KONIGSBERG_NODES in layout.ts.
 */
export function KonigsbergBackdrop() {
  return (
    <g className="graph-walk__backdrop" aria-hidden="true" transform={`scale(1 ${HEIGHT / 70})`}>
      <rect className="graph-walk__land" x="0" y="0" width="100" height="70" />
      <g className="graph-walk__water-edge">
        <path d="M -2 35 L 22 35" strokeWidth="9.6" />
        <ellipse cx="35" cy="35" rx="19.3" ry="13.8" />
        <path d="M 48 35 L 62 35" strokeWidth="9.6" />
        <path d="M 60 35 C 68 31 76 22 102 16" strokeWidth="8.6" />
        <path d="M 60 35 C 68 39 76 48 102 54" strokeWidth="8.6" />
      </g>
      <g className="graph-walk__water">
        <path d="M -2 35 L 22 35" strokeWidth="9" />
        <ellipse cx="35" cy="35" rx="19" ry="13.5" />
        <path d="M 48 35 L 62 35" strokeWidth="9" />
        <path d="M 60 35 C 68 31 76 22 102 16" strokeWidth="8" />
        <path d="M 60 35 C 68 39 76 48 102 54" strokeWidth="8" />
      </g>
      <ellipse className="graph-walk__island" cx="35" cy="35" rx="12.5" ry="6" />
    </g>
  )
}
