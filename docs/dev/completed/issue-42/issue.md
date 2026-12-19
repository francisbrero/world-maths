# #42 Era maps: European names on the early modern map, and region names on land

Labels: content.

## Context

From #30 (PR #38). With one zoom for the whole world, the early modern map had no room for European names, Gurjara was dropped from the medieval map, and Kerala, Al-Andalus and Byzantium sit partly in the sea. #39 now zooms each map to its level's locations, so there is room.

## Goal

- Early modern map: add France, England, Scotland, Dutch Republic and Papal States (or the names that fit Era 3's locations).
- Medieval map: bring Gurjara back near Bhillamala.
- Move Kerala, Al-Andalus and Byzantium onto land.
- Names checked against the sources in docs/content/eras.md, as #30 did.

## Acceptance criteria

- [ ] The new names show and are readable at Era 2's and Era 3's zoom on a laptop; screenshots in the PR.
- [ ] No region name sits in the sea or under a pin.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: #41

## Scope update (comment by the owner)

PR #56 (#41) already added the early modern European names (Scotland, England, Dutch Republic, France, Papal States). What remains here: bring Gurjara back near Bhillamala on the medieval map, and move Kerala, Al-Andalus and Byzantium onto land (Al-Andalus is hidden on Era 2 until it moves, because its point is in the Atlantic outside the frame). Also: region names are about 4px tall on phones; draw them at a fixed CSS size so they stay readable.
