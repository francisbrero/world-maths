# Plan for #90: figure params and legibility for four widgets

Size: M (about 350 production lines and 200 test lines, in four widget folders, plus two hotspot edits in Era 3 and five rows in docs/game-cards.md). Plan review skipped: background session, short plan (CLAUDE.md).

- complete-square: optional `accent` (figure only, default true). false paints the corner like the rectangles and the total side label in ink; a `data-accent` flag and CSS.
- constructible-polygons: optional `showVerdict` (figure only, default true). false drops captions, compass marks, the solid/dashed split and the verdict in the aria-label; same viewBox and positions.
- graph-walk: `placeLabels` in layout.ts. Figure names sit TAP_RING + 1 units from their dot (a 44px ring at a 340px frame). Without labelSide: above/below (nearer edge first), right, left, first that fits and avoids lines and other rings. Interactive stays close.
- coordinate-plot: frame.ts holds both windows. Figure: x from −7.5 to 7.5, y from −5 to 5, 600×400 viewBox, edge to edge, lettering 20 to 22 units (12px or more at 358px). Interactive unchanged.
- Move the hotspots of Era 3's two coordinate-plot tap questions to the new window.
- Document in each validate/params file and docs/game-cards.md. Tests for each.

## Decisions

- Names: `accent` (the issue's first suggestion) and `showVerdict` (matches showArea, showDegrees, showTable). decided by: default
- `showVerdict: false` also hides the solid/dashed styling, compass marks and the aria-label verdict, which would give the answer away too. decided by: default
- Polygons keep their positions with the verdict off, so hotspots don't depend on it. decided by: default
- Label clearance applies to figures only; the interactive drawing has no tap rings. decided by: default
- Clearance designed for a 340px-wide figure (a 390px phone shows it 358px wide). decided by: default
- Coordinate-plot figure window x ±7.5, y ±5, full bleed. Era 3 hotspots recomputed. decided by: default (issue: "a wider window ... so it fills the frame")
- No content uses accent or showVerdict yet; the existing questions don't need them. decided by: default (scope)
