# #93 Fact check: Era 3 and Era 4 claims not on the cited pages

## Context

The Game cards content sessions listed claims they couldn't source from docs/content/eras.md's pages:

- **Era 3 (#71, PR #86):** Leibniz found his π series in Paris (other sources date it to 1673); the Bologna takeaway that the cubic formula reduces the cubic to a quadratic.
- **Era 3, Toulouse:** the card says the Fermat–Pascal correspondence "ran to five letters"; MacTutor's Fermat page doesn't give a count.
- **Era 4 (#72, PR #87):** the Latin of Gauss's first diary entry; the title page of the 1843 translation of Menabrea's paper; the 1891 date of Cantor's diagonal argument; Euclid's constructions of the triangle, square and hexagon.

## Goal

Find a reliable source for each (MacTutor first) and add it to eras.md, or reword or remove the claim and any question resting on it. Keep 10 questions per place and the game-card rules.

## Acceptance criteria

- [ ] Every listed claim has a source in eras.md, or is changed.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: none
