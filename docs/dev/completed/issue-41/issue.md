# #41 Region names cut off or hidden when the map zooms in

Labels: engine.

## Context

From #29 (PR #39). Each level's map now zooms to its own locations, so some base-map region names fall outside the frame or get cut at the edge: none of the early-modern map's names show at Era 3's zoom, and Era 2 shows "MONGOL EMP…".

## Goal

- Never draw a region name that is cut by the frame edge; hide it or move it inside.
- Each level shows a few region names that are inside its frame and relevant to it (this pairs with the issue for more early modern names).

## Acceptance criteria

- [ ] No cut-off region name on any level at 1280x800 or 390x844; screenshots in the PR.
- [ ] Every level shows at least two readable region names at laptop width.
- [ ] `npm run verify` passes.

## Dependencies

Blocked by: #48
