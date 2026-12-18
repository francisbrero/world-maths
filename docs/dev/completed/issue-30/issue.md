# #30 Era maps: medieval-world and early-modern-world

Labels: engine, content

## Context

`docs/content/eras.md` assigns four base maps: `ancient-world`, `medieval-world`, `early-modern-world` and `modern-world`. #6 built `ancient-world` (today's coastlines with an old-map look and era region names, from public-domain Natural Earth data) and kept `modern-world`. The other two don't exist yet, and `getBaseMap` throws on an unknown id, so eras 2 and 3 can't use their maps.

## Goal

- Add `medieval-world` and `early-modern-world` the same way #6 added `ancient-world`: a style plus region names in `src/content/maps/<id>.json`, registered in `src/engine/maps.ts`.
- Region names follow the eras in `docs/content/eras.md` (for example the Abbasid Caliphate, Song China and the Kerala coast for the medieval map).
- Same licence rule as #6: no GPL data. The styled map without historical borders is the accepted approach for now.

## Acceptance criteria

- [ ] Both ids load; a level file using either one shows a visibly different map.
- [ ] Region names checked against the sources in eras.md.
- [ ] `npm run verify` passes.

## Out of scope

Historical borders.

## Dependencies

Blocked by: none
