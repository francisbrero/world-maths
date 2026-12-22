# #96 Map labels on phones: region names, England on Era 3, narrow screens

Labels: content, engine. Milestone: Polish.

## Context

Follow-ups from #42, #57 and #48.

## Goal

- On a phone (390x844), Era 1 shows only 1 region name and Era 3 none, because there's no clear spot between the pins. Find room: alternative anchor points per name in the map files, smaller-but-readable phone size, or names placed in open sea/land away from pins. Aim for at least 2 readable region names per level on a phone.
- On Era 3 on a laptop, "England" is hidden under the Cambridge pin's name; "Dutch Republic" and "Scotland" cross a coastline though their anchors are on land. Fix their placement.
- Screens narrower than 390px (e.g. a 328px map at 360 wide) aren't covered by the label tests, and Era 4 doesn't fit cleanly there. Make labels work down to 360px and add that width to the tests.

## Acceptance criteria

- [ ] Every level at 360x780, 390x844 and 1280x800: no overlapping labels, no cut names, at least 2 region names on phones; screenshots in the PR.
- [ ] Tests cover 360px.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: none
